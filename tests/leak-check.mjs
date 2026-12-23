/*
 * Leak regression test for src/tunnel.js (startDataPipe).
 *
 * Bundles src/tunnel.js with esbuild using a programmable `cloudflare:sockets`
 * mock, drives a synthetic WebSocket + TCP socket pair, and verifies that:
 *   - when the WebSocket closes mid-pipe, the TCP socket is closed, the writer
 *     lock is released, the readable reader is cancelled/released, and all
 *     connection counters are decremented exactly once;
 *   - the same holds when the WebSocket errors, when webSocket.send() throws,
 *     and when the remote TCP socket errors/ends;
 *   - duplicate close/error events cannot double-decrement counters;
 *   - unresolved profiles close the WebSocket and release counters;
 *   - no unhandled promise rejections occur (even if ctx.waitUntil throws).
 *
 * Usage: node tests/leak-check.mjs
 */
import { build } from "esbuild";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MOCK = path.join(ROOT, "tests", "leak-sockets-mock.mjs");

let passed = 0;
let failed = 0;
const failures = [];
function check(name, cond, extra) {
    if (cond) {
        passed++;
        console.log("  PASS  " + name);
    } else {
        failed++;
        failures.push(name + (extra !== undefined ? " :: " + String(extra).slice(0, 400) : ""));
        console.log("  FAIL  " + name + (extra !== undefined ? " :: " + String(extra).slice(0, 400) : ""));
    }
}

const unhandled = [];
process.on("unhandledRejection", (reason) => {
    unhandled.push(reason);
});

const tick = (ms = 15) => new Promise((r) => setTimeout(r, ms));

const UUID = "6a2b2714-1111-4222-8333-000000000634";
const UUID_HEX = UUID.replace(/-/g, "").toLowerCase();

function makeInitPacket(payload = new Uint8Array([0xaa, 0xbb, 0xcc])) {
    // Mode alpha header: [0x00, 16-byte client hash, optLen, reserved, port(2), atyp=1, ipv4(4), payload...]
    const header = new Uint8Array(26);
    header[0] = 0x00;
    for (let i = 0; i < 16; i++) {
        header[1 + i] = parseInt(UUID_HEX.slice(i * 2, i * 2 + 2), 16);
    }
    header[17] = 0; // optLen
    header[18] = 0;
    header[19] = 0x01; // port high
    header[20] = 0xbb; // port 443
    header[21] = 1; // atyp IPv4
    header[22] = 1;
    header[23] = 2;
    header[24] = 3;
    header[25] = 4;
    const out = new Uint8Array(header.length + payload.length);
    out.set(header, 0);
    out.set(payload, header.length);
    return out;
}

function makeBadInitPacket() {
    const header = new Uint8Array(26);
    header[0] = 0x00;
    for (let i = 0; i < 16; i++) header[1 + i] = i + 1; // no matching profile
    header[21] = 1;
    return header;
}

function createMockSocket(rec) {
    let pendingRead = null;
    const queue = [];
    let readerCancelled = false;
    let streamEnded = false;
    let closedSettled = false;
    let closedResolve, closedReject;
    const closedPromise = new Promise((res, rej) => {
        closedResolve = res;
        closedReject = rej;
    });

    const reader = {
        read() {
            if (readerCancelled || streamEnded) return Promise.resolve({ done: true, value: undefined });
            if (queue.length) return Promise.resolve({ done: false, value: queue.shift() });
            return new Promise((resolve, reject) => {
                pendingRead = { resolve, reject };
            });
        },
        cancel() {
            rec.readerCancelCalls++;
            readerCancelled = true;
            if (pendingRead) {
                const p = pendingRead;
                pendingRead = null;
                p.resolve({ done: true, value: undefined });
            }
            return Promise.resolve();
        },
        releaseLock() {
            rec.readerReleaseCalls++;
        },
    };

    const writer = {
        write(data) {
            rec.writes.push(data);
            return Promise.resolve();
        },
        releaseLock() {
            rec.writerReleaseCalls++;
        },
        close() {
            rec.writerCloseCalls++;
            return Promise.resolve();
        },
    };

    const socket = {
        opened: Promise.resolve(),
        closed: closedPromise,
        readable: {
            getReader() {
                rec.getReaderCalls++;
                rec.readerCreated = true;
                return reader;
            },
        },
        writable: {
            getWriter() {
                rec.getWriterCalls++;
                return writer;
            },
        },
        close() {
            rec.closeCalls++;
            if (!closedSettled) {
                closedSettled = true;
                closedResolve();
            }
        },
        // test helpers
        _push(chunk) {
            if (pendingRead) {
                const p = pendingRead;
                pendingRead = null;
                p.resolve({ done: false, value: chunk });
            } else {
                queue.push(chunk);
            }
        },
        _end() {
            streamEnded = true;
            if (pendingRead) {
                const p = pendingRead;
                pendingRead = null;
                p.resolve({ done: true, value: undefined });
            }
            if (!closedSettled) {
                closedSettled = true;
                closedResolve();
            }
        },
        _error(err) {
            if (pendingRead) {
                const p = pendingRead;
                pendingRead = null;
                p.reject(err || new Error("remote-read-error"));
            }
            if (!closedSettled) {
                closedSettled = true;
                closedReject(err || new Error("remote-socket-error"));
            }
        },
    };
    return socket;
}

