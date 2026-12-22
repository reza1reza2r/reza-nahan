/*
 * Reza Panel - Worker verification test (runs on plain Node 20, no Cloudflare account needed).
 *
 * Bundles worker.js with esbuild (cloudflare:sockets replaced by a stub), mocks the D1
 * binding in memory, and exercises:
 *   - browser vs VPN client content negotiation (portal HTML vs untouched payloads)
 *   - real D1 byte accounting surfaced in the portal + Subscription-Userinfo header
 *   - expired / disabled / unknown users
 *   - missing IOT_DB binding (Error 1101 hardening -> bilingual setup guide, no throw)
 *   - broken D1 binding / malformed user records (no throw, always a clean response)
 *
 * Usage: node tests/portal-check.mjs
 */
import { build } from "esbuild";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import vm from "node:vm";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STUB = path.join(ROOT, "tests", "sockets-stub.mjs");

let passed = 0;
let failed = 0;
const failures = [];

function check(name, cond, extra) {
    if (cond) {
        passed++;
        console.log("  PASS  " + name);
    } else {
        failed++;
        failures.push(name + (extra ? " :: " + String(extra).slice(0, 300) : ""));
        console.log("  FAIL  " + name + (extra ? " :: " + String(extra).slice(0, 300) : ""));
    }
}

/* ---------------- Mock D1 ---------------- */
class MockD1 {
    constructor(map) {
        this.map = map;
        this.mode = "ok";
    }
    prepare(sql) {
        const self = this;
        const args = [];
        const stmt = {
            bind(...a) { args.length = 0; args.push(...a); return stmt; },
            async all() {
                if (self.mode === "throw") throw new Error("D1 exploded");
                if (/SELECT\s+value\s+FROM\s+kv_store\s+WHERE\s+key\s*=\s*\?/i.test(sql)) {
                    const key = String(args[0]);
                    return { results: self.map.has(key) ? [{ value: self.map.get(key) }] : [] };
                }
                return { results: [] };
            },
            async first() {
                const r = await stmt.all();
                return r.results && r.results.length ? r.results[0] : null;
            },
            async run() {
                if (self.mode === "throw") throw new Error("D1 exploded");
                if (/^\s*INSERT\s+(OR\s+IGNORE\s+)?INTO\s+kv_store/i.test(sql)) {
                    const key = String(args[0]);
                    const val = String(args[1] == null ? "" : args[1]);
                    if (!/OR\s+IGNORE/i.test(sql) || !self.map.has(key)) self.map.set(key, val);
                    return { meta: { changes: 1 } };
                }
                if (/^\s*UPDATE\s+kv_store/i.test(sql)) {
                    if (/SET\s+value\s*=\s*\?\s+WHERE\s+key\s*=\s*\?\s+AND\s+CAST\(value/i.test(sql)) {
                        const until = Number(args[0]);
                        const key = String(args[1]);
                        const now = Number(args[2]);
                        const cur = Number(self.map.get(key) || 0);
                        if (cur < now) { self.map.set(key, String(until)); return { meta: { changes: 1 } }; }
                        return { meta: { changes: 0 } };
                    }
                    return { meta: { changes: 1 } };
                }
                if (/^\s*DELETE\s+FROM\s+kv_store/i.test(sql)) return { meta: { changes: 1 } };
                return { meta: { changes: 0 } };
            },
        };
        return stmt;
    }
}

function makeCtx() {
    const waits = [];
    return { waitUntil: (p) => { try { waits.push(Promise.resolve(p).catch(() => {})); } catch (e) {} }, waits };
}

/* ---------------- Bundle once ---------------- */
const work = await mkdtemp(path.join(tmpdir(), "reza-panel-test-"));
const outFile = path.join(work, "worker.test.mjs");
await build({
    absWorkingDir: ROOT,
    entryPoints: [path.join(ROOT, "worker.js")],
    bundle: true,
    format: "esm",
    target: "es2022",
    outfile: outFile,
    alias: { "cloudflare:sockets": STUB },
    external: ["node:*"],
    logLevel: "silent",
});
const bundleUrl = pathToFileURL(outFile).href;
let moduleSeq = 0;
async function loadWorker() {
    moduleSeq++;
    const mod = await import(bundleUrl + "?instance=" + moduleSeq);
    return mod.default;
}

/* Block external geo lookups during config generation so tests stay offline & fast. */
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const u = typeof input === "string" ? input : (input && input.url) || "";
    if (u.includes("ip-api.com")) throw new Error("offline-test");
    return realFetch(input, init);
};

/* ---------------- Fixtures ---------------- */
const GB = 1073741824;
const REZA_ID = "6a2b2714-1111-4222-8333-000000000634";
const OLD_ID = "6a2b2714-2222-4222-8333-000000000111";
const PAUSE_ID = "6a2b2714-3333-4222-8333-000000000222";
const today = new Date().toISOString().split("T")[0];
const clean = (id) => id.replace(/-/g, "").toLowerCase();

function seededMap() {
    const now = Date.now();
    const config = {
        apiRoute: "sync",
        masterKey: "admin",
        mode: "both",
        fakeConfigs: [{ name: "📊 {usage}", enabled: true }, { name: "📅 {expiry}", enabled: true }],
        users: [
            {
                id: REZA_ID,
                name: "reza",
                limitTotalReq: 120000, // 20 GB
                limitDailyReq: 30000, // 5 GB
                expiryMs: now + 7 * 86400000,
                createdAt: now - 5 * 86400000,
                isPaused: false,
                notes: "",
            },
            {
                id: OLD_ID,
                name: "olduser",
                limitTotalReq: 60000,
                expiryMs: now - 2 * 86400000,
                createdAt: now - 40 * 86400000,
                isPaused: false,
            },
            {
                id: PAUSE_ID,
                name: "pauseduser",
                limitTotalReq: 60000,
                expiryMs: now + 30 * 86400000,
                createdAt: now - 10 * 86400000,
                isPaused: true,
                disabledReason: "Manually paused",
            },
        ],
    };
    const usage = {
        users: {
            [clean(REZA_ID)]: {
                reqs: 512,
                dReqs: 10,
                bytes: Math.round(420.4 * 1048576),
                dBytes: Math.round(100 * 1048576),
                lastDay: today,
            },
        },
    };
    const map = new Map();
    map.set("sys_config", JSON.stringify(config));
    map.set("sys_usage", JSON.stringify(usage));
    return map;
}

const UA_BROWSER = "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const BROWSER_HEADERS = {
    "user-agent": UA_BROWSER,
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "sec-fetch-dest": "document",
    host: "reza.workers.dev",
};

function req(pathname, headers = {}) {
    return new Request("https://reza.workers.dev" + pathname, { headers });
}