function createMockWebSocket() {
    const listeners = new Map();
    const ws = {
        readyState: 1,
        sent: [],
        closeCalls: 0,
        failSend: false,
        addEventListener(type, fn) {
            if (!listeners.has(type)) listeners.set(type, []);
            listeners.get(type).push(fn);
        },
        dispatch(type, event) {
            const list = listeners.get(type) || [];
            for (const fn of list.slice()) fn(event || {});
        },
        send(data) {
            if (ws.failSend) throw new Error("ws-send-failed");
            if (ws.readyState === 3) throw new Error("ws-closed");
            ws.sent.push(data);
        },
        close() {
            ws.closeCalls++;
            if (ws.readyState !== 3) {
                ws.readyState = 3;
                // Cloudflare delivers the close event after close(); emulate it
                // synchronously so re-entrancy/idempotency is exercised too.
                ws.dispatch("close", { code: 1000, reason: "mock-close" });
            }
        },
    };
    return ws;
}

/* ---------- bundle ---------- */
const work = await mkdtemp(path.join(tmpdir(), "reza-leak-test-"));
const entryFile = path.join(work, "entry.mjs");
const outFile = path.join(work, "tunnel.test.mjs");
await writeFile(
    entryFile,
    [
        `export { startDataPipe, trackUsage } from ${JSON.stringify(path.join(ROOT, "src", "tunnel.js"))};`,
        `export { state } from ${JSON.stringify(path.join(ROOT, "src", "config.js"))};`,
        `export { getAllProfiles } from ${JSON.stringify(path.join(ROOT, "src", "subs", "transformers.js"))};`,
        "",
    ].join("\n"),
);
await build({
    absWorkingDir: ROOT,
    entryPoints: [entryFile],
    bundle: true,
    format: "esm",
    target: "es2022",
    outfile: outFile,
    alias: { "cloudflare:sockets": MOCK },
    external: ["node:*"],
    logLevel: "silent",
});
const mod = await import(pathToFileURL(outFile).href);
const { startDataPipe, state, getAllProfiles } = mod;

const USER_HASH = UUID_HEX;

function resetState() {
    state.sysConfig.users = [{ id: UUID, name: "tester" }];
    state.sysConfig.backupRelay = "";
    state.sysConfig.customRelay = "";
    state.activeDeviceId = UUID;
    state.activeConnections = 0;
    state.OPEN_WS = 0;
    state.activeConns.clear();
    state.uuidUsage.clear();
    state.sysUsageCache = { users: {} };
    state.lastSysUsageSync = Date.now(); // avoid D1 flush noise unless a test opts in
    getAllProfiles(); // register config entries
}

function setupFactory() {
    const created = [];
    globalThis.__LEAK_CONNECT_FACTORY__ = (opts) => {
        const rec = {
            opts,
            closeCalls: 0,
            writerReleaseCalls: 0,
            writerCloseCalls: 0,
            readerCancelCalls: 0,
            readerReleaseCalls: 0,
            getReaderCalls: 0,
            getWriterCalls: 0,
            writes: [],
            readerCreated: false,
        };
        const socket = createMockSocket(rec);
        created.push({ rec, socket });
        return socket;
    };
    return created;
}

async function bootConnection(t = {}) {
    const ws = createMockWebSocket();
    const ctx = t.ctx || { waitUntil: () => {} };
    const env = t.env || {};
    const baseline = {
        activeConnections: state.activeConnections,
        openWs: state.OPEN_WS,
        conns: state.activeConns.get(USER_HASH) || 0,
    };
    startDataPipe(ws, env, ctx, -1);
    ws.dispatch("message", { data: makeInitPacket().buffer });
    const created = globalThis.__created || [];
    for (let i = 0; i < 100; i++) {
        if (created.length > 0 && created[0].rec.readerCreated) break;
        await tick(2);
    }
    // let the initial payload write + reader loop settle
    await tick(10);
    return { ws, baseline, rec: created[0].rec, socket: created[0].socket, created };
}