async function testSeededPortalAndNegotiation() {
    console.log("\n[1] Seeded D1: browser portal + VPN payload negotiation");
    const worker = await loadWorker();
    const map = seededMap();
    const env = { IOT_DB: new MockD1(map) };
    const ctx = makeCtx();

    /* --- Browser portal --- */
    const r1 = await worker.fetch(req("/sync?sub=reza", BROWSER_HEADERS), env, ctx);
    const html = await r1.text();
    check("browser GET /sync?sub=reza -> 200 text/html", r1.status === 200 && (r1.headers.get("content-type") || "").includes("text/html"), r1.status + " " + r1.headers.get("content-type"));
    check("portal contains REZA PANEL brand", html.includes("REZA PANEL"));
    check("portal contains username reza", html.includes(">reza<"));
    check("portal has Persian subtitle + 2 tabs", html.includes("پنل اشتراک") && html.includes("اطلاعات حساب") && html.includes("کانفیگ‌ها"));
    check("portal has NO apps tab (اپلیکیشن‌ها)", !html.includes("اپلیکیشن‌ها") && !html.includes("application"));
    check("portal links to Telegram https://t.me/Reza_S86", html.includes("https://t.me/Reza_S86"));
    check("portal has no phone icon/tel link", !html.includes("tel:") && !html.includes("phone-btn"));
    check("portal is self-contained (no external <script src> / <link href> CDN)", !/<script[^>]+src=/i.test(html) && !/<link[^>]+href=["']https?:/i.test(html));
    check("portal has 'کپی لینک اشتراک' and 'QR اشتراک' buttons", html.includes("کپی لینک اشتراک") && html.includes("QR اشتراک"));
    check("portal bento stats include all required labels", ["زمان باقی‌مانده", "حجم باقی‌مانده", "مصرف کل", "حجم کل", "وضعیت حساب", "تعداد کانفیگ", "تاریخ ساخت", "آخرین اتصال", "پروتکل‌ها"].every((k) => html.includes(k)));
    check("portal has quick format copy buttons (Clash/Sing-box/V2Ray/Base64)", html.includes('data-fmt="clash"') && html.includes('data-fmt="singbox"') && html.includes('data-fmt="v2ray"') && html.includes('data-fmt="base64"'));

    let payload = null;
    const pm = html.match(/window\.__BK_SUB__\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
    try { payload = pm ? JSON.parse(pm[1]) : null; } catch (e) { payload = null; }
    check("portal JSON payload parses", Boolean(payload));
    if (payload) {
        const ub = Math.round(420.4 * 1048576);
        check("payload usedBytes matches real D1 byte count (420.4 MB)", payload.user.usedBytes === ub, JSON.stringify(payload.user.usedBytes));
        check("payload usedTodayBytes matches real daily bytes (100 MB)", payload.user.usedTodayBytes === Math.round(100 * 1048576), JSON.stringify(payload.user.usedTodayBytes));
        check("payload quotaBytes = 20 GiB & status active & daysLeft ~7", payload.user.quotaBytes === Math.round(20 * GB) && payload.user.status === "active" && payload.user.daysLeft === 7, JSON.stringify({ q: payload.user.quotaBytes, s: payload.user.status, d: payload.user.daysLeft }));
        check("payload configs are real generated URIs (vless/trojan)", Array.isArray(payload.configs) && payload.configs.length > 0 && payload.configs.every((c) => /^(vless|trojan):\/\//.test(c.uri)) && payload.configs.some((c) => c.protoKey === "vless") && payload.configs.some((c) => c.protoKey === "trojan"), payload.configs.length);
        check("payload lastDay = real usage day", payload.user.lastDay === today);
        check("payload createdAt is ISO timestamp", typeof payload.user.createdAt === "string" && !isNaN(Date.parse(payload.user.createdAt)));
        check("payload protocols list not empty", payload.protocols && payload.protocols.list.length >= 2);
        check("payload formats include clash/singbox/v2ray/base64 URLs", ["clash", "singbox", "v2ray", "base64"].every((k) => typeof payload.formats[k] === "string" && payload.formats[k].includes("sub=reza")));
    }

    /* --- VPN clients / payloads --- */
    const rVless = await worker.fetch(req("/sync?sub=reza", { host: "reza.workers.dev", "user-agent": "v2rayN/6.60", accept: "*/*" }), env, ctx);
    const vlessBody = await rVless.text();
    let decoded = "";
    try { decoded = Buffer.from(vlessBody.trim(), "base64").toString("utf8"); } catch (e) {}
    check("v2rayN UA -> base64 payload (not HTML)", rVless.status === 200 && (rVless.headers.get("content-type") || "").includes("text/plain") && !vlessBody.includes("<!doctype") && decoded.includes("vless://") && decoded.includes("trojan://"), rVless.status + " " + rVless.headers.get("content-type"));
    const ui = rVless.headers.get("subscription-userinfo") || "";
    check("Subscription-Userinfo header carries real bytes/quota/expire", ui.includes("download=" + Math.round(420.4 * 1048576)) && ui.includes("total=" + Math.round(20 * GB)) && /expire=[1-9]\d*/.test(ui), ui);

    const rClashUa = await worker.fetch(req("/sync?sub=reza", { host: "reza.workers.dev", "user-agent": "clash-verge/v1.7.7", accept: "*/*" }), env, ctx);
    const clashUaBody = await rClashUa.text();
    check("Clash UA -> YAML config", rClashUa.status === 200 && (rClashUa.headers.get("content-type") || "").includes("yaml") && clashUaBody.includes("mixed-port: 7890") && clashUaBody.includes("proxies:"), rClashUa.headers.get("content-type"));
    check("Clash payload has Subscription-Userinfo header", (rClashUa.headers.get("subscription-userinfo") || "").includes("download="));

    const rCurl = await worker.fetch(req("/sync?sub=reza", { host: "reza.workers.dev", "user-agent": "curl/8.5.0", accept: "*/*" }), env, ctx);
    const curlBody = await rCurl.text();
    let curlDecoded = "";
    try { curlDecoded = Buffer.from(curlBody.trim(), "base64").toString("utf8"); } catch (e) {}
    check("curl UA -> raw base64 subscription (not portal HTML)", rCurl.status === 200 && !curlBody.includes("<!doctype") && curlDecoded.includes("vless://"), rCurl.status);

    const rFormatClash = await worker.fetch(req("/sync?sub=reza&format=clash", BROWSER_HEADERS), env, ctx);
    check("explicit ?format=clash overrides browser UA -> YAML", (rFormatClash.headers.get("content-type") || "").includes("yaml"), rFormatClash.headers.get("content-type"));
    const rFlagClash = await worker.fetch(req("/sync?sub=reza&flag=clash", BROWSER_HEADERS), env, ctx);
    check("explicit ?flag=clash overrides browser UA -> YAML", (rFlagClash.headers.get("content-type") || "").includes("yaml"));
    const rRaw = await worker.fetch(req("/sync?sub=reza&raw=1", BROWSER_HEADERS), env, ctx);
    const rawTxt = await rRaw.text();
    check("explicit ?raw=1 overrides browser UA -> plain URIs", (rRaw.headers.get("content-type") || "").includes("text/plain") && rawTxt.includes("vless://"), rRaw.headers.get("content-type"));
    const rSb = await worker.fetch(req("/sync?sub=reza&flag=singbox", { host: "reza.workers.dev", "user-agent": "v2rayN/6.60" }), env, ctx);
    let sbJson = null;
    try { sbJson = await rSb.json(); } catch (e) {}
    check("?flag=singbox -> Sing-box JSON outbounds", rSb.status === 200 && sbJson && Array.isArray(sbJson.outbounds) && sbJson.outbounds.length > 0);
    const rVj = await worker.fetch(req("/sync?sub=reza&flag=vjson", { host: "reza.workers.dev", "user-agent": "v2rayN/6.60" }), env, ctx);
    let vjJson = null;
    try { vjJson = await rVj.json(); } catch (e) {}
    check("?flag=vjson -> V2Ray JSON outbounds", rVj.status === 200 && vjJson && Array.isArray(vjJson.outbounds) && vjJson.outbounds.length > 0);

    const rJson = await worker.fetch(req("/sync?sub=reza&flag=json", { host: "reza.workers.dev", "user-agent": "okhttp/4.12.0" }), env, ctx);
    let meta = null;
    try { meta = await rJson.json(); } catch (e) {}
    check("?flag=json -> metadata JSON with real portal fields", rJson.status === 200 && meta && meta.status === "active" && meta.usedBytes === Math.round(420.4 * 1048576) && meta.configsCount > 0 && meta.formats && meta.formats.clash.includes("flag=clash"), meta && JSON.stringify({ s: meta.status, u: meta.usedBytes, c: meta.configsCount }));
    check("JSON metadata keeps legacy keys (userName/syncNormal/statusCode)", meta && meta.userName === "reza" && typeof meta.syncNormal === "string" && meta.statusCode === "active");

    /* --- Status variants --- */
    const rExp = await worker.fetch(req("/sync?sub=olduser", BROWSER_HEADERS), env, ctx);
    const expHtml = await rExp.text();
    check("expired user browser portal -> status expired + منقضی", rExp.status === 200 && expHtml.includes('"status":"expired"') && expHtml.includes("منقضی"));
    const rDis = await worker.fetch(req("/sync?sub=pauseduser", BROWSER_HEADERS), env, ctx);
    const disHtml = await rDis.text();
    check("paused user browser portal -> status disabled + غیرفعال", rDis.status === 200 && disHtml.includes('"status":"disabled"') && disHtml.includes("غیرفعال"));
    const rGhost = await worker.fetch(req("/sync?sub=ghost", BROWSER_HEADERS), env, ctx);
    const ghostHtml = await rGhost.text();
    check("unknown sub (browser) -> 404 styled not-found page", rGhost.status === 404 && ghostHtml.includes("اشتراک پیدا نشد") && ghostHtml.includes("Subscription not found") && !ghostHtml.includes("configs\":["));
    const rGhostClient = await worker.fetch(req("/sync?sub=ghost", { host: "reza.workers.dev", "user-agent": "v2rayN/6.60" }), env, ctx);
    check("unknown sub (VPN client) -> 403 Forbidden", rGhostClient.status === 403);
    const rDefault = await worker.fetch(req("/sync", BROWSER_HEADERS), env, ctx);
    const defHtml = await rDefault.text();
    check("no ?sub (browser) -> first user's portal with real data", rDefault.status === 200 && defHtml.includes(">reza<") && defHtml.includes("420.4") === false && defHtml.includes('"usedBytes":'), rDefault.status);

    await Promise.allSettled(ctx.waits);
}

async function testMissingDbBinding() {
    console.log("\n[2] Missing IOT_DB binding (Error 1101 hardening)");
    const worker = await loadWorker();
    const env = {}; // no IOT_DB at all
    const ctx = makeCtx();

    const r1 = await worker.fetch(req("/sync?sub=reza", BROWSER_HEADERS), env, ctx);
    const html = await r1.text();
    check("browser with missing IOT_DB -> 200 bilingual setup guide (no exception)", r1.status === 200 && (r1.headers.get("content-type") || "").includes("text/html"), r1.status);
    check("setup guide mentions IOT_DB + both languages + brand", html.includes("IOT_DB") && html.includes("پایگاه‌دادهٔ D1 متصل نیست") && html.includes("D1 database is not bound") && html.includes("REZA PANEL"), html.slice(0, 120));

    const r2 = await worker.fetch(req("/sync?sub=reza", { host: "reza.workers.dev", "user-agent": "v2rayN/6.60" }), env, ctx);
    const t2 = await r2.text();
    check("VPN client with missing IOT_DB -> 503 plain text (not thrown)", r2.status === 503 && t2.includes("IOT_DB"));

    const r3 = await worker.fetch(req("/sync/dash", BROWSER_HEADERS), env, ctx);
    const h3 = await r3.text();
    check("/sync/dash with missing IOT_DB -> 200 setup guide", r3.status === 200 && h3.includes("IOT_DB"));

    const r4 = await worker.fetch(req("/sync?sub=reza&flag=json", { host: "reza.workers.dev", "user-agent": "okhttp/4.12.0" }), env, ctx);
    check("JSON request with missing IOT_DB -> 503 (no uncaught error)", r4.status === 503, r4.status);

    const r5 = await worker.fetch(req("/", { host: "reza.workers.dev", "user-agent": UA_BROWSER, accept: "text/html" }), env, ctx);
    const h5 = await r5.text();
    check("root portal route still 200 without D1", r5.status === 200 && h5.includes("<!DOCTYPE html>") || h5.includes("<!doctype html>"), r5.status);

    const r6 = await worker.fetch(req("/sync?sub=reza", BROWSER_HEADERS), undefined, undefined);
    const h6 = await r6.text();
    check("undefined env/ctx never throws -> setup guide", r6.status === 200 && h6.includes("IOT_DB"), r6.status);

    await Promise.allSettled(ctx.waits);
}

async function testBrokenD1AndWeirdUsers() {
    console.log("\n[3] Broken D1 + malformed user records (defensive rendering)");
    const worker = await loadWorker();
    const ctx = makeCtx();

    // Broken D1 (every query throws) with no seeded config -> default single user
    const brokenDb = new MockD1(new Map());
    brokenDb.mode = "throw";
    const envBroken = { IOT_DB: brokenDb };
    const r1 = await worker.fetch(req("/sync", BROWSER_HEADERS), envBroken, ctx);
    const h1 = await r1.text();
    check("broken D1 -> browser portal still renders 200 (default user)", r1.status === 200 && h1.includes("REZA PANEL") && h1.includes('"usedBytes":0'), r1.status + " " + h1.slice(0, 80));

    // D1 whose prepare() itself throws synchronously
    const envThrow = { IOT_DB: { prepare() { throw new Error("prepare boom"); } } };
    const r2 = await worker.fetch(req("/sync", BROWSER_HEADERS), envThrow, ctx);
    const h2 = await r2.text();
    check("D1.prepare synchronous throw -> still clean response (no crash)", r2.status === 200 || r2.status === 500, r2.status);
    check("D1.prepare throw response is styled HTML (not raw crash)", (r2.headers.get("content-type") || "").includes("text/html") && (h2.includes("REZA PANEL") || h2.includes("REZA PANEL") === false && h2.includes("<!doctype")), r2.status + " " + (r2.headers.get("content-type") || ""));

    // Weird users config (missing fields) must never crash the portal renderer
    for (const [label, users] of [
        ["missing createdAt/limits", [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "blank" }]],
        ["null fields", [{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", name: "nullish", createdAt: null, expiryMs: null, limitTotalReq: null, isPaused: false }]],
    ]) {
        const map = new Map();
        map.set("sys_config", JSON.stringify({ apiRoute: "sync", mode: "both", users }));
        const w = await loadWorker();
        const r = await w.fetch(req("/sync?sub=" + users[0].name, BROWSER_HEADERS), { IOT_DB: new MockD1(map) }, makeCtx());
        const h = await r.text();
        let p = null;
        const pm = h.match(/window\.__BK_SUB__\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
        try { p = pm ? JSON.parse(pm[1]) : null; } catch (e) { p = null; }
        check("weird user (" + label + ") -> 200 portal + payload parses", r.status === 200 && p && p.user && p.user.name === users[0].name, r.status + " " + (p ? JSON.stringify(p.user) : h.slice(0, 80)));
    }

    // Corrupted sys_config JSON in D1 -> loadSysConfig falls back to defaults (no crash)
    const mapBad = new Map([["sys_config", "{not valid json"]]);
    const wBad = await loadWorker();
    const rBad = await wBad.fetch(req("/sync", BROWSER_HEADERS), { IOT_DB: new MockD1(mapBad) }, makeCtx());
    const hBad = await rBad.text();
    check("corrupted sys_config JSON -> falls back to default user portal (no crash)", rBad.status === 200 && hBad.includes("REZA PANEL"), rBad.status);

    await Promise.allSettled(ctx.waits);
}

async function testDashboardRedesign() {
    console.log("\n[5] Admin dashboard v4 (4-tab top-pill shell, obsidian + cyan)");
    const worker = await loadWorker();
    const dashHtml = await readFile(path.join(ROOT, "dashboard.html"), "utf8");
    const env = {
        IOT_DB: new MockD1(seededMap()),
        ASSETS: { fetch: async () => new Response(dashHtml, { status: 200, headers: { "content-type": "text/html" } }) },
    };
    const ctx = makeCtx();
    const r = await worker.fetch(req("/sync/dash", BROWSER_HEADERS), env, ctx);
    const html = await r.text();
    check("/sync/dash serves the dashboard HTML (200, text/html)", r.status === 200 && (r.headers.get("content-type") || "").includes("text/html"), r.status);
    check("version placeholder resolved in served dashboard", html.includes("v3.1.0") && !html.includes("__CURRENT_VERSION__"));
    check("DB warning placeholder resolved when IOT_DB is bound", !html.includes("__HAS_DB_WARNING__"));

    // Split login screen (Reza Panel look) — kept intact in v4
    check("split login screen markup present", html.includes('id="login-box"') && html.includes("Welcome back") && html.includes("ورود به پنل") && html.includes('id="pwd"') && html.includes('onclick="doLogin()"') && html.includes("Private, short sessions") && html.includes("Protected at rest") && html.includes("@Reza_S86"));
    check("split login wired to existing auth JS (pwd / err-msg / doLogin / rpTogglePassword)", html.includes('id="pwd"') && html.includes('id="err-msg"') && html.includes("async function doLogin(") && html.includes("function rpTogglePassword(") && html.includes("getElementById('pwd').addEventListener('keypress'"));
    check("login card has Telegram footer link", html.includes('href="https://t.me/Reza_S86"'));
    check("v4 brand mark uses geometric icon, not the old lightning bolt path", !/class="brand-mark"[^>]*>\s*<svg[^>]*>[^<]*<path d="M13 10V3L4 14h7v7l9-11h-7z"/.test(html) && !html.includes('class="rp-brand-mark" aria-hidden="true">\n                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l9-11h-7z"/>'));

    // Theme / CSS (v4 obsidian #06090e + subtle cyan aura, hairline borders)
    check("v4 obsidian + cyan theme tokens present", html.includes("#06090e") && html.includes("--rp-bg") && html.includes("--color-primary:#2dd4bf") && html.includes("#38bdf8") && html.includes("#34d399") && html.includes("#fb7185"));
    check("inert topographic background node kept (#rp-bg)", html.includes('id="rp-bg"') && html.includes("data:image/svg+xml;base64,"));

    // v4 top-pill navigation: exactly 4 tabs
    check("v4 floating top bar + centered pill nav present", html.includes('class="v4-topbar"') && html.includes('id="v4-pill-nav"') && html.includes("v4-pill-thumb") && html.includes('class="rp-page-head"') && html.includes("btn-logout-desktop") && html.includes('id="telegram-link-btn"') && html.includes('id="lang-toggle"'));
    const v4TabIds = [...html.matchAll(/id="tab-(dashboard|users|nodes|settings)"/g)].map(m => m[1]);
    check("exactly 4 desktop tabs: dashboard, users, nodes, settings", html.includes('class="v4-tab is-active"') && (html.match(/class="v4-tab/g) || []).length === 4 && ["dashboard", "users", "nodes", "settings"].every(t => v4TabIds.includes(t)));
    check("old 8-tab sidebar rail + .nav-item markup removed", !html.includes('class="rp-rail') && !html.includes("rp-nav flex-1") && !html.includes('class="nav-item'));
    check("old Help/Logs/Info/Metrics tabs are not in the main nav", !html.includes('onclick="switchTab(\'help\')" id="tab-') && !html.includes('id="tab-overview"') && !html.includes('id="tab-info"') && !html.includes('id="tab-network"') && !html.includes('id="tab-advanced"') && !html.includes('id="tab-logs"'));
    check("v4 mobile bottom pill nav has the same 4 tabs", html.includes('class="v4-mobile-nav"') && html.includes('id="v4-mobile-nav"') && (html.match(/class="v4-mob-tab/g) || []).length === 4 && ["dashboard", "users", "nodes", "settings"].every(t => html.includes('id="mob-tab-' + t + '"')) && !html.includes('class="md:hidden w-full mobile-bottom-nav'));

    // Views & hidden/legacy relocation
    check("4 main views exist (overview, users, nodes, settings)", ["view-overview", "view-users", "view-nodes", "view-settings"].every(id => html.includes('id="' + id + '"')));
    check("legacy views remain in DOM for JS hooks (info, network, advanced, logs, help, add/edit user)", ["view-info", "view-network", "view-advanced", "view-logs", "view-help", "view-add-user", "view-edit-user", "dyn-profiles-container", "usage-metrics-container", "logs-container", "faq-list"].every(id => html.includes('id="' + id + '"')));
    const nodesIdx = html.indexOf('id="view-nodes"');
    const settingsIdx = html.indexOf('id="view-settings"');
    const nodesBlock = html.slice(nodesIdx, html.indexOf('<!-- USERS VIEW', nodesIdx));
    check("Nodes page combines Clean IPs, Proxy IPs, Upstream VLESS, Custom Routing, Exit Region", nodesBlock.includes('id="cfg-ips"') && nodesBlock.includes('id="cfg-relay"') && nodesBlock.includes('id="cfg-upstream"') && nodesBlock.includes('id="cfg-custom-routing"') && nodesBlock.includes('id="rp-region-card-nodes"') && nodesBlock.includes('id="rp-region-chips-nodes"'));
    const drawerIdx = html.indexOf('id="v4-legacy-drawer"');
    const legacyBlock = html.slice(drawerIdx, html.indexOf('<!-- Floating Save Pill -->', drawerIdx));
    check("Advanced / Legacy drawer is a collapsed <details> at bottom of Settings", drawerIdx > settingsIdx && html.slice(drawerIdx - 80, drawerIdx).includes("<details") && legacyBlock.includes('id="cfg-nat64"') && legacyBlock.includes('id="cfg-sub-ua"') && legacyBlock.includes('id="api-keys-list"') && legacyBlock.includes('id="cfg-direct-configs"') && legacyBlock.includes('id="cfg-github-repo"') && legacyBlock.includes('id="cfg-auto-update"') && legacyBlock.includes('id="view-advanced"'));
    check("Settings page has Security, Protocol & Ports, Custom Domain & Backup, Telegram & Appearance", ["v4_sec_security", "v4_sec_proto", "v4_sec_domain", "v4_sec_prefs"].every(k => html.includes('data-i18n="' + k + '"')) && html.includes('id="cfg-pass"') && html.includes('id="cfg-path"') && html.includes('id="cfg-proto"') && html.includes('id="cfg-uuid"') && html.includes('id="cfg-port"') && html.includes('id="cfg-tg-token"') && html.includes('id="theme-selector"') && html.includes('id="import-file"'));
    check("Dashboard has compact Exit Region card + Origin/Latency mini-card + Quick actions", html.includes('id="rp-region-card"') && html.includes('id="v4-origin-card"') && html.includes('id="net-ip"') && html.includes('id="net-colo"') && html.includes('id="net-loc"') && html.includes('id="net-datetime"') && html.includes('id="ping-results"') && html.includes('id="ping-target"') && html.includes('id="ov-activity-list"'));

    // Version highlights popup retired
    check("modal-version-update stays in DOM but is suppressed (CSS display:none + retired checkVersionPopup)", html.includes('id="modal-version-update"') && html.includes("#modal-version-update { display:none !important; }") && html.includes("function checkVersionPopup() { /* Reza Panel v4: version highlights popup retired */ }") && !/function checkVersionPopup\(\)[^}]*modal-version-update/.test(html));
    const overviewBlock = html.slice(html.indexOf('id="view-overview"'), nodesIdx);
    check("update banner + Force Redeploy moved inside legacy drawer (not on dashboard)", legacyBlock.includes('id="update-alert-banner"') && legacyBlock.includes('id="update-deploy-btn"') && !overviewBlock.includes('id="update-alert-banner"') && !html.slice(0, drawerIdx).includes('id="update-alert-banner"'));

    // JS hooks & inline script syntax
    check("v4 tab switching JS present (4-tab map, sliding pill idx, back button, legacy aliases)", html.includes("var v4TabView = { dashboard:'overview', users:'users', nodes:'nodes', settings:'settings'") && html.includes("function v4SetActiveTab(") && html.includes("function v4GoBack(") && html.includes("function switchTab(tab)") && html.includes("v4ActiveTab"));
    check("all legacy JS hook IDs preserved", ["dash-box", "view-title", "ov-active-users", "ov-total-users", "ov-total-traffic", "ov-today-traffic", "ov-active-conns", "ov-activity-list", "rp-region-card", "rp-region-chips", "rp-region-input", "rp-region-apply", "cfg-ips", "cfg-relay", "cfg-nat64", "cfg-custom-routing", "cfg-upstream", "cfg-tg-token", "cfg-tg-chat", "cfg-tg-admin", "cfg-auto-update", "cfg-port", "confirm-modal", "qr-modal", "add-node-url", "linked-nodes-list", "fake-configs-list", "api-key-new", "api-key-value", "tbl-users", "stat-total-users", "user-status-filter", "user-search-input", "disabled-users-panel", "disabled-users-list", "save-status", "toast", "copy-toast", "modal-add-node"].every(id => html.includes('id="' + id + '"')));
    check("no duplicate element IDs in dashboard HTML document", (() => { const body = dashHtml.slice(dashHtml.indexOf("<body"), dashHtml.indexOf("<script>\n          function parseImportBindings")); const ids = [...body.matchAll(/\bid="([^"${}]+)"/g)].map(m => m[1]); const seen = new Set(); return ids.every(id => { if (seen.has(id)) return false; seen.add(id); return true; }); })());
    const newHook = html.indexOf("function updateTitle()");
    check("updateTitle reads v4 active tab (no .nav-item.active dependency)", newHook > 0 && !html.slice(newHook, newHook + 600).includes(".nav-item.active"));
    check("region card JS generalized for dashboard + nodes copies", html.includes("async function rpRegionApply(btn)") && html.includes("document.querySelectorAll('.rp-region-status')") && html.includes("document.querySelectorAll('.rp-region-chips .rp-chip')"));
    check("no old purple/indigo palette tokens", !/bg-violet-|text-violet-|bg-indigo-|text-indigo-|bg-purple-|text-purple-|#3B82F6|#8B5CF6/.test(html));

    // Inline JS syntax check
    const scripts = [...dashHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
    let syntaxOk = scripts.length >= 2;
    let syntaxErr = scripts.length < 2 ? ("expected >=2 inline scripts, got " + scripts.length) : "";
    scripts.forEach((code, idx) => {
        try { new vm.Script(code, { filename: "dashboard-inline-" + idx + ".js" }); }
        catch (e) { syntaxOk = false; syntaxErr = "script#" + idx + ": " + e.message; }
    });
    check("dashboard.html inline scripts parse with zero syntax errors", syntaxOk, syntaxErr);
    await Promise.allSettled(ctx.waits);
}

async function testModuleSyntaxAndAssets() {
    console.log("\n[4] Built bundle + portal asset sanity");
    const bundleSrc = await readFile(outFile, "utf8");
    check("bundle contains portal module + new module code", bundleSrc.includes("REZA PANEL") && bundleSrc.includes("buildSubscriptionUserinfo") && bundleSrc.includes("renderSetupGuidePage"));
    check("bundle size reasonable (< 1.5 MB)", bundleSrc.length < 1.5 * 1024 * 1024, bundleSrc.length);
}

try {
    await testSeededPortalAndNegotiation();
    await testMissingDbBinding();
    await testBrokenD1AndWeirdUsers();
    await testModuleSyntaxAndAssets();
    await testDashboardRedesign();
} catch (e) {
    failed++;
    failures.push("UNCAUGHT: " + (e && e.stack || e));
    console.error("UNCAUGHT TEST ERROR:", e);
} finally {
    globalThis.fetch = realFetch;
    await rm(work, { recursive: true, force: true });
}

console.log("\n==== SUMMARY ====");
console.log("passed: " + passed + ", failed: " + failed);
if (failed) {
    console.log("Failures:");
    failures.forEach((f) => console.log(" - " + f));
    process.exit(1);
}
console.log("All checks passed.");