async function scenario(label, killer, opts = {}) {
    console.log("\n[" + label + "]");
    resetState();
    const created = setupFactory();
    globalThis.__created = created;
    const { ws, baseline, rec, socket } = await bootConnection();
    check(label + ": mock socket created once", created.length === 1, created.length);
    check(label + ": initial payload written to TCP socket", rec.writes.length >= 1, rec.writes.length);
    check(label + ": counters incremented during connection", state.activeConnections === baseline.activeConnections + 1 && state.OPEN_WS === baseline.openWs + 1 && (state.activeConns.get(USER_HASH) || 0) === baseline.conns + 1, JSON.stringify({ baseline, now: { a: state.activeConnections, o: state.OPEN_WS, c: state.activeConns.get(USER_HASH) || 0 } }));
    check(label + ": reader loop started", rec.readerCreated === true);

    // one downstream chunk should reach the WebSocket
    socket._push(new Uint8Array([0x11, 0x22, 0x33]));
    await tick(10);
    check(label + ": downstream chunk forwarded to WebSocket", ws.sent.some((c) => c && c.length === 3 && c[0] === 0x11), ws.sent.length);

    // one upstream message write
    ws.dispatch("message", { data: new Uint8Array([0x44, 0x55]).buffer });
    await tick(10);
    check(label + ": upstream message written to TCP socket", rec.writes.length === 2, rec.writes.length);

    const usageBefore = JSON.parse(JSON.stringify(state.sysUsageCache.users[USER_HASH] || {}));
    await killer({ ws, socket, rec });

    // allow async cleanup/pump finally to settle
    for (let i = 0; i < 50; i++) {
        if (rec.closeCalls > 0 && rec.readerReleaseCalls > 0) break;
        await tick(2);
    }
    await tick(15);

    check(label + ": remote socket closed exactly once", rec.closeCalls === 1, rec.closeCalls);
    check(label + ": data writer released exactly once", rec.writerReleaseCalls === 1, rec.writerReleaseCalls);
    check(label + ": readable reader cancelled exactly once", rec.readerCancelCalls === 1, rec.readerCancelCalls);
    check(label + ": readable reader released exactly once", rec.readerReleaseCalls === 1, rec.readerReleaseCalls);
    check(label + ": WebSocket closed at most once", ws.closeCalls <= 1, ws.closeCalls);
    check(label + ": activeConnections restored", state.activeConnections === 0, state.activeConnections);
    check(label + ": OPEN_WS restored", state.OPEN_WS === 0, state.OPEN_WS);
    check(label + ": per-user active conns restored", (state.activeConns.get(USER_HASH) || 0) === 0, state.activeConns.get(USER_HASH));

    const usageAfter = state.sysUsageCache.users[USER_HASH] || {};
    const upBytes = 2; // second upstream message
    const downBytes = 3;
    const initialUpBytes = 3; // trailing payload inside the init packet
    const expectedBytes = upBytes + downBytes + initialUpBytes + (opts.extraDownBytes || 0);
    check(
        label + ": usage bytes tracked once on cleanup",
        usageAfter.bytes === (usageBefore.bytes || 0) + expectedBytes &&
            usageAfter.dBytes === (usageBefore.dBytes || 0) + expectedBytes,
        JSON.stringify({ before: usageBefore, after: usageAfter, expectedBytes }),
    );

    // repeated close/error events must be harmless
    ws.dispatch("close", { code: 1006 });
    ws.dispatch("error", new Error("dup"));
    await tick(10);
    check(label + ": duplicate events do not decrement again", state.activeConnections === 0 && state.OPEN_WS === 0 && (state.activeConns.get(USER_HASH) || 0) === 0);
    check(label + ": duplicate events do not close socket again", rec.closeCalls === 1, rec.closeCalls);
    check(label + ": duplicate events do not release writer again", rec.writerReleaseCalls === 1, rec.writerReleaseCalls);
    check(label + ": duplicate events do not cancel reader again", rec.readerCancelCalls === 1, rec.readerCancelCalls);

    // post-close messages are ignored
    const writesBefore = rec.writes.length;
    ws.dispatch("message", { data: new Uint8Array([0x01]).buffer });
    await tick(10);
    check(label + ": messages after cleanup are ignored", rec.writes.length === writesBefore, rec.writes.length - writesBefore);
}

try {
    await scenario("ws close mid-pipe", async ({ ws }) => {
        ws.dispatch("close", { code: 1006, reason: "client-gone" });
    });

    await scenario("ws error mid-pipe", async ({ ws }) => {
        ws.readyState = 3; // treat as broken without firing close first
        ws.dispatch("error", new Error("ws-error"));
    });

    await scenario("webSocket.send throws mid-pipe", async ({ ws }) => {
        ws.failSend = true;
        // ping the pipe so the read loop tries to send again
        const rec0 = globalThis.__created[0];
        // push another chunk with a fake successful send first? simpler: push with failSend -> send throws
        rec0.socket._push(new Uint8Array([0x77, 0x88]));
    }, { extraDownBytes: 2 });

    await scenario("remote socket errors mid-pipe", async ({ socket }) => {
        socket._error(new Error("tcp-reset"));
    });

    await scenario("remote socket ends mid-pipe", async ({ socket }) => {
        socket._end();
    });

    // ---- unresolved profile closes ws and restores counters ----
    console.log("\n[unresolved profile]");
    resetState();
    const createdBad = setupFactory();
    globalThis.__created = createdBad;
    {
        const ws = createMockWebSocket();
        startDataPipe(ws, {}, { waitUntil: () => {} }, -1);
        check("unresolved profile: counters incremented on start", state.activeConnections === 1 && state.OPEN_WS === 1);
        ws.dispatch("message", { data: makeBadInitPacket().buffer });
        await tick(30);
        check("unresolved profile: no TCP socket opened", createdBad.length === 0, createdBad.length);
        check("unresolved profile: WebSocket closed once", ws.closeCalls === 1, ws.closeCalls);
        check("unresolved profile: counters restored once", state.activeConnections === 0 && state.OPEN_WS === 0, JSON.stringify({ a: state.activeConnections, o: state.OPEN_WS }));
        ws.dispatch("close", { code: 1006 });
        ws.dispatch("error", new Error("dup"));
        await tick(10);
        check("unresolved profile: duplicate close/error do not underflow counters", state.activeConnections === 0 && state.OPEN_WS === 0, JSON.stringify({ a: state.activeConnections, o: state.OPEN_WS }));
    }

    // ---- ctx.waitUntil throwing + broken D1 must not cause unhandled rejections ----
    console.log("\n[guarded trackUsage + D1 flush]");
    resetState();
    state.lastSysUsageSync = 0; // force trackUsage flush attempt
    const createdCtx = setupFactory();
    globalThis.__created = createdCtx;
    {
        const ws = createMockWebSocket();
        const throwingCtx = {
            waitUntil: () => {
                throw new Error("ctx.already-finalized");
            },
        };
        const brokenEnv = {
            IOT_DB: {
                prepare() {
                    throw new Error("d1-down");
                },
            },
        };
        startDataPipe(ws, brokenEnv, throwingCtx, -1);
        ws.dispatch("message", { data: makeInitPacket().buffer });
        for (let i = 0; i < 100; i++) {
            if (createdCtx.length > 0 && createdCtx[0].rec.readerCreated) break;
            await tick(2);
        }
        await tick(10);
        ws.dispatch("close", { code: 1006 });
        await tick(30);
        const rec = createdCtx[0].rec;
        check("ctx.waitUntil throw: connection still cleaned up", rec.closeCalls === 1 && rec.writerReleaseCalls === 1 && rec.readerCancelCalls === 1, JSON.stringify({ c: rec.closeCalls, w: rec.writerReleaseCalls, r: rec.readerCancelCalls }));
        check("ctx.waitUntil throw: counters restored", state.activeConnections === 0 && state.OPEN_WS === 0 && (state.activeConns.get(USER_HASH) || 0) === 0);
    }

    await tick(50);
    console.log("\n[unhandled rejections]");
    check("no unhandled promise rejections during all scenarios", unhandled.length === 0, unhandled.map((e) => (e && e.stack) || String(e)).join(" | "));
} catch (e) {
    failed++;
    failures.push("UNCAUGHT: " + (e && e.stack ? e.stack : e));
    console.error("UNCAUGHT TEST ERROR:", e);
} finally {
    delete globalThis.__LEAK_CONNECT_FACTORY__;
    delete globalThis.__created;
    await rm(work, { recursive: true, force: true });
}

console.log("\n==== SUMMARY ====");
console.log("passed: " + passed + ", failed: " + failed);
if (failed) {
    console.log("Failures:");
    failures.forEach((f) => console.log(" - " + f));
    process.exit(1);
}
console.log("All leak checks passed.");
