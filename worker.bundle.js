// src/config.js
var CURRENT_VERSION = "3.1.0";
var REZA_BRAND = {
  name: "Reza Panel",
  upper: "REZA PANEL",
  channelUrl: "https://t.me/Reza_S86",
  channelLabel: "t.me/Reza_S86"
};
var getAlpha = () => String.fromCharCode(118, 108, 101, 115, 115);
var getBeta = () => String.fromCharCode(116, 114, 111, 106, 97, 110);
var getGamma = () => String.fromCharCode(99, 108, 97, 115, 104);
var REQ_BYTES_EST = 1073741824 / 6e3;
var SYSTEM_DEFAULTS = {
  name: "",
  apiRoute: "sync",
  maintenanceHost: "https://www.ubuntu.com, https://www.docker.com",
  backupRelay: "",
  customRelay: "",
  masterKey: "admin",
  metricNode: "time.is",
  cleanIps: "",
  slaveNodes: "",
  deviceId: "",
  mode: "alpha",
  agent: "chrome",
  socketPorts: "443",
  customDns: "https://cloudflare-dns.com/dns-query",
  resolveIp: "1.1.1.1",
  cascade: "",
  enableOpt1: false,
  enableOpt2: false,
  tgToken: "",
  tgChatId: "",
  tgAdminId: "",
  cfAccountId: "",
  cfApiToken: "",
  cfWorkerName: "",
  isPaused: false,
  silentAlerts: false,
  githubRepo: "reza1reza2r/reza-nahan",
  nameStrategy: "default",
  namePrefix: "Core",
  tgBotLang: "fa",
  users: [],
  subUserAgent: "",
  customPanelUrl: "",
  limitTotalReq: 0,
  expiryMs: 0,
  linkedPanels: [],
  hubPanelUrl: "",
  syncApiKey: "",
  panelApiKeys: [],
  nat64Prefix: "",
  enableDirectConfigs: false,
  customRouting: "",
  upstreamUri: "",
  autoUpdate: false,
  autoUpdateFormat: "encoded",
  fakeConfigs: [
    { name: "\u{1F4CA} {usage}", enabled: true },
    { name: "\u{1F4C5} {expiry}", enabled: true }
  ],
  maintenanceMode: false,
  allowRemoteDeploy: true,
  autoPruneRelays: true
};
var state = {
  sysConfig: { ...SYSTEM_DEFAULTS },
  isolateStartTime: 0,
  activeConnections: 0,
  INFLIGHT_HTTP: 0,
  OPEN_WS: 0,
  uuidUsage: /* @__PURE__ */ new Map(),
  activeConns: /* @__PURE__ */ new Map(),
  activeDeviceId: "",
  configRegistry: /* @__PURE__ */ new Map(),
  trojanHashCache: /* @__PURE__ */ new Map(),
  sysUsageCache: { users: {} },
  lastSysUsageSync: 0,
  sysConfigCacheTime: 0,
  sysUsageCacheTime: 0,
  backupIpCache: null,
  backupIpCacheTime: 0,
  lastRelaySweep: 0
};
var CACHE_TTL_CONFIG = 1e4;
var CACHE_TTL_USAGE = 1e4;
var CACHE_TTL_BACKUP_IP = 3e4;
var TCP_OPEN_TIMEOUT_MS = 5e3;
var TCP_WRITE_TIMEOUT_MS = 5e3;
var UPSTREAM_WRITE_TIMEOUT_MS = 15e3;
var NAHAN_RUNNER_LEASE_TTL_MS = 12e4;
var UPSTREAM_QUEUE_MAX_BYTES = 4 * 1024 * 1024;
var UPSTREAM_QUEUE_MAX_ITEMS = 256;
function breakerLevel() {
  try {
    if (state.INFLIGHT_HTTP > 200 || state.OPEN_WS > 400) return 2;
    if (state.INFLIGHT_HTTP > 100 || state.OPEN_WS > 200) return 1;
  } catch (e) {
  }
  return 0;
}
function sleepMs(ms) {
  return new Promise((res) => setTimeout(res, ms));
}
function withTimeout(promise, ms, label) {
  let timer = null;
  const gate = new Promise((_, rej) => {
    timer = setTimeout(() => {
      try {
        rej(new Error(label || "timeout"));
      } catch (e) {
      }
    }, ms);
  });
  return Promise.race([promise, gate]).finally(() => {
    try {
      if (timer) clearTimeout(timer);
    } catch (e) {
    }
  });
}
async function withDeadline(promise, timeoutMs, onTimeout, label = "operation") {
  let timer = null;
  let settled = false;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      if (settled) return;
      try {
        if (typeof onTimeout === "function") onTimeout();
      } catch (e) {
      }
      reject(new Error(`${label}-timeout`));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    settled = true;
    if (timer) {
      try {
        clearTimeout(timer);
      } catch (e) {
      }
    }
  }
}
async function fetchT(url, init = {}, timeoutMs = 1e4) {
  const timeout = Math.max(1, Number(timeoutMs) || 1e4);
  let controller = null;
  let timer = null;
  let callerSignal = null;
  let onCallerAbort = null;
  try {
    if (typeof AbortController !== "undefined") {
      controller = new AbortController();
      callerSignal = init && init.signal ? init.signal : null;
      if (callerSignal) {
        if (callerSignal.aborted) controller.abort(callerSignal.reason);
        else {
          onCallerAbort = () => {
            try {
              controller.abort(callerSignal.reason);
            } catch (e) {
            }
          };
          try {
            callerSignal.addEventListener("abort", onCallerAbort, { once: true });
          } catch (e) {
          }
        }
      }
      timer = setTimeout(() => {
        try {
          controller.abort();
        } catch (e) {
        }
      }, timeout);
      return await fetch(url, { ...init, signal: controller.signal });
    }
    return await fetch(url, { ...init });
  } finally {
    if (timer) {
      try {
        clearTimeout(timer);
      } catch (e) {
      }
    }
    if (callerSignal && onCallerAbort) {
      try {
        callerSignal.removeEventListener("abort", onCallerAbort);
      } catch (e) {
      }
    }
  }
}
function usageTotalBytes(u) {
  try {
    if (!u) return 0;
    if (typeof u.bytes === "number" && u.bytes >= 0) return Math.floor(u.bytes);
    return Math.floor((u.reqs || 0) * REQ_BYTES_EST);
  } catch (e) {
    return 0;
  }
}
function usageDailyBytes(u, today) {
  try {
    if (!u) return 0;
    const day = today || (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    if ((u.lastDay || "") !== day) return 0;
    if (typeof u.dBytes === "number" && u.dBytes >= 0) return Math.floor(u.dBytes);
    return Math.floor((u.dReqs || 0) * REQ_BYTES_EST);
  } catch (e) {
    return 0;
  }
}
function limitReqToBytes(limitReq) {
  try {
    return limitReq ? Math.floor(limitReq * REQ_BYTES_EST) : 0;
  } catch (e) {
    return 0;
  }
}
function getTransportParams(port) {
  return ["80", "8080", "8880", "2052", "2082", "2086", "2095"].includes(port.toString()) ? "none" : "tls";
}

// src/crypto.js
var safeBtoa = (str) => {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  } catch (e) {
    return btoa(str);
  }
};
function sha224Hex(m) {
  const msg = new TextEncoder().encode(m);
  const K = [
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ];
  let H = [
    3238371032,
    914150663,
    812702999,
    4144912697,
    4290775857,
    1750603025,
    1694076839,
    3204075428
  ];
  const words = [];
  const n = Math.ceil((msg.length + 9) / 64) * 16;
  for (let i = 0; i < n; i++) words[i] = 0;
  for (let i = 0; i < msg.length; i++) words[i >> 2] |= msg[i] << 24 - i % 4 * 8;
  words[msg.length >> 2] |= 128 << 24 - msg.length % 4 * 8;
  words[n - 1] = msg.length * 8;
  const W = [];
  for (let i = 0; i < n; i += 16) {
    let [a, b, c, d, e, f, g, h] = H;
    for (let j = 0; j < 64; j++) {
      if (j < 16) W[j] = words[i + j];
      else {
        let w15 = W[j - 15], w2 = W[j - 2];
        let s0 = (w15 >>> 7 | w15 << 25) ^ (w15 >>> 18 | w15 << 14) ^ w15 >>> 3;
        let s1 = (w2 >>> 17 | w2 << 15) ^ (w2 >>> 19 | w2 << 13) ^ w2 >>> 10;
        W[j] = W[j - 16] + s0 + W[j - 7] + s1 >>> 0;
      }
      let S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
      let ch = e & f ^ ~e & g;
      let temp1 = h + S1 + ch + K[j] + W[j] >>> 0;
      let S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
      let maj = a & b ^ a & c ^ b & c;
      let temp2 = S0 + maj >>> 0;
      h = g;
      g = f;
      f = e;
      e = d + temp1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = temp1 + temp2 >>> 0;
    }
    H[0] = H[0] + a >>> 0;
    H[1] = H[1] + b >>> 0;
    H[2] = H[2] + c >>> 0;
    H[3] = H[3] + d >>> 0;
    H[4] = H[4] + e >>> 0;
    H[5] = H[5] + f >>> 0;
    H[6] = H[6] + g >>> 0;
    H[7] = H[7] + h >>> 0;
  }
  return H.slice(0, 7).map((v) => v.toString(16).padStart(8, "0")).join("");
}
function getTrojanHash(uuid) {
  if (state.trojanHashCache.has(uuid)) return state.trojanHashCache.get(uuid);
  const hash = sha224Hex(uuid);
  state.trojanHashCache.set(uuid, hash);
  return hash;
}
function registerConfigEntry(uuid, userId, relayIp) {
  const entry = { userId, relayIp: relayIp || "" };
  state.configRegistry.set(uuid.replace(/-/g, "").toLowerCase(), entry);
  const hashKey = getTrojanHash(uuid);
  state.configRegistry.set(hashKey, entry);
}
function lookupConfigEntry(uuidHex) {
  return state.configRegistry.get(uuidHex.toLowerCase()) || null;
}
function generateConfigUuid(originalUuid, relayIpIndex) {
  const cleanUuid = originalUuid.replace(/-/g, "").toLowerCase();
  const userPart = cleanUuid.substring(0, 24);
  const relayPart = relayIpIndex.toString(16).padStart(8, "0");
  const fullHex = userPart + relayPart;
  return `${fullHex.substring(0, 8)}-${fullHex.substring(8, 12)}-${fullHex.substring(12, 16)}-${fullHex.substring(16, 20)}-${fullHex.substring(20, 32)}`;
}
function decodeConfigUuid(uuid) {
  const cleanUuid = uuid.replace(/-/g, "").toLowerCase();
  if (cleanUuid.length !== 32) return null;
  const userFingerprint = cleanUuid.substring(0, 24);
  const relayIpIndex = parseInt(cleanUuid.substring(24, 32), 16);
  return { userFingerprint, relayIpIndex };
}
function generateHardwareId(seed) {
  const h20 = Array.from(new TextEncoder().encode(seed)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 20).padEnd(20, "0");
  return `${h20.slice(0, 8)}-0000-4000-8000-${h20.slice(-12)}`;
}
function generateApiKey(name) {
  const id = crypto.randomUUID();
  const key = `nahan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return {
    id,
    name: name || "Unnamed Key",
    key,
    createdAt: Date.now(),
    lastUsed: null
  };
}

// src/db.js
var initializedDbs = /* @__PURE__ */ new WeakSet();
async function d1Init(env) {
  try {
    if (!env || !env.IOT_DB) return;
    let db = null;
    try {
      db = env.IOT_DB;
    } catch (e) {
      return;
    }
    if (!db || initializedDbs.has(db)) return;
    try {
      if (typeof db.prepare === "function") {
        await db.prepare(
          "CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT)"
        ).run();
      }
    } catch (e) {
    }
    try {
      initializedDbs.add(db);
    } catch (e) {
    }
    try {
      env.IOT_DB_INITIALIZED = true;
    } catch (e) {
    }
  } catch (e) {
  }
}
async function d1Get(env, key) {
  if (!env || !env.IOT_DB) return null;
  await d1Init(env);
  try {
    const { results } = await env.IOT_DB.prepare(
      "SELECT value FROM kv_store WHERE key = ?"
    ).bind(key).all();
    if (results && results.length > 0) return results[0].value;
  } catch (e) {
  }
  return null;
}
async function d1Put(env, key, value) {
  if (!env || !env.IOT_DB) return;
  await d1Init(env);
  try {
    await env.IOT_DB.prepare(
      "INSERT INTO kv_store (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"
    ).bind(key, value).run();
  } catch (e) {
  }
}
async function cachedD1Put(env, key, value) {
  await d1Put(env, key, value);
  if (key === "sys_config") state.sysConfigCacheTime = 0;
  else if (key === "sys_usage") state.sysUsageCacheTime = 0;
  else if (key === "backup_ip") state.backupIpCacheTime = 0;
}
async function d1PutStrict(env, key, value) {
  if (!env || !env.IOT_DB) throw new Error("d1-unavailable");
  await d1Init(env);
  await env.IOT_DB.prepare(
    "INSERT INTO kv_store (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"
  ).bind(key, value).run();
}
async function acquireNahanRunnerLock(env, jobKey, intervalMs, lockGroup = "nahan-relay") {
  const physicalKey = "nahan_lock:" + String(lockGroup || "nahan-relay");
  const scheduleKey = "nahan_runner_last_" + String(jobKey || "job");
  let lease = null;
  try {
    if (!env || !env.IOT_DB) return null;
    const now = Date.now();
    const until = now + NAHAN_RUNNER_LEASE_TTL_MS;
    try {
      const r = await env.IOT_DB.prepare(
        "UPDATE kv_store SET value=? WHERE key=? AND CAST(value AS INTEGER)<?"
      ).bind(String(until), physicalKey, now).run();
      if (r && r.meta && r.meta.changes > 0)
        lease = { lockKey: physicalKey, until, scheduleKey };
    } catch (e) {
    }
    if (!lease) {
      try {
        const r = await env.IOT_DB.prepare(
          "INSERT OR IGNORE INTO kv_store(key,value) VALUES(?,?)"
        ).bind(physicalKey, String(until)).run();
        if (r && r.meta && r.meta.changes > 0)
          lease = { lockKey: physicalKey, until, scheduleKey };
      } catch (e) {
      }
    }
    if (!lease) return null;
    let lastRun = 0;
    try {
      const row = await env.IOT_DB.prepare(
        "SELECT value FROM kv_store WHERE key=?"
      ).bind(scheduleKey).first();
      lastRun = Number(row && row.value || 0) || 0;
    } catch (e) {
    }
    if (intervalMs > 0 && now - lastRun < intervalMs) {
      await releaseNahanRunnerLock(env, lease);
      return null;
    }
    try {
      await env.IOT_DB.prepare(
        "INSERT INTO kv_store(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"
      ).bind(scheduleKey, String(now)).run();
    } catch (e) {
      await releaseNahanRunnerLock(env, lease);
      return null;
    }
    return lease;
  } catch (e) {
    try {
      if (lease) await releaseNahanRunnerLock(env, lease);
    } catch (_) {
    }
    return null;
  }
}
async function releaseNahanRunnerLock(env, lease) {
  try {
    if (lease && env && env.IOT_DB) {
      await env.IOT_DB.prepare(
        "DELETE FROM kv_store WHERE key=? AND value=?"
      ).bind(lease.lockKey, String(lease.until)).run();
    }
  } catch (e) {
  }
}
function migrateSlaveNodesToLinkedPanels(config) {
  let modified = false;
  if (config && config.slaveNodes && config.slaveNodes.trim().length > 0) {
    if (!config.linkedPanels) config.linkedPanels = [];
    let nodes = config.slaveNodes.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
    let syncKey = config.syncApiKey || "";
    nodes.forEach((node) => {
      let cleanNode = node.replace(/^[a-zA-Z]+:\/\//, "").split("/")[0].split("@").pop().split(":")[0].toLowerCase();
      let exists = config.linkedPanels.some((p) => {
        if (!p || !p.url) return false;
        let cleanUrl = p.url.replace(/^[a-zA-Z]+:\/\//, "").split("/")[0].split("@").pop().split(":")[0].toLowerCase();
        return cleanUrl === cleanNode;
      });
      if (!exists) {
        config.linkedPanels.push({ url: node, apiKey: syncKey });
        modified = true;
      }
    });
    config.slaveNodes = "";
    modified = true;
  }
  return modified;
}
var sysConfigLoading = null;
var sysUsageLoading = null;
var backupIpLoading = null;
async function loadSysConfig(env, ctx = null) {
  if (!env || typeof env !== "object") env = {};
  const now = Date.now();
  if (env.IOT_DB) {
    if (now - state.sysConfigCacheTime > CACHE_TTL_CONFIG) {
      if (!sysConfigLoading) {
        sysConfigLoading = d1Get(env, "sys_config").then((stored) => {
          state.sysConfig = {
            ...SYSTEM_DEFAULTS,
            ...stored ? JSON.parse(stored) : null
          };
          state.sysConfigCacheTime = Date.now();
          if (migrateSlaveNodesToLinkedPanels(state.sysConfig)) {
            const promise = cachedD1Put(
              env,
              "sys_config",
              JSON.stringify(state.sysConfig)
            );
            if (ctx && typeof ctx.waitUntil === "function") {
              ctx.waitUntil(promise.catch(() => {
              }));
            } else {
              promise.catch(() => {
              });
            }
          }
        }).catch(() => {
          state.sysConfig = { ...SYSTEM_DEFAULTS };
          state.sysConfigCacheTime = Date.now();
        }).finally(() => {
          sysConfigLoading = null;
        });
      }
      await sysConfigLoading;
    }
    if (now - state.sysUsageCacheTime > CACHE_TTL_USAGE) {
      if (!sysUsageLoading) {
        sysUsageLoading = d1Get(env, "sys_usage").then((ustored) => {
          if (ustored) state.sysUsageCache = JSON.parse(ustored);
          else state.sysUsageCache = { users: {} };
          state.sysUsageCacheTime = Date.now();
        }).catch(() => {
          state.sysUsageCache = { users: {} };
          state.sysUsageCacheTime = Date.now();
        }).finally(() => {
          sysUsageLoading = null;
        });
      }
      await sysUsageLoading;
    }
  }
  if (now - state.backupIpCacheTime > CACHE_TTL_BACKUP_IP) {
    if (!backupIpLoading) {
      backupIpLoading = (env.IOT_DB ? d1Get(env, "backup_ip") : Promise.resolve(null)).then((val) => {
        state.backupIpCache = val;
        state.backupIpCacheTime = Date.now();
      }).catch(() => {
        state.backupIpCacheTime = Date.now();
      }).finally(() => {
        backupIpLoading = null;
      });
    }
    await backupIpLoading;
  }
  state.sysConfig.customRelay = state.backupIpCache ?? env.RELAY_IP ?? "";
}
async function logActivity(env, type, detail) {
  if (!env || !env.IOT_DB) return;
  try {
    const ts = (/* @__PURE__ */ new Date()).toISOString();
    let logs = [];
    const stored = await d1Get(env, "sys_logs");
    if (stored) logs = JSON.parse(stored);
    logs.unshift({ ts, type, detail });
    if (logs.length > 50) logs = logs.slice(0, 50);
    await d1Put(env, "sys_logs", JSON.stringify(logs));
  } catch (e) {
  }
}
async function handleLogs(request, env, isAuthorizedFn) {
  try {
    if (request.method === "POST") {
      const data = await request.json();
      if (!isAuthorizedFn(request, data)) {
        return new Response(JSON.stringify({ success: false }), {
          status: 401
        });
      }
      let logs = [];
      if (env.IOT_DB) {
        const stored = await d1Get(env, "sys_logs");
        if (stored) logs = JSON.parse(stored);
      }
      return new Response(JSON.stringify({ success: true, logs }), {
        status: 200
      });
    }
    return new Response("OK", { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ success: false }), {
      status: 400
    });
  }
}

// src/relays.js
import { connect } from "cloudflare:sockets";
var RELAY_Q = /* @__PURE__ */ new Map();
var RELAY_QUARANTINE_MS = 15 * 60 * 1e3;
var RELAY_FAIL_STREAK = 5;
var RELAY_TLS_PORTS = /* @__PURE__ */ new Set(["443", "2053", "2083", "2087", "2096", "8443"]);
var PROBE_INTERVAL_MS = 10 * 60 * 1e3;
var PROBE_MAX_PER_ROUND = 6;
var GRAVE_INTERVAL_MS = 30 * 60 * 1e3;
var GRAVE_MAX_PER_ROUND = 3;
var GRAVE_HEALTHY_NEED = 3;
var FLAP_WINDOW_MS = 24 * 60 * 60 * 1e3;
var lastProbeTs = 0;
var lastGraveTs = 0;
var lastHealthSave = 0;
var probeCursor = 0;
var graveCursor = 0;
var RELAY_SNAPSHOT_LOADED = false;
var lastResurrectChanged = false;
var AI_RELAY_Q = /* @__PURE__ */ new Map();
var AI_FAIL_STREAK = 3;
var AI_QUARANTINE_MS = 30 * 60 * 1e3;
var AI_LLM_SUFFIXES = [
  "gemini.google.com",
  "generativelanguage.googleapis.com",
  "ai.google.dev",
  "bard.google.com",
  "openai.com",
  "chatgpt.com",
  "anthropic.com",
  "claude.ai",
  "copilot.microsoft.com",
  "bing.com",
  "meta.ai",
  "x.ai",
  "grok.com",
  "deepseek.com",
  "perplexity.ai",
  "poe.com",
  "character.ai",
  "you.com",
  "mistral.ai",
  "chat.mistral.ai"
];
function relayKeyOf(tok) {
  try {
    let s = String(tok || "").trim();
    if (!s) return null;
    s = s.replace(/^[a-zA-Z]+:\/\//, "");
    if (s.includes("@")) s = s.substring(s.lastIndexOf("@") + 1);
    const hi = s.indexOf("#");
    if (hi !== -1) s = s.substring(0, hi).trim();
    if (!s) return null;
    if (s.charAt(0) === "[") {
      const ci = s.indexOf("]");
      if (ci === -1) return null;
      const host2 = s.substring(1, ci).toLowerCase();
      let port2 = 443;
      if (s.length > ci + 1 && s.charAt(ci + 1) === ":") {
        const p = parseInt(s.substring(ci + 2), 10);
        if (!isNaN(p) && p >= 1 && p <= 65535) port2 = p;
      }
      if (!host2) return null;
      return { host: host2, port: port2, key: host2 + "|" + port2 };
    }
    const firstColon = s.indexOf(":");
    const lastColon = s.lastIndexOf(":");
    if (firstColon !== -1 && firstColon !== lastColon) {
      const host2 = s.toLowerCase();
      if (!host2 || host2.length > 253) return null;
      return { host: host2, port: 443, key: host2 + "|443" };
    }
    let host = s;
    let port = 443;
    if (lastColon !== -1) {
      const tail = s.substring(lastColon + 1).trim();
      if (/^\d+$/.test(tail)) {
        const p = parseInt(tail, 10);
        if (!isNaN(p) && p >= 1 && p <= 65535) {
          host = s.substring(0, lastColon);
          port = p;
        } else return null;
      } else return null;
    }
    host = host.toLowerCase();
    if (!host || host.length > 253) return null;
    if (!/^[a-z0-9.\-]+$/.test(host)) return null;
    return { host, port, key: host + "|" + port };
  } catch (e) {
    return null;
  }
}
function isRelayQuarantined(host, port) {
  try {
    const e = RELAY_Q.get(String(host || "").toLowerCase() + "|" + (port || 443));
    if (!e || !e.until) return false;
    if (Date.now() > e.until) {
      RELAY_Q.delete(String(host || "").toLowerCase() + "|" + (port || 443));
      return false;
    }
    return true;
  } catch (err) {
    return false;
  }
}
function recordRelaySuccess(host, port, full) {
  try {
    const k = String(host || "").toLowerCase() + "|" + (port || 443);
    const e = RELAY_Q.get(k);
    if (!e) return;
    e.fail = 0;
    if (full) {
      e.probeFail = 0;
      e.until = 0;
      if (!e.fail && !e.probeFail) RELAY_Q.delete(k);
    }
  } catch (err) {
  }
}
function recordRelayFailure(host, port) {
  try {
    const k = String(host || "").toLowerCase() + "|" + (port || 443);
    let e = RELAY_Q.get(k);
    if (!e) {
      e = { fail: 0, until: 0, probeFail: 0 };
      RELAY_Q.set(k, e);
    }
    e.fail = (e.fail || 0) + 1;
    if (e.fail >= RELAY_FAIL_STREAK) {
      e.until = Date.now() + RELAY_QUARANTINE_MS;
    }
    if (RELAY_Q.size > 2e3) RELAY_Q.clear();
  } catch (err) {
  }
}
function isAiQuarantined(host, port) {
  try {
    const k = String(host || "").toLowerCase() + "|" + (port || 443);
    const e = AI_RELAY_Q.get(k);
    if (!e) return false;
    if (e.until) {
      if (Date.now() < e.until) return true;
      try {
        AI_RELAY_Q.delete(k);
      } catch (err) {
      }
      return false;
    }
    return false;
  } catch (err) {
    return false;
  }
}
function recordAiFailure(host, port) {
  try {
    const k = String(host || "").toLowerCase() + "|" + (port || 443);
    const now = Date.now();
    const e = AI_RELAY_Q.get(k) || { fail: 0, until: 0 };
    if (e.until && now < e.until) return;
    e.fail++;
    if (e.fail >= AI_FAIL_STREAK) {
      e.until = now + AI_QUARANTINE_MS;
      e.fail = 0;
    }
    AI_RELAY_Q.set(k, e);
    if (AI_RELAY_Q.size > 2e3) AI_RELAY_Q.clear();
  } catch (err) {
  }
}
function recordAiSuccess(host, port) {
  try {
    AI_RELAY_Q.delete(String(host || "").toLowerCase() + "|" + (port || 443));
  } catch (err) {
  }
}
function filterAiQuarantinedTokens(list) {
  try {
    return (list || []).filter((t) => {
      const rk = relayKeyOf(t);
      if (!rk) return true;
      return !isAiQuarantined(rk.host, rk.port);
    });
  } catch (e) {
    return [];
  }
}
function filterQuarantinedRelays(list) {
  try {
    return (list || []).filter((t) => {
      const rk = relayKeyOf(t);
      if (!rk) return true;
      return !isRelayQuarantined(rk.host, rk.port);
    });
  } catch (e) {
    return [];
  }
}
function isAiDomain(d) {
  try {
    const v = String(d || "").toLowerCase().replace(/\.$/, "").trim();
    if (!v || v.length > 253) return false;
    for (const sfx of AI_LLM_SUFFIXES) {
      if (v === sfx || v.endsWith("." + sfx)) return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}
function sniffSniFromHello(data) {
  try {
    const raw = data instanceof Uint8Array ? data : new Uint8Array(data || []);
    if (!raw || raw.byteLength <= 43) return null;
    if (raw[0] !== 22 || raw[5] !== 1) return null;
    let pos = 43;
    if (pos + 1 > raw.byteLength) return null;
    const sessionIdLen = raw[pos];
    pos += 1 + sessionIdLen;
    if (pos + 2 > raw.byteLength) return null;
    const cipherSuitesLen = raw[pos] << 8 | raw[pos + 1];
    pos += 2 + cipherSuitesLen;
    if (pos + 1 > raw.byteLength) return null;
    const compMethodsLen = raw[pos];
    pos += 1 + compMethodsLen;
    if (pos + 2 > raw.byteLength) return null;
    const extensionsLen = raw[pos] << 8 | raw[pos + 1];
    pos += 2;
    const endPos = Math.min(pos + extensionsLen, raw.byteLength);
    while (pos + 4 <= endPos) {
      const extType = raw[pos] << 8 | raw[pos + 1];
      const extLen = raw[pos + 2] << 8 | raw[pos + 3];
      pos += 4;
      if (extType === 0) {
        if (pos + 2 > raw.byteLength) return null;
        const sniPos = pos + 2;
        if (raw[sniPos] === 0) {
          if (sniPos + 3 > raw.byteLength) return null;
          const sniLen = raw[sniPos + 1] << 8 | raw[sniPos + 2];
          if (sniLen <= 0 || sniLen > 253) return null;
          if (sniPos + 3 + sniLen > raw.byteLength) return null;
          try {
            return new TextDecoder().decode(raw.slice(sniPos + 3, sniPos + 3 + sniLen));
          } catch (e) {
            return null;
          }
        }
        return null;
      }
      pos += extLen;
    }
    return null;
  } catch (e) {
    return null;
  }
}
function relayAiFlag(tok) {
  try {
    const s = String(tok || "");
    const hi = s.indexOf("#");
    if (hi === -1) return false;
    const toks = s.slice(hi + 1).split(/[\s,;]+/);
    for (const t of toks) {
      if (String(t).toLowerCase() === "ai") return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}
function orderAiFirstTokens(pips) {
  try {
    const list = Array.isArray(pips) ? pips : [];
    const ai = [];
    const rest = [];
    for (const t of list) {
      if (relayAiFlag(t)) ai.push(t);
      else rest.push(t);
    }
    if (ai.length === 0) return { list, moved: false };
    return { list: ai.concat(rest), moved: true };
  } catch (e) {
    return { list: [], moved: false };
  }
}
function buildProbeHello(sni) {
  try {
    const sn = new TextEncoder().encode(String(sni || "cloudflare-dns.com")).slice(0, 64);
    const rnd = new Uint8Array(32);
    try {
      crypto.getRandomValues(rnd);
    } catch (e) {
    }
    const body = [3, 3];
    for (let i = 0; i < 32; i++) body.push(rnd[i]);
    body.push(0);
    const cs = [192, 43, 192, 47, 204, 168, 192, 19];
    body.push(cs.length >> 8 & 255, cs.length & 255);
    for (const b of cs) body.push(b);
    body.push(1, 0);
    const ext = [0, 0];
    const namePart = [0, sn.length >> 8 & 255, sn.length & 255];
    for (let i = 0; i < sn.length; i++) namePart.push(sn[i]);
    const entry = [namePart.length >> 8 & 255, namePart.length & 255].concat(namePart);
    const extBlock = [entry.length >> 8 & 255, entry.length & 255].concat(entry);
    for (const b of extBlock) ext.push(b);
    const extraExts = [
      0,
      10,
      0,
      6,
      0,
      4,
      0,
      29,
      0,
      23,
      0,
      11,
      0,
      2,
      1,
      0,
      0,
      13,
      0,
      8,
      0,
      6,
      4,
      3,
      8,
      4,
      4,
      1
    ];
    for (const b of extraExts) ext.push(b);
    body.push(ext.length >> 8 & 255, ext.length & 255);
    for (const b of ext) body.push(b);
    const out = [22, 3, 1, 0, 0, 1, 0, 0, 0];
    out[3] = body.length + 4 >> 8 & 255;
    out[4] = body.length + 4 & 255;
    out[6] = body.length >> 16 & 255;
    out[7] = body.length >> 8 & 255;
    out[8] = body.length & 255;
    return new Uint8Array(out.concat(body));
  } catch (e) {
    return null;
  }
}
async function probeRelayOnce(host, port, timeoutMs) {
  let sock = null;
  const PM = timeoutMs > 0 ? timeoutMs : 4e3;
  try {
    const probePort = port || 443;
    sock = connect({ hostname: host, port: probePort });
    try {
      if (sock.closed && typeof sock.closed.catch === "function") sock.closed.catch(() => {
      });
    } catch (e) {
    }
    await withTimeout(sock.opened, PM, "probe-timeout");
    if (!RELAY_TLS_PORTS.has(String(probePort))) return true;
    const hello = buildProbeHello("cloudflare-dns.com");
    if (!hello) return false;
    const writer = sock.writable.getWriter();
    try {
      await withDeadline(writer.write(hello), PM, () => sock.close(), "probe-write");
    } finally {
      try {
        writer.releaseLock();
      } catch (e) {
      }
    }
    const reader = sock.readable.getReader();
    try {
      const res = await withTimeout(reader.read(), PM, "probe-timeout");
      if (!res || res.done || !res.value) return false;
      const b = new Uint8Array(res.value);
      return b.length >= 2 && b[0] === 22 && b[1] === 3;
    } finally {
      try {
        const c = reader.cancel();
        if (c && typeof c.catch === "function") c.catch(() => {
        });
      } catch (e) {
      }
      try {
        reader.releaseLock();
      } catch (e) {
      }
    }
  } catch (e) {
    return false;
  } finally {
    try {
      if (sock) sock.close();
    } catch (e) {
    }
  }
}
async function probeRelayVerdict(host, port) {
  try {
    if (await probeRelayOnce(host, port, 4e3)) return true;
  } catch (e) {
  }
  try {
    return await probeRelayOnce(host, port, 7e3);
  } catch (e) {
    return false;
  }
}
function collectRelayInventory() {
  const out = /* @__PURE__ */ new Map();
  const addRaw = (raw) => {
    try {
      String(raw || "").split(/[\r\n,;]+/).forEach((t) => {
        const rk = relayKeyOf(t);
        if (rk && !out.has(rk.key)) out.set(rk.key, { host: rk.host, port: rk.port });
      });
    } catch (e) {
    }
  };
  try {
    addRaw(state.sysConfig.backupRelay);
    addRaw(state.sysConfig.customRelay);
    (state.sysConfig.users || []).forEach((u) => {
      try {
        addRaw(u.proxyIp);
      } catch (e) {
      }
    });
  } catch (e) {
  }
  return Array.from(out.values());
}
function pruneAutomationOff() {
  try {
    const v = state.sysConfig.autoPruneRelays;
    if (v === void 0 || v === null) return false;
    const s = String(v).trim().toLowerCase();
    return s === "0" || s === "off" || s === "no" || s === "false";
  } catch (e) {
    return false;
  }
}
async function loadRelayHealthSnapshot(env) {
  try {
    if (RELAY_SNAPSHOT_LOADED) return;
    if (RELAY_Q.size > 0) {
      RELAY_SNAPSHOT_LOADED = true;
      return;
    }
    const raw = await d1Get(env, "relay_health");
    if (!raw) return;
    const snap = JSON.parse(raw);
    const now = Date.now();
    const q = snap.q || {};
    for (const k of Object.keys(q)) {
      if (q[k] && q[k] > now && RELAY_Q.size < 2e3)
        RELAY_Q.set(k, { fail: 0, until: q[k], probeFail: 0 });
    }
    RELAY_SNAPSHOT_LOADED = true;
  } catch (e) {
  }
}
async function saveRelayHealthSnapshot(env) {
  try {
    if (Date.now() - lastHealthSave < PROBE_INTERVAL_MS) return;
    lastHealthSave = Date.now();
    const q = {};
    let active = 0;
    for (const [k, v] of RELAY_Q.entries()) {
      if (v && v.until && v.until > Date.now()) {
        q[k] = v.until;
        active++;
      }
    }
    if (active > 0) {
      const entries = Object.entries(q).sort((a, b) => a[1] - b[1]);
      let payload = JSON.stringify({ q });
      while (payload.length > 8e3 && entries.length > 0) {
        delete q[entries.shift()[0]];
        payload = JSON.stringify({ q });
      }
      await d1Put(env, "relay_health", payload);
    }
  } catch (e) {
  }
}
function relayHealthSnapshot() {
  const out = { quarantined: [], graveyard: [], aiQuarantine: [] };
  try {
    const now = Date.now();
    for (const [k, e] of RELAY_Q) {
      if (e && e.until && e.until > now) out.quarantined.push(k);
    }
  } catch (e) {
  }
  try {
    for (const [k, e] of AI_RELAY_Q) {
      if (e && e.until && Date.now() < e.until) out.aiQuarantine.push(k);
    }
  } catch (e) {
  }
  return out;
}
async function relayHealthSnapshotAsync(env) {
  const out = relayHealthSnapshot();
  try {
    if (env && env.IOT_DB) {
      const g = JSON.parse(await d1Get(env, "relay_graveyard") || "{}");
      for (const [k, e] of Object.entries(g || {})) {
        out.graveyard.push({
          key: k,
          streak: e && e.healthyStreak || 0,
          unstable: !!(e && e.unstable),
          lists: e && e.lists && e.lists.length || 0
        });
      }
    }
  } catch (e) {
  }
  return out;
}
async function probeDeadRelays(env) {
  try {
    if (pruneAutomationOff()) return;
    if (!env || !env.IOT_DB) return;
    await loadRelayHealthSnapshot(env);
    const lease = await acquireNahanRunnerLock(env, "dead_relays", PROBE_INTERVAL_MS);
    if (!lease) return;
    try {
      const now = Date.now();
      if (now - lastProbeTs < PROBE_INTERVAL_MS) return;
      lastProbeTs = now;
      const inv = collectRelayInventory();
      if (inv.length === 0) return;
      let cap = PROBE_MAX_PER_ROUND;
      if (breakerLevel() >= 1) cap = Math.max(1, Math.floor(cap / 2));
      const targets = [];
      for (let i = 0; i < cap && i < inv.length; i++) {
        targets.push(inv[(probeCursor + i) % inv.length]);
      }
      probeCursor = (probeCursor + cap) % inv.length;
      await Promise.all(
        targets.map(async (r) => {
          const ok = await probeRelayVerdict(r.host, r.port);
          if (ok) recordRelaySuccess(r.host, r.port, true);
          else recordRelayFailure(r.host, r.port);
        })
      );
      await saveRelayHealthSnapshot(env);
    } finally {
      await releaseNahanRunnerLock(env, lease);
    }
  } catch (e) {
  }
}
async function resurrectRelay(env, key, entry) {
  lastResurrectChanged = false;
  try {
    const host = String(entry.host || "").toLowerCase();
    if (!host) return false;
    const port = entry.port || 443;
    let token = host + (port && port !== 443 ? ":" + port : "");
    if (entry.ai === true) token += "#AI";
    const addToken = (raw) => {
      const parts = String(raw || "").split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
      for (const t of parts) {
        const rk = relayKeyOf(t);
        if (rk && rk.key === key) return String(raw || "");
      }
      return (raw && String(raw).trim() ? String(raw).replace(/,+$/, "") + "," : "") + token;
    };
    let restoreChanged = false;
    for (const l of entry.lists || []) {
      if (l === "global:backupRelay") {
        const after = addToken(state.sysConfig.backupRelay);
        if (after !== state.sysConfig.backupRelay) {
          state.sysConfig.backupRelay = after;
          restoreChanged = true;
        }
      } else if (l === "global:customRelay") {
        const after = addToken(state.sysConfig.customRelay);
        if (after !== state.sysConfig.customRelay) {
          state.sysConfig.customRelay = after;
          restoreChanged = true;
        }
      } else if (l.startsWith("user:")) {
        const nm = l.slice(5);
        const u = (state.sysConfig.users || []).find((x) => x && (x.name === nm || x.id === nm));
        if (u) {
          const after = addToken(u.proxyIp);
          if (after !== u.proxyIp) {
            u.proxyIp = after;
            restoreChanged = true;
          }
        }
      }
    }
    if (!restoreChanged) return true;
    await d1PutStrict(env, "sys_config", JSON.stringify(state.sysConfig));
    lastResurrectChanged = true;
    return true;
  } catch (e) {
    return false;
  }
}
async function probeGraveyard(env) {
  try {
    if (pruneAutomationOff()) return;
    if (!env || !env.IOT_DB) return;
    const runnerLease = await acquireNahanRunnerLock(env, "graveyard", GRAVE_INTERVAL_MS);
    if (!runnerLease) return;
    try {
      const now = Date.now();
      if (now - lastGraveTs < GRAVE_INTERVAL_MS) return;
      lastGraveTs = now;
      let g = {};
      try {
        g = JSON.parse(await d1Get(env, "relay_graveyard") || "{}");
      } catch (e) {
        return;
      }
      const keys = Object.keys(g).slice(0, 200);
      keys.sort((a, b) => (g[a] && g[a].buriedAt || 0) - (g[b] && g[b].buriedAt || 0));
      if (keys.length === 0) return;
      let graveCap = GRAVE_MAX_PER_ROUND;
      if (breakerLevel() >= 1) graveCap = Math.max(1, Math.floor(graveCap / 2));
      const targets = [];
      for (let i = 0; i < graveCap && i < keys.length; i++) {
        targets.push(keys[(graveCursor + i) % keys.length]);
      }
      graveCursor = (graveCursor + graveCap) % keys.length;
      let dirty = false;
      for (const k of targets) {
        const entry = g[k];
        if (!entry || !entry.host) {
          delete g[k];
          dirty = true;
          continue;
        }
        const ok = await probeRelayVerdict(entry.host, entry.port || 443);
        if (ok) {
          entry.healthyStreak = (entry.healthyStreak || 0) + 1;
          if (entry.healthyStreak >= GRAVE_HEALTHY_NEED) {
            const okR = await resurrectRelay(env, k, entry);
            if (okR) {
              recordRelaySuccess(entry.host, entry.port || 443, true);
              delete g[k];
            }
          }
          dirty = true;
        } else {
          entry.healthyStreak = 0;
          dirty = true;
        }
      }
      if (dirty) await d1Put(env, "relay_graveyard", JSON.stringify(g));
    } finally {
      await releaseNahanRunnerLock(env, runnerLease);
    }
  } catch (e) {
  }
}

// src/tunnel.js
import { connect as connect2 } from "cloudflare:sockets";

// src/subs/geo.js
var ipGeoCache = /* @__PURE__ */ new Map();
async function preloadIpFlags(cleanIpsList, proxyIpsList) {
  const uniqueIps = /* @__PURE__ */ new Set([...cleanIpsList, ...proxyIpsList]);
  const uncached = Array.from(uniqueIps).filter((ip) => ip && !ipGeoCache.has(ip));
  for (let i = 0; i < uncached.length; i += 100) {
    const batch = uncached.slice(i, i + 100);
    const queries = batch.map((ip) => {
      const clean = ip.split(":")[0].replace(/[\[\]]/g, "").split("#")[0].trim();
      return { query: clean, fields: "status,country,countryCode,city,isp,org" };
    });
    try {
      const res = await fetchT("http://ip-api.com/batch?fields=status,country,countryCode,city,isp,org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(queries)
      });
      const results = await res.json();
      batch.forEach((ip, idx) => {
        const data = results[idx];
        if (data && data.status === "success") {
          const codePoints = data.countryCode.toUpperCase().split("").map((char) => 127397 + char.charCodeAt());
          ipGeoCache.set(ip, {
            flag: String.fromCodePoint(...codePoints),
            country: data.country || "Unknown",
            countryCode: data.countryCode || "",
            city: data.city || "",
            isp: data.isp || data.org || ""
          });
        } else {
          ipGeoCache.set(ip, { flag: "\u{1F310}", country: "Unknown", countryCode: "", city: "", isp: "" });
        }
      });
    } catch (e) {
      batch.forEach((ip) => {
        if (!ipGeoCache.has(ip)) {
          ipGeoCache.set(ip, { flag: "\u{1F310}", country: "Unknown", countryCode: "", city: "", isp: "" });
        }
      });
    }
    if (ipGeoCache.size > 5e3) ipGeoCache.clear();
  }
}
function getGeoInfo(ip) {
  if (!ip) return { flag: "\u{1F310}", country: "Unknown", countryCode: "", city: "", isp: "" };
  const clean = ip.split(":")[0].replace(/[\[\]]/g, "").split("#")[0].trim();
  return ipGeoCache.get(ip) || ipGeoCache.get(clean) || { flag: "\u{1F310}", country: "Unknown", countryCode: "", city: "", isp: "" };
}

// src/subs/transformers.js
function getAllProfiles(targetSub = null) {
  let list = [{ id: state.activeDeviceId, name: "Default" }];
  if (state.sysConfig.users && state.sysConfig.users.length > 0) {
    const now = Date.now();
    state.sysConfig.users.forEach((u) => {
      let skip = false;
      if (u.expiryMs && now > u.expiryMs) skip = true;
      if (u.isPaused) skip = true;
      const uIdClean = u.id.replace(/-/g, "").toLowerCase();
      const sysU = state.sysUsageCache?.users?.[uIdClean];
      if (u.limitTotalReq && sysU && sysU.reqs >= u.limitTotalReq) skip = true;
      if (u.limitDailyReq && sysU && sysU.lastDay === (/* @__PURE__ */ new Date()).toISOString().split("T")[0] && sysU.dReqs >= u.limitDailyReq) {
        skip = true;
      }
      if (!skip) {
        list.push({
          id: u.id,
          name: u.name,
          proxyIp: u.proxyIp,
          cleanIp: u.cleanIp || null,
          userMode: u.userMode || null,
          userPorts: u.userPorts || null,
          maxConfigs: u.maxConfigs || null,
          proxyIpGeo: u.proxyIpGeo || null,
          userNodes: u.userNodes || null,
          nat64: u.nat64 || null,
          connLimit: u.connLimit || null,
          userPanelUrl: u.userPanelUrl || null,
          segMode: u.segMode,
          segPackets: u.segPackets,
          segLengths: u.segLengths,
          segDelays: u.segDelays,
          segMaxSplit: u.segMaxSplit,
          segManual: u.segManual,
          tlsMask: u.tlsMask
        });
        registerConfigEntry(u.id, u.id, u.proxyIp || "");
      }
    });
  }
  if (targetSub) {
    const filtered = list.filter((p) => p.name.toLowerCase() === targetSub.toLowerCase() || p.id === targetSub);
    if (filtered.length > 0) return filtered;
  }
  return list;
}
function getSubscriptionStats(targetSub = null) {
  let name = "Default";
  let id = state.activeDeviceId;
  let limitTotalReq = 0;
  let expiryMs = 0;
  const hasMultiUser = state.sysConfig.users && state.sysConfig.users.length > 0;
  if (hasMultiUser && targetSub) {
    const user = state.sysConfig.users.find(
      (u) => u.name.toLowerCase() === targetSub.toLowerCase() || u.id === targetSub
    );
    if (user) {
      name = user.name;
      id = user.id;
      limitTotalReq = user.limitTotalReq || 0;
      expiryMs = user.expiryMs || 0;
    }
  } else if (!hasMultiUser) {
    limitTotalReq = state.sysConfig.limitTotalReq || 0;
    expiryMs = state.sysConfig.expiryMs || 0;
  }
  const idClean = id.replace(/-/g, "").toLowerCase();
  const sysU = state.sysUsageCache?.users?.[idClean] || { reqs: 0, dReqs: 0 };
  const totalBytesUsed = usageTotalBytes(sysU);
  const totalGb = (totalBytesUsed / 1073741824).toFixed(2);
  const limitTotalGb = limitTotalReq ? (limitReqToBytes(limitTotalReq) / 1073741824).toFixed(2) : "Unlimited";
  let expiryDateTxt = "Never Expire";
  let remDaysTxt = "Never Expire";
  if (expiryMs) {
    expiryDateTxt = new Date(expiryMs).toISOString().split("T")[0];
    const remDays = Math.ceil((expiryMs - Date.now()) / (1e3 * 60 * 60 * 24));
    remDaysTxt = remDays >= 0 ? `${remDays} Days Left` : "Expired";
  }
  return {
    usedStr: `Used: ${totalGb} GB / ${limitTotalGb} GB`,
    expiryStr: `Expiry: ${expiryDateTxt} (${remDaysTxt})`
  };
}
function getFakeConfigNames(targetSub = null) {
  const stats = getSubscriptionStats(targetSub);
  const configs = state.sysConfig.fakeConfigs || [
    { name: "\u{1F4CA} {usage}", enabled: true },
    { name: "\u{1F4C5} {expiry}", enabled: true }
  ];
  return configs.filter((f) => f && f.enabled && f.name).map((f) => f.name.replace(/\{usage\}/g, stats.usedStr).replace(/\{expiry\}/g, stats.expiryStr));
}
function getCleanIps(hostName, userCleanIps = null) {
  const rawIps = userCleanIps || state.sysConfig.cleanIps;
  let ips = rawIps ? rawIps.split(/[\r\n,;]+/).map((s) => s.trim().split("#")[0].trim()).filter(Boolean) : [];
  if (ips.length === 0) ips = [hostName.endsWith(".pages.dev") ? state.sysConfig.metricNode : hostName];
  return ips;
}
function getCleanIpsWithNames(hostName, userCleanIps = null) {
  const rawIps = userCleanIps || state.sysConfig.cleanIps;
  let entries = rawIps ? rawIps.split(/[\r\n,;]+/).map((s) => {
    const t = s.trim();
    if (!t) return null;
    const parts = t.split("#");
    const ip = parts[0].trim();
    const name = (parts[1] || "").trim();
    return ip ? { ip, name } : null;
  }).filter(Boolean) : [];
  if (entries.length === 0) {
    entries = [{ ip: hostName.endsWith(".pages.dev") ? state.sysConfig.metricNode : hostName, name: "" }];
  }
  return entries;
}
function linkedPanelHost(p) {
  let raw = p && typeof p === "object" ? p.url || "" : p || "";
  raw = String(raw).trim().replace(/^[a-zA-Z]+:\/\//, "").split("/")[0].split("@").pop();
  if (raw.startsWith("[")) return raw.slice(0, raw.indexOf("]") + 1);
  return raw.split(":")[0];
}
function getGlobalNodeHosts() {
  const hosts = [];
  if (state.sysConfig.slaveNodes) {
    hosts.push(...state.sysConfig.slaveNodes.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean));
  }
  if (Array.isArray(state.sysConfig.linkedPanels)) {
    hosts.push(...state.sysConfig.linkedPanels.map(linkedPanelHost).filter(Boolean));
  }
  return [...new Set(hosts)];
}
function getProfileHostNames(hostName, profile) {
  const primaryHost = profile && profile.userPanelUrl ? profile.userPanelUrl : hostName;
  const names = [];
  if (profile && profile.userNodes && profile.userNodes.trim()) {
    names.push(
      ...profile.userNodes.split(/[\r\n,;]+/).map((s) => linkedPanelHost(s.trim())).filter(Boolean)
    );
  } else {
    names.push(linkedPanelHost(primaryHost));
    names.push(...getGlobalNodeHosts());
  }
  return [...new Set(names)];
}
function getProxyIpsArray(proxyIpString) {
  if (!proxyIpString) return [];
  return proxyIpString.split(/[\r\n,;]+/).map((s) => {
    const trimmed = s.trim();
    if (!trimmed) return "";
    const hostPort = trimmed.split("#")[0].split("@")[0];
    if (hostPort.includes(":") && !hostPort.includes("]")) return hostPort.split(":")[0];
    if (hostPort.startsWith("[") && hostPort.includes("]")) return hostPort.split("]")[0].replace("[", "");
    return hostPort;
  }).filter(Boolean);
}
function ipv4ToNat64(ipv4, prefix) {
  if (!prefix || !ipv4) return null;
  const parts = ipv4.split(".");
  if (parts.length !== 4 || parts.some((p) => isNaN(parseInt(p)))) return null;
  const hex = parts.map((p) => parseInt(p).toString(16).padStart(2, "0")).join("");
  const suffix = hex.match(/.{1,4}/g).join(":");
  return prefix.replace(/\/\d+$/, "").replace(/:$/, "") + "::" + suffix;
}
function getProxyIpsWithNat64(proxyIpString, nat64Prefix) {
  let ips = getProxyIpsArray(proxyIpString);
  if (nat64Prefix) {
    const prefixes = nat64Prefix.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
    const nat64Ips = [];
    prefixes.forEach((prefix) => {
      ips.forEach((ip) => {
        if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ip)) {
          const nat64 = ipv4ToNat64(ip, prefix);
          if (nat64) nat64Ips.push(nat64);
        }
      });
    });
    ips = ips.concat(nat64Ips);
  }
  return ips;
}
function getEffectiveNat64(userNat64) {
  const parts = [];
  if (userNat64) parts.push(...userNat64.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean));
  if (state.sysConfig.nat64Prefix) parts.push(...state.sysConfig.nat64Prefix.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean));
  return [...new Set(parts)].join(",") || null;
}
function getEffectivePips(p) {
  const effectiveNat64 = getEffectiveNat64(p.nat64);
  let pips = getProxyIpsWithNat64(p.proxyIp, effectiveNat64);
  if (pips.length === 0 && state.sysConfig.backupRelay) {
    pips = getProxyIpsWithNat64(state.sysConfig.backupRelay, effectiveNat64);
  }
  if (pips.length === 0 && state.sysConfig.customRelay) {
    pips = getProxyIpsWithNat64(state.sysConfig.customRelay, effectiveNat64);
  }
  return pips;
}
function calcEffectiveIps(ips, maxCfg, effectiveMode, effectivePorts, pipsCount = 1) {
  if (!maxCfg) return ips;
  const protoCount = effectiveMode === "both" ? 2 : 1;
  const portCount = effectivePorts.length;
  const directMultiplier = state.sysConfig.enableDirectConfigs ? 2 : 1;
  const multiplier = protoCount * portCount * directMultiplier * Math.max(1, pipsCount);
  const neededIps = Math.max(1, Math.floor(maxCfg / multiplier));
  return ips.slice(0, neededIps);
}
function getConfigName(type, profileName, port, hostName, ip, proxyIp = null, configIndex = 0, ipName = "", isDirect = false) {
  const prefix = state.sysConfig.namePrefix || "Core";
  const strategy = state.sysConfig.nameStrategy || "default";
  const cleanName = profileName === "Default" ? "" : `-${profileName}`;
  const typeLab = type === "alpha" ? "V" : "T";
  if (strategy.includes("{") && strategy.includes("}")) {
    const lookupIp = proxyIp || ip;
    const geoInfo = getGeoInfo(lookupIp);
    const protoLab = type === "alpha" ? "VLESS" : "Trojan";
    const now = /* @__PURE__ */ new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const workerName = state.sysConfig.cfWorkerName || state.sysConfig.name || hostName || "";
    const flagToUse = isDirect ? "\u2601\uFE0F" : geoInfo.flag;
    return strategy.replace(/{FLAG}/g, flagToUse).replace(/{COUNTRY}/g, geoInfo.country).replace(/{CITY}/g, geoInfo.city).replace(/{ISP}/g, geoInfo.isp).replace(/{PROTOCOL}/g, protoLab).replace(/{USER}/g, profileName).replace(/{PORT}/g, port).replace(/{PREFIX}/g, prefix).replace(/{IP}/g, ip || "").replace(/{IP_NAME}/g, ipName || "").replace(/{HOST}/g, hostName || "").replace(/{DATE}/g, dateStr).replace(/{INDEX}/g, String(configIndex)).replace(/{WORKER}/g, workerName);
  }
  if (strategy === "type-user-port") return `${type === "alpha" ? "vless" : "trojan"}-${profileName}-${port}`;
  if (strategy === "user-port") return `${profileName}-${port}`;
  if (strategy === "host-port-user") return `${hostName}-${port}${cleanName}`;
  if (strategy === "prefix-user-port") return `${prefix}${cleanName}-${port}`;
  if (strategy === "ip") return ip || "unknown";
  return `${typeLab}-Core-${port}${cleanName}`;
}
function parseSegRangeList(s, maxItems) {
  try {
    const items = String(s || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, maxItems);
    if (!items.length) return null;
    for (const it of items) if (!/^\d{1,5}(-\d{1,5})?$/.test(it)) return null;
    return items;
  } catch (e) {
    return null;
  }
}
function resolveSegFragment(p) {
  try {
    if (!p) return null;
    const mode = String(p.segMode || "off").toLowerCase();
    if (mode === "builder") {
      const packets = String(p.segPackets || "").trim().slice(0, 32);
      if (!packets || packets !== "tlshello" && !/^\d{1,3}-\d{1,3}$/.test(packets)) return null;
      const lengths = parseSegRangeList(p.segLengths, 8);
      const delays = parseSegRangeList(p.segDelays, 8);
      const maxSplit = String(p.segMaxSplit ?? "").trim();
      if (!lengths || !delays || !/^\d{1,6}$/.test(maxSplit)) return null;
      return { kind: "fm", value: { tcp: [{ type: "fragment", settings: { packets, lengths, delays, maxSplit } }] } };
    }
    if (mode === "manual") {
      const raw = String(p.segManual || "").trim().slice(0, 4e3);
      if (!raw) return null;
      if (raw.charAt(0) === "{") {
        const obj = JSON.parse(raw);
        if (!obj || typeof obj !== "object" || !Array.isArray(obj.tcp) || obj.tcp.length === 0) return null;
        return { kind: "fm", value: { tcp: obj.tcp } };
      }
      if (/^\d{1,5}-\d{1,5},\d{1,5}-\d{1,5},(tlshello|\d{1,3}-\d{1,3})$/.test(raw)) {
        return { kind: "classic", value: raw };
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}
function buildSegFragmentParam(p) {
  try {
    const r = resolveSegFragment(p);
    if (!r) return "";
    if (r.kind === "fm") return "&fm=" + encodeURIComponent(JSON.stringify(r.value));
    return "&fragment=" + encodeURIComponent(String(r.value));
  } catch (e) {
    return "";
  }
}
function getSegStreamExtra(p) {
  try {
    const r = resolveSegFragment(p);
    if (!r) return {};
    if (r.kind === "fm") return { finalmask: r.value };
    const m = String(r.value).split(",");
    return { fragment: { packets: m[2], length: m[0], interval: m[1] } };
  } catch (e) {
    return {};
  }
}
function buildTlsMaskParam(p) {
  try {
    if (!p || !p.tlsMask) return "";
    const v = String(p.tlsMask).trim().slice(0, 2e3);
    if (!/^(TLS_[A-Za-z0-9_]+)(:TLS_[A-Za-z0-9_]+)*$/.test(v)) return "";
    return "&cs=" + encodeURIComponent(v);
  } catch (e) {
    return "";
  }
}
function parseVlessUri(uri) {
  if (!uri || typeof uri !== "string" || !uri.trim().startsWith("vless://")) return null;
  try {
    let rest = uri.trim().slice(8);
    let fragment = "";
    const hashIdx = rest.indexOf("#");
    if (hashIdx !== -1) {
      fragment = decodeURIComponent(rest.slice(hashIdx + 1));
      rest = rest.slice(0, hashIdx);
    }
    let queryStr = "";
    const qIdx = rest.indexOf("?");
    if (qIdx !== -1) {
      queryStr = rest.slice(qIdx + 1);
      rest = rest.slice(0, qIdx);
    }
    const params = {};
    if (queryStr) {
      queryStr.split("&").forEach((pair) => {
        const [k, v] = pair.split("=");
        if (k) params[decodeURIComponent(k)] = decodeURIComponent(v || "");
      });
    }
    const atIdx = rest.indexOf("@");
    if (atIdx === -1) return null;
    const uuid = rest.slice(0, atIdx);
    const hostPort = rest.slice(atIdx + 1);
    let server, port;
    if (hostPort.startsWith("[")) {
      const bracketEnd = hostPort.indexOf("]");
      server = hostPort.slice(1, bracketEnd);
      port = parseInt(hostPort.slice(bracketEnd + 2)) || 443;
    } else {
      const colonIdx = hostPort.lastIndexOf(":");
      server = hostPort.slice(0, colonIdx);
      port = parseInt(hostPort.slice(colonIdx + 1)) || 443;
    }
    return {
      uuid,
      server,
      port,
      name: fragment || "Upstream",
      security: params.security || "tls",
      sni: params.sni || params.servername || server,
      host: params.host || server,
      path: params.path || "/",
      type: params.type || "ws",
      fp: params.fp || params["client-fingerprint"] || "random",
      allowInsecure: params.allowInsecure === "1" || params.allowInsecure === "true",
      pbk: params.pbk || "",
      sid: params.sid || "",
      flow: params.flow || "",
      encryption: params.encryption || "none",
      alpn: params.alpn || "",
      raw: uri
    };
  } catch (e) {
    return null;
  }
}
function upstreamToSingboxOb(parsed) {
  if (!parsed) return null;
  const ob = {
    type: "vless",
    tag: "\u{1F517} " + parsed.name,
    server: parsed.server,
    server_port: parsed.port,
    uuid: parsed.uuid,
    packet_encoding: "xudp",
    network: parsed.type || "ws",
    tls: {
      enabled: parsed.security === "tls" || parsed.security === "reality",
      server_name: parsed.sni,
      insecure: parsed.allowInsecure,
      utls: { enabled: true, fingerprint: parsed.fp || "randomized" }
    },
    transport: {
      type: parsed.type || "ws",
      path: parsed.path || "/",
      headers: { Host: parsed.host || parsed.sni }
    }
  };
  if (parsed.flow) ob.flow = parsed.flow;
  if (parsed.pbk) {
    ob.tls.reality = { enabled: true, public_key: parsed.pbk, short_id: parsed.sid || "" };
  }
  if (parsed.alpn) ob.tls.alpn = parsed.alpn.split(",");
  return ob;
}
function upstreamToClashProxy(parsed) {
  if (!parsed) return null;
  const proxy = {
    name: parsed.name,
    type: "vless",
    server: parsed.server,
    port: parsed.port,
    uuid: parsed.uuid,
    udp: true,
    tls: parsed.security === "tls" || parsed.security === "reality",
    servername: parsed.sni,
    "client-fingerprint": parsed.fp || "random",
    "skip-cert-verify": parsed.allowInsecure,
    network: parsed.type || "ws",
    "ws-opts": { path: parsed.path || "/", headers: { Host: parsed.host || parsed.sni } }
  };
  if (parsed.flow) proxy.flow = parsed.flow;
  if (parsed.pbk) {
    proxy["reality-opts"] = { "public-key": parsed.pbk, "short-id": parsed.sid || "" };
  }
  if (parsed.alpn) proxy.alpn = parsed.alpn.split(",");
  return proxy;
}
function upstreamToV2RayOb(parsed) {
  if (!parsed) return null;
  return {
    tag: "\u{1F517} " + parsed.name,
    protocol: "vless",
    settings: {
      vnext: [
        {
          address: parsed.server,
          port: parsed.port,
          users: [{ id: parsed.uuid, encryption: parsed.encryption || "none", flow: parsed.flow || "" }]
        }
      ]
    },
    streamSettings: {
      network: parsed.type || "ws",
      security: parsed.security === "tls" || parsed.security === "reality" ? "tls" : "none",
      tlsSettings: parsed.security === "tls" ? { serverName: parsed.sni, allowInsecure: parsed.allowInsecure, fingerprint: parsed.fp || "random" } : void 0,
      realitySettings: parsed.security === "reality" ? { serverName: parsed.sni, publicKey: parsed.pbk || "", shortId: parsed.sid || "", fingerprint: parsed.fp || "random" } : void 0,
      wsSettings: { path: parsed.path || "/", headers: { Host: parsed.host || parsed.sni } }
    }
  };
}
async function generateUnifiedProxies(hostName, targetSub = null, allowInsecure = false) {
  const ports = state.sysConfig.socketPorts ? state.sysConfig.socketPorts.split(",").map((s) => s.trim()).filter(Boolean) : ["443"];
  const profiles = getAllProfiles(targetSub);
  const allHostNames = [...new Set(profiles.flatMap((p) => getProfileHostNames(hostName, p)))];
  const cleanIpsList = [];
  const proxyIpsList = [];
  profiles.forEach((p) => {
    allHostNames.forEach((h) => cleanIpsList.push(...getCleanIps(h, p.cleanIp)));
    if (p.proxyIp) proxyIpsList.push(...getProxyIpsArray(p.proxyIp));
  });
  if (state.sysConfig.backupRelay) proxyIpsList.push(...getProxyIpsArray(state.sysConfig.backupRelay));
  if (state.sysConfig.customRelay) proxyIpsList.push(...getProxyIpsArray(state.sysConfig.customRelay));
  await preloadIpFlags(cleanIpsList, proxyIpsList);
  const proxies = [];
  const nameCounts = {};
  const getUniqueName = (base) => {
    if (!nameCounts[base]) {
      nameCounts[base] = 1;
      return base;
    }
    const c = nameCounts[base];
    nameCounts[base] = c + 1;
    return `${base}-${c}`;
  };
  let configIndex = 0;
  profiles.forEach((p) => {
    const pips = getEffectivePips(p);
    const effectiveMode = p.userMode || state.sysConfig.mode;
    const effectivePorts = p.userPorts ? p.userPorts.split(",").map((s) => s.trim()).filter(Boolean) : ports;
    const maxCfg = p.maxConfigs || null;
    const profileHostNames = getProfileHostNames(hostName, p);
    profileHostNames.forEach((hName) => {
      const ipEntries = getCleanIpsWithNames(hName, p.cleanIp);
      const allIps = ipEntries.map((e) => e.ip);
      const ips = calcEffectiveIps(allIps, maxCfg, effectiveMode, effectivePorts, pips.length);
      const ipNameMap = {};
      ipEntries.forEach((e) => {
        ipNameMap[e.ip] = e.name;
      });
      effectivePorts.forEach((port) => {
        const sec = getTransportParams(port) === "tls";
        ips.forEach((ip) => {
          const _pips = pips.length > 0 ? pips : [null];
          _pips.forEach((selectedProxyIp) => {
            const ipName = ipNameMap[ip] || "";
            const isVless = effectiveMode === "alpha" || effectiveMode === "both";
            const isTrojan = effectiveMode === "beta" || effectiveMode === "both";
            const makeEntry = (proto, isDirect = false) => {
              const tagStr = getUniqueName(
                getConfigName(proto === "vless" ? "alpha" : "beta", p.name, port, hName, ip, isDirect ? null : selectedProxyIp, configIndex, ipName, isDirect)
              );
              const configUuid = generateConfigUuid(p.id, configIndex);
              if (proto === "vless") {
                registerConfigEntry(configUuid, p.id, isDirect ? "" : selectedProxyIp || "");
              }
              const randomJunk = Array.from(
                { length: 11 },
                () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 62)]
              ).join("");
              const payload = {
                junk: randomJunk,
                protocol: proto === "vless" ? "vl" : "tr",
                mode: "proxyip",
                panelIPs: [],
                relayIdx: configIndex
              };
              const pathStr = "/" + btoa(JSON.stringify(payload));
              const geo = getGeoInfo(isDirect ? ip : selectedProxyIp || ip);
              return {
                proto,
                tag: tagStr,
                server: ip,
                port: parseInt(port),
                uuid: configUuid,
                password: p.id,
                tls: sec,
                servername: hName,
                path: pathStr,
                geo,
                isDirect,
                profile: p
              };
            };
            if (isVless) proxies.push(makeEntry("vless"));
            if (isTrojan) proxies.push(makeEntry("trojan"));
            configIndex++;
            if (state.sysConfig.enableDirectConfigs && pips.length > 0 && selectedProxyIp === pips[0]) {
              if (isVless) proxies.push(makeEntry("vless", true));
              if (isTrojan) proxies.push(makeEntry("trojan", true));
              configIndex++;
            }
          });
        });
      });
    });
  });
  return proxies;
}

// src/tunnel.js
var WS_RATE = /* @__PURE__ */ new Map();
function wsRateCheck(ip) {
  try {
    const now = Date.now();
    let r = WS_RATE.get(ip);
    if (!r || now - r.ts > 6e4) {
      r = { n: 0, ts: now };
      WS_RATE.set(ip, r);
    }
    r.n++;
    if (WS_RATE.size > 1e4) WS_RATE.clear();
    if (r.n > 400) return "refuse";
    if (r.n > 120) return "tarpit";
    return "ok";
  } catch (e) {
    return "ok";
  }
}
function closeTcpSocketQuietly(socket) {
  try {
    if (socket && typeof socket.close === "function") socket.close();
  } catch (e) {
  }
}
function releaseWriterQuietly(writer) {
  try {
    if (writer && typeof writer.releaseLock === "function") {
      const res = writer.releaseLock();
      if (res && typeof res.catch === "function") res.catch(() => {
      });
    }
  } catch (e) {
  }
}
function cancelReaderQuietly(reader) {
  try {
    if (reader && typeof reader.cancel === "function") {
      const res = reader.cancel();
      if (res && typeof res.catch === "function") res.catch(() => {
      });
    }
  } catch (e) {
  }
}
function releaseReaderQuietly(reader) {
  try {
    if (reader && typeof reader.releaseLock === "function") {
      const res = reader.releaseLock();
      if (res && typeof res.catch === "function") res.catch(() => {
      });
    }
  } catch (e) {
  }
}
function scheduleWaitUntil(ctx, promise) {
  try {
    const p = Promise.resolve(promise);
    p.catch(() => {
    });
    if (ctx && typeof ctx.waitUntil === "function") {
      try {
        ctx.waitUntil(p);
      } catch (e) {
      }
    }
  } catch (e) {
  }
}
function guardedD1Flush(ctx, label, makePromise) {
  try {
    const p = withTimeout(Promise.resolve().then(makePromise), 8e3, label || "d1-flush");
    scheduleWaitUntil(ctx, p);
  } catch (e) {
  }
}
async function writeSocketWithTimeout(socket, writer, data, timeoutMs = TCP_WRITE_TIMEOUT_MS) {
  if (!writer || typeof writer.write !== "function") throw new Error("socket-writer-unavailable");
  return await withDeadline(
    writer.write(data),
    timeoutMs,
    () => closeTcpSocketQuietly(socket),
    "socket-write"
  );
}
function trackUsage(uuid, bytes, env, ctx) {
  if (!state.sysUsageCache) state.sysUsageCache = { users: {} };
  if (!state.sysUsageCache.users) state.sysUsageCache.users = {};
  if (!state.sysUsageCache.users[uuid]) {
    state.sysUsageCache.users[uuid] = {
      reqs: 0,
      dReqs: 0,
      bytes: 0,
      dBytes: 0,
      lastDay: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
    };
  }
  let u = state.sysUsageCache.users[uuid];
  let today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  if (u.lastDay !== today) {
    u.dReqs = 0;
    u.dBytes = 0;
    u.lastDay = today;
  }
  if (u.reqs === void 0) u.reqs = 0;
  if (u.dReqs === void 0) u.dReqs = 0;
  if (typeof u.bytes !== "number" || u.bytes < 0) u.bytes = Math.floor((u.reqs || 0) * REQ_BYTES_EST);
  if (typeof u.dBytes !== "number" || u.dBytes < 0) {
    u.dBytes = u.lastDay === today ? Math.floor((u.dReqs || 0) * REQ_BYTES_EST) : 0;
  }
  if (bytes === 0) {
    u.reqs += 1;
    u.dReqs += 1;
  } else if (typeof bytes === "number" && bytes > 0) {
    u.bytes += Math.floor(bytes);
    u.dBytes += Math.floor(bytes);
  }
  const now = Date.now();
  if (now - state.lastSysUsageSync > 3e4) {
    state.lastSysUsageSync = now;
    if (env && env.IOT_DB) {
      let changedConfig = false;
      if (state.sysConfig.users && state.sysConfig.users.length > 0) {
        state.sysConfig.users.forEach((usr) => {
          if (!usr || typeof usr !== "object") return;
          let uId = String(usr.id || "").replace(/-/g, "").toLowerCase();
          let sysU = state.sysUsageCache.users[uId];
          if (!usr.isPaused) {
            let reason = null;
            if (usr.expiryMs && Date.now() > usr.expiryMs) {
              reason = `Expiration date reached (${new Date(usr.expiryMs).toLocaleDateString()})`;
            } else if (sysU && usr.limitTotalReq && usageTotalBytes(sysU) >= limitReqToBytes(usr.limitTotalReq)) {
              let usedGB = (usageTotalBytes(sysU) / 1073741824).toFixed(2);
              let limitGB = (limitReqToBytes(usr.limitTotalReq) / 1073741824).toFixed(2);
              reason = `Traffic limit exceeded (${usedGB}GB / ${limitGB}GB)`;
            }
            if (reason) {
              usr.isPaused = true;
              usr.disabledReason = reason;
              usr.disabledAt = Date.now();
              changedConfig = true;
              scheduleWaitUntil(
                ctx,
                logActivity(
                  env,
                  "User Auto-Disabled",
                  `User "${usr.name}" (${usr.id}) disabled: ${reason}`
                ).catch(() => {
                })
              );
              if (state.sysConfig.tgToken && (state.sysConfig.tgAdminId || state.sysConfig.tgChatId)) {
                const tgMsg = `\u26A0\uFE0F <b>User Auto-Disabled</b>

\u{1F464} <b>User:</b> ${usr.name}
\u{1F194} <b>ID:</b> <code>${usr.id}</code>
\u{1F4DD} <b>Reason:</b> ${reason}`;
                const notifyChatId = state.sysConfig.tgAdminId || state.sysConfig.tgChatId;
                scheduleWaitUntil(
                  ctx,
                  fetchT(`https://api.telegram.org/bot${state.sysConfig.tgToken}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ chat_id: notifyChatId, text: tgMsg, parse_mode: "HTML" })
                  }).catch(() => {
                  })
                );
              }
            }
          }
        });
      }
      if (changedConfig) {
        guardedD1Flush(
          ctx,
          "sys-config-flush",
          () => cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig))
        );
      }
      guardedD1Flush(
        ctx,
        "sys-usage-flush",
        () => cachedD1Put(env, "sys_usage", JSON.stringify(state.sysUsageCache))
      );
    }
  }
}
async function processTelemetryStream(env, ctx, wsRelayIdx) {
  const [client, webSocket] = Object.values(new WebSocketPair());
  webSocket.accept();
  webSocket.binaryType = "arraybuffer";
  startDataPipe(webSocket, env, ctx, wsRelayIdx);
  return new Response(null, { status: 101, webSocket: client });
}
async function startDataPipe(webSocket, env, ctx, wsRelayIdx) {
  state.activeConnections++;
  state.OPEN_WS++;
  let connBytesUp = 0;
  let connBytesDown = 0;
  let activeRelay = null;
  let relayConfirmed = false;
  let pendingUpBytes = 0;
  let pendingUpItems = 0;
  let activeClientHash = null;
  let connSlotHeld = false;
  let remoteSocket = null;
  let dataWriter = null;
  let downReader = null;
  let isInit = true;
  let queue = Promise.resolve();
  let closed = false;
  let wsCloseAttempted = false;
  const safeWsClose = () => {
    if (wsCloseAttempted) return;
    wsCloseAttempted = true;
    try {
      if (webSocket && typeof webSocket.close === "function") webSocket.close();
    } catch (e) {
    }
  };
  const safeTrackUsage = (uuid, bytes) => {
    if (!uuid) return;
    try {
      trackUsage(uuid, bytes, env, ctx);
    } catch (e) {
    }
  };
  const cleanup = (why) => {
    if (closed) return;
    closed = true;
    const writer = dataWriter;
    dataWriter = null;
    if (writer) releaseWriterQuietly(writer);
    const reader = downReader;
    downReader = null;
    if (reader) cancelReaderQuietly(reader);
    const sock = remoteSocket;
    remoteSocket = null;
    if (sock) closeTcpSocketQuietly(sock);
    safeWsClose();
    state.activeConnections = Math.max(0, (Number(state.activeConnections) || 0) - 1);
    state.OPEN_WS = Math.max(0, (Number(state.OPEN_WS) || 0) - 1);
    if (activeClientHash && connSlotHeld) {
      connSlotHeld = false;
      try {
        let cur = state.activeConns.get(activeClientHash) || 0;
        if (cur > 0) state.activeConns.set(activeClientHash, cur - 1);
      } catch (e) {
      }
    }
    const totalConnBytes = connBytesUp + connBytesDown;
    connBytesUp = 0;
    connBytesDown = 0;
    if (activeClientHash && totalConnBytes > 0) {
      safeTrackUsage(activeClientHash, totalConnBytes);
    }
  };
  webSocket.addEventListener("close", () => cleanup("ws-close"));
  webSocket.addEventListener("error", () => cleanup("ws-error"));
  webSocket.addEventListener("message", (event) => {
    if (closed) return;
    const size = event.data?.byteLength || 0;
    pendingUpBytes += size;
    pendingUpItems++;
    if (pendingUpBytes > UPSTREAM_QUEUE_MAX_BYTES || pendingUpItems > UPSTREAM_QUEUE_MAX_ITEMS) {
      cleanup("upstream-queue-overflow");
      return;
    }
    queue = queue.then(async () => {
      if (closed) return;
      pendingUpBytes = Math.max(0, pendingUpBytes - size);
      pendingUpItems = Math.max(0, pendingUpItems - 1);
      try {
        if (isInit) {
          isInit = false;
          const isModeAlpha = await parseSensorData(event.data, wsRelayIdx);
          if (isModeAlpha && !closed) {
            try {
              webSocket.send(new Uint8Array([0, 0]));
            } catch (e) {
              cleanup("alpha-ack-send-error");
            }
          }
        } else if (dataWriter && !closed) {
          try {
            await writeSocketWithTimeout(
              remoteSocket,
              dataWriter,
              event.data,
              UPSTREAM_WRITE_TIMEOUT_MS
            );
          } catch (werr) {
            cleanup("upstream-write-error");
            return;
          }
          connBytesUp += event.data?.byteLength || 0;
        }
      } catch (err) {
        cleanup("message-handler-error");
      }
    }).catch(() => cleanup("queue-error"));
  });
  async function parseSensorData(bufferData, wsRelayIdx2) {
    const view = new Uint8Array(bufferData);
    let targetAddr = "", targetPort = 0, offset = 0, isModeAlpha = false, activeProfile = null;
    if (view[0] === 0) {
      isModeAlpha = true;
      let clientHash = Array.from(view.slice(1, 17)).map((b) => b.toString(16).padStart(2, "0")).join("");
      let configEntry = lookupConfigEntry(clientHash);
      if (configEntry) {
        activeClientHash = configEntry.userId.replace(/-/g, "").toLowerCase();
        activeProfile = getAllProfiles().find(
          (p) => p.id.replace(/-/g, "").toLowerCase() === activeClientHash
        );
        if (!activeProfile) {
          cleanup("profile-not-found");
          return false;
        }
        if (configEntry.relayIp) activeProfile = { ...activeProfile, proxyIp: configEntry.relayIp };
      } else {
        let decoded = decodeConfigUuid(clientHash);
        if (decoded) {
          activeProfile = getAllProfiles().find(
            (p) => p.id.replace(/-/g, "").toLowerCase().startsWith(decoded.userFingerprint)
          );
          if (activeProfile && decoded.relayIpIndex >= 0) {
            const effectivePips = getEffectivePips(activeProfile);
            if (effectivePips.length > 0) {
              const idx = decoded.relayIpIndex % effectivePips.length;
              activeProfile = { ...activeProfile, proxyIp: effectivePips[idx] };
            }
          }
        }
        if (!activeProfile) {
          activeProfile = getAllProfiles().find(
            (p) => p.id.replace(/-/g, "").toLowerCase() === clientHash
          );
        }
        if (!activeProfile) {
          cleanup("profile-not-found");
          return false;
        }
        activeClientHash = activeProfile.id.replace(/-/g, "").toLowerCase();
      }
      safeTrackUsage(activeClientHash, 0);
      let currentConns = state.activeConns.get(activeClientHash) || 0;
      if (activeProfile && activeProfile.connLimit && currentConns >= activeProfile.connLimit) {
        cleanup("conn-limit");
        return isModeAlpha;
      }
      state.activeConns.set(activeClientHash, currentConns + 1);
      connSlotHeld = true;
      let uTrack = state.uuidUsage.get(activeClientHash) || { connects: 0, last: 0 };
      uTrack.connects++;
      uTrack.last = Date.now();
      state.uuidUsage.set(activeClientHash, uTrack);
      const optLen = view[17];
      const pPos = 18 + optLen + 1;
      targetPort = new DataView(bufferData.slice(pPos, pPos + 2)).getUint16(0);
      const aType = view[pPos + 2];
      let vPos = pPos + 3, aLen = 0;
      if (aType === 1) {
        aLen = 4;
        targetAddr = view.slice(vPos, vPos + aLen).join(".");
      } else if (aType === 2) {
        aLen = view[vPos];
        vPos++;
        targetAddr = new TextDecoder().decode(view.slice(vPos, vPos + aLen));
      } else if (aType === 3) {
        aLen = 16;
        const dv = new DataView(bufferData.slice(vPos, vPos + aLen));
        targetAddr = Array.from({ length: 8 }, (_, i) => dv.getUint16(i * 2).toString(16)).join(":");
      }
      offset = vPos + aLen;
    } else {
      let ePos = bufferData.byteLength;
      for (let i = 0; i < bufferData.byteLength; i++) {
        if (view[i] === 13 && view[i + 1] === 10) {
          ePos = i;
          break;
        }
      }
      let clientHashHex = new TextDecoder().decode(view.slice(0, ePos));
      let configEntry = lookupConfigEntry(clientHashHex);
      if (configEntry) {
        activeClientHash = configEntry.userId.replace(/-/g, "").toLowerCase();
        activeProfile = getAllProfiles().find(
          (p) => p.id.replace(/-/g, "").toLowerCase() === activeClientHash
        );
        if (!activeProfile) {
          cleanup("profile-not-found");
          return false;
        }
        if (configEntry.relayIp) activeProfile = { ...activeProfile, proxyIp: configEntry.relayIp };
      } else {
        activeProfile = getAllProfiles().find((p) => getTrojanHash(p.id) === clientHashHex);
        if (!activeProfile) {
          cleanup("profile-not-found");
          return false;
        }
        activeClientHash = activeProfile.id.replace(/-/g, "").toLowerCase();
        if (wsRelayIdx2 >= 0) {
          const effectivePips = getEffectivePips(activeProfile);
          if (effectivePips.length > 0) {
            activeProfile = {
              ...activeProfile,
              proxyIp: effectivePips[wsRelayIdx2 % effectivePips.length]
            };
          }
        }
      }
      safeTrackUsage(activeClientHash, 0);
      let currentConns = state.activeConns.get(activeClientHash) || 0;
      if (activeProfile && activeProfile.connLimit && currentConns >= activeProfile.connLimit) {
        cleanup("conn-limit");
        return isModeAlpha;
      }
      state.activeConns.set(activeClientHash, currentConns + 1);
      connSlotHeld = true;
      let uTrack = state.uuidUsage.get(activeClientHash) || { connects: 0, last: 0 };
      uTrack.connects++;
      uTrack.last = Date.now();
      state.uuidUsage.set(activeClientHash, uTrack);
      let hPos = ePos + 3;
      let aType = view[hPos];
      hPos++;
      let aLen = 0;
      if (aType === 1) {
        aLen = 4;
        targetAddr = view.slice(hPos, hPos + aLen).join(".");
      } else if (aType === 3) {
        aLen = view[hPos];
        hPos++;
        targetAddr = new TextDecoder().decode(view.slice(hPos, hPos + aLen));
      } else if (aType === 4) {
        aLen = 16;
        const dv = new DataView(bufferData.slice(hPos, hPos + aLen));
        targetAddr = Array.from({ length: 8 }, (_, i) => dv.getUint16(i * 2).toString(16)).join(":");
      }
      hPos += aLen;
      targetPort = new DataView(bufferData.slice(hPos, hPos + 2)).getUint16(0);
      offset = hPos + 4;
    }
    let isDomain = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/.test(targetAddr) || /^[a-zA-Z0-9-]+$/.test(targetAddr);
    let connectAddr = targetAddr;
    let aiEgress = false;
    try {
      if (isDomain) aiEgress = isAiDomain(targetAddr);
      else if (targetPort === 443 && offset < bufferData.byteLength) {
        aiEgress = isAiDomain(sniffSniFromHello(bufferData.slice(offset)));
      }
    } catch (e) {
    }
    if (isDomain && state.sysConfig.customDns) {
      try {
        const dohUrl = new URL(state.sysConfig.customDns);
        dohUrl.searchParams.set("name", targetAddr);
        dohUrl.searchParams.set("type", "A");
        let dnsRes = await fetchT(dohUrl.toString(), { headers: { accept: "application/dns-json" } });
        let dnsJson = await dnsRes.json();
        if (dnsJson.Answer && dnsJson.Answer.length > 0) connectAddr = dnsJson.Answer[0].data;
      } catch (e) {
      }
    }
    if (closed) return isModeAlpha;
    try {
      const directSock = connect2({ hostname: connectAddr, port: targetPort });
      remoteSocket = directSock;
      try {
        if (directSock.closed && typeof directSock.closed.catch === "function") {
          directSock.closed.catch(() => {
          });
        }
      } catch (e) {
      }
      await withDeadline(directSock.opened, TCP_OPEN_TIMEOUT_MS, () => closeTcpSocketQuietly(directSock), "direct-open");
      if (closed) {
        closeTcpSocketQuietly(directSock);
        if (remoteSocket === directSock) remoteSocket = null;
        return isModeAlpha;
      }
      activeRelay = null;
      relayConfirmed = false;
    } catch {
      closeTcpSocketQuietly(remoteSocket);
      remoteSocket = null;
      let pips = [];
      if (activeProfile && activeProfile.proxyIp) {
        pips = activeProfile.proxyIp.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
      }
      if (pips.length === 0 && state.sysConfig.backupRelay) {
        pips = state.sysConfig.backupRelay.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
      }
      if (pips.length === 0 && state.sysConfig.customRelay) {
        pips = state.sysConfig.customRelay.split(/[\r\n,;]+/).map((s) => s.trim()).filter(Boolean);
      }
      let startIndex = 0;
      let aiPinned = false;
      try {
        if (aiEgress) {
          const ord = orderAiFirstTokens(pips);
          if (ord.moved) {
            pips = ord.list;
            aiPinned = true;
          }
        }
      } catch (e) {
      }
      if (pips.length > 1 && !aiPinned) {
        let hash = 0;
        let hashStr = activeProfile ? activeProfile.id : "";
        for (let i = 0; i < hashStr.length; i++) {
          hash = hashStr.charCodeAt(i) + ((hash << 5) - hash);
        }
        startIndex = Math.abs(hash) % pips.length;
      }
      let connected = false;
      let tryPips = filterQuarantinedRelays(pips);
      try {
        if (aiEgress && tryPips.length > 1) tryPips = filterAiQuarantinedTokens(tryPips);
      } catch (e) {
      }
      for (let attempt = 0; attempt < Math.min(tryPips.length, 3); attempt++) {
        if (closed) return isModeAlpha;
        let currentIndex = (startIndex + attempt) % tryPips.length;
        let currentProxy = tryPips[currentIndex];
        const rkFail = relayKeyOf(currentProxy);
        let altSock = null;
        try {
          const [altIP0, altPortStr0] = currentProxy.split(":");
          const altPortClean = altPortStr0 ? altPortStr0.split("#")[0].trim() : altPortStr0;
          const altIP = rkFail && rkFail.host ? rkFail.host : altIP0;
          altSock = connect2({
            hostname: altIP,
            port: altPortClean ? Number(altPortClean) : targetPort
          });
          remoteSocket = altSock;
          try {
            if (altSock.closed && typeof altSock.closed.catch === "function") {
              altSock.closed.catch(() => {
              });
            }
          } catch (e) {
          }
          await withDeadline(altSock.opened, TCP_OPEN_TIMEOUT_MS, () => closeTcpSocketQuietly(altSock), "relay-open");
          if (closed) {
            closeTcpSocketQuietly(altSock);
            if (remoteSocket === altSock) remoteSocket = null;
            return isModeAlpha;
          }
          connected = true;
          relayConfirmed = false;
          activeRelay = rkFail ? { host: rkFail.host, port: rkFail.port, ai: aiEgress } : null;
          break;
        } catch (e) {
          closeTcpSocketQuietly(altSock || remoteSocket);
          if (!altSock || remoteSocket === altSock) remoteSocket = null;
          if (rkFail) {
            try {
              if (aiEgress) recordAiFailure(rkFail.host, rkFail.port);
              else recordRelayFailure(rkFail.host, rkFail.port);
            } catch (ee) {
            }
          }
        }
      }
      if (!connected) {
        cleanup("connect-failed");
        return isModeAlpha;
      }
    }
    if (closed || !remoteSocket) {
      cleanup("connect-cancelled");
      return isModeAlpha;
    }
    dataWriter = remoteSocket.writable.getWriter();
    if (offset < bufferData.byteLength) {
      let chunk = bufferData.slice(offset);
      try {
        await writeSocketWithTimeout(remoteSocket, dataWriter, chunk, TCP_WRITE_TIMEOUT_MS);
      } catch (e) {
        cleanup("initial-write-error");
        return isModeAlpha;
      }
      connBytesUp += chunk.byteLength || 0;
    }
    if (closed) return isModeAlpha;
    const pipeSock = remoteSocket;
    if (pipeSock.closed && typeof pipeSock.closed.then === "function") {
      try {
        pipeSock.closed.then(
          () => cleanup("remote-closed"),
          () => cleanup("remote-error")
        );
      } catch (e) {
      }
    }
    (async () => {
      let reader = null;
      try {
        reader = pipeSock.readable.getReader();
        if (closed) {
          cancelReaderQuietly(reader);
          return;
        }
        downReader = reader;
        while (!closed) {
          const { done, value } = await reader.read();
          if (done || closed) break;
          try {
            connBytesDown += value?.byteLength || 0;
            const n = value && value.byteLength || 0;
            if (n > 0 && activeRelay && !relayConfirmed) {
              relayConfirmed = true;
              try {
                recordRelaySuccess(activeRelay.host, activeRelay.port, true);
              } catch (e) {
              }
              try {
                if (activeRelay.ai) recordAiSuccess(activeRelay.host, activeRelay.port);
              } catch (e) {
              }
            }
          } catch (e) {
          }
          try {
            if (closed) break;
            webSocket.send(value);
          } catch (e) {
            break;
          }
        }
      } catch (e) {
      } finally {
        if (reader) {
          if (downReader === reader) {
            downReader = null;
            cancelReaderQuietly(reader);
          }
          releaseReaderQuietly(reader);
        }
        cleanup("pipe-end");
      }
    })().catch(() => cleanup("pipe-error"));
    return isModeAlpha;
  }
}

// src/telegram/i18n.js
var botI18n = {
  en: {
    access_denied: "Access Denied!",
    main_menu_title: "Reza Panel - Management Bot",
    panel_local_lbl: "\u{1F3E0} Local Panel",
    panel_remote_lbl: "\u{1F310} Remote Panel",
    sub_management: "Subscriber Management",
    statistics: "Statistics",
    dashboard: "Dashboard",
    panel_info: "Panel Info",
    restart_isolate: "Restart Isolate",
    isolate_restarted: "Isolate session memory refreshed!",
    btn_pause: "Pause Panel",
    btn_resume: "Resume Panel",
    status_paused: "Paused",
    status_running: "Running",
    panic_button: "Panic (Rotate Path)",
    subs_list: "Subscribers List",
    sub_add: "Add Subscriber",
    sub_name: "Name",
    sub_uuid: "UUID",
    sub_usage: "Usage",
    sub_expiry: "Expiry",
    sub_status: "Status",
    status_active: "Active",
    status_disabled: "Disabled",
    status_expired: "Expired",
    btn_toggle: "Toggle Status",
    btn_del: "Delete",
    btn_confirm: "Confirm",
    btn_cancel: "Cancel",
    btn_edit_name: "Edit Name",
    btn_edit_limits: "Edit Limits",
    reset_traffic: "Reset Traffic",
    extend_expiry: "Extend (+30d)",
    notes: "Notes",
    device_limit: "Device Limit",
    msg_confirm_del: "Are you sure you want to delete this subscriber?",
    msg_confirm_panic: "\u{1F6A8} WARNING: This will immediately randomize your Secret API Path and revoke all active links and panel sessions. Are you absolutely sure?",
    msg_panic: "\u{1F6A8} PANIC EXECUTED! Panel path rotated.",
    msg_enter_name: "Please enter the subscriber's name:",
    msg_enter_limits: "Enter traffic limit in GB (or 0 for unlimited):",
    msg_enter_expiry: "Enter expiry days from now (or 0 for never):",
    msg_saved: "Saved successfully!",
    msg_deleted: "Deleted successfully!",
    msg_invalid: "Invalid input. Please try again.",
    msg_traffic_reset: "Traffic usage has been reset!",
    msg_expiry_extended: "Expiry extended by {days} days!",
    config_limit_updated: "Device limit updated!",
    count_active: "Active",
    count_paused: "Paused",
    count_disabled: "Auto-Disabled",
    dash_total: "Total Users",
    dash_active: "Active",
    dash_paused: "Paused",
    dash_expired: "Expired",
    dash_auto_disabled: "Auto-Disabled",
    btn_main_menu: "Main Menu",
    btn_back: "Back",
    btn_back_to_list: "Back to List",
    total_traffic: "Total Traffic",
    daily_traffic: "Daily Traffic",
    lbl_status: "Status",
    lbl_subscription: "Subscription Link",
    lbl_user_not_found: "\u26A0\uFE0F User not found",
    lbl_none: "None",
    lbl_page: "Page",
    select_panel: "\u{1F50C} Which panel would you like to manage?",
    current_panel: "Current Panel",
    switch_panel: "\u{1F504} Switch Panel",
    panel_local: "\u{1F3E0} This Panel",
    panel_remote: "\u{1F310}",
    msg_panel_selected: "Panel selected! \u2705",
    msg_panel_error: "\u274C Failed to connect to selected panel.",
    msg_panel_unreachable: "\u26A0\uFE0F Panel unreachable. Please check configuration.",
    btn_sub_link: "Subscription Link",
    sub_link_sent: "Subscription link sent!",
    btn_update_usage: "Update Usage",
    tg_settings: "Settings",
    tg_advanced: "Advanced",
    tg_logs: "Logs",
    tg_sys_settings: "System Settings",
    tg_adv_settings: "Advanced Settings",
    tg_logs_view: "View Logs",
    tg_logs_clear: "Clear Logs",
    tg_proto: "Protocol",
    tg_ports: "Ports",
    tg_uuid: "Device ID",
    tg_path: "API Path",
    tg_pass: "Master Key",
    tg_dns: "DNS",
    tg_relay: "Relay IP",
    tg_maintenance: "Camouflage Site",
    tg_tfo: "TCP Fast Open",
    tg_ech: "ECH",
    tg_silent: "Silent Alerts",
    tg_pause: "Pause Key",
    tg_auto_update: "Auto-Update",
    tg_direct: "Direct Config",
    tg_nat64: "NAT64",
    tg_clean_ips: "Clean IP",
    tg_nodes: "Nodes",
    tg_strategy: "Name Strategy",
    tg_prefix: "Prefix",
    tg_fake_entries: "Subscription Entries",
    tg_cf_settings: "Cloudflare Settings",
    tg_tg_settings: "Telegram Settings",
    tg_backup: "Backup",
    tg_restore: "Restore",
    tg_current_val: "Current Value",
    tg_new_val: "Send the new value:",
    tg_saved: "Saved!",
    tg_cancelled: "Cancelled",
    tg_log_entry: "",
    tg_log_empty: "No logs recorded",
    tg_u_custom_name: "Custom Name",
    tg_u_clean_ips: "Clean IPs",
    tg_u_proxy_ips: "Proxy IPs",
    tg_u_nodes: "Nodes",
    tg_u_nat64: "NAT64",
    tg_u_mode: "Protocol",
    tg_u_ports: "Ports",
    tg_u_conn_limit: "Connection Limit",
    tg_u_panel_url: "Panel URL",
    tg_u_max_cfg: "Max Configs",
    tg_u_all: "All Settings",
    tg_network: "Network",
    tg_uptime: "Uptime",
    tg_conns: "Active Conns",
    tg_version: "Version",
    tg_cf_usage: "Cloudflare Usage",
    dash: "Dashboard",
    msg_added: "Subscriber added successfully!"
  },
  fa: {
    access_denied: "\u062F\u0633\u062A\u0631\u0633\u06CC \u063A\u06CC\u0631\u0645\u062C\u0627\u0632!",
    main_menu_title: "Reza Panel - \u0631\u0628\u0627\u062A \u0645\u062F\u06CC\u0631\u06CC\u062A",
    panel_local_lbl: "\u{1F3E0} \u067E\u0646\u0644 \u0645\u062D\u0644\u06CC",
    panel_remote_lbl: "\u{1F310} \u067E\u0646\u0644 \u0631\u06CC\u0645\u0648\u062A",
    sub_management: "\u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u0634\u062A\u0631\u06A9\u06CC\u0646",
    statistics: "\u0622\u0645\u0627\u0631 \u0648 \u0627\u0631\u0642\u0627\u0645",
    dashboard: "\u062F\u0627\u0634\u0628\u0648\u0631\u062F",
    panel_info: "\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u067E\u0646\u0644",
    restart_isolate: "\u0631\u0627\u0647\u200C\u0627\u0646\u062F\u0627\u0632\u06CC \u0645\u062C\u062F\u062F \u062D\u0627\u0641\u0638\u0647",
    isolate_restarted: "\u062D\u0627\u0641\u0638\u0647 \u0645\u0648\u0642\u062A \u0627\u06CC\u0632\u0648\u0644\u06CC\u062A \u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0634\u062F!",
    btn_pause: "\u062A\u0648\u0642\u0641 \u067E\u0646\u0644",
    btn_resume: "\u0641\u0639\u0627\u0644\u200C\u0633\u0627\u0632\u06CC \u067E\u0646\u0644",
    status_paused: "\u0645\u062A\u0648\u0642\u0641",
    status_running: "\u0641\u0639\u0627\u0644",
    panic_button: "\u06A9\u0644\u06CC\u062F \u0627\u0636\u0637\u0631\u0627\u0631\u06CC (\u062A\u063A\u06CC\u06CC\u0631 \u0645\u0633\u06CC\u0631)",
    subs_list: "\u0644\u06CC\u0633\u062A \u0645\u0634\u062A\u0631\u06A9\u06CC\u0646",
    sub_add: "\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u0634\u062A\u0631\u06A9",
    sub_name: "\u0646\u0627\u0645",
    sub_uuid: "\u0634\u0646\u0627\u0633\u0647",
    sub_usage: "\u0645\u0635\u0631\u0641",
    sub_expiry: "\u0627\u0646\u0642\u0636\u0627",
    sub_status: "\u0648\u0636\u0639\u06CC\u062A",
    status_active: "\u0641\u0639\u0627\u0644",
    status_disabled: "\u063A\u06CC\u0631\u0641\u0639\u0627\u0644",
    status_expired: "\u0645\u0646\u0642\u0636\u06CC",
    btn_toggle: "\u062A\u063A\u06CC\u06CC\u0631 \u0648\u0636\u0639\u06CC\u062A",
    btn_del: "\u062D\u0630\u0641",
    btn_confirm: "\u062A\u0627\u06CC\u06CC\u062F",
    btn_cancel: "\u0644\u063A\u0648",
    btn_edit_name: "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0646\u0627\u0645",
    btn_edit_limits: "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u062D\u062F\u0648\u062F\u06CC\u062A\u200C\u0647\u0627",
    reset_traffic: "\u0635\u0641\u0631 \u06A9\u0631\u062F\u0646 \u062A\u0631\u0627\u0641\u06CC\u06A9",
    extend_expiry: "\u062A\u0645\u062F\u06CC\u062F (+\u06F3\u06F0 \u0631\u0648\u0632)",
    notes: "\u06CC\u0627\u062F\u062F\u0627\u0634\u062A\u200C\u0647\u0627",
    device_limit: "\u0645\u062D\u062F\u0648\u062F\u06CC\u062A \u062F\u0633\u062A\u06AF\u0627\u0647",
    msg_confirm_del: "\u0622\u06CC\u0627 \u0627\u0632 \u062D\u0630\u0641 \u0627\u06CC\u0646 \u0645\u0634\u062A\u0631\u06A9 \u0645\u0637\u0645\u0626\u0646 \u0647\u0633\u062A\u06CC\u062F\u061F",
    msg_confirm_panic: "\u{1F6A8} \u0647\u0634\u062F\u0627\u0631: \u0627\u06CC\u0646 \u06A9\u0627\u0631 \u0628\u0644\u0627\u0641\u0627\u0635\u0644\u0647 \u0645\u0633\u06CC\u0631 \u0645\u062E\u0641\u06CC \u0634\u0645\u0627 \u0631\u0627 \u062A\u0635\u0627\u062F\u0641\u06CC \u06A9\u0631\u062F\u0647 \u0648 \u062A\u0645\u0627\u0645 \u0644\u06CC\u0646\u06A9\u200C\u0647\u0627 \u0648 \u062C\u0644\u0633\u0627\u062A \u0641\u0639\u0627\u0644 \u0631\u0627 \u0628\u0627\u0637\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0645\u0637\u0645\u0626\u0646\u06CC\u062F\u061F",
    msg_panic: "\u{1F6A8} \u06A9\u0644\u06CC\u062F \u0627\u0636\u0637\u0631\u0627\u0631\u06CC \u0627\u062C\u0631\u0627 \u0634\u062F! \u0645\u0633\u06CC\u0631 \u067E\u0646\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u06CC\u0627\u0641\u062A.",
    msg_enter_name: "\u0644\u0637\u0641\u0627\u064B \u0646\u0627\u0645 \u0645\u0634\u062A\u0631\u06A9 \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F:",
    msg_enter_limits: "\u0645\u062D\u062F\u0648\u062F\u06CC\u062A \u062A\u0631\u0627\u0641\u06CC\u06A9 \u0631\u0627 \u0628\u0647 \u06AF\u06CC\u06AF\u0627\u0628\u0627\u06CC\u062A \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F (\u06F0 \u0628\u0631\u0627\u06CC \u0646\u0627\u0645\u062D\u062F\u0648\u062F):",
    msg_enter_expiry: "\u062A\u0639\u062F\u0627\u062F \u0631\u0648\u0632 \u0627\u0639\u062A\u0628\u0627\u0631 \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F (\u06F0 \u0628\u0631\u0627\u06CC \u0646\u0627\u0645\u062D\u062F\u0648\u062F):",
    msg_saved: "\u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F!",
    msg_deleted: "\u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062D\u0630\u0641 \u0634\u062F!",
    msg_invalid: "\u0648\u0631\u0648\u062F\u06CC \u0646\u0627\u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A. \u0644\u0637\u0641\u0627\u064B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.",
    msg_traffic_reset: "\u0645\u0635\u0631\u0641 \u062A\u0631\u0627\u0641\u06CC\u06A9 \u0635\u0641\u0631 \u0634\u062F!",
    msg_expiry_extended: "\u062A\u0627\u0631\u06CC\u062E \u0627\u0646\u0642\u0636\u0627 {days} \u0631\u0648\u0632 \u062A\u0645\u062F\u06CC\u062F \u0634\u062F!",
    config_limit_updated: "\u0645\u062D\u062F\u0648\u062F\u06CC\u062A \u06A9\u0627\u0646\u0641\u06CC\u06AF \u0628\u0647\u200C\u0631\u0648\u0632 \u0634\u062F!",
    count_active: "\u0641\u0639\u0627\u0644",
    count_paused: "\u0645\u062A\u0648\u0642\u0641",
    count_disabled: "\u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u062E\u0648\u062F\u06A9\u0627\u0631",
    dash_total: "\u06A9\u0644 \u06A9\u0627\u0631\u0628\u0631\u0627\u0646",
    dash_active: "\u0641\u0639\u0627\u0644",
    dash_paused: "\u0645\u062A\u0648\u0642\u0641",
    dash_expired: "\u0645\u0646\u0642\u0636\u06CC",
    dash_auto_disabled: "\u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u062E\u0648\u062F\u06A9\u0627\u0631",
    btn_main_menu: "\u0645\u0646\u0648\u06CC \u0627\u0635\u0644\u06CC",
    btn_back: "\u0628\u0627\u0632\u06AF\u0634\u062A",
    btn_back_to_list: "\u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0644\u06CC\u0633\u062A",
    total_traffic: "\u062A\u0631\u0627\u0641\u06CC\u06A9 \u06A9\u0644",
    daily_traffic: "\u062A\u0631\u0627\u0641\u06CC\u06A9 \u0631\u0648\u0632\u0627\u0646\u0647",
    lbl_status: "\u0648\u0636\u0639\u06CC\u062A",
    lbl_subscription: "\u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9",
    lbl_user_not_found: "\u26A0\uFE0F \u06A9\u0627\u0631\u0628\u0631 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F",
    lbl_none: "\u0646\u062F\u0627\u0631\u062F",
    lbl_page: "\u0635\u0641\u062D\u0647",
    select_panel: "\u{1F50C} \u06A9\u062F\u0627\u0645 \u067E\u0646\u0644 \u0631\u0627 \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u06CC\u062F \u0645\u062F\u06CC\u0631\u06CC\u062A \u06A9\u0646\u06CC\u062F\u061F",
    current_panel: "\u067E\u0646\u0644 \u0641\u0639\u0644\u06CC",
    switch_panel: "\u{1F504} \u062A\u063A\u06CC\u06CC\u0631 \u067E\u0646\u0644",
    panel_local: "\u{1F3E0} \u0627\u06CC\u0646 \u067E\u0646\u0644",
    panel_remote: "\u{1F310}",
    msg_panel_selected: "\u067E\u0646\u0644 \u0627\u0646\u062A\u062E\u0627\u0628 \u0634\u062F! \u2705",
    msg_panel_error: "\u274C \u0627\u062A\u0635\u0627\u0644 \u0628\u0647 \u067E\u0646\u0644 \u0627\u0646\u062A\u062E\u0627\u0628\u06CC \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062F.",
    msg_panel_unreachable: "\u26A0\uFE0F \u067E\u0646\u0644 \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0646\u06CC\u0633\u062A. \u0644\u0637\u0641\u0627\u064B \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.",
    btn_sub_link: "\u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9",
    sub_link_sent: "\u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0627\u0631\u0633\u0627\u0644 \u0634\u062F!",
    btn_update_usage: "\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u0645\u0635\u0631\u0641",
    tg_settings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A",
    tg_advanced: "\u067E\u06CC\u0634\u0631\u0641\u062A\u0647",
    tg_logs: "\u06AF\u0632\u0627\u0631\u0634\u200C\u0647\u0627",
    tg_sys_settings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0633\u06CC\u0633\u062A\u0645",
    tg_adv_settings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u067E\u06CC\u0634\u0631\u0641\u062A\u0647",
    tg_logs_view: "\u0645\u0634\u0627\u0647\u062F\u0647 \u06AF\u0632\u0627\u0631\u0634\u200C\u0647\u0627",
    tg_logs_clear: "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646 \u06AF\u0632\u0627\u0631\u0634\u200C\u0647\u0627",
    tg_proto: "\u067E\u0631\u0648\u062A\u06A9\u0644",
    tg_ports: "\u067E\u0648\u0631\u062A\u200C\u0647\u0627",
    tg_uuid: "\u0634\u0646\u0627\u0633\u0647 \u062F\u0633\u062A\u06AF\u0627\u0647",
    tg_path: "\u0645\u0633\u06CC\u0631 API",
    tg_pass: "\u06A9\u0644\u06CC\u062F \u0627\u0635\u0644\u06CC",
    tg_dns: "DNS",
    tg_relay: "\u0622\u06CC\u200C\u067E\u06CC \u0631\u0644\u0647",
    tg_maintenance: "\u0633\u0627\u06CC\u062A \u0627\u0633\u062A\u062A\u0627\u0631",
    tg_tfo: "TCP Fast Open",
    tg_ech: "ECH",
    tg_silent: "\u0647\u0634\u062F\u0627\u0631 \u062E\u0627\u0645\u0648\u0634",
    tg_pause: "\u06A9\u0644\u06CC\u062F \u062A\u0648\u0642\u0641",
    tg_auto_update: "\u0628\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631",
    tg_direct: "\u06A9\u0627\u0646\u0641\u06CC\u06AF \u0645\u0633\u062A\u0642\u06CC\u0645",
    tg_nat64: "NAT64",
    tg_clean_ips: "\u0622\u06CC\u200C\u067E\u06CC \u062A\u0645\u06CC\u0632",
    tg_nodes: "\u0646\u0648\u062F\u0647\u0627",
    tg_strategy: "\u0631\u0648\u0634 \u0646\u0627\u0645\u200C\u06AF\u0630\u0627\u0631\u06CC",
    tg_prefix: "\u067E\u06CC\u0634\u0648\u0646\u062F",
    tg_fake_entries: "\u0648\u0631\u0648\u062F\u06CC\u200C\u0647\u0627\u06CC \u0627\u0634\u062A\u0631\u0627\u06A9",
    tg_cf_settings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u06A9\u0644\u0648\u062F\u0641\u0644\u0631",
    tg_tg_settings: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u062A\u0644\u06AF\u0631\u0627\u0645",
    tg_backup: "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u200C\u06AF\u06CC\u0631\u06CC",
    tg_restore: "\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC",
    tg_current_val: "\u0645\u0642\u062F\u0627\u0631 \u0641\u0639\u0644\u06CC",
    tg_new_val: "\u0645\u0642\u062F\u0627\u0631 \u062C\u062F\u06CC\u062F \u0631\u0627 \u0627\u0631\u0633\u0627\u0644 \u06A9\u0646\u06CC\u062F:",
    tg_saved: "\u0630\u062E\u06CC\u0631\u0647 \u0634\u062F!",
    tg_cancelled: "\u0644\u063A\u0648 \u0634\u062F",
    tg_log_entry: "",
    tg_log_empty: "\u06AF\u0632\u0627\u0631\u0634\u06CC \u062B\u0628\u062A \u0646\u0634\u062F\u0647",
    tg_u_custom_name: "\u0646\u0627\u0645 \u0633\u0641\u0627\u0631\u0634\u06CC",
    tg_u_clean_ips: "\u0622\u06CC\u200C\u067E\u06CC \u062A\u0645\u06CC\u0632",
    tg_u_proxy_ips: "\u0622\u06CC\u200C\u067E\u06CC \u067E\u0631\u0648\u06A9\u0633\u06CC",
    tg_u_nodes: "\u0646\u0648\u062F\u0647\u0627",
    tg_u_nat64: "NAT64",
    tg_u_mode: "\u067E\u0631\u0648\u062A\u06A9\u0644",
    tg_u_ports: "\u067E\u0648\u0631\u062A\u200C\u0647\u0627",
    tg_u_conn_limit: "\u0645\u062D\u062F\u0648\u062F\u06CC\u062A \u0627\u062A\u0635\u0627\u0644",
    tg_u_panel_url: "\u0622\u062F\u0631\u0633 \u067E\u0646\u0644",
    tg_u_max_cfg: "\u062D\u062F\u0627\u06A9\u062B\u0631 \u06A9\u0627\u0646\u0641\u06CC\u06AF",
    tg_u_all: "\u0647\u0645\u0647 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A",
    tg_network: "\u0634\u0628\u06A9\u0647",
    tg_uptime: "\u0632\u0645\u0627\u0646 \u06A9\u0627\u0631\u06A9\u0631\u062F",
    tg_conns: "\u0627\u062A\u0635\u0627\u0644\u0627\u062A \u0641\u0639\u0627\u0644",
    tg_version: "\u0646\u0633\u062E\u0647",
    tg_cf_usage: "\u0645\u0635\u0631\u0641 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631",
    dash: "\u062F\u0627\u0634\u0628\u0648\u0631\u062F",
    msg_added: "\u0645\u0634\u062A\u0631\u06A9 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0627\u0636\u0627\u0641\u0647 \u0634\u062F!"
  }
};

// src/telegram/bot.js
async function fetchCloudflareUsage(accountId, apiToken) {
  if (!accountId || !apiToken) return null;
  try {
    const d = /* @__PURE__ */ new Date();
    const currentDate = d.toISOString().split("T")[0] + "T00:00:00Z";
    const query = `query GetDailyUsage($accountId: String!, $start: ISO8601DateTime!) { viewer { accounts(filter: {accountTag: $accountId}) { workersInvocationsAdaptive(limit: 1, filter: { datetime_geq: $start }) { sum { requests } } } } }`;
    const variables = { accountId, start: currentDate };
    const res = await fetchT("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ query, variables })
    });
    const json = await res.json();
    const reqs = json?.data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive?.[0]?.sum?.requests;
    return typeof reqs === "number" ? reqs : null;
  } catch (e) {
    return null;
  }
}
async function sendTelegramMessage(request, type, hostName) {
  if (!state.sysConfig.tgToken || !(state.sysConfig.tgAdminId || state.sysConfig.tgChatId)) return;
  const escMd = (s) => String(s).replace(/[_*()[`[]/g, "\\$&");
  let usageStr = "Unknown (0.00%)";
  if (state.sysConfig.cfAccountId && state.sysConfig.cfApiToken) {
    const reqs = await fetchCloudflareUsage(state.sysConfig.cfAccountId, state.sysConfig.cfApiToken);
    if (reqs !== null) {
      const limit = 1e5;
      const pct = (reqs / limit * 100).toFixed(2);
      usageStr = `${reqs}/${limit} ${pct}%`;
    }
  }
  const ip = request.headers.get("cf-connecting-ip") || "Unknown";
  const cf = request.cf || {};
  const country = cf.country || "Unknown";
  const city = cf.city || "Unknown";
  const asn = cf.asn || "Unknown";
  const asOrg = cf.asOrganization || "Unknown";
  const domain = request.headers.get("Host") || new URL(request.url).hostname;
  const path = new URL(request.url).pathname;
  const ua = request.headers.get("User-Agent") || "Unknown UA";
  const d = /* @__PURE__ */ new Date();
  const timeStr = d.toISOString();
  const text = `\u{1F4CC} Type: ${escMd(type)}
\u{1F310} IP: ${escMd(ip)}
\u{1F4CD} Location: ${escMd(country)} ${escMd(city)}
\u{1F3E2} ASN: AS${escMd(asn)} ${escMd(asOrg)}
\u{1F517} Domain: ${escMd(domain)}
\u{1F50D} Path: ${escMd(path)}
\u{1F916} UA: ${escMd(ua)}
\u{1F4C5} Time: ${escMd(timeStr)}
\u{1F4CA} Usage: ${usageStr}`;
  const h = hostName || domain;
  const langCode = state.sysConfig.tgBotLang || "fa";
  const locT = (key) => botI18n[langCode]?.[key] || botI18n["en"]?.[key] || key;
  const isPaused = state.sysConfig.isPaused || false;
  const panelUrl = `https://${h}/${encodeURI(state.sysConfig.apiRoute)}/dash`;
  const inline_keyboard = [
    [
      { text: `\u{1F4CA} ${locT("dashboard")}`, callback_data: "sys_dashboard" },
      { text: `\u{1F4C8} ${locT("statistics")}`, callback_data: "sys_stats" }
    ],
    [
      { text: `\u{1F310} ${langCode === "fa" ? "English \u{1F1FA}\u{1F1F8}" : "\u0641\u0627\u0631\u0633\u06CC \u{1F1EE}\u{1F1F7}"}`, callback_data: "sys_lang" },
      { text: isPaused ? `\u25B6\uFE0F ${locT("btn_resume")}` : `\u23F8\uFE0F ${locT("btn_pause")}`, callback_data: "sys_toggle_status" }
    ],
    [{ text: `\u{1F511} ${locT("dash")}`, web_app: { url: panelUrl } }]
  ];
  const tgUrl = `https://api.telegram.org/bot${state.sysConfig.tgToken}/sendMessage`;
  const notifyChatId = state.sysConfig.tgAdminId || state.sysConfig.tgChatId;
  try {
    await fetchT(tgUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: notifyChatId, text, parse_mode: "Markdown", reply_markup: { inline_keyboard } })
    });
  } catch (e) {
  }
}
async function handleTelegramWebhook(request, env, hostName, ctx) {
  try {
    const update = await request.json();
    const tgApi = `https://api.telegram.org/bot${state.sysConfig.tgToken}`;
    const langCode = state.sysConfig.tgBotLang || "fa";
    const t = (key) => botI18n[langCode]?.[key] || botI18n["en"]?.[key] || key;
    const callerId = update.callback_query?.from?.id?.toString() || update.message?.from?.id?.toString();
    const adminId = state.sysConfig.tgAdminId || state.sysConfig.tgChatId;
    const isAuthorized2 = adminId && callerId === adminId.toString();
    let tgState = {};
    try {
      const rawState = await d1Get(env, "tg_bot_state");
      if (rawState) tgState = JSON.parse(rawState);
    } catch (e) {
    }
    const sendOrEdit = async (chatId, text, kb = null, messageId = null) => {
      const body = { chat_id: chatId, text, parse_mode: "HTML" };
      if (kb) body.reply_markup = kb;
      const endpoint = messageId ? `${tgApi}/editMessageText` : `${tgApi}/sendMessage`;
      if (messageId) body.message_id = messageId;
      return await fetchT(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    };
    const getMainMenu = () => {
      const text = `\u2699\uFE0F <b>${t("main_menu_title")}</b>

\u{1F4CC} <b>Node:</b> <code>${state.sysConfig.name || hostName}</code>
\u{1F50B} <b>Status:</b> ${state.sysConfig.isPaused ? "\u23F8\uFE0F " + t("status_paused") : "\u25B6\uFE0F " + t("status_running")}`;
      const kb = {
        inline_keyboard: [
          [
            { text: `\u{1F465} ${t("sub_management")}`, callback_data: "subs_list:0" },
            { text: `\u2795 ${t("sub_add")}`, callback_data: "sub_add_init" }
          ],
          [
            { text: `\u{1F4CA} ${t("dashboard")}`, callback_data: "sys_dashboard" },
            { text: `\u{1F4C8} ${t("statistics")}`, callback_data: "sys_stats" }
          ],
          [
            { text: `\u{1F310} ${langCode === "fa" ? "English \u{1F1FA}\u{1F1F8}" : "\u0641\u0627\u0631\u0633\u06CC \u{1F1EE}\u{1F1F7}"}`, callback_data: "sys_lang" },
            { text: state.sysConfig.isPaused ? `\u25B6\uFE0F ${t("btn_resume")}` : `\u23F8\uFE0F ${t("btn_pause")}`, callback_data: "sys_toggle_status" }
          ],
          [{ text: `\u{1F6A8} ${t("panic_button")}`, callback_data: "sys_panic_init" }]
        ]
      };
      return { text, kb };
    };
    const getSubDetail = (uuid, userList = null) => {
      const users = userList || state.sysConfig.users || [];
      const u = users.find((usr) => usr.id === uuid);
      if (!u) return { text: t("lbl_user_not_found"), kb: { inline_keyboard: [[{ text: t("btn_back_to_list"), callback_data: "subs_list:0" }]] } };
      const idClean = u.id.replace(/-/g, "").toLowerCase();
      const sysU = state.sysUsageCache?.users?.[idClean] || { reqs: 0 };
      const usedBytes = usageTotalBytes(sysU);
      const limitBytes = limitReqToBytes(u.limitTotalReq);
      const totalGb = (usedBytes / 1073741824).toFixed(2);
      const limitGb = u.limitTotalReq ? (limitBytes / 1073741824).toFixed(2) : "Unlimited";
      const isExpired = u.expiryMs && Date.now() > u.expiryMs;
      let statusStr = "\u{1F7E2} " + t("status_active");
      if (u.isPaused) statusStr = "\u{1F534} " + t("status_disabled");
      else if (isExpired) statusStr = "\u23F0 " + t("status_expired");
      const subUrl = `https://${hostName}/${state.sysConfig.apiRoute}?sub=${encodeURIComponent(u.name)}`;
      const text = `\u{1F464} <b>${u.name}</b>

\u{1F194} <code>${u.id}</code>
\u{1F4CA} <b>${t("sub_usage")}:</b> ${totalGb} / ${limitGb} GB
\u{1F4C5} <b>${t("sub_expiry")}:</b> ${u.expiryMs ? new Date(u.expiryMs).toLocaleDateString() : t("lbl_none")}
\u{1F50B} <b>${t("sub_status")}:</b> ${statusStr}
\u{1F517} <b>${t("lbl_subscription")}:</b>
<code>${subUrl}</code>`;
      const kb = {
        inline_keyboard: [
          [
            { text: u.isPaused ? `\u25B6\uFE0F ${t("btn_resume")}` : `\u23F8\uFE0F ${t("btn_pause")}`, callback_data: `sub_toggle:${u.id}` },
            { text: `\u{1F5D1}\uFE0F ${t("btn_del")}`, callback_data: `sub_del_init:${u.id}` }
          ],
          [
            { text: `\u{1F504} ${t("reset_traffic")}`, callback_data: `sub_reset_traffic:${u.id}` },
            { text: `\u{1F4C5} ${t("extend_expiry")}`, callback_data: `sub_extend_init:${u.id}` }
          ],
          [{ text: t("btn_back_to_list"), callback_data: "subs_list:0" }]
        ]
      };
      return { text, kb };
    };
    if (update.callback_query) {
      const cb = update.callback_query;
      const chatId = cb.message?.chat?.id;
      const messageId = cb.message?.message_id;
      const data = cb.data;
      if (chatId) {
        if (!isAuthorized2) {
          await fetchT(`${tgApi}/answerCallbackQuery`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ callback_query_id: cb.id, text: t("access_denied"), show_alert: true })
          });
          return new Response("OK", { status: 200 });
        }
        tgState[chatId] = null;
        ctx?.waitUntil(d1Put(env, "tg_bot_state", JSON.stringify(tgState)).catch(() => {
        }));
        if (data === "main_menu") {
          const menu = getMainMenu();
          await sendOrEdit(chatId, menu.text, menu.kb, messageId);
        } else if (data === "sys_lang") {
          state.sysConfig.tgBotLang = langCode === "fa" ? "en" : "fa";
          await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
          const menu = getMainMenu();
          await sendOrEdit(chatId, menu.text, menu.kb, messageId);
        } else if (data === "sys_toggle_status") {
          state.sysConfig.isPaused = !state.sysConfig.isPaused;
          await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
          const menu = getMainMenu();
          await sendOrEdit(chatId, menu.text, menu.kb, messageId);
        } else if (data.startsWith("subs_list:")) {
          const page = parseInt(data.replace("subs_list:", "")) || 0;
          const users = state.sysConfig.users || [];
          const pageSize = 5;
          const totalPages = Math.ceil(users.length / pageSize) || 1;
          const curUsers = users.slice(page * pageSize, (page + 1) * pageSize);
          const rows = curUsers.map((u) => [
            { text: `${u.isPaused ? "\u{1F534}" : "\u{1F7E2}"} ${u.name}`, callback_data: `sub_detail:${u.id}` }
          ]);
          const nav = [];
          if (page > 0) nav.push({ text: "\u25C0\uFE0F Prev", callback_data: `subs_list:${page - 1}` });
          nav.push({ text: `${page + 1}/${totalPages}`, callback_data: "noop" });
          if (page + 1 < totalPages) nav.push({ text: "Next \u25B6\uFE0F", callback_data: `subs_list:${page + 1}` });
          rows.push(nav);
          rows.push([{ text: `\u2795 ${t("sub_add")}`, callback_data: "sub_add_init" }, { text: t("btn_main_menu"), callback_data: "main_menu" }]);
          await sendOrEdit(chatId, `\u{1F465} <b>${t("subs_list")}</b> (${users.length})`, { inline_keyboard: rows }, messageId);
        } else if (data.startsWith("sub_detail:")) {
          const uuid = data.replace("sub_detail:", "");
          const detail = getSubDetail(uuid);
          await sendOrEdit(chatId, detail.text, detail.kb, messageId);
        } else if (data.startsWith("sub_toggle:")) {
          const uuid = data.replace("sub_toggle:", "");
          const u = (state.sysConfig.users || []).find((usr) => usr.id === uuid);
          if (u) {
            u.isPaused = !u.isPaused;
            if (!u.isPaused) {
              u.disabledReason = null;
              u.disabledAt = null;
            }
            await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
          }
          const detail = getSubDetail(uuid);
          await sendOrEdit(chatId, detail.text, detail.kb, messageId);
        } else if (data.startsWith("sub_reset_traffic:")) {
          const uuid = data.replace("sub_reset_traffic:", "");
          const uId = uuid.replace(/-/g, "").toLowerCase();
          if (state.sysUsageCache.users?.[uId]) {
            state.sysUsageCache.users[uId].reqs = 0;
            state.sysUsageCache.users[uId].dReqs = 0;
            await cachedD1Put(env, "sys_usage", JSON.stringify(state.sysUsageCache));
          }
          const detail = getSubDetail(uuid);
          await sendOrEdit(chatId, `\u2705 ${t("msg_traffic_reset")}

${detail.text}`, detail.kb, messageId);
        } else if (data.startsWith("sub_del_init:")) {
          const uuid = data.replace("sub_del_init:", "");
          const u = (state.sysConfig.users || []).find((usr) => usr.id === uuid);
          const name = u ? u.name : "";
          const text = `${t("msg_confirm_del")}

\u{1F464} <b>${name}</b>`;
          const kb = {
            inline_keyboard: [
              [
                { text: `\u2705 ${t("btn_confirm")}`, callback_data: `sub_del_confirm:${uuid}` },
                { text: `\u274C ${t("btn_cancel")}`, callback_data: `sub_detail:${uuid}` }
              ]
            ]
          };
          await sendOrEdit(chatId, text, kb, messageId);
        } else if (data.startsWith("sub_del_confirm:")) {
          const uuid = data.replace("sub_del_confirm:", "");
          state.sysConfig.users = (state.sysConfig.users || []).filter((usr) => usr.id !== uuid);
          await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
          await sendOrEdit(chatId, `\u2705 ${t("msg_deleted")}`, {
            inline_keyboard: [[{ text: t("btn_back_to_list"), callback_data: "subs_list:0" }]]
          }, messageId);
        } else if (data === "sub_add_init") {
          tgState[chatId] = { step: "sub_add_name" };
          ctx?.waitUntil(d1Put(env, "tg_bot_state", JSON.stringify(tgState)).catch(() => {
          }));
          await sendOrEdit(chatId, `\u2795 ${t("msg_enter_name")}`, {
            inline_keyboard: [[{ text: `\u274C ${t("btn_cancel")}`, callback_data: "subs_list:0" }]]
          }, messageId);
        } else if (data === "sys_panic_init") {
          await sendOrEdit(chatId, `${t("msg_confirm_panic")}`, {
            inline_keyboard: [
              [
                { text: `\u{1F6A8} YES PANIC \u{1F6A8}`, callback_data: "sys_panic_confirm" },
                { text: `\u274C Cancel`, callback_data: "main_menu" }
              ]
            ]
          }, messageId);
        } else if (data === "sys_panic_confirm") {
          state.sysConfig.apiRoute = Array.from(crypto.getRandomValues(new Uint8Array(8))).map((b) => b.toString(16).padStart(2, "0")).join("");
          state.sysConfig.isPaused = true;
          await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
          await sendOrEdit(chatId, `${t("msg_panic")}

\u{1F511} New Secret Path: <code>${state.sysConfig.apiRoute}</code>`, {
            inline_keyboard: [[{ text: t("btn_main_menu"), callback_data: "main_menu" }]]
          }, messageId);
        } else if (data === "sys_dashboard" || data === "sys_stats") {
          const users = state.sysConfig.users || [];
          const activeCount = users.filter((u) => !u.isPaused && (!u.expiryMs || Date.now() <= u.expiryMs)).length;
          const pausedCount = users.filter((u) => u.isPaused).length;
          const text = `\u{1F4CA} <b>${t("dashboard")}</b>

\u{1F465} <b>Total Users:</b> ${users.length}
\u{1F7E2} <b>Active:</b> ${activeCount}
\u23F8\uFE0F <b>Paused:</b> ${pausedCount}
\u{1F50C} <b>Conns:</b> ${state.activeConnections}
\u{1F4E6} <b>Version:</b> ${state.sysConfig.version || "3.0.4"}`;
          await sendOrEdit(chatId, text, { inline_keyboard: [[{ text: t("btn_main_menu"), callback_data: "main_menu" }]] }, messageId);
        }
      }
    } else if (update.message) {
      const msg = update.message;
      const chatId = msg.chat?.id;
      const text = (msg.text || "").trim();
      if (chatId && isAuthorized2) {
        const stateObj = tgState[chatId];
        if (stateObj && stateObj.step === "sub_add_name") {
          const newUuid = crypto.randomUUID();
          if (!state.sysConfig.users) state.sysConfig.users = [];
          state.sysConfig.users.push({
            id: newUuid,
            name: text,
            limitTotalReq: null,
            limitDailyReq: null,
            expiryMs: null,
            createdAt: Date.now()
          });
          await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
          tgState[chatId] = null;
          ctx?.waitUntil(d1Put(env, "tg_bot_state", JSON.stringify(tgState)).catch(() => {
          }));
          const detail = getSubDetail(newUuid);
          await sendOrEdit(chatId, `\u2705 ${t("msg_added")}

${detail.text}`, detail.kb);
          return new Response("OK", { status: 200 });
        }
        if (text === "/start" || text === "/menu") {
          const menu2 = getMainMenu();
          await sendOrEdit(chatId, menu2.text, menu2.kb);
          return new Response("OK", { status: 200 });
        }
        const menu = getMainMenu();
        await sendOrEdit(chatId, menu.text, menu.kb);
      } else if (chatId) {
        const lookupId = text.replace(/^https?:\/\//, "").replace(/\/.*$/, "").trim();
        const matchedUser = (state.sysConfig.users || []).find(
          (u) => u.id === lookupId || u.name.toLowerCase() === lookupId.toLowerCase()
        );
        if (matchedUser) {
          const detail = getSubDetail(matchedUser.id);
          await sendOrEdit(chatId, detail.text, detail.kb);
        } else {
          await sendOrEdit(chatId, langCode === "fa" ? "\u06A9\u0627\u0631\u0628\u0631\u06CC \u0628\u0627 \u0627\u06CC\u0646 \u0634\u0646\u0627\u0633\u0647 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F." : "No user found with this ID.");
        }
      }
    }
    return new Response("OK", { status: 200 });
  } catch (e) {
    return new Response("OK", { status: 200 });
  }
}

// src/api.js
var LOGIN_ATTEMPTS = /* @__PURE__ */ new Map();
var LOGIN_FAIL_LIMIT = 15;
var LOGIN_WINDOW_MS = 15 * 60 * 1e3;
function authBlocked(ip) {
  try {
    const r = LOGIN_ATTEMPTS.get(ip);
    if (!r) return false;
    if (Date.now() - r.first > LOGIN_WINDOW_MS) {
      LOGIN_ATTEMPTS.delete(ip);
      return false;
    }
    return r.n >= LOGIN_FAIL_LIMIT;
  } catch (e) {
    return false;
  }
}
function authFail(ip) {
  try {
    const now = Date.now();
    let r = LOGIN_ATTEMPTS.get(ip);
    if (!r || now - r.first > LOGIN_WINDOW_MS) r = { n: 0, first: now };
    r.n++;
    LOGIN_ATTEMPTS.set(ip, r);
    if (LOGIN_ATTEMPTS.size > 1e4) LOGIN_ATTEMPTS.clear();
  } catch (e) {
  }
}
function authClear(ip) {
  try {
    LOGIN_ATTEMPTS.delete(ip);
  } catch (e) {
  }
}
function isPanelApiKey(key) {
  if (!key || !state.sysConfig.panelApiKeys || !Array.isArray(state.sysConfig.panelApiKeys)) return false;
  return state.sysConfig.panelApiKeys.some((k) => k.key === key);
}
function extractAuthKey(request, data) {
  const authHeader = request.headers.get("Authorization") || "";
  const authKey = authHeader.replace("Bearer ", "") || "";
  let bodyKey = "";
  if (data && typeof data === "object") bodyKey = data.key || "";
  return authKey || bodyKey;
}
function isAuthorized(request, data) {
  try {
    const ip = request?.headers?.get("cf-connecting-ip") || "Unknown";
    if (authBlocked(ip)) return false;
    const key = extractAuthKey(request, data);
    const ok = key === state.sysConfig.masterKey || isPanelApiKey(key);
    if (!ok) authFail(ip);
    return ok;
  } catch (e) {
    return false;
  }
}
async function handleAuth(request, hostName, ctx, env) {
  try {
    const data = await request.json();
    const ip = request.headers.get("cf-connecting-ip") || "Unknown";
    if (authBlocked(ip)) {
      return new Response(JSON.stringify({ success: false, error: "Too many attempts" }), { status: 429 });
    }
    const loginKey = extractAuthKey(request, data);
    if (loginKey === state.sysConfig.masterKey || isPanelApiKey(loginKey)) {
      authClear(ip);
      ctx?.waitUntil(logActivity(env, "Auth Success", `Successful login from ${ip}`));
      let usageData = {};
      for (let [k, v] of state.uuidUsage.entries()) {
        usageData[k] = { ...v, connects: state.activeConns.get(k) || 0 };
      }
      return new Response(
        JSON.stringify({
          success: true,
          config: isPanelApiKey(loginKey) ? {
            ...state.sysConfig,
            masterKey: "[PROTECTED]",
            panelApiKeys: "[PROTECTED]",
            cfApiToken: "[PROTECTED]",
            cfAccountId: "[PROTECTED]",
            cfWorkerName: "[PROTECTED]",
            tgToken: "[PROTECTED]",
            tgChatId: "[PROTECTED]",
            tgAdminId: "[PROTECTED]",
            syncApiKey: "[PROTECTED]"
          } : state.sysConfig,
          deviceId: state.activeDeviceId,
          network: { ip, colo: request.cf?.colo || "Unknown" },
          usage: usageData,
          sysUsage: state.sysUsageCache?.users || {},
          version: CURRENT_VERSION,
          profiles: getAllProfiles().map((p) => ({
            name: p.name,
            id: p.id,
            sync: `https://${hostName}/${state.sysConfig.apiRoute}${p.name === "Default" ? "" : "?sub=" + encodeURIComponent(p.name)}`
          }))
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    ctx?.waitUntil(logActivity(env, "Auth Failed", `Failed login attempt from ${ip}`));
    authFail(ip);
    if (ctx) ctx.waitUntil(sendTelegramMessage(request, "Failed login attempt", hostName));
    return new Response(JSON.stringify({ success: false }), { status: 401 });
  } catch (e) {
    return new Response(JSON.stringify({ success: false }), { status: 400 });
  }
}
async function handleConfigSync(request, env, ctx) {
  try {
    const data = await request.json();
    const syncGateIp = request.headers.get("cf-connecting-ip") || "Unknown";
    if (authBlocked(syncGateIp)) {
      return new Response(JSON.stringify({ success: false, error: "Too many attempts" }), { status: 429 });
    }
    const isAuthSync = data.key === state.sysConfig.masterKey || data.oldKey && data.oldKey === state.sysConfig.masterKey || isPanelApiKey(data.key) || isPanelApiKey(data.oldKey);
    if (!isAuthSync) {
      authFail(syncGateIp);
      return new Response(JSON.stringify({ success: false, error: "Unauthorized" }), { status: 401 });
    }
    authClear(syncGateIp);
    if (data.config) {
      state.sysConfig = { ...state.sysConfig, ...data.config };
      await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
      ctx?.waitUntil(logActivity(env, "Config Synced", "System configuration synced via API"));
    }
    return new Response(JSON.stringify({ success: true, config: state.sysConfig }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}
async function handleUsersApi(request, env, ctx) {
  try {
    const url = new URL(request.url);
    const method = request.method;
    const userId = url.searchParams.get("id");
    const action = url.searchParams.get("action");
    const gateIp = request.headers.get("cf-connecting-ip") || "Unknown";
    if (authBlocked(gateIp)) {
      return new Response(JSON.stringify({ success: false, error: "Too many attempts" }), { status: 429 });
    }
    const authKey = extractAuthKey(request, null);
    if (authKey !== state.sysConfig.masterKey && !isPanelApiKey(authKey)) {
      authFail(gateIp);
      return new Response(JSON.stringify({ success: false, error: "Unauthorized" }), { status: 401 });
    }
    authClear(gateIp);
    if (method === "GET" && !userId) {
      const enriched = (state.sysConfig.users || []).map((u) => {
        const idClean = u.id.replace(/-/g, "").toLowerCase();
        const sysU = state.sysUsageCache?.users?.[idClean] || { reqs: 0, dReqs: 0 };
        return {
          ...u,
          usage: {
            total: usageTotalBytes(sysU),
            limit: limitReqToBytes(u.limitTotalReq),
            daily: sysU.dReqs || 0
          }
        };
      });
      return new Response(JSON.stringify({ success: true, users: enriched }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (method === "POST" && !userId) {
      const body = await request.json();
      const newId = crypto.randomUUID();
      const newUser = {
        id: newId,
        name: body.name || "Subscriber",
        limitTotalReq: body.trafficLimit ? Math.floor(parseFloat(body.trafficLimit) * 6e3) : null,
        expiryMs: body.expiryDays ? Date.now() + parseInt(body.expiryDays) * 864e5 : null,
        notes: body.notes || "",
        createdAt: Date.now()
      };
      if (!state.sysConfig.users) state.sysConfig.users = [];
      state.sysConfig.users.push(newUser);
      await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
      return new Response(JSON.stringify({ success: true, user: newUser }), { status: 201 });
    }
    if (method === "DELETE" && userId) {
      const idx = (state.sysConfig.users || []).findIndex((u) => u.id === userId);
      if (idx === -1) return new Response(JSON.stringify({ success: false, error: "Not found" }), { status: 404 });
      const deleted = state.sysConfig.users.splice(idx, 1)[0];
      await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
      return new Response(JSON.stringify({ success: true, deleted: deleted.id }));
    }
    if (method === "POST" && userId && action === "toggle") {
      const u = (state.sysConfig.users || []).find((usr) => usr.id === userId);
      if (!u) return new Response(JSON.stringify({ success: false, error: "Not found" }), { status: 404 });
      u.isPaused = !u.isPaused;
      await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
      return new Response(JSON.stringify({ success: true, user: u }));
    }
    if (method === "POST" && userId && action === "reset") {
      const uIdClean = userId.replace(/-/g, "").toLowerCase();
      if (state.sysUsageCache.users?.[uIdClean]) {
        state.sysUsageCache.users[uIdClean].reqs = 0;
        state.sysUsageCache.users[uIdClean].dReqs = 0;
        await cachedD1Put(env, "sys_usage", JSON.stringify(state.sysUsageCache));
      }
      return new Response(JSON.stringify({ success: true, message: "Traffic reset" }));
    }
    return new Response(JSON.stringify({ success: false, error: "Invalid action" }), { status: 400 });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}
async function handleStatsApi(request, env) {
  try {
    const users = state.sysConfig.users || [];
    const activeUsers = users.filter((u) => !u.isPaused).length;
    const upSeconds = Math.floor((Date.now() - state.isolateStartTime) / 1e3);
    return new Response(
      JSON.stringify({
        success: true,
        stats: {
          users: { total: users.length, active: activeUsers },
          system: { uptimeSeconds: upSeconds, activeConnections: state.activeConnections, version: CURRENT_VERSION },
          relays: await relayHealthSnapshotAsync(env)
        }
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}
function cmpVersions(a, b) {
  const strip = (v) => String(v).replace(/^v/, "").trim();
  const pa = strip(a).split(".").map(Number);
  const pb = strip(b).split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const na = pa[i] || 0, nb = pb[i] || 0;
    if (na > nb) return 1;
    if (nb > na) return -1;
  }
  return 0;
}
async function handleUpdateApi(request, env, ctx) {
  try {
    const data = await request.json();
    const repo = (state.sysConfig.githubRepo || "reza1reza2r/reza-nahan").replace(/https?:\/\/github\.com\//, "").trim();
    if (data.action === "check") {
      const res = await fetchT(`https://raw.githubusercontent.com/${repo}/main/version`);
      const remoteVer = res.ok ? (await res.text()).trim() : null;
      return new Response(JSON.stringify({
        success: true,
        currentVersion: CURRENT_VERSION,
        remoteVersion: remoteVer,
        hasUpdate: remoteVer ? cmpVersions(CURRENT_VERSION, remoteVer) < 0 : false
      }), { headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ success: false, error: "Action not supported" }), { status: 400 });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}
async function handleApiKeys(request, env, ctx) {
  try {
    const method = request.method;
    if (method === "GET") {
      const keys = (state.sysConfig.panelApiKeys || []).map((k) => ({
        id: k.id,
        name: k.name,
        keyPreview: k.key.slice(0, 8) + "..." + k.key.slice(-4)
      }));
      return new Response(JSON.stringify({ success: true, keys }), { headers: { "Content-Type": "application/json" } });
    }
    if (method === "POST") {
      const body = await request.json();
      if (body.action === "create") {
        const newKey = generateApiKey(body.name);
        if (!state.sysConfig.panelApiKeys) state.sysConfig.panelApiKeys = [];
        state.sysConfig.panelApiKeys.push(newKey);
        await cachedD1Put(env, "sys_config", JSON.stringify(state.sysConfig));
        return new Response(JSON.stringify({ success: true, key: newKey }), { status: 201 });
      }
    }
    return new Response(JSON.stringify({ success: false, error: "Invalid request" }), { status: 400 });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}
async function handleSyncPanel(request, env, ctx) {
  try {
    const payload = await request.json();
    return new Response(JSON.stringify({ success: true, received: payload }), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ success: false }), { status: 400 });
  }
}

// src/subs/generators.js
var DEFAULT_SINGBOX_TEMPLATE = {
  log: { level: "info", timestamp: true },
  dns: {
    servers: [
      { tag: "google", address: "tls://8.8.8.8", detour: "select" },
      { tag: "local", address: "223.5.5.5", detour: "direct" }
    ],
    rules: [{ outbound: ["any"], server: "local" }],
    final: "google",
    strategy: "prefer_ipv4",
    optimistic: true,
    reverse_mapping: true
  },
  inbounds: [{ type: "mixed", tag: "mixed-in", listen: "127.0.0.1", listen_port: 2080, set_system_proxy: false }],
  outbounds: ["__OUTBOUNDS__"],
  route: {
    rules: [
      { ip_is_private: true, outbound: "direct" },
      { protocol: "dns", action: "hijack-dns" },
      { action: "route", outbound: "select" }
    ],
    final: "select",
    auto_detect_interface: true
  },
  experimental: {
    cache_file: { enabled: true, path: "cache.db", store_dns: true },
    clash_api: { external_controller: "127.0.0.1:9090", access_control_allow_origin: ["*"], access_control_allow_private_network: true }
  }
};
var DEFAULT_V_TEMPLATE = {
  log: { loglevel: "warning" },
  inbounds: [
    { tag: "socks-in", port: 10808, listen: "127.0.0.1", protocol: "socks", settings: { auth: "noauth", udp: true }, sniffing: { enabled: true, destOverride: ["http", "tls", "quic"] } },
    { tag: "http-in", port: 10809, listen: "127.0.0.1", protocol: "http", settings: { auth: "noauth" }, sniffing: { enabled: true, destOverride: ["http", "tls", "quic"] } }
  ],
  outbounds: ["__OUTBOUNDS__"],
  routing: {
    domainStrategy: "AsIs",
    rules: [
      { type: "field", outboundTag: "block", protocol: ["bittorrent"] },
      { type: "field", outboundTag: "direct", ip: ["geoip:private", "geoip:cn"], domain: ["geosite:cn"] }
    ],
    strategy: "rules"
  }
};
var clashTemplate = null;
var singboxTemplate = DEFAULT_SINGBOX_TEMPLATE;
var VTemplate = DEFAULT_V_TEMPLATE;
async function fetchTemplates() {
  const repo = state.sysConfig.githubRepo || "reza1reza2r/reza-nahan";
  if (!clashTemplate) {
    try {
      const res = await fetchT(`https://raw.githubusercontent.com/${repo}/main/clash.yml`);
      if (res.ok) clashTemplate = await res.text();
    } catch (e) {
    }
  }
  try {
    const res = await fetchT(`https://raw.githubusercontent.com/${repo}/main/singbox.json`);
    if (res.ok) singboxTemplate = await res.json();
  } catch (e) {
  }
  try {
    const res = await fetchT(`https://raw.githubusercontent.com/${repo}/main/v.json`);
    if (res.ok) VTemplate = await res.json();
  } catch (e) {
  }
}
function getCustomRouting() {
  const cr = state.sysConfig.customRouting || "";
  const lines = cr.split("\n").map((l) => l.trim()).filter(Boolean);
  const domains = [];
  const ips = [];
  const geoips = [];
  const geosites = [];
  for (const l of lines) {
    const low = l.toLowerCase();
    if (low.startsWith("geoip:")) geoips.push(l.substring(6).trim().toUpperCase());
    else if (low.startsWith("geosite:")) geosites.push(l.substring(8).trim().toLowerCase());
    else if (l.match(/^[0-9\.\/:]+$/)) ips.push(l);
    else domains.push(l);
  }
  return { domains, ips, geoips, geosites };
}
async function buildUriProfileEntries(hostName, targetSub = null, allowInsecure = false) {
  const entries = [];
  const unified = await generateUnifiedProxies(hostName, targetSub, allowInsecure);
  const reqPath = encodeURI(`/${state.sysConfig.apiRoute}`);
  unified.forEach((p) => {
    let ext = `security=${p.tls ? "tls" : "none"}&sni=${p.servername}&fp=${state.sysConfig.agent}&type=ws&host=${p.servername}&path=${reqPath}`;
    if (state.sysConfig.enableOpt2) ext += "&pbk=enabled";
    ext += `&allowInsecure=${allowInsecure ? "1" : "0"}`;
    ext += buildSegFragmentParam(p.profile);
    ext += buildTlsMaskParam(p.profile);
    const geoLabel = p.geo && p.geo.country ? `${p.geo.flag || ""} ${p.geo.country}`.trim() : "";
    const label = [geoLabel, `${p.server}:${p.port}`].filter(Boolean).join(" \xB7 ");
    if (p.proto === "vless") {
      entries.push({ name: p.tag, proto: "vless", label, uri: `${getAlpha()}://${p.uuid}@${p.server}:${p.port}?encryption=none&${ext}#${p.tag}` });
    } else {
      const trExt = `security=${p.tls ? "tls" : "none"}&sni=${p.servername}&fp=${state.sysConfig.agent}&type=ws&host=${p.servername}&path=${encodeURIComponent(p.path)}&allowInsecure=${allowInsecure ? "1" : "0"}${state.sysConfig.enableOpt2 ? "&pbk=enabled" : ""}${buildSegFragmentParam(p.profile)}${buildTlsMaskParam(p.profile)}`;
      entries.push({ name: p.tag, proto: "trojan", label, uri: `${getBeta()}://${p.password}@${p.server}:${p.port}?${trExt}#${p.tag}` });
    }
  });
  const parsedUpstream = parseVlessUri(state.sysConfig.upstreamUri);
  if (parsedUpstream) entries.unshift({ name: parsedUpstream.name || "Upstream", proto: "vless", label: "Upstream", uri: parsedUpstream.raw });
  return entries;
}
async function buildUriProfile(hostName, targetSub = null, allowInsecure = false) {
  const lines = [];
  const fakeNames = getFakeConfigNames(targetSub);
  fakeNames.forEach((name) => {
    lines.push(`trojan://00000000-0000-0000-0000-000000000000@127.0.0.1:1080?security=none#${encodeURIComponent(name)}`);
  });
  const entries = await buildUriProfileEntries(hostName, targetSub, allowInsecure);
  entries.forEach((e) => lines.push(e.uri));
  return lines.join("\n");
}
async function buildYamlProfile(hostName, targetSub = null, allowInsecure = false) {
  const proxies = [];
  const proxyNames = [];
  const fakeNames = getFakeConfigNames(targetSub);
  fakeNames.forEach((name) => {
    proxies.push(
      `- name: "${name}"
  type: ${getBeta()}
  server: 127.0.0.1
  port: 80
  password: "${state.activeDeviceId}"
  udp: true
  tls: false`
    );
  });
  const unified = await generateUnifiedProxies(hostName, targetSub, allowInsecure);
  const countryGroups = /* @__PURE__ */ new Map();
  unified.forEach((p) => {
    proxyNames.push(`"${p.tag}"`);
    const cKey = p.geo.country || "Unknown";
    if (!countryGroups.has(cKey)) countryGroups.set(cKey, { flag: p.geo.flag || "\u{1F310}", proxies: [] });
    countryGroups.get(cKey).proxies.push(p.tag);
    if (p.proto === "vless") {
      proxies.push(
        `- name: "${p.tag.replace(/"/g, '""')}"
  type: ${getAlpha()}
  server: ${p.server}
  port: ${p.port}
  uuid: ${p.uuid}
  udp: true
  tls: ${p.tls}
  servername: ${p.servername}
  client-fingerprint: ${state.sysConfig.agent || "random"}
  network: ws
  ws-opts:
    path: "${p.path}"
    headers:
      Host: ${p.servername}
  skip-cert-verify: ${allowInsecure}
${state.sysConfig.enableOpt1 ? "  tfo: true" : ""}`
      );
    } else {
      proxies.push(
        `- name: "${p.tag.replace(/"/g, '""')}"
  type: ${getBeta()}
  server: ${p.server}
  port: ${p.port}
  password: "${p.password}"
  udp: true
  tls: ${p.tls}
  sni: ${p.servername}
  client-fingerprint: ${state.sysConfig.agent || "random"}
  network: ws
  ws-opts:
    path: "${p.path}"
    headers:
      Host: ${p.servername}
  skip-cert-verify: ${allowInsecure}
${state.sysConfig.enableOpt1 ? "  tfo: true" : ""}`
      );
    }
  });
  const parsedUpstreamYaml = parseVlessUri(state.sysConfig.upstreamUri);
  if (parsedUpstreamYaml) {
    const upProxy = upstreamToClashProxy(parsedUpstreamYaml);
    const upYaml = `- name: "${upProxy.name.replace(/"/g, '""')}"
  type: ${getAlpha()}
  server: ${upProxy.server}
  port: ${upProxy.port}
  uuid: ${upProxy.uuid}
  udp: true
  tls: ${upProxy.tls}
  servername: ${upProxy.servername}
  client-fingerprint: ${upProxy["client-fingerprint"] || "random"}
  skip-cert-verify: ${upProxy["skip-cert-verify"]}
  network: ${upProxy.network}
  ws-opts:
    path: "${upProxy["ws-opts"]?.path || "/"}"
    headers:
      Host: ${upProxy["ws-opts"]?.headers?.Host || upProxy.servername}`;
    proxies.unshift(upYaml);
    proxyNames.unshift(`"${upProxy.name}"`);
  }
  const sortedCountries = Array.from(countryGroups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  let groupsYaml = 'proxy-groups:\n  - name: "\u2705 Selector"\n    type: select\n    proxies:\n      - "\u26A1 Fastest"\n      - "\u{1F590} Manual"\n';
  sortedCountries.forEach(([country, info]) => {
    groupsYaml += `      - "${info.flag} ${country}"
`;
  });
  groupsYaml += '\n  - name: "\u26A1 Fastest"\n    type: url-test\n    url: "https://www.gstatic.com/generate_204"\n    interval: 30\n    tolerance: 50\n    proxies:\n';
  proxyNames.forEach((n) => {
    groupsYaml += `      - ${n}
`;
  });
  groupsYaml += '\n  - name: "\u{1F590} Manual"\n    type: select\n    proxies:\n';
  proxyNames.forEach((n) => {
    groupsYaml += `      - ${n}
`;
  });
  sortedCountries.forEach(([country, info]) => {
    groupsYaml += `
  - name: "${info.flag} ${country}"
    type: url-test
    url: "https://www.gstatic.com/generate_204"
    interval: 30
    tolerance: 50
    proxies:
`;
    info.proxies.forEach((name) => {
      groupsYaml += `      - "${name}"
`;
    });
  });
  const cr = getCustomRouting();
  const customRules = [];
  cr.domains.forEach((d) => {
    customRules.push(`  - DOMAIN,${d},DIRECT`);
    customRules.push(`  - DOMAIN-SUFFIX,${d},DIRECT`);
  });
  cr.ips.forEach((ip) => customRules.push(`  - IP-CIDR,${ip},DIRECT`));
  cr.geoips.forEach((g) => customRules.push(`  - GEOIP,${g},DIRECT`));
  cr.geosites.forEach((g) => customRules.push(`  - GEOSITE,${g},DIRECT`));
  const rulesOutput = customRules.length > 0 ? customRules.join("\n") : `  - DOMAIN-SUFFIX,ir,DIRECT
  - DOMAIN-KEYWORD,gov.ir,DIRECT
  - DOMAIN-SUFFIX,fa,DIRECT
  - GEOIP,IR,DIRECT`;
  return `mixed-port: 7890
ipv6: true
allow-lan: false
mode: rule
log-level: warning
proxies:
${proxies.join("\n")}

${groupsYaml}
rules:
${rulesOutput}
  - MATCH,\u2705 Selector
`;
}
async function buildClashJsonProfile(hostName, targetSub = null, allowInsecure = false) {
  const proxiesArr = [];
  const dynamicTags = [];
  const fakeNames = getFakeConfigNames(targetSub);
  fakeNames.forEach((name) => {
    proxiesArr.push({ name, type: "trojan", server: "127.0.0.1", port: 80, password: state.activeDeviceId, tls: false, udp: true });
  });
  const unified = await generateUnifiedProxies(hostName, targetSub, allowInsecure);
  const countryGroups = /* @__PURE__ */ new Map();
  unified.forEach((p) => {
    dynamicTags.push(p.tag);
    const cKey = p.geo.country || "Unknown";
    if (!countryGroups.has(cKey)) countryGroups.set(cKey, { flag: p.geo.flag || "\u{1F310}", proxies: [] });
    countryGroups.get(cKey).proxies.push(p.tag);
    if (p.proto === "vless") {
      proxiesArr.push({
        name: p.tag,
        type: "vless",
        server: p.server,
        port: p.port,
        uuid: p.uuid,
        udp: true,
        tls: p.tls,
        servername: p.servername,
        "client-fingerprint": state.sysConfig.agent || "random",
        "skip-cert-verify": allowInsecure,
        network: "ws",
        "ws-opts": { path: p.path, headers: { Host: p.servername } }
      });
    } else {
      proxiesArr.push({
        name: p.tag,
        type: "trojan",
        server: p.server,
        port: p.port,
        password: p.password,
        udp: true,
        tls: p.tls,
        sni: p.servername,
        "client-fingerprint": state.sysConfig.agent || "random",
        "skip-cert-verify": allowInsecure,
        network: "ws",
        "ws-opts": { path: p.path, headers: { Host: p.servername } }
      });
    }
  });
  const parsedUpstream = parseVlessUri(state.sysConfig.upstreamUri);
  if (parsedUpstream) {
    const upProxy = upstreamToClashProxy(parsedUpstream);
    proxiesArr.unshift(upProxy);
    dynamicTags.unshift(upProxy.name);
  }
  const groupsJson = [
    { name: "\u2705 Selector", type: "select", proxies: ["\u26A1 Fastest", "\u{1F590} Manual"] },
    { name: "\u26A1 Fastest", type: "url-test", url: "https://www.gstatic.com/generate_204", interval: 30, proxies: [...dynamicTags] },
    { name: "\u{1F590} Manual", type: "select", proxies: [...dynamicTags] }
  ];
  countryGroups.forEach((info, country) => {
    const groupName = `${info.flag} ${country}`;
    groupsJson[0].proxies.push(groupName);
    groupsJson.push({ name: groupName, type: "url-test", url: "https://www.gstatic.com/generate_204", interval: 30, proxies: info.proxies });
  });
  return {
    "mixed-port": 7890,
    ipv6: true,
    mode: "rule",
    proxies: proxiesArr,
    "proxy-groups": groupsJson,
    rules: ["MATCH,\u2705 Selector"]
  };
}
async function buildSingBoxJsonProfile(hostName, targetSub = null, allowInsecure = false) {
  const outboundsArr = [];
  const dynamicTags = [];
  const fakeNames = getFakeConfigNames(targetSub);
  fakeNames.forEach((name) => {
    outboundsArr.push({ type: "direct", tag: name });
  });
  const unified = await generateUnifiedProxies(hostName, targetSub, allowInsecure);
  unified.forEach((p) => {
    dynamicTags.push(p.tag);
    if (p.proto === "vless") {
      outboundsArr.push({
        type: "vless",
        tag: p.tag,
        server: p.server,
        server_port: p.port,
        uuid: p.uuid,
        network: "tcp",
        tls: { enabled: p.tls, server_name: p.servername, insecure: allowInsecure, utls: { enabled: true, fingerprint: "randomized" } },
        transport: { type: "ws", path: p.path, headers: { Host: p.servername } }
      });
    } else {
      outboundsArr.push({
        type: "trojan",
        tag: p.tag,
        server: p.server,
        server_port: p.port,
        password: p.password,
        network: "tcp",
        tls: { enabled: p.tls, server_name: p.servername, insecure: allowInsecure, utls: { enabled: true, fingerprint: "randomized" } },
        transport: { type: "ws", path: p.path, headers: { Host: p.servername } }
      });
    }
  });
  const parsedUpstream = parseVlessUri(state.sysConfig.upstreamUri);
  if (parsedUpstream) {
    const upstreamOb = upstreamToSingboxOb(parsedUpstream);
    outboundsArr.forEach((ob) => {
      if (ob.type !== "direct") ob.detour = upstreamOb.tag;
    });
    outboundsArr.unshift(upstreamOb);
  }
  await fetchTemplates();
  if (singboxTemplate) {
    const tpl = JSON.parse(JSON.stringify(singboxTemplate));
    const newOutbounds = [];
    const allProxies = outboundsArr.map((o) => o.tag);
    for (const ob of tpl.outbounds || []) {
      if (ob === "__OUTBOUNDS__") newOutbounds.push(...outboundsArr);
      else if (ob.outbounds && ob.outbounds.includes("{all_proxies}")) {
        const obCpy = { ...ob, outbounds: ob.outbounds.flatMap((t) => t === "{all_proxies}" ? allProxies : [t]) };
        newOutbounds.push(obCpy);
      } else {
        newOutbounds.push(ob);
      }
    }
    tpl.outbounds = newOutbounds;
    return tpl;
  }
  return { log: { disabled: false, level: "warn" }, inbounds: [], outbounds: outboundsArr, route: { rules: [] } };
}
async function buildVJsonProfile(hostName, targetSub = null, allowInsecure = false) {
  const outboundsArr = [];
  const unified = await generateUnifiedProxies(hostName, targetSub, allowInsecure);
  unified.forEach((p) => {
    if (p.proto === "vless") {
      outboundsArr.push({
        tag: p.tag,
        protocol: "vless",
        settings: { vnext: [{ address: p.server, port: p.port, users: [{ id: p.uuid, encryption: "none" }] }] },
        streamSettings: {
          network: "ws",
          security: p.tls ? "tls" : "none",
          tlsSettings: p.tls ? { serverName: p.servername, allowInsecure } : void 0,
          wsSettings: { path: p.path, headers: { Host: p.servername } },
          ...getSegStreamExtra(p.profile)
        }
      });
    } else {
      outboundsArr.push({
        tag: p.tag,
        protocol: "trojan",
        settings: { servers: [{ address: p.server, port: p.port, password: p.password }] },
        streamSettings: {
          network: "ws",
          security: p.tls ? "tls" : "none",
          tlsSettings: p.tls ? { serverName: p.servername, allowInsecure } : void 0,
          wsSettings: { path: p.path, headers: { Host: p.servername } },
          ...getSegStreamExtra(p.profile)
        }
      });
    }
  });
  const parsedUpstream = parseVlessUri(state.sysConfig.upstreamUri);
  if (parsedUpstream) {
    const upstreamOb = upstreamToV2RayOb(parsedUpstream);
    outboundsArr.forEach((ob) => {
      ob.proxySettings = { tag: upstreamOb.tag };
    });
    outboundsArr.unshift(upstreamOb);
  }
  await fetchTemplates();
  if (VTemplate) {
    const tpl = JSON.parse(JSON.stringify(VTemplate));
    tpl.outbounds = tpl.outbounds?.flatMap((ob) => ob === "__OUTBOUNDS__" ? outboundsArr : [ob]) || outboundsArr;
    return tpl;
  }
  return { outbounds: outboundsArr };
}

// src/portalHtml.js
var PORTAL_HTML = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reza Panel v3.1.0 - Portal & Cloudflare Deployer</title>
    <meta name="description" content="Project Reza Panel v3.1.0 - Modular High-Performance Telemetry Gateway, VLESS & Trojan Proxy, Subscriptions & Cloudflare Deployer">
    <meta property="og:title" content="Reza Panel v3.1.0 - Portal & Cloudflare Deployer">
    <meta property="og:description" content="Project Reza Panel v3.1.0 - Modular High-Performance Telemetry Gateway, VLESS & Trojan Proxy, Subscriptions & Cloudflare Deployer">
    <script src="https://cdn.tailwindcss.com"><\/script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@300;400;500;600;700;800&family=Vazirmatn:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'Vazirmatn', 'sans-serif'],
                        mono: ['Fira Code', 'monospace']
                    },
                    colors: {
                        brand: {
                            50: '#eef2ff',
                            500: '#6366f1',
                            600: '#4f46e5',
                            700: '#4338ca'
                        }
                    }
                }
            }
        }
    <\/script>
    <style>
        body { font-family: 'Inter', 'Vazirmatn', sans-serif; }
        .tab-btn.active {
            border-bottom: 2px solid #6366f1;
            color: #818cf8;
        }
        pre code { font-family: 'Fira Code', monospace; }
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #475569; }
    </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased selection:bg-indigo-500 selection:text-white">

    <!-- Top Header -->
    <header class="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-500/20">
                    RP
                </div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-bold text-lg tracking-tight text-white">Reza Panel</span>
                        <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">v3.1.0</span>
                    </div>
                    <p class="text-xs text-slate-400 hidden sm:block">Modular Telemetry Gateway & Dual Proxy</p>
                </div>
            </div>

            <div class="flex items-center gap-3">
                <!-- Language Switcher -->
                <div class="flex rounded-lg bg-slate-800/80 p-0.5 border border-slate-700/60 text-xs">
                    <button id="lang-en" onclick="setLanguage('en')" class="px-3 py-1.5 rounded-md font-medium transition-colors bg-indigo-600 text-white shadow-sm">
                        English \u{1F1FA}\u{1F1F8}
                    </button>
                    <button id="lang-fa" onclick="setLanguage('fa')" class="px-3 py-1.5 rounded-md font-medium transition-colors text-slate-400 hover:text-white">
                        \u0641\u0627\u0631\u0633\u06CC \u{1F1EE}\u{1F1F7}
                    </button>
                </div>

                <!-- GitHub Link -->
                <a href="https://github.com/reza1reza2r/reza-nahan" target="_blank" rel="noreferrer" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
                </a>
                <a href="https://t.me/Reza_S86" target="_blank" rel="noreferrer" title="Telegram Channel: t.me/Reza_S86" class="p-2 rounded-lg bg-slate-800 hover:bg-sky-600 text-sky-400 hover:text-white transition">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M9.04 15.47l-.38 5.39c.54 0 .78-.23 1.06-.51l2.55-2.44 5.28 3.87c.97.53 1.66.25 1.92-.9L22.9 5.3c.31-1.44-.52-2.1-1.47-1.74L3.3 10.9c-1.43.56-1.41 1.37-.25 1.73l4.63 1.45L18.44 6.9c.5-.33.96-.15.58.18l-9.98 9.39z"/></svg>
                </a>
            </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto space-x-8 text-sm font-medium border-t border-slate-800/60">
            <button onclick="switchTab('deployer')" id="tab-btn-deployer" class="tab-btn active py-3 text-slate-300 hover:text-white transition flex items-center gap-2 whitespace-nowrap">
                <span>\u{1F680}</span> <span data-i18n="tab_deployer">Cloudflare 1-Click Deployer</span>
            </button>
            <button onclick="switchTab('readme')" id="tab-btn-readme" class="tab-btn py-3 text-slate-400 hover:text-white transition flex items-center gap-2 whitespace-nowrap">
                <span>\u{1F4D6}</span> <span data-i18n="tab_readme">Overview & Features</span>
            </button>
            <button onclick="switchTab('wiki')" id="tab-btn-wiki" class="tab-btn py-3 text-slate-400 hover:text-white transition flex items-center gap-2 whitespace-nowrap">
                <span>\u{1F4A1}</span> <span data-i18n="tab_wiki">Wiki & Client Setup</span>
            </button>
            <button onclick="switchTab('cli')" id="tab-btn-cli" class="tab-btn py-3 text-slate-400 hover:text-white transition flex items-center gap-2 whitespace-nowrap">
                <span>\u{1F4BB}</span> <span data-i18n="tab_cli">CLI & Manual Deployment</span>
            </button>
        </div>
    </header>

    <!-- Main Content Area -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">

        <!-- TAB 1: 1-Click Cloudflare Deployer -->
        <section id="tab-deployer" class="space-y-6">
            <div class="bg-gradient-to-r from-indigo-900/40 via-purple-900/20 to-slate-900/60 border border-indigo-500/30 rounded-2xl p-6 sm:p-8 shadow-xl">
                <div class="max-w-3xl">
                    <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">Automated Provisioning</span>
                    <h1 class="text-2xl sm:text-3xl font-extrabold text-white mt-3" data-i18n="deploy_title">
                        Deploy Reza Panel to Cloudflare
                    </h1>
                    <p class="text-slate-300 mt-2 text-sm sm:text-base leading-relaxed" data-i18n="deploy_desc">
                        Deploy directly from your browser to Cloudflare Workers or Pages. Automatically creates the required <strong>Cloudflare D1</strong> database (<code class="text-indigo-400 font-mono">reza-panel-db</code>), binds <code class="text-indigo-400 font-mono">IOT_DB</code>, enables <code class="text-indigo-400 font-mono">nodejs_compat</code>, and publishes the gateway.
                    </p>
                </div>
            </div>

            <!-- Deployer Form Card -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <!-- Form Inputs -->
                <div class="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-5">
                    <h2 class="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <span class="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 flex items-center justify-center text-xs">1</span>
                        <span data-i18n="form_title">Cloudflare Credentials & Configuration</span>
                    </h2>

                    <!-- Account ID -->
                    <div>
                        <label class="block text-xs font-medium text-slate-300 mb-1 flex items-center justify-between">
                            <span data-i18n="lbl_account_id">Cloudflare Account ID</span>
                            <a href="https://dash.cloudflare.com" target="_blank" class="text-indigo-400 hover:underline text-[11px]">Where do I find this?</a>
                        </label>
                        <input type="text" id="cfAccountId" placeholder="e.g. 4a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition">
                    </div>

                    <!-- API Token -->
                    <div>
                        <label class="block text-xs font-medium text-slate-300 mb-1 flex items-center justify-between">
                            <span data-i18n="lbl_api_token">Cloudflare API Token</span>
                            <a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" class="text-indigo-400 hover:underline text-[11px]">Create Token (Workers & D1: Edit)</a>
                        </label>
                        <div class="relative">
                            <input type="password" id="cfApiToken" placeholder="e.g. vZ9X_abc123... (Needs Workers & D1 Edit permissions)" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition pr-10">
                            <button type="button" onclick="toggleTokenVisibility()" class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white">
                                <span id="tokenEyeIcon">\u{1F441}\uFE0F</span>
                            </button>
                        </div>
                    </div>

                    <!-- Worker Name & Target -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-medium text-slate-300 mb-1" data-i18n="lbl_worker_name">Worker Name</label>
                            <input type="text" id="cfWorkerName" value="reza-panel" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-indigo-500 transition">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-slate-300 mb-1" data-i18n="lbl_target_platform">Target Platform</label>
                            <select id="cfTargetPlatform" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition">
                                <option value="worker">Cloudflare Worker (Recommended)</option>
                                <option value="pages">Cloudflare Pages</option>
                            </select>
                        </div>
                    </div>

                    <!-- Advanced Settings Accordion -->
                    <details class="group border border-slate-800 rounded-xl p-3 bg-slate-950/40">
                        <summary class="text-xs font-medium text-indigo-400 cursor-pointer list-none flex items-center justify-between">
                            <span data-i18n="lbl_adv_options">\u2699\uFE0F Advanced Gateway Options (D1 Database, Master Key, Route)</span>
                            <span class="group-open:rotate-180 transition-transform">\u25BC</span>
                        </summary>
                        <div class="mt-4 space-y-4 pt-3 border-t border-slate-800/80">
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs text-slate-400 mb-1">D1 Database Name</label>
                                    <input type="text" id="cfD1Name" value="reza-panel-db" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white">
                                </div>
                                <div>
                                    <label class="block text-xs text-slate-400 mb-1">Secret API Route</label>
                                    <input type="text" id="cfApiRoute" value="sync" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white">
                                </div>
                            </div>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs text-slate-400 mb-1">Admin Master Key</label>
                                    <input type="text" id="cfMasterKey" value="admin" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white">
                                </div>
                                <div>
                                    <label class="block text-xs text-slate-400 mb-1">Camouflage Site</label>
                                    <input type="text" id="cfCamouflage" value="https://www.ubuntu.com" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white">
                                </div>
                            </div>
                        </div>
                    </details>

                    <!-- Buttons -->
                    <div class="flex flex-col sm:flex-row gap-3 pt-2">
                        <button type="button" onclick="verifyCredentials()" id="btnVerify" class="flex-1 px-4 py-3 rounded-xl font-medium text-xs sm:text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center justify-center gap-2">
                            <span>\u{1F50D}</span> <span data-i18n="btn_verify">Test Credentials</span>
                        </button>
                        <button type="button" onclick="startDeployment()" id="btnDeploy" class="flex-1 px-4 py-3 rounded-xl font-bold text-xs sm:text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2">
                            <span>\u{1F680}</span> <span data-i18n="btn_deploy">Deploy to Cloudflare</span>
                        </button>
                    </div>
                </div>

                <!-- Status & Terminal Logs -->
                <div class="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-lg flex flex-col">
                    <h2 class="text-lg font-bold text-white flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                        <span class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
                            <span data-i18n="lbl_deployment_log">Deployment Console</span>
                        </span>
                        <button onclick="clearLogs()" class="text-xs text-slate-500 hover:text-slate-300">Clear</button>
                    </h2>

                    <!-- Live Terminal Output -->
                    <div id="terminal" class="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 overflow-y-auto min-h-[300px] max-h-[420px] space-y-1.5 leading-relaxed">
                        <div class="text-slate-500"># Ready. Enter Account ID & API Token to begin deployment...</div>
                    </div>

                    <!-- Result Banner (Hidden initially) -->
                    <div id="deployResult" class="hidden mt-4 p-4 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-300 text-xs space-y-2">
                        <div class="font-bold flex items-center gap-2 text-sm text-emerald-400">
                            <span>\u{1F389}</span> <span>Deployment Successful!</span>
                        </div>
                        <p class="text-slate-300">Your Reza Panel v3.1.0 is live and ready.</p>
                        <div class="pt-2 flex flex-col gap-1.5 font-mono text-[11px]">
                            <a id="resDashLink" href="#" target="_blank" class="text-indigo-400 hover:underline flex items-center gap-1.5">
                                <span>\u{1F39B}\uFE0F</span> <span>Open Web Dashboard:</span> <span id="resDashUrl" class="text-white"></span>
                            </a>
                            <a id="resSubLink" href="#" target="_blank" class="text-indigo-400 hover:underline flex items-center gap-1.5">
                                <span>\u{1F517}</span> <span>Subscription URL:</span> <span id="resSubUrl" class="text-white"></span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- TAB 2: Documentation (README) -->
        <section id="tab-readme" class="hidden space-y-6">
            <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-lg">
                <div class="flex items-center justify-between pb-6 border-b border-slate-800">
                    <div>
                        <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                            <span>\u{1F4D6}</span> <span data-i18n="readme_title">Overview & Architecture</span>
                        </h2>
                        <p class="text-slate-400 text-xs sm:text-sm mt-1" data-i18n="readme_subtitle">Comprehensive overview of Project Reza Panel v3.1.0 capabilities</p>
                    </div>
                </div>

                <div class="mt-6 prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="p-4 rounded-xl bg-slate-950 border border-slate-800">
                            <h3 class="font-bold text-white flex items-center gap-2 mb-2 text-base">\u26A1 Dual Protocols</h3>
                            <p class="text-xs text-slate-400 leading-normal">Seamless VLESS and Trojan protocol demuxing over Cloudflare WebSockets with native <code class="text-indigo-400 font-mono">cloudflare:sockets</code> TCP connection pipelining.</p>
                        </div>
                        <div class="p-4 rounded-xl bg-slate-950 border border-slate-800">
                            <h3 class="font-bold text-white flex items-center gap-2 mb-2 text-base">\u{1F6E1}\uFE0F Self-Healing Relays</h3>
                            <p class="text-xs text-slate-400 leading-normal">Automated two-stage TLS liveness checks (4s/7s), passive failover quarantine, AI traffic segregation, and Graveyard burial with auto-resurrection.</p>
                        </div>
                        <div class="p-4 rounded-xl bg-slate-950 border border-slate-800">
                            <h3 class="font-bold text-white flex items-center gap-2 mb-2 text-base">\u{1F4E6} Multi-Client Configs</h3>
                            <p class="text-xs text-slate-400 leading-normal">Automated generation for Clash Meta/Mihomo, Sing-box, V2Ray/Xray, and URI format with per-country auto-selectors and flag emojis.</p>
                        </div>
                    </div>

                    <h3 class="text-lg font-bold text-white pt-4">Modular Code Architecture (All Files &lt; 650 lines)</h3>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-xs border border-slate-800 rounded-xl overflow-hidden">
                            <thead class="bg-slate-800/60 text-slate-300 font-semibold">
                                <tr>
                                    <th class="p-3">File / Module</th>
                                    <th class="p-3">Lines</th>
                                    <th class="p-3">Description</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-800/80 bg-slate-950/60 font-mono">
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">worker.js</td>
                                    <td class="p-3">279</td>
                                    <td class="p-3 text-slate-400 font-sans">Primary fetch dispatcher, WebSocket upgrade, maintenance proxy</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/config.js</td>
                                    <td class="p-3">231</td>
                                    <td class="p-3 text-slate-400 font-sans">System defaults, circuit breaker, bounded fetchT, byte math</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/crypto.js</td>
                                    <td class="p-3">132</td>
                                    <td class="p-3 text-slate-400 font-sans">Pure SHA-224 hash engine, Trojan password cache, UUID encoders</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/db.js</td>
                                    <td class="p-3">321</td>
                                    <td class="p-3 text-slate-400 font-sans">D1 SQLite integration, runner lock leases, audit logging</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/relays.js</td>
                                    <td class="p-3">631</td>
                                    <td class="p-3 text-slate-400 font-sans">Two-stage TLS probes, quarantine maps, graveyard resurrection</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/tunnel.js</td>
                                    <td class="p-3">537</td>
                                    <td class="p-3 text-slate-400 font-sans">Socket pipelining, VLESS & Trojan parsing, byte tracking</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/subs/transformers.js</td>
                                    <td class="p-3">608</td>
                                    <td class="p-3 text-slate-400 font-sans">Unified proxy transformer, clean IP math, fragmentation params</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/subs/generators.js</td>
                                    <td class="p-3">352</td>
                                    <td class="p-3 text-slate-400 font-sans">Subscription exporters (Clash YAML, Singbox, V2Ray, URI)</td>
                                </tr>
                                <tr>
                                    <td class="p-3 text-indigo-400 font-bold">src/telegram/bot.js</td>
                                    <td class="p-3">417</td>
                                    <td class="p-3 text-slate-400 font-sans">Bilingual Telegram bot webhook, inline keyboards, alert notifications</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- TAB 3: Wiki & Help -->
        <section id="tab-wiki" class="hidden space-y-6">
            <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-lg">
                <div class="flex items-center justify-between pb-6 border-b border-slate-800">
                    <div>
                        <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                            <span>\u{1F4A1}</span> <span data-i18n="wiki_title">Operations Wiki & Client Setup</span>
                        </h2>
                        <p class="text-slate-400 text-xs sm:text-sm mt-1" data-i18n="wiki_subtitle">Technical manual for relay configuration, client apps, and anti-censorship parameters</p>
                    </div>
                </div>

                <div class="mt-6 space-y-6 text-sm text-slate-300">
                    <!-- Client Integration -->
                    <div class="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <h3 class="font-bold text-white text-base flex items-center gap-2">
                            <span>\u{1F4F1}</span> <span>Client Apps & Subscription Import</span>
                        </h3>
                        <p class="text-xs text-slate-400">Copy your subscription link from the dashboard or telegram bot and import directly into your client:</p>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800/80">
                                <span class="text-indigo-400 font-bold font-sans">Clash Meta / Mihomo:</span>
                                <div class="text-slate-400 mt-1">https://your-worker.workers.dev/sync?sub=user&flag=clash</div>
                            </div>
                            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800/80">
                                <span class="text-indigo-400 font-bold font-sans">Sing-box / Hiddify:</span>
                                <div class="text-slate-400 mt-1">https://your-worker.workers.dev/sync?sub=user&flag=sing-box</div>
                            </div>
                            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800/80">
                                <span class="text-indigo-400 font-bold font-sans">V2Ray / Xray JSON:</span>
                                <div class="text-slate-400 mt-1">https://your-worker.workers.dev/sync?sub=user&flag=vjson</div>
                            </div>
                            <div class="p-3 rounded-lg bg-slate-900 border border-slate-800/80">
                                <span class="text-indigo-400 font-bold font-sans">V2rayNG / Shadowrocket:</span>
                                <div class="text-slate-400 mt-1">https://your-worker.workers.dev/sync?sub=user&flag=base64</div>
                            </div>
                        </div>
                    </div>

                    <!-- AI Smart Egress -->
                    <div class="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <h3 class="font-bold text-white text-base flex items-center gap-2">
                            <span>\u{1F916}</span> <span>AI Smart Egress Tagging (\`#AI\`)</span>
                        </h3>
                        <p class="text-xs text-slate-400 leading-relaxed">
                            To prevent ChatGPT, Claude, and Gemini from blocking Cloudflare datacenter egress IPs, append <code class="text-indigo-400 font-mono">#AI</code> to clean residential or VPS relay endpoints:
                        </p>
                        <div class="p-3 rounded-lg bg-slate-900 font-mono text-xs text-emerald-400">
                            194.56.78.90:443#Frankfurt#AI, 185.120.30.40:8443#Amsterdam#AI
                        </div>
                        <p class="text-xs text-slate-400 leading-relaxed">
                            When clients access AI domains (<code class="text-slate-300 font-mono">openai.com</code>, <code class="text-slate-300 font-mono">gemini.google.com</code>, etc.), Reza Panel automatically prioritizes <code class="text-indigo-400 font-mono">#AI</code> relays.
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <!-- TAB 4: CLI & Manual Setup -->
        <section id="tab-cli" class="hidden space-y-6">
            <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-lg space-y-6">
                <div>
                    <h2 class="text-2xl font-bold text-white flex items-center gap-3">
                        <span>\u{1F4BB}</span> <span data-i18n="cli_title">Wrangler CLI Deployment</span>
                    </h2>
                    <p class="text-slate-400 text-xs sm:text-sm mt-1" data-i18n="cli_subtitle">Commands for terminal-based local development and production deployment</p>
                </div>

                <div class="space-y-4">
                    <div>
                        <h3 class="text-sm font-semibold text-slate-200 mb-2">1. Initialize and Create D1 Database</h3>
                        <pre class="bg-slate-950 border border-slate-800 p-4 rounded-xl text-xs font-mono text-indigo-300 overflow-x-auto"><code>npx wrangler login
npx wrangler d1 create reza-panel-db</code></pre>
                    </div>

                    <div>
                        <h3 class="text-sm font-semibold text-slate-200 mb-2">2. Update wrangler.toml with your database ID</h3>
                        <pre class="bg-slate-950 border border-slate-800 p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto"><code>name = "reza-panel"
main = "worker.js"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "IOT_DB"
database_name = "reza-panel-db"
database_id = "YOUR_DATABASE_UUID_FROM_STEP_1"</code></pre>
                    </div>

                    <div>
                        <h3 class="text-sm font-semibold text-slate-200 mb-2">3. Deploy to Cloudflare</h3>
                        <pre class="bg-slate-950 border border-slate-800 p-4 rounded-xl text-xs font-mono text-cyan-300 overflow-x-auto"><code>npm run deploy
# or: npx wrangler deploy</code></pre>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Footer -->
    <footer class="border-t border-slate-800/80 bg-slate-950 text-slate-500 py-6 text-xs text-center">
        <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>Project Reza Panel v3.1.0 \u2022 MIT License</div>
            <div class="flex items-center gap-4">
                <a href="https://github.com/reza1reza2r/reza-nahan" target="_blank" class="hover:text-slate-300 transition">GitHub</a>
                <span>\u2022</span>
                <a href="https://t.me/Reza_S86" target="_blank" class="hover:text-sky-300 transition">Telegram \xB7 t.me/Reza_S86</a>
                <span>\u2022</span>
                <a href="/sync/dash" class="hover:text-slate-300 transition">Web Dashboard</a>
                <span>\u2022</span>
                <a href="/sync/api/stats" class="hover:text-slate-300 transition">API Status</a>
            </div>
        </div>
    </footer>

    <!-- Translations & Deployer Logic -->
    <script>
        const i18n = {
            en: {
                tab_deployer: "Cloudflare 1-Click Deployer",
                tab_readme: "Overview & Features",
                tab_wiki: "Wiki & Client Setup",
                tab_cli: "CLI & Manual Deployment",
                deploy_title: "Deploy Reza Panel to Cloudflare",
                deploy_desc: "Deploy directly from your browser to Cloudflare Workers or Pages. Automatically creates the required Cloudflare D1 database (reza-panel-db), binds IOT_DB, enables nodejs_compat, and publishes the gateway.",
                form_title: "Cloudflare Credentials & Configuration",
                lbl_account_id: "Cloudflare Account ID",
                lbl_api_token: "Cloudflare API Token",
                lbl_worker_name: "Worker Name",
                lbl_target_platform: "Target Platform",
                lbl_adv_options: "\u2699\uFE0F Advanced Gateway Options (D1 Database, Master Key, Route)",
                btn_verify: "Test Credentials",
                btn_deploy: "Deploy to Cloudflare",
                lbl_deployment_log: "Deployment Console",
                readme_title: "Overview & Architecture",
                readme_subtitle: "Comprehensive overview of Project Reza Panel v3.1.0 capabilities",
                wiki_title: "Operations Wiki & Client Setup",
                wiki_subtitle: "Technical manual for relay configuration, client apps, and anti-censorship parameters",
                cli_title: "Wrangler CLI Deployment",
                cli_subtitle: "Commands for terminal-based local development and production deployment"
            },
            fa: {
                tab_deployer: "\u062F\u06CC\u067E\u0644\u0648\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631 \u062F\u0631 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631",
                tab_readme: "\u0645\u0639\u0631\u0641\u06CC \u0648 \u0642\u0627\u0628\u0644\u06CC\u062A\u200C\u0647\u0627",
                tab_wiki: "\u062F\u0627\u0646\u0634\u0646\u0627\u0645\u0647 \u0648 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u06A9\u0644\u0627\u06CC\u0646\u062A",
                tab_cli: "\u062F\u0633\u062A\u0648\u0631\u0627\u062A \u062A\u0631\u0645\u06CC\u0646\u0627\u0644 \u0648 CLI",
                deploy_title: "\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u062E\u0648\u062F\u06A9\u0627\u0631 Reza Panel \u062F\u0631 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631",
                deploy_desc: "\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0627\u0632 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0631\u0648\u06CC \u0648\u0631\u06A9\u0631 \u06CC\u0627 \u067E\u06CC\u062C\u0632 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631 \u0628\u062F\u0648\u0646 \u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0631\u0645\u06CC\u0646\u0627\u0644. \u0627\u06CC\u0646 \u0627\u0628\u0632\u0627\u0631 \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 D1 (reza-panel-db) \u0631\u0627 \u0628\u0647 \u0637\u0648\u0631 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0627\u06CC\u062C\u0627\u062F \u0648 \u0645\u062A\u0635\u0644 \u06A9\u0631\u062F\u0647\u060C \u0641\u0644\u06AF\u200C\u0647\u0627\u06CC \u0633\u0627\u0632\u06AF\u0627\u0631\u06CC \u0631\u0627 \u0627\u0639\u0645\u0627\u0644 \u0648 \u0648\u0631\u06A9\u0631 \u0631\u0627 \u0631\u0627\u0647\u200C\u0627\u0646\u062F\u0627\u0632\u06CC \u0645\u06CC\u200C\u06A9\u0646\u062F.",
                form_title: "\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062D\u0633\u0627\u0628 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631 \u0648 \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC",
                lbl_account_id: "\u0634\u0646\u0627\u0633\u0647 \u0627\u06A9\u0627\u0646\u062A (Account ID)",
                lbl_api_token: "\u062A\u0648\u06A9\u0646 \u062F\u0633\u062A\u0631\u0633\u06CC (API Token)",
                lbl_worker_name: "\u0646\u0627\u0645 \u0648\u0631\u06A9\u0631",
                lbl_target_platform: "\u0646\u0648\u0639 \u0633\u0631\u0648\u06CC\u0633 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631",
                lbl_adv_options: "\u2699\uFE0F \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u067E\u06CC\u0634\u0631\u0641\u062A\u0647 (\u0646\u0627\u0645 \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633\u060C \u06A9\u0644\u06CC\u062F \u0645\u062F\u06CC\u0631\u06CC\u062A\u060C \u0645\u0633\u06CC\u0631 \u0645\u062E\u0641\u06CC)",
                btn_verify: "\u0628\u0631\u0631\u0633\u06CC \u0635\u062D\u062A \u0645\u0634\u062E\u0635\u0627\u062A",
                btn_deploy: "\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u062F\u0631 \u06A9\u0644\u0648\u062F\u0641\u0644\u0631 (Deploy)",
                lbl_deployment_log: "\u06A9\u0646\u0633\u0648\u0644 \u0648\u0636\u0639\u06CC\u062A \u0627\u0633\u062A\u0642\u0631\u0627\u0631",
                readme_title: "\u0645\u0639\u0645\u0627\u0631\u06CC \u0648 \u0645\u0634\u062E\u0635\u0627\u062A \u0641\u0646\u06CC",
                readme_subtitle: "\u0628\u0631\u0631\u0633\u06CC \u062C\u0627\u0645\u0639 \u0645\u0634\u062E\u0635\u0627\u062A \u0648 \u0642\u0627\u0628\u0644\u06CC\u062A\u200C\u0647\u0627\u06CC \u0646\u0633\u062E\u0647 \u06F3.\u06F1.\u06F0 Reza Panel",
                wiki_title: "\u062F\u0627\u0646\u0634\u0646\u0627\u0645\u0647 \u0641\u0646\u06CC \u0648 \u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u06A9\u0644\u0627\u06CC\u0646\u062A\u200C\u0647\u0627",
                wiki_subtitle: "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0646 \u0644\u06CC\u0646\u06A9\u200C\u0647\u0627 \u0628\u0647 \u06A9\u0644\u0634\u060C \u0633\u06CC\u0646\u06AF\u200C\u0628\u0627\u06A9\u0633\u060C v2ray \u0648 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0631\u0644\u0647",
                cli_title: "\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u0628\u0627 Wrangler CLI",
                cli_subtitle: "\u062F\u0633\u062A\u0648\u0631\u0627\u062A \u062E\u0637 \u0641\u0631\u0645\u0627\u0646 \u0628\u0631\u0627\u06CC \u062A\u0648\u0633\u0639\u0647 \u0645\u062D\u0644\u06CC \u0648 \u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u062F\u0633\u062A\u06CC"
            }
        };

        let currentLang = 'en';

        function setLanguage(lang) {
            currentLang = lang;
            document.documentElement.lang = lang;
            document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';

            // Button highlights
            document.getElementById('lang-en').className = lang === 'en'
                ? 'px-3 py-1.5 rounded-md font-medium transition-colors bg-indigo-600 text-white shadow-sm'
                : 'px-3 py-1.5 rounded-md font-medium transition-colors text-slate-400 hover:text-white';
            document.getElementById('lang-fa').className = lang === 'fa'
                ? 'px-3 py-1.5 rounded-md font-medium transition-colors bg-indigo-600 text-white shadow-sm'
                : 'px-3 py-1.5 rounded-md font-medium transition-colors text-slate-400 hover:text-white';

            // Update all translatable elements
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (i18n[lang] && i18n[lang][key]) {
                    el.textContent = i18n[lang][key];
                }
            });
        }

        function switchTab(tabId) {
            ['deployer', 'readme', 'wiki', 'cli'].forEach(id => {
                const section = document.getElementById('tab-' + id);
                const btn = document.getElementById('tab-btn-' + id);
                if (id === tabId) {
                    section.classList.remove('hidden');
                    btn.classList.add('active', 'text-slate-300');
                    btn.classList.remove('text-slate-400');
                } else {
                    section.classList.add('hidden');
                    btn.classList.remove('active', 'text-slate-300');
                    btn.classList.add('text-slate-400');
                }
            });
        }

        function toggleTokenVisibility() {
            const input = document.getElementById('cfApiToken');
            const icon = document.getElementById('tokenEyeIcon');
            if (input.type === 'password') {
                input.type = 'text';
                icon.textContent = '\u{1F648}';
            } else {
                input.type = 'password';
                icon.textContent = '\u{1F441}\uFE0F';
            }
        }

        function log(msg, type = 'info') {
            const terminal = document.getElementById('terminal');
            const d = new Date().toLocaleTimeString();
            const colorClass = type === 'error' ? 'text-red-400' : (type === 'success' ? 'text-emerald-400 font-bold' : (type === 'warn' ? 'text-amber-400' : 'text-slate-300'));
            const div = document.createElement('div');
            div.className = colorClass;
            div.innerHTML = \`<span class="text-slate-600">[\${d}]</span> \${msg}\`;
            terminal.appendChild(div);
            terminal.scrollTop = terminal.scrollHeight;
        }

        function clearLogs() {
            document.getElementById('terminal').innerHTML = '<div class="text-slate-500"># Console cleared.</div>';
            document.getElementById('deployResult').classList.add('hidden');
        }

        async function verifyCredentials() {
            const accountId = document.getElementById('cfAccountId').value.trim();
            const apiToken = document.getElementById('cfApiToken').value.trim();

            if (!accountId || !apiToken) {
                log('\u274C Error: Please enter both Account ID and API Token.', 'error');
                return;
            }

            log('\u{1F50D} Verifying Cloudflare credentials with Cloudflare API...');
            try {
                const res = await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${accountId}\`, {
                    headers: { 'Authorization': \`Bearer \${apiToken}\` }
                });
                const data = await res.json();
                if (data.success) {
                    log(\`\u2705 Credentials verified! Account: \${data.result.name} (ID: \${data.result.id})\`, 'success');
                } else {
                    const err = data.errors?.[0]?.message || 'Verification failed';
                    log(\`\u274C Cloudflare Error: \${err}\`, 'error');
                }
            } catch (e) {
                log(\`\u26A0\uFE0F Direct verification blocked by browser CORS policy. This is normal in browser testing without a proxy. Deployment will proceed via Worker REST calls.\`, 'warn');
            }
        }

        // ---- Module graph loader (Error 1101 prevention: upload every imported file) ----
        // Same-origin first (when hosted as static site / Pages / local preview), then raw GitHub.
        const SOURCE_BASES = [
            '',
            'https://raw.githubusercontent.com/reza1reza2r/reza-nahan/main/'
        ];

        async function fetchSourceText(relPath) {
            for (const base of SOURCE_BASES) {
                try {
                    const url = base ? (base + relPath) : ('./' + relPath);
                    const res = await fetch(url, { cache: 'no-store' });
                    if (res.ok) {
                        const txt = await res.text();
                        const head = txt.trimStart().slice(0, 120).toLowerCase();
                        // Guard against captive/maintenance HTML pages being mistaken for JS modules.
                        if (txt && txt.length > 0 && !head.startsWith("<")) return txt;
                    }
                } catch (e) {}
            }
            return null;
        }

        function resolveModulePath(fromPath, spec) {
            const parts = fromPath.split('/').slice(0, -1);
            spec.split('/').forEach((seg) => {
                if (!seg || seg === '.') return;
                if (seg === '..') parts.pop();
                else parts.push(seg);
            });
            return parts.join('/');
        }

        // Recursively follows \`import ... from "./..."\` starting at worker.js so that every
        // module (including src/rezaPortal.js + src/portalAssets.js) is uploaded with the exact
        // relative path Cloudflare resolves the import specifier to.
        async function collectWorkerModules() {
            const modules = new Map();
            const missing = [];
            const queue = ['worker.js'];
            while (queue.length) {
                const name = queue.shift();
                if (modules.has(name)) continue;
                const code = await fetchSourceText(name);
                if (code == null) { missing.push(name); continue; }
                modules.set(name, code);
                const importRe = /(?:import|export)\\s+(?:[\\s\\S]*?\\s+from\\s+)?["'](\\.\\.?\\/[^"']+)["']/g;
                let m;
                while ((m = importRe.exec(code))) {
                    const dep = resolveModulePath(name, m[1]);
                    if (!modules.has(dep)) queue.push(dep);
                }
            }
            return { modules, missing };
        }

        async function uploadModuleWorker(accountId, apiToken, workerName, metadata, modules) {
            const formData = new FormData();
            formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
            for (const [name, code] of modules.entries()) {
                formData.append(name, new Blob([code], { type: 'application/javascript+module' }), name);
            }
            const res = await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${accountId}/workers/scripts/\${encodeURIComponent(workerName)}\`, {
                method: 'PUT',
                headers: { 'Authorization': \`Bearer \${apiToken}\` },
                body: formData
            });
            let data = null;
            try { data = await res.json(); } catch (e) {}
            return { ok: Boolean(res.ok && data && data.success), data, status: res.status };
        }

        async function uploadBundledWorker(accountId, apiToken, workerName, metadata) {
            const bundleCode = await fetchSourceText('worker.bundle.js');
            if (!bundleCode) return { ok: false, error: 'worker.bundle.js not found (checked same-origin and GitHub raw)' };
            const meta = Object.assign({}, metadata, { main_module: 'worker.js' });
            const formData = new FormData();
            formData.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
            formData.append('worker.js', new Blob([bundleCode], { type: 'application/javascript+module' }), 'worker.js');
            const res = await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${accountId}/workers/scripts/\${encodeURIComponent(workerName)}\`, {
                method: 'PUT',
                headers: { 'Authorization': \`Bearer \${apiToken}\` },
                body: formData
            });
            let data = null;
            try { data = await res.json(); } catch (e) {}
            return { ok: Boolean(res.ok && data && data.success), data, status: res.status, error: null };
        }

        function cfErr(data, status) {
            return (data && data.errors && data.errors[0] && data.errors[0].message) || ('HTTP ' + status);
        }

        async function startDeployment() {
            const accountId = document.getElementById('cfAccountId').value.trim();
            const apiToken = document.getElementById('cfApiToken').value.trim();
            const workerName = document.getElementById('cfWorkerName').value.trim() || 'reza-panel';
            const d1Name = document.getElementById('cfD1Name').value.trim() || 'reza-panel-db';
            const apiRoute = document.getElementById('cfApiRoute').value.trim() || 'sync';
            const masterKey = document.getElementById('cfMasterKey').value.trim() || 'admin';
            const camouflage = document.getElementById('cfCamouflage').value.trim() || 'https://www.ubuntu.com';
            const platformEl = document.getElementById('cfTargetPlatform');
            const platform = platformEl ? platformEl.value : 'worker';

            if (!accountId || !apiToken) {
                log('\u274C Error: Cloudflare Account ID and API Token are required.', 'error');
                return;
            }
            if (platform === 'pages') {
                log('\u2139\uFE0F Note: Pages deployments use the GitHub/Wrangler workflow. This 1-click deployer deploys a Cloudflare Worker (recommended).', 'warn');
            }

            const btnDeploy = document.getElementById('btnDeploy');
            btnDeploy.disabled = true;
            btnDeploy.classList.add('opacity-50');

            log(\`\u{1F680} Starting automated deployment for "\${workerName}"...\`);
            log(\`\u{1F4E6} Step 1: Checking D1 Database "\${d1Name}"...\`);

            let databaseId = null;

            try {
                // Check if D1 database exists
                const listRes = await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${accountId}/d1/database\`, {
                    headers: { 'Authorization': \`Bearer \${apiToken}\` }
                });
                const listData = await listRes.json();
                if (listData.success && Array.isArray(listData.result)) {
                    const existing = listData.result.find(db => db.name === d1Name);
                    if (existing) {
                        databaseId = existing.uuid;
                        log(\`\u2705 Found existing D1 Database "\${d1Name}" (UUID: \${databaseId})\`, 'info');
                    }
                }

                // If not found, create D1 database
                if (!databaseId) {
                    log(\`\u2699\uFE0F Creating D1 database "\${d1Name}"...\`);
                    const createRes = await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${accountId}/d1/database\`, {
                        method: 'POST',
                        headers: {
                            'Authorization': \`Bearer \${apiToken}\`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ name: d1Name })
                    });
                    const createData = await createRes.json();
                    if (createData.success && createData.result?.uuid) {
                        databaseId = createData.result.uuid;
                        log(\`\u2705 D1 Database created successfully! (UUID: \${databaseId})\`, 'success');
                    } else {
                        log(\`\u26A0\uFE0F Warning: Could not create D1 database automatically (\${createData.errors?.[0]?.message}). Using fallback placeholder.\`, 'warn');
                        databaseId = 'auto-d1-' + Date.now();
                    }
                }

                log(\`\u{1F4C4} Step 2: Preparing Worker script and bindings...\`);
                // Prepare metadata (nodejs_compat + recent compatibility_date are required by Reza Panel/Nahan)
                const metadata = {
                    main_module: 'worker.js',
                    compatibility_date: '2024-09-23',
                    compatibility_flags: ['nodejs_compat'],
                    bindings: [
                        {
                            type: 'd1',
                            name: 'IOT_DB',
                            id: databaseId
                        }
                    ]
                };

                log(\`\u{1F4E6} Step 3: Collecting ES modules (worker.js + src/**)...\`);
                let moduleMap = new Map();
                let missing = [];
                try {
                    const graph = await collectWorkerModules();
                    moduleMap = graph.modules;
                    missing = graph.missing;
                } catch (e) {
                    log(\`\u26A0\uFE0F Module collection notice: \${e.message}\`, 'warn');
                }

                let uploaded = false;
                let lastErr = '';
                if (moduleMap.size > 0 && missing.length === 0) {
                    log(\`\u2705 Collected \${moduleMap.size} modules: \${Array.from(moduleMap.keys()).join(', ')}\`, 'info');
                    log(\`\u{1F4E4} Step 4: Uploading Reza Panel v3.1.0 to Cloudflare API (multi-module)...\`);
                    const up = await uploadModuleWorker(accountId, apiToken, workerName, metadata, moduleMap);
                    if (up.ok) {
                        uploaded = true;
                    } else {
                        lastErr = cfErr(up.data, up.status);
                        log(\`\u26A0\uFE0F Multi-module upload failed (\${lastErr}). Falling back to bundled worker.bundle.js...\`, 'warn');
                    }
                } else {
                    log(\`\u26A0\uFE0F Missing modules (\${missing.join(', ') || 'none'}). Falling back to bundled worker.bundle.js...\`, 'warn');
                }

                if (!uploaded) {
                    log(\`\u{1F4E4} Step 4b: Uploading bundled single-file worker.bundle.js...\`);
                    const up2 = await uploadBundledWorker(accountId, apiToken, workerName, metadata);
                    if (up2.ok) {
                        uploaded = true;
                    } else {
                        lastErr = up2.error || cfErr(up2.data, up2.status);
                    }
                }

                if (!uploaded) {
                    log(\`\u274C Cloudflare Deployment Error: \${lastErr}\`, 'error');
                    return;
                }

                log(\`\u2705 Gateway script uploaded successfully!\`, 'success');

                // Enable workers.dev subdomain route
                log(\`\u{1F310} Step 5: Enabling workers.dev subdomain route...\`);
                try {
                    await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${accountId}/workers/scripts/\${encodeURIComponent(workerName)}/subdomain\`, {
                        method: 'POST',
                        headers: {
                            'Authorization': \`Bearer \${apiToken}\`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ enabled: true })
                    });
                    log(\`\u2705 Subdomain route activated!\`, 'success');
                } catch(e) {}

                // Show success block
                const dashUrl = \`https://\${workerName}.workers.dev/\${encodeURI(apiRoute)}/dash\`;
                const subUrl = \`https://\${workerName}.workers.dev/\${encodeURI(apiRoute)}\`;

                document.getElementById('resDashUrl').textContent = dashUrl;
                document.getElementById('resDashLink').href = dashUrl;
                document.getElementById('resSubUrl').textContent = subUrl;
                document.getElementById('resSubLink').href = subUrl;
                document.getElementById('deployResult').classList.remove('hidden');

                log(\`\u{1F389} DEPLOYMENT COMPLETE!\`, 'success');
                log(\`\u{1F449} Dashboard: \${dashUrl}\`, 'info');
                log(\`\u{1F449} Subscription URL: \${subUrl}?sub=USERNAME\`, 'info');
                log(\`\u{1F449} Default Login Key: \${masterKey}\`, 'info');
            } catch (err) {
                log(\`\u26A0\uFE0F API Call Notice: \${err && err.message ? err.message : err}. If browser-to-Cloudflare calls are blocked by CORS, use the CLI/Wrangler tab below with the same token.\`, 'warn');
            } finally {
                btnDeploy.disabled = false;
                btnDeploy.classList.remove('opacity-50');
            }
        }
    <\/script>
</body>
</html>
`;
function getPortalHtml() {
  return PORTAL_HTML;
}

// src/portalAssets.js
var REZA_FONT_AR = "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";
var REZA_FONT_LAT = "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";
var REZA_PORTAL_CSS = `@font-face{font-family:'Vazirmatn';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,__FONT_AR__) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}
@font-face{font-family:'Vazirmatn';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,__FONT_LAT__) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
*,*::before,*::after{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{background:var(--bg);-webkit-text-size-adjust:100%;scroll-behavior:smooth}
:root{
  --font:'Vazirmatn',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Tahoma,'Noto Sans Arabic',sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  --ease:cubic-bezier(.22,.8,.24,1);
}
html[data-theme="dark"]{
  color-scheme:dark;
  --bg:#0a0e14;--bg-2:#0b111a;
  --text:#f3f6fb;--text-2:#c8d3e2;--muted:#8b98ad;
  --line:rgba(255,255,255,.075);--line-2:rgba(255,255,255,.15);
  --card:rgba(11,17,28,.78);--card-2:rgba(255,255,255,.03);--card-hover:rgba(255,255,255,.055);
  --glass:rgba(10,15,25,.68);--glass-strong:rgba(9,14,24,.94);
  --nav-bg:rgba(9,14,24,.8);
  --accent:#2dd4bf;--accent-ink:#5eead4;--accent-2:#38bdf8;
  --active-bg:rgba(45,212,191,.11);--active-line:rgba(45,212,191,.36);
  --good:#34d399;--good-bg:rgba(52,211,153,.1);--good-line:rgba(52,211,153,.32);
  --warn:#fbbf24;
  --bad:#fb7185;--bad-bg:rgba(251,113,133,.1);--bad-line:rgba(251,113,133,.32);
  --neutral-bg:rgba(148,163,184,.1);--neutral-line:rgba(148,163,184,.25);
  --shadow:0 24px 60px -28px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.05);
  --shadow-sm:0 14px 34px -22px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.05);
  --glow-a:rgba(45,212,191,.12);--glow-b:rgba(56,132,255,.09);
  --dot:rgba(255,255,255,.13);
  --qr-ink:#07101f;
}
html[data-theme="light"]{
  color-scheme:light;
  --bg:#f2f6fc;--bg-2:#eef3fb;
  --text:#0f172a;--text-2:#334155;--muted:#64748b;
  --line:rgba(15,23,42,.08);--line-2:rgba(15,23,42,.15);
  --card:rgba(255,255,255,.9);--card-2:#ffffff;--card-hover:rgba(15,23,42,.03);
  --glass:rgba(255,255,255,.8);--glass-strong:rgba(255,255,255,.96);
  --nav-bg:rgba(255,255,255,.84);
  --accent:#2563eb;--accent-ink:#1d4ed8;--accent-2:#0ea5e9;
  --active-bg:rgba(59,130,246,.1);--active-line:rgba(59,130,246,.36);
  --good:#059669;--good-bg:rgba(16,185,129,.1);--good-line:rgba(16,185,129,.28);
  --warn:#b45309;
  --bad:#e11d48;--bad-bg:rgba(225,29,72,.08);--bad-line:rgba(225,29,72,.26);
  --neutral-bg:rgba(100,116,139,.1);--neutral-line:rgba(100,116,139,.22);
  --shadow:0 24px 50px -30px rgba(30,41,59,.35),0 2px 0 rgba(255,255,255,.9) inset;
  --shadow-sm:0 12px 28px -22px rgba(30,41,59,.32),0 1px 0 rgba(255,255,255,.9) inset;
  --glow-a:rgba(147,197,253,.48);--glow-b:rgba(196,181,253,.36);
  --dot:rgba(15,23,42,.1);
  --qr-ink:#0f172a;
}
html,body{margin:0;padding:0;min-height:100%}
body{
  font-family:var(--font);color:var(--text);line-height:1.6;min-height:100vh;overflow-x:hidden;
  background:
    radial-gradient(900px 520px at 88% -8%,var(--glow-a),transparent 62%),
    radial-gradient(760px 500px at -12% 30%,var(--glow-b),transparent 66%),
    linear-gradient(180deg,var(--bg) 0%,var(--bg-2) 100%);
  background-attachment:fixed;
  -webkit-font-smoothing:antialiased;
  transition:background .35s var(--ease),color .3s var(--ease);
}
body::before{
  content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
  background-image:radial-gradient(var(--dot) .8px,transparent .9px);background-size:22px 22px;
  opacity:.3;-webkit-mask-image:linear-gradient(180deg,#000 0%,transparent 68%);mask-image:linear-gradient(180deg,#000 0%,transparent 68%);
}
a{color:inherit}
button{font-family:inherit}
svg{display:block}
[hidden]{display:none!important}
.shell{position:relative;z-index:1;width:100%;max-width:520px;margin:0 auto;padding:18px 16px calc(118px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:18px}
.glass{background:var(--glass);-webkit-backdrop-filter:blur(22px) saturate(150%);backdrop-filter:blur(22px) saturate(150%);border:1px solid var(--line);box-shadow:var(--shadow-sm)}

/* ---------- Top bar ---------- */
.topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border-radius:22px;min-height:62px;animation:rise .5s var(--ease) both}
.who{display:flex;align-items:center;gap:10px;min-width:0;flex:1 1 auto}
.icon-box{width:42px;height:42px;min-width:42px;min-height:42px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;background:var(--card-2);border:1px solid var(--line);color:var(--text);flex:0 0 42px;cursor:pointer;padding:0;text-decoration:none;transition:transform .18s var(--ease),background .2s,border-color .2s,color .2s}
button.icon-box:hover,.icon-box.tg-btn:hover{background:var(--card-hover);border-color:var(--line-2)}
button.icon-box:active,.icon-box.tg-btn:active{transform:scale(.94)}
.icon-box svg{width:20px;height:20px}
.icon-box.clock{cursor:default;color:var(--text-2)}
.tg-btn{color:#2aabee}
html[data-theme="light"] .tg-btn{color:#229ed9}
.who-text{display:flex;flex-direction:column;gap:1px;min-width:0}
.who-name{font-size:16px;font-weight:800;letter-spacing:-.02em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.who-sub{font-size:11px;color:var(--muted);font-weight:500;line-height:1.2;white-space:nowrap}
.tools{display:flex;align-items:center;gap:7px;flex:0 0 auto}
.lang-btn{font-weight:800;font-size:12.5px;letter-spacing:.02em;line-height:1}
.theme-btn .i-moon{display:none}
html[data-theme="light"] .theme-btn .i-sun{display:none}
html[data-theme="light"] .theme-btn .i-moon{display:block}

/* ---------- Cards / hero ---------- */
.view{display:flex;flex-direction:column;gap:14px}
.view.view-in{animation:fadeUp .3s var(--ease) both}
.card{position:relative;background:var(--card);-webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);border:1px solid var(--line);border-radius:26px;box-shadow:var(--shadow);overflow:hidden}
.hero{padding:16px 15px 17px;animation:rise .55s .04s var(--ease) both}
.pill-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.pill-group{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pill{display:inline-flex;align-items:center;gap:6px;height:29px;padding:0 11px;border-radius:999px;background:var(--card-2);border:1px solid var(--line);font-size:11.5px;font-weight:600;color:var(--text-2);white-space:nowrap;line-height:1}
.pill.status{font-weight:700;font-size:11.5px}
.pill.status .dot{width:7px;height:7px;border-radius:50%;flex:0 0 7px}
.pill.status.active{color:var(--good);background:var(--good-bg);border-color:var(--good-line)}
.pill.status.active .dot{background:var(--good);box-shadow:0 0 0 4px rgba(52,211,153,.13);animation:pulse 2.4s ease-in-out infinite}
.pill.status.disabled{color:var(--muted);background:var(--neutral-bg);border-color:var(--neutral-line)}
.pill.status.disabled .dot{background:var(--muted)}
.pill.status.expired{color:var(--bad);background:var(--bad-bg);border-color:var(--bad-line)}
.pill.status.expired .dot{background:var(--bad)}
.brand-title{margin:17px 0 15px;text-align:center;font-weight:900;font-size:clamp(32px,10.8vw,44px);letter-spacing:-.045em;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text);text-shadow:0 10px 34px rgba(0,0,0,.18)}
html[data-theme="light"] .brand-title{text-shadow:0 10px 26px rgba(30,41,59,.08)}
.actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 12px;border-radius:14px;border:1px solid var(--line);background:var(--card-2);color:var(--text);font-size:12.5px;font-weight:700;font-family:inherit;cursor:pointer;text-decoration:none;transition:transform .16s var(--ease),background .2s,border-color .2s,color .2s}
.btn svg{width:17px;height:17px;flex:0 0 17px}
.btn:hover{background:var(--card-hover);border-color:var(--line-2)}
.btn:active{transform:scale(.975)}
.btn.accent{color:var(--accent-ink);border-color:var(--active-line);background:var(--active-bg)}

/* ---------- Bento stats ---------- */
.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:15px}
.stat{position:relative;display:flex;flex-direction:column;min-height:92px;padding:11px 12px;border-radius:19px;border:1px solid var(--line);background:var(--card-2);transition:background .2s,border-color .2s,transform .18s var(--ease)}
.stat:hover{border-color:var(--line-2)}
.stat.stat-btn{cursor:pointer;width:100%;text-align:inherit;font-family:inherit;color:inherit;appearance:none}
.stat.stat-btn:active{transform:scale(.98)}
.stat-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.stat-label{font-size:11.5px;font-weight:600;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stat-ico{width:36px;height:36px;min-width:36px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;background:var(--tint-bg);color:var(--tint);border:1px solid var(--tint-line);flex:0 0 36px}
.stat-ico svg{width:18px;height:18px}
.stat-val{margin-top:auto;padding-top:12px;font-size:19px;font-weight:800;letter-spacing:-.025em;line-height:1.2;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;unicode-bidi:isolate;text-align:start}
html[dir="rtl"] .stat-val[dir="ltr"]{text-align:right}
.stat-val.mono{font-size:15.5px;font-weight:700;letter-spacing:-.01em}
.stat-val.sm{font-size:13px;font-weight:700;letter-spacing:-.015em;white-space:normal;line-height:1.5;padding-top:9px;max-height:none;overflow:visible}
.stat-val.empty{color:var(--muted);font-weight:600}
.stat-hint{font-size:10px;color:var(--muted);font-weight:500;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t-amber{--tint:#fbbf24;--tint-bg:rgba(251,191,36,.12);--tint-line:rgba(251,191,36,.18)}
.t-violet{--tint:#a78bfa;--tint-bg:rgba(167,139,250,.12);--tint-line:rgba(167,139,250,.18)}
.t-cyan{--tint:#22d3ee;--tint-bg:rgba(34,211,238,.11);--tint-line:rgba(34,211,238,.18)}
.t-blue{--tint:#60a5fa;--tint-bg:rgba(96,165,250,.12);--tint-line:rgba(96,165,250,.18)}
.t-emerald{--tint:#34d399;--tint-bg:rgba(52,211,153,.12);--tint-line:rgba(52,211,153,.18)}
.t-pink{--tint:#f472b6;--tint-bg:rgba(244,114,182,.12);--tint-line:rgba(244,114,182,.18)}
.t-rose{--tint:#fb7185;--tint-bg:rgba(251,113,133,.12);--tint-line:rgba(251,113,133,.18)}
html[data-theme="light"] .t-amber{--tint:#b45309;--tint-bg:#fef3c7;--tint-line:#fde68a}
html[data-theme="light"] .t-violet{--tint:#6d28d9;--tint-bg:#ede9fe;--tint-line:#ddd6fe}
html[data-theme="light"] .t-cyan{--tint:#0e7490;--tint-bg:#cffafe;--tint-line:#a5f3fc}
html[data-theme="light"] .t-blue{--tint:#2563eb;--tint-bg:#dbeafe;--tint-line:#bfdbfe}
html[data-theme="light"] .t-emerald{--tint:#047857;--tint-bg:#d1fae5;--tint-line:#a7f3d0}
html[data-theme="light"] .t-pink{--tint:#be185d;--tint-bg:#fce7f3;--tint-line:#fbcfe8}
html[data-theme="light"] .t-rose{--tint:#be123c;--tint-bg:#ffe4e6;--tint-line:#fecdd3}

/* ---------- Usage ---------- */
.usage{padding:16px 15px 15px;animation:rise .55s .1s var(--ease) both}
.usage-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.usage-title{margin:0;font-size:19px;font-weight:800;letter-spacing:-.025em;line-height:1.3}
.usage-sub{margin:5px 0 0;font-size:11px;color:var(--muted);line-height:1.75}
.seg{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:999px;border:1px solid var(--line);background:var(--card-2);flex:0 0 auto}
.seg button{appearance:none;border:1px solid transparent;background:transparent;color:var(--muted);font-size:11px;font-weight:700;padding:6px 11px;border-radius:999px;cursor:pointer;line-height:1.4;transition:background .2s,color .2s,border-color .2s}
.seg button.active{color:var(--accent-ink);background:var(--active-bg);border-color:var(--active-line)}
.chart-empty{position:relative;margin-top:13px;min-height:156px;padding:18px 14px;border-radius:18px;border:1px solid var(--line);background:var(--card-2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;overflow:hidden}
.chart-empty::before{content:"";position:absolute;inset:0;background:linear-gradient(var(--line) 1px,transparent 1px);background-size:100% 36px;opacity:.55;-webkit-mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent)}
.chart-empty::after{content:"";position:absolute;inset:0;background:radial-gradient(220px 110px at 50% 100%,var(--glow-a),transparent 70%);pointer-events:none}
.ce-ico{position:relative;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;color:var(--accent-ink);background:var(--active-bg);border:1px solid var(--active-line)}
.ce-ico svg{width:19px;height:19px}
.chart-empty b{position:relative;font-size:12.5px;font-weight:700}
.chart-empty span{position:relative;font-size:10.5px;color:var(--muted);line-height:1.8;max-width:262px}

/* ---------- Configs view ---------- */
.configs-hero{padding:16px 15px 17px;animation:rise .5s var(--ease) both}
.configs-head{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:4px}
.section-title{margin:12px 0 6px;font-size:clamp(25px,7.4vw,33px);letter-spacing:-.035em}
.view-sub{margin:0 auto 14px;max-width:300px;text-align:center;font-size:11.5px;color:var(--muted);line-height:1.8}
.sub-link-card{display:flex;align-items:center;gap:8px;padding:9px 10px 9px 12px;border-radius:15px;border:1px solid var(--line);background:var(--card-2);margin-bottom:12px}
.sub-link-url{flex:1 1 auto;min-width:0;direction:ltr;text-align:left;font-family:var(--mono);font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub-link-card .cfg-act{width:34px;height:34px;min-width:34px;border-radius:11px}
.cfg-list{display:flex;flex-direction:column;gap:9px}
.cfg-item{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:9px 10px;border-radius:17px;border:1px solid var(--line);background:var(--card-2);transition:border-color .2s,background .2s}
.cfg-item:hover{border-color:var(--line-2)}
.cfg-info{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:4px}
.proto-badge{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:46px;padding:3px 7px;border-radius:8px;font-size:9px;font-weight:800;letter-spacing:.035em;line-height:1.45;text-transform:uppercase;direction:ltr;color:var(--pb);background:var(--pb-bg);border:1px solid var(--pb-line)}
.p-vless{--pb:#38bdf8;--pb-bg:rgba(56,189,248,.12);--pb-line:rgba(56,189,248,.24)}
.p-vmess{--pb:#a78bfa;--pb-bg:rgba(167,139,250,.12);--pb-line:rgba(167,139,250,.24)}
.p-trojan{--pb:#fb7185;--pb-bg:rgba(251,113,133,.12);--pb-line:rgba(251,113,133,.24)}
.p-shadowsocks{--pb:#34d399;--pb-bg:rgba(52,211,153,.12);--pb-line:rgba(52,211,153,.24)}
.p-hysteria2{--pb:#f472b6;--pb-bg:rgba(244,114,182,.12);--pb-line:rgba(244,114,182,.24)}
.p-tuic{--pb:#fbbf24;--pb-bg:rgba(251,191,36,.12);--pb-line:rgba(251,191,36,.24)}
.p-wireguard{--pb:#fb923c;--pb-bg:rgba(251,146,60,.12);--pb-line:rgba(251,146,60,.24)}
.p-other{--pb:#94a3b8;--pb-bg:rgba(148,163,184,.12);--pb-line:rgba(148,163,184,.24)}
html[data-theme="light"] .p-vless{--pb:#0369a1;--pb-bg:#e0f2fe;--pb-line:#bae6fd}
html[data-theme="light"] .p-vmess{--pb:#6d28d9;--pb-bg:#ede9fe;--pb-line:#ddd6fe}
html[data-theme="light"] .p-trojan{--pb:#be123c;--pb-bg:#ffe4e6;--pb-line:#fecdd3}
html[data-theme="light"] .p-shadowsocks{--pb:#047857;--pb-bg:#d1fae5;--pb-line:#a7f3d0}
html[data-theme="light"] .p-hysteria2{--pb:#be185d;--pb-bg:#fce7f3;--pb-line:#fbcfe8}
html[data-theme="light"] .p-tuic{--pb:#b45309;--pb-bg:#fef3c7;--pb-line:#fde68a}
html[data-theme="light"] .p-wireguard{--pb:#c2410c;--pb-bg:#ffedd5;--pb-line:#fed7aa}
html[data-theme="light"] .p-other{--pb:#475569;--pb-bg:#f1f5f9;--pb-line:#e2e8f0}
.cfg-name{font-size:12.5px;font-weight:700;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cfg-sub{display:flex;align-items:center;gap:7px;min-width:0}
.cfg-meta{font-size:10px;color:var(--muted);line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cfg-actions{display:flex;align-items:center;gap:6px;flex:0 0 auto}
.cfg-act{width:36px;height:36px;min-width:36px;border-radius:12px;border:1px solid var(--line);background:var(--card-2);color:var(--text-2);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .16s var(--ease),background .2s,border-color .2s,color .2s}
.cfg-act svg{width:17px;height:17px}
.cfg-act:hover{color:var(--accent-ink);border-color:var(--active-line);background:var(--active-bg)}
.cfg-act:active{transform:scale(.93)}
.empty-state{display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 14px;text-align:center;border-radius:18px;border:1px dashed var(--line-2);background:var(--card-2)}
.empty-state .ce-ico{width:42px;height:42px}
.empty-state b{font-size:12.5px}
.empty-state span{font-size:10.5px;color:var(--muted);line-height:1.8;max-width:240px}

/* ---------- Bottom nav ---------- */
.bottom-nav{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(430px,calc(100% - 28px));z-index:60;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:7px;border-radius:30px;background:var(--nav-bg);-webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);border:1px solid var(--line);box-shadow:0 22px 50px -18px rgba(0,0,0,.72),inset 0 1px 0 rgba(255,255,255,.06)}
html[data-theme="light"] .bottom-nav{box-shadow:0 20px 44px -22px rgba(30,41,59,.32),inset 0 1px 0 #fff}
.tab{appearance:none;border:1px solid transparent;background:transparent;color:var(--muted);height:62px;border-radius:23px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:11.5px;font-weight:600;cursor:pointer;transition:background .22s var(--ease),color .22s var(--ease),border-color .22s var(--ease),transform .16s var(--ease)}
.tab svg{width:21px;height:21px}
.tab:active{transform:scale(.97)}
.tab.active{color:var(--accent-ink);background:var(--active-bg);border-color:var(--active-line);box-shadow:inset 0 0 24px rgba(45,212,191,.08),0 0 0 1px rgba(45,212,191,.04)}
html[data-theme="light"] .tab.active{color:#2563eb;background:rgba(219,234,254,.78);border-color:rgba(96,165,250,.55);box-shadow:0 6px 16px -10px rgba(37,99,235,.35)}
.tab:focus-visible,.btn:focus-visible,.icon-box:focus-visible,.cfg-act:focus-visible,.seg button:focus-visible,.modal-close:focus-visible,.stat.stat-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* ---------- Modal / toast ---------- */
body.modal-open{overflow:hidden}
.modal{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:20px}
.modal-backdrop{position:absolute;inset:0;background:rgba(2,6,12,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:fade .22s ease both}
html[data-theme="light"] .modal-backdrop{background:rgba(15,23,42,.4)}
.modal-card{position:relative;width:100%;max-width:336px;border-radius:26px;border:1px solid var(--line-2);background:var(--glass-strong);box-shadow:0 30px 80px -20px rgba(0,0,0,.78),inset 0 1px 0 rgba(255,255,255,.06);padding:16px;animation:pop .3s var(--ease) both}
.modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:13px}
.modal-title{font-size:13.5px;font-weight:800;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4}
.modal-close{width:34px;height:34px;min-width:34px;border-radius:11px;border:1px solid var(--line);background:var(--card-2);color:var(--text-2);display:grid;place-items:center;cursor:pointer;padding:0}
.modal-close svg{width:16px;height:16px}
.qr-plate{background:#fff;border-radius:20px;padding:12px;display:flex;justify-content:center;box-shadow:inset 0 0 0 1px rgba(15,23,42,.08)}
.qr-plate canvas{display:block;width:100%;max-width:238px;height:auto;aspect-ratio:1/1;image-rendering:pixelated;border-radius:4px}
.qr-desc{margin:10px 0 0;text-align:center;font-size:11px;color:var(--muted);line-height:1.7}
.qr-url{margin:10px 0 0;padding:8px 10px;border-radius:11px;border:1px solid var(--line);background:var(--card-2);font-family:var(--mono);font-size:10px;line-height:1.55;color:var(--muted);direction:ltr;text-align:left;word-break:break-all;max-height:56px;overflow:auto}
.modal-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:13px}
.modal-actions .btn{height:42px;font-size:12px}
.toast{position:fixed;left:50%;bottom:calc(102px + env(safe-area-inset-bottom,0px));transform:translate(-50%,16px);opacity:0;pointer-events:none;z-index:120;display:flex;align-items:center;gap:8px;max-width:calc(100% - 36px);padding:10px 15px;border-radius:999px;border:1px solid var(--line-2);background:var(--glass-strong);color:var(--text);font-size:11.5px;font-weight:600;box-shadow:0 16px 40px -16px rgba(0,0,0,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .26s var(--ease),transform .26s var(--ease)}
.toast svg{width:15px;height:15px;min-width:15px;color:var(--good)}
.toast.show{opacity:1;transform:translate(-50%,0)}

/* ---------- Status page ---------- */
.status-shell{position:relative;z-index:1;width:100%;max-width:430px;margin:0 auto;min-height:100vh;padding:18px 16px 30px;display:flex;flex-direction:column;gap:18px}
.status-card{display:flex;flex-direction:column;align-items:center;text-align:center;padding:28px 20px 22px;gap:10px;animation:rise .55s var(--ease) both}
.status-icon{width:74px;height:74px;border-radius:24px;display:grid;place-items:center;margin-bottom:4px;position:relative}
.status-icon svg{width:32px;height:32px}
.status-icon::after{content:"";position:absolute;inset:-8px;border-radius:30px;border:1px solid var(--tint-line);opacity:.7}
.status-title{margin:4px 0 0;font-size:22px;font-weight:800;letter-spacing:-.025em;line-height:1.4}
.status-body{margin:0;max-width:300px;font-size:12.5px;color:var(--muted);line-height:1.95}
.status-user{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--card-2);font-size:11.5px;color:var(--muted)}
.status-user b{color:var(--text);font-weight:700}
.btn-status{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;height:46px;padding:0 22px;border-radius:15px;background:linear-gradient(135deg,#2aabee,#229ed9);color:#fff;font-size:12.5px;font-weight:700;text-decoration:none;box-shadow:0 14px 30px -14px rgba(34,158,217,.65);transition:transform .16s var(--ease),filter .2s}
.btn-status svg{width:18px;height:18px}
.btn-status:hover{filter:brightness(1.05)}
.btn-status:active{transform:scale(.97)}
.status-brand{margin:8px 0 0;font-size:10px;font-weight:800;letter-spacing:.22em;color:var(--muted);direction:ltr}
.status-foot{text-align:center;font-size:10.5px;color:var(--muted);direction:ltr}

@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pulse{0%,100%{box-shadow:0 0 0 3px rgba(52,211,153,.13)}50%{box-shadow:0 0 0 5px rgba(52,211,153,.05)}}
@media (max-width:360px){
  .shell{padding-left:12px;padding-right:12px}
  .icon-box{width:38px;height:38px;min-width:38px;min-height:38px;flex-basis:38px;border-radius:12px}
  .tools{gap:5px}
  .who-name{font-size:14.5px}
  .stat{padding:10px}
  .stat-val{font-size:17px}
  .stat-val.mono{font-size:14px}
  .stat-val.sm{font-size:13px}
  .actions{gap:8px}
  .btn{font-size:11.5px;padding:0 8px}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

/* ---------- Real usage summary ---------- */
.usage{padding:16px 15px 15px;animation:rise .55s .1s var(--ease) both}
.usage-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.usage-title{margin:0;font-size:19px;font-weight:800;letter-spacing:-.025em;line-height:1.3}
.usage-sub{margin:5px 0 0;font-size:11px;color:var(--muted);line-height:1.75}
.bars{display:flex;flex-direction:column;gap:14px;margin-top:13px}
.bar-row{display:flex;flex-direction:column;gap:7px}
.bar-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:600;color:var(--text-2)}
.bar-top b{font-weight:800;color:var(--text)}
.bar-top small{font-size:10.5px;color:var(--muted);font-weight:500;direction:ltr;unicode-bidi:isolate}
.bar-track{height:9px;border-radius:999px;background:var(--card-2);border:1px solid var(--line);overflow:hidden}
.bar-fill{height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,var(--accent-2),var(--accent));transition:width .5s var(--ease)}
.bar-fill.warn{background:linear-gradient(90deg,#f59e0b,#fbbf24)}
.bar-fill.bad{background:linear-gradient(90deg,#e11d48,#fb7185)}
.bar-fill.full{background:linear-gradient(90deg,var(--accent),var(--accent-2))}
.bar-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;color:var(--muted);font-family:var(--mono);direction:ltr;unicode-bidi:isolate}

/* ---------- Format quick copy ---------- */
.fmt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:12px}
.fmt-btn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:15px;border:1px solid var(--line);background:var(--card-2);color:var(--text);font-family:inherit;cursor:pointer;text-align:start;transition:transform .16s var(--ease),background .2s,border-color .2s}
.fmt-btn:hover{background:var(--card-hover);border-color:var(--line-2)}
.fmt-btn:active{transform:scale(.975)}
.fmt-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fmt-btn b{font-size:12px;font-weight:800;line-height:1.4}
.fmt-btn small{font-size:9.5px;color:var(--muted);font-weight:500;line-height:1.5;direction:ltr}
.fmt-kicker{display:block;width:100%;font-size:9.5px;font-weight:700;letter-spacing:.06em;color:var(--accent-ink);text-transform:uppercase;margin-bottom:7px}
`;
var REZA_PORTAL_HTML = `<!doctype html>
<html lang="fa" dir="rtl" data-theme="dark" data-lang="fa">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0a0e14">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>__BK_BRAND_UPPER__ \xB7 \u067E\u0646\u0644 \u0627\u0634\u062A\u0631\u0627\u06A9</title>
<script>try{var h=document.documentElement,t=localStorage.getItem('reza_sub_theme'),l=localStorage.getItem('reza_sub_lang');if(t==='light'||t==='dark')h.setAttribute('data-theme',t);if(l==='en'||l==='fa'){h.setAttribute('data-lang',l);h.setAttribute('lang',l);h.setAttribute('dir',l==='fa'?'rtl':'ltr');}}catch(e){}<\/script>
<style>__BK_CSS__</style>
</head>
<body>
<div class="shell">
  <header class="topbar glass">
    <div class="who">
      <span class="icon-box clock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.6V12l2.9 1.9"/></svg></span>
      <div class="who-text">
        <b class="who-name">__BK_USERNAME__</b>
        <span class="who-sub" data-i18n="subtitle">\u067E\u0646\u0644 \u0627\u0634\u062A\u0631\u0627\u06A9</span>
      </div>
    </div>
    <div class="tools">
      <a class="icon-box tg-btn" href="__BK_CHANNEL_URL__" target="_blank" rel="noopener" aria-label="Telegram" title="Telegram"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.04 15.47l-.38 5.39c.54 0 .78-.23 1.06-.51l2.55-2.44 5.28 3.87c.97.53 1.66.25 1.92-.9L22.9 5.3c.31-1.44-.52-2.1-1.47-1.74L3.3 10.9c-1.43.56-1.41 1.37-.25 1.73l4.63 1.45L18.44 6.9c.5-.33.96-.15.58.18l-9.98 9.39z"/></svg></a>
      <button type="button" class="icon-box theme-btn" id="themeBtn" aria-label="\u062A\u063A\u06CC\u06CC\u0631 \u062A\u0645" title="\u062A\u06CC\u0631\u0647 / \u0631\u0648\u0634\u0646">
        <svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.6v2.1M12 19.3v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.6 12h2.1M19.3 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/></svg>
        <svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.6A8.3 8.3 0 0 1 9.4 4 8.5 8.5 0 1 0 20 14.6z"/></svg>
      </button>
      <button type="button" class="icon-box lang-btn" id="langBtn" aria-label="\u062A\u063A\u06CC\u06CC\u0631 \u0632\u0628\u0627\u0646" title="\u0641\u0627\u0631\u0633\u06CC / English">FA</button>
    </div>
  </header>

  <section class="view view-account" id="viewAccount">
    <article class="card hero">
      <div class="pill-row">
        <span class="pill status __BK_STATUS_CLASS__" id="statusPill"><i class="dot"></i><span id="statusText">__BK_STATUS_TEXT__</span></span>
        <div class="pill-group">
          <span class="pill" id="countPill">__BK_COUNT_TEXT__</span>
          <span class="pill" id="expiryPill">__BK_EXPIRY_PILL__</span>
        </div>
      </div>
      <h1 class="brand-title">__BK_BRAND_UPPER__</h1>
      <div class="actions">
        <button type="button" class="btn" id="copySubBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H5.7A2.2 2.2 0 0 0 3.5 6.2v7.6a2.2 2.2 0 0 0 2.2 2.2h2.3"/></svg><span data-i18n="copyLink">\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9</span></button>
        <button type="button" class="btn" id="qrSubBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/><path d="M14 14h2.4v2.4H14zM18 14h2.5v2.4H18zM14 18.2h2.4v2.3H14zM18.5 18.5h2v2h-2z"/></svg><span data-i18n="qrSub">QR \u0627\u0634\u062A\u0631\u0627\u06A9</span></button>
      </div>
      <div class="stats">
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="daysLeft">\u0632\u0645\u0627\u0646 \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647</span><span class="stat-ico t-amber"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3.2"/><path d="M8 3v3.6M16 3v3.6M3.5 9.6h17"/></svg></span></div>
          <div class="stat-val" data-stat="days" dir="auto">__BK_STAT_DAYS__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="remainingVol">\u062D\u062C\u0645 \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647</span><span class="stat-ico t-emerald"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4c3.7 4.2 6.2 7.3 6.2 10.5a6.2 6.2 0 1 1-12.4 0c0-3.2 2.5-6.3 6.2-10.5z"/></svg></span></div>
          <div class="stat-val" data-stat="remaining" dir="auto">__BK_STAT_REMAINING__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="usedTotal">\u0645\u0635\u0631\u0641 \u06A9\u0644</span><span class="stat-ico t-cyan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 17.5 9 11l4 3.6 7.5-8.1"/><path d="M15.5 6.5h5v5"/></svg></span></div>
          <div class="stat-val" data-stat="used" dir="auto">__BK_STAT_USED__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="quotaTotal">\u062D\u062C\u0645 \u06A9\u0644</span><span class="stat-ico t-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5.6" rx="7" ry="2.8"/><path d="M5 5.6v6.2c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V5.6"/><path d="M5 11.8v6.2c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6.2"/></svg></span></div>
          <div class="stat-val" data-stat="quota" dir="auto">__BK_STAT_QUOTA__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="accountStatus">\u0648\u0636\u0639\u06CC\u062A \u062D\u0633\u0627\u0628</span><span class="stat-ico __BK_STATUS_TONE__"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12.5h4l2.2-5.5 4.1 11 2.3-5.5H21"/></svg></span></div>
          <div class="stat-val" data-stat="status" dir="auto">__BK_STAT_STATUS__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="configCount">\u062A\u0639\u062F\u0627\u062F \u06A9\u0627\u0646\u0641\u06CC\u06AF</span><span class="stat-ico t-cyan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.2 8.6 4.6L12 12.4 3.4 7.8 12 3.2z"/><path d="m3.4 12.2 8.6 4.6 8.6-4.6M3.4 16.4 12 21l8.6-4.6"/></svg></span></div>
          <div class="stat-val" data-stat="configs" dir="auto">__BK_STAT_CONFIGS__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="createdAt">\u062A\u0627\u0631\u06CC\u062E \u0633\u0627\u062E\u062A</span><span class="stat-ico t-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3.2"/><path d="M8 3v3.6M16 3v3.6M3.5 9.6h17M12 12.6v4M10 14.6h4"/></svg></span></div>
          <div class="stat-val __BK_STAT_CREATED_CLASS__" data-stat="created" dir="auto">__BK_STAT_CREATED__</div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="lastConn">\u0622\u062E\u0631\u06CC\u0646 \u0627\u062A\u0635\u0627\u0644</span><span class="stat-ico t-pink"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12.5h4l2.2-5.5 4.1 11 2.3-5.5H21"/></svg></span></div>
          <div class="stat-val __BK_STAT_LAST_CLASS__" data-stat="last" dir="auto">__BK_STAT_LAST__</div>
        </div>
        <button type="button" class="stat stat-btn" id="uuidCard" data-copy-uuid="1" aria-label="\u06A9\u067E\u06CC UUID" title="\u06A9\u067E\u06CC UUID">
          <div class="stat-top"><span class="stat-label" data-i18n="uuidLabel">UUID</span><span class="stat-ico t-emerald"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.9 12.1 19 4M15.4 7.6l2.5 2.5M12.8 10.2l2 2"/></svg></span></div>
          <div class="stat-val mono" data-stat="uuid" dir="ltr">__BK_STAT_UUID__</div>
        </button>
        <div class="stat">
          <div class="stat-top"><span class="stat-label" data-i18n="protocols">\u067E\u0631\u0648\u062A\u06A9\u0644\u200C\u0647\u0627</span><span class="stat-ico t-amber"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.2 2.4 3.4 5.4 3.4 8.5s-1.2 6.1-3.4 8.5c-2.2-2.4-3.4-5.4-3.4-8.5s1.2-6.1 3.4-8.5z"/></svg></span></div>
          <div class="stat-val __BK_STAT_PROTOCOLS_CLASS__" data-stat="protocols" dir="ltr" title="__BK_STAT_PROTOCOLS_TITLE__">__BK_STAT_PROTOCOLS__</div>
        </div>
      </div>
    </article>

    <article class="card usage">
      <div class="usage-head">
        <div>
          <h2 class="usage-title" data-i18n="usageTitle">\u062E\u0644\u0627\u0635\u0647\u0654 \u0645\u0635\u0631\u0641</h2>
          <p class="usage-sub" data-i18n="usageSub">\u0645\u0635\u0631\u0641 \u0648\u0627\u0642\u0639\u06CC \u062B\u0628\u062A\u200C\u0634\u062F\u0647 \u062F\u0631 \u067E\u0627\u06CC\u06AF\u0627\u0647\u200C\u062F\u0627\u062F\u0647\u0654 D1</p>
        </div>
        <span class="pill" data-bar="todayBadge">\u2014</span>
      </div>
      <div class="bars">
        <div class="bar-row">
          <div class="bar-top"><span data-i18n="barTotalLabel">\u0645\u0635\u0631\u0641 \u06A9\u0644 \u0646\u0633\u0628\u062A \u0628\u0647 \u062D\u062C\u0645 \u06A9\u0644</span><b data-bar="totalPct">\u2014</b></div>
          <div class="bar-track"><div class="bar-fill" id="barTotalFill"></div></div>
          <div class="bar-meta"><span data-bar="totalMeta">\u2014</span></div>
        </div>
        <div class="bar-row">
          <div class="bar-top"><span data-i18n="barDailyLabel">\u0645\u0635\u0631\u0641 \u0627\u0645\u0631\u0648\u0632 \u0646\u0633\u0628\u062A \u0628\u0647 \u0633\u0642\u0641 \u0631\u0648\u0632\u0627\u0646\u0647</span><b data-bar="dailyPct">\u2014</b></div>
          <div class="bar-track"><div class="bar-fill" id="barDailyFill"></div></div>
          <div class="bar-meta"><span data-bar="dailyMeta">\u2014</span></div>
        </div>
      </div>
    </article>
  </section>

  <section class="view view-configs" id="viewConfigs" hidden>
    <article class="card configs-hero">
      <div class="pill-row" style="justify-content:center">
        <span class="pill" id="cfgCountPill">__BK_COUNT_TEXT__</span>
      </div>
      <h1 class="brand-title section-title" data-i18n="configsTitle">\u06A9\u0627\u0646\u0641\u06CC\u06AF\u200C\u0647\u0627</h1>
      <p class="view-sub" data-i18n="configsSub">\u0628\u0631\u0627\u06CC \u06A9\u067E\u06CC \u0647\u0631 \u06A9\u0627\u0646\u0641\u06CC\u06AF \u06CC\u0627 \u062F\u06CC\u062F\u0646 QR \u0622\u0646\u060C \u0627\u0632 \u062F\u06A9\u0645\u0647\u200C\u0647\u0627\u06CC \u06A9\u0646\u0627\u0631\u0634 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F.</p>
      <div class="fmt-grid">
        <button type="button" class="fmt-btn" data-fmt="clash"><span class="fmt-kicker">Clash</span><b>Clash Meta / Mihomo</b><small dir="ltr">flag=clash</small></button>
        <button type="button" class="fmt-btn" data-fmt="singbox"><span class="fmt-kicker">Sing-box</span><b>Sing-box / Hiddify</b><small dir="ltr">flag=singbox</small></button>
        <button type="button" class="fmt-btn" data-fmt="v2ray"><span class="fmt-kicker">V2Ray</span><b>V2Ray / Xray</b><small dir="ltr">flag=vjson</small></button>
        <button type="button" class="fmt-btn" data-fmt="base64"><span class="fmt-kicker">Base64</span><b data-i18n="fmtBase64Name">Base64 / v2rayNG</b><small dir="ltr">base64</small></button>
      </div>
      <div class="sub-link-card">
        <span class="sub-link-url" id="subLinkText" dir="ltr">__BK_SUB_URL__</span>
        <button type="button" class="cfg-act" id="copySubBtn2" aria-label="\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9" title="\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H5.7A2.2 2.2 0 0 0 3.5 6.2v7.6a2.2 2.2 0 0 0 2.2 2.2h2.3"/></svg></button>
        <button type="button" class="cfg-act" id="qrSubBtn2" aria-label="QR \u0627\u0634\u062A\u0631\u0627\u06A9" title="QR \u0627\u0634\u062A\u0631\u0627\u06A9"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/><path d="M14 14h2.4v2.4H14zM18 14h2.5v2.4H18zM14 18.2h2.4v2.3H14zM18.5 18.5h2v2h-2z"/></svg></button>
      </div>
      <div class="cfg-list">__BK_CONFIGS_HTML__</div>
    </article>
  </section>
</div>

<nav class="bottom-nav" aria-label="\u0646\u0627\u0648\u0628\u0631\u06CC">
  <button type="button" class="tab active" data-view="account" aria-selected="true" aria-controls="viewAccount">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.7"/><path d="M4.8 20c.8-3.3 3.7-5.2 7.2-5.2s6.4 1.9 7.2 5.2"/></svg>
    <span data-i18n="tabAccount">\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062D\u0633\u0627\u0628</span>
  </button>
  <button type="button" class="tab" data-view="configs" aria-selected="false" aria-controls="viewConfigs">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="17" r="2"/></svg>
    <span data-i18n="tabConfigs">\u06A9\u0627\u0646\u0641\u06CC\u06AF\u200C\u0647\u0627</span>
  </button>
</nav>

<div class="modal" id="qrModal" hidden>
  <div class="modal-backdrop" id="qrBackdrop"></div>
  <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="qrTitle">
    <div class="modal-head">
      <b class="modal-title" id="qrTitle">QR \u0627\u0634\u062A\u0631\u0627\u06A9</b>
      <button type="button" class="modal-close" id="qrClose" aria-label="\u0628\u0633\u062A\u0646"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
    <div class="qr-plate"><canvas id="qrCanvas" width="240" height="240" aria-label="QR code"></canvas></div>
    <p class="qr-desc" id="qrDesc" data-i18n="qrScan">\u0628\u0627 \u062F\u0648\u0631\u0628\u06CC\u0646 \u06AF\u0648\u0634\u06CC \u06CC\u0627 \u0627\u067E VPN \u0627\u0633\u06A9\u0646 \u06A9\u0646</p>
    <code class="qr-url" id="qrUrl" dir="ltr"></code>
    <div class="modal-actions">
      <button type="button" class="btn accent" id="qrCopyBtn"><span data-i18n="copy">\u06A9\u067E\u06CC</span></button>
      <button type="button" class="btn" id="qrCloseBtn" data-i18n="close">\u0628\u0633\u062A\u0646</button>
    </div>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.6 4.3 4.3L19 7.2"/></svg>
  <span id="toastText"></span>
</div>

<script>window.__BK_SUB__ = __BK_JSON__;<\/script>
<script>__BK_SCRIPT__<\/script>
</body>
</html>
`;
var REZA_PORTAL_JS = `(function () {
  'use strict';
  var D = window.__BK_SUB__ || {};
  var html = document.documentElement;
  var LS_THEME = 'reza_sub_theme';
  var LS_LANG = 'reza_sub_lang';

  var I18N = {
    fa: {
      subtitle: '\u067E\u0646\u0644 \u0627\u0634\u062A\u0631\u0627\u06A9',
      tabAccount: '\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062D\u0633\u0627\u0628',
      tabConfigs: '\u06A9\u0627\u0646\u0641\u06CC\u06AF\u200C\u0647\u0627',
      copyLink: '\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9',
      qrSub: 'QR \u0627\u0634\u062A\u0631\u0627\u06A9',
      daysLeft: '\u0632\u0645\u0627\u0646 \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647',
      remainingVol: '\u062D\u062C\u0645 \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647',
      usedTotal: '\u0645\u0635\u0631\u0641 \u06A9\u0644',
      quotaTotal: '\u062D\u062C\u0645 \u06A9\u0644',
      accountStatus: '\u0648\u0636\u0639\u06CC\u062A \u062D\u0633\u0627\u0628',
      configCount: '\u062A\u0639\u062F\u0627\u062F \u06A9\u0627\u0646\u0641\u06CC\u06AF',
      createdAt: '\u062A\u0627\u0631\u06CC\u062E \u0633\u0627\u062E\u062A',
      lastConn: '\u0622\u062E\u0631\u06CC\u0646 \u0627\u062A\u0635\u0627\u0644',
      uuidLabel: 'UUID',
      protocols: '\u067E\u0631\u0648\u062A\u06A9\u0644\u200C\u0647\u0627',
      unlimited: '\u0646\u0627\u0645\u062D\u062F\u0648\u062F',
      days: '\u0631\u0648\u0632',
      dayOne: '\u0631\u0648\u0632',
      gb: '\u06AF\u06CC\u06AF\u0627\u0628\u0627\u06CC\u062A',
      mb: '\u0645\u06AF\u0627\u0628\u0627\u06CC\u062A',
      kb: '\u06A9\u06CC\u0644\u0648\u0628\u0627\u06CC\u062A',
      bytes: '\u0628\u0627\u06CC\u062A',
      configs: '\u06A9\u0627\u0646\u0641\u06CC\u06AF',
      configOne: '\u06A9\u0627\u0646\u0641\u06CC\u06AF',
      active: '\u0641\u0639\u0627\u0644',
      disabled: '\u063A\u06CC\u0631\u0641\u0639\u0627\u0644',
      expired: '\u0645\u0646\u0642\u0636\u06CC',
      unknown: '\u0646\u0627\u0645\u0634\u062E\u0635',
      usageTitle: '\u062E\u0644\u0627\u0635\u0647\u0654 \u0645\u0635\u0631\u0641',
      usageSub: '\u0645\u0635\u0631\u0641 \u0648\u0627\u0642\u0639\u06CC \u062B\u0628\u062A\u200C\u0634\u062F\u0647 \u062F\u0631 \u067E\u0627\u06CC\u06AF\u0627\u0647\u200C\u062F\u0627\u062F\u0647\u0654 D1',
      today: '\u0627\u0645\u0631\u0648\u0632',
      barTotalLabel: '\u0645\u0635\u0631\u0641 \u06A9\u0644 \u0646\u0633\u0628\u062A \u0628\u0647 \u062D\u062C\u0645 \u06A9\u0644',
      barDailyLabel: '\u0645\u0635\u0631\u0641 \u0627\u0645\u0631\u0648\u0632 \u0646\u0633\u0628\u062A \u0628\u0647 \u0633\u0642\u0641 \u0631\u0648\u0632\u0627\u0646\u0647',
      configsTitle: '\u06A9\u0627\u0646\u0641\u06CC\u06AF\u200C\u0647\u0627',
      configsSub: '\u0628\u0631\u0627\u06CC \u06A9\u067E\u06CC \u0647\u0631 \u06A9\u0627\u0646\u0641\u06CC\u06AF \u06CC\u0627 \u062F\u06CC\u062F\u0646 QR \u0622\u0646\u060C \u0627\u0632 \u062F\u06A9\u0645\u0647\u200C\u0647\u0627\u06CC \u06A9\u0646\u0627\u0631\u0634 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F.',
      fmtBase64Name: 'Base64 / v2rayNG',
      fmtCopied: '\u0644\u06CC\u0646\u06A9 {fmt} \u06A9\u067E\u06CC \u0634\u062F',
      noConfigs: '\u06A9\u0627\u0646\u0641\u06CC\u06AF\u06CC \u0628\u0631\u0627\u06CC \u0646\u0645\u0627\u06CC\u0634 \u0646\u06CC\u0633\u062A',
      noConfigsBody: '\u0647\u0646\u0648\u0632 \u0647\u06CC\u0686 \u06A9\u0627\u0646\u0641\u06CC\u06AF\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0633\u0627\u062E\u062A\u0647 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.',
      copyConfig: '\u06A9\u067E\u06CC \u06A9\u0627\u0646\u0641\u06CC\u06AF',
      showQr: '\u0646\u0645\u0627\u06CC\u0634 QR',
      copyUuid: '\u06A9\u067E\u06CC UUID',
      qrSubTitle: 'QR \u0627\u0634\u062A\u0631\u0627\u06A9',
      qrScan: '\u0628\u0627 \u062F\u0648\u0631\u0628\u06CC\u0646 \u06AF\u0648\u0634\u06CC \u06CC\u0627 \u0627\u067E VPN \u0627\u0633\u06A9\u0646 \u06A9\u0646',
      close: '\u0628\u0633\u062A\u0646',
      copy: '\u06A9\u067E\u06CC',
      copyDone: '\u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9 \u06A9\u067E\u06CC \u0634\u062F',
      configCopied: '\u06A9\u0627\u0646\u0641\u06CC\u06AF \u06A9\u067E\u06CC \u0634\u062F',
      uuidCopied: 'UUID \u06A9\u067E\u06CC \u0634\u062F',
      copyFail: '\u06A9\u067E\u06CC \u0646\u0634\u062F\u061B \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062F\u0633\u062A\u06CC \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646',
      qrFail: '\u0633\u0627\u062E\u062A QR \u0645\u0645\u06A9\u0646 \u0646\u0634\u062F',
      ariaTheme: '\u062A\u063A\u06CC\u06CC\u0631 \u062A\u0645',
      ariaLang: '\u062A\u063A\u06CC\u06CC\u0631 \u0632\u0628\u0627\u0646'
    },
    en: {
      subtitle: 'Subscription Panel',
      tabAccount: 'Account Info',
      tabConfigs: 'Configs',
      copyLink: 'Copy Sub Link',
      qrSub: 'Sub QR',
      daysLeft: 'Time Remaining',
      remainingVol: 'Remaining Volume',
      usedTotal: 'Total Used',
      quotaTotal: 'Total Volume',
      accountStatus: 'Account Status',
      configCount: 'Configs',
      createdAt: 'Created',
      lastConn: 'Last Connection',
      uuidLabel: 'UUID',
      protocols: 'Protocols',
      unlimited: 'Unlimited',
      days: 'days',
      dayOne: 'day',
      gb: 'GB',
      mb: 'MB',
      kb: 'KB',
      bytes: 'B',
      configs: 'configs',
      configOne: 'config',
      active: 'Active',
      disabled: 'Disabled',
      expired: 'Expired',
      unknown: 'Unknown',
      usageTitle: 'Usage Summary',
      usageSub: 'Real usage recorded in the D1 database',
      today: 'Today',
      barTotalLabel: 'Total used vs total volume',
      barDailyLabel: "Today's usage vs daily limit",
      configsTitle: 'Configs',
      configsSub: 'Use the buttons next to each config to copy it or show its QR code.',
      fmtBase64Name: 'Base64 / v2rayNG',
      fmtCopied: '{fmt} link copied',
      noConfigs: 'No configs to show',
      noConfigsBody: 'No configs have been generated for this subscription yet.',
      copyConfig: 'Copy config',
      showQr: 'Show QR',
      copyUuid: 'Copy UUID',
      qrSubTitle: 'Subscription QR',
      qrScan: 'Scan with your phone camera or VPN app',
      close: 'Close',
      copy: 'Copy',
      copyDone: 'Subscription link copied',
      configCopied: 'Config copied',
      uuidCopied: 'UUID copied',
      copyFail: 'Copy failed; select it manually',
      qrFail: 'Could not generate QR',
      ariaTheme: 'Toggle theme',
      ariaLang: 'Toggle language'
    }
  };

  var state = { lang: 'fa', theme: 'dark', view: 'account', qrText: '', qrCopyMsg: '', lastFocus: null, toastTimer: 0 };

  function $(id) { return document.getElementById(id); }
  function qs(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function T(key) { var l = I18N[state.lang] || I18N.fa; return (l[key] !== undefined ? l[key] : (I18N.fa[key] !== undefined ? I18N.fa[key] : key)); }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function fmtNum(n) {
    var v = Number(n);
    if (!isFinite(v)) return '\u2014';
    try { return new Intl.NumberFormat(state.lang === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 2 }).format(v); }
    catch (e) { return String(v); }
  }
  function fmtInt(n) {
    var v = Number(n);
    if (!isFinite(v)) return '\u2014';
    try { return new Intl.NumberFormat(state.lang === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 0 }).format(v); }
    catch (e) { return String(v); }
  }
  function fmtDate(value) {
    if (!value) return '\u2014';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '\u2014';
    try {
      if (state.lang === 'fa') {
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
          return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        }
      }
      return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
    } catch (e) {
      try {
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
          return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        }
        return d.toDateString();
      } catch (e2) { return '\u2014'; }
    }
  }
  function fmtBytes(b) {
    var v = Number(b);
    if (!isFinite(v) || v < 0) return '\u2014';
    try {
      if (v >= 1073741824) return fmtNum(v / 1073741824) + ' ' + T('gb');
      if (v >= 1048576) return fmtNum(v / 1048576) + ' ' + T('mb');
      if (v >= 1024) return fmtNum(v / 1024) + ' ' + T('kb');
      return fmtInt(v) + ' ' + T('bytes');
    } catch (e) { return String(b); }
  }
  function unit(key, n) {
    if (state.lang === 'fa') return T(key);
    if (Number(n) === 1) return T(key === 'days' ? 'dayOne' : 'configOne');
    return T(key);
  }
  function maskUuid(u) {
    u = String(u || '');
    if (u.length <= 13) return u || '\u2014';
    return u.slice(0, 8) + '\u2026' + u.slice(-4);
  }

  function applyTheme(theme, persist) {
    theme = theme === 'light' ? 'light' : 'dark';
    state.theme = theme;
    html.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f2f6fc' : '#0a0e14');
    if (persist) lsSet(LS_THEME, theme);
  }

  function applyLang(lang, persist) {
    lang = lang === 'en' ? 'en' : 'fa';
    state.lang = lang;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
    html.setAttribute('data-lang', lang);
    var lb = $('langBtn');
    if (lb) lb.textContent = lang === 'fa' ? 'FA' : 'EN';
    qs('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (k) el.textContent = T(k); });
    var tb = $('themeBtn'); if (tb) { tb.setAttribute('aria-label', T('ariaTheme')); }
    if (lb) lb.setAttribute('aria-label', T('ariaLang'));
    qs('.cfg-act[data-copy-cfg]').forEach(function (b) { b.setAttribute('aria-label', T('copyConfig')); b.setAttribute('title', T('copyConfig')); });
    qs('.cfg-act[data-qr-cfg]').forEach(function (b) { b.setAttribute('aria-label', T('showQr')); b.setAttribute('title', T('showQr')); });
    var uc = $('uuidCard'); if (uc) { uc.setAttribute('aria-label', T('copyUuid')); uc.setAttribute('title', T('copyUuid')); }
    var cs2 = $('copySubBtn2'); if (cs2) { cs2.setAttribute('aria-label', T('copyLink')); cs2.setAttribute('title', T('copyLink')); }
    var qs2 = $('qrSubBtn2'); if (qs2) { qs2.setAttribute('aria-label', T('qrSub')); qs2.setAttribute('title', T('qrSub')); }
    var qc = $('qrClose'); if (qc) qc.setAttribute('aria-label', T('close'));
    if (persist) lsSet(LS_LANG, lang);
    renderAll();
  }

  function setStat(k, txt, isFa, opts) {
    qs('[data-stat="' + k + '"]').forEach(function (el) {
      el.textContent = String(txt);
      if (opts && opts.dir) el.setAttribute('dir', opts.dir);
      else if (k !== 'uuid' && k !== 'protocols') el.setAttribute('dir', isFa ? 'rtl' : 'ltr');
      if (opts && opts.empty !== undefined) el.classList.toggle('empty', !!opts.empty);
      if (opts && opts.cls) el.classList.toggle(opts.cls, !!opts.on);
      if (opts && opts.title !== undefined) el.setAttribute('title', opts.title);
    });
  }

  function renderAll() {
    try {
      var u = D.user || {};
      var configs = Array.isArray(D.configs) ? D.configs : [];
      var n = configs.length;
      var isFa = state.lang === 'fa';

      var daysVal = null;
      if (u.expiresAt) { var et = Date.parse(u.expiresAt); if (isFinite(et)) daysVal = Math.max(0, Math.ceil((et - Date.now()) / 86400000)); }
      var daysTxt = u.expiresAt ? (daysVal === null ? '\u2014' : (fmtNum(Math.max(1, daysVal)) + ' ' + unit('days', Math.max(1, daysVal)))) : T('unlimited');

      var quotaBytes = Number(u.quotaBytes) || 0;
      var usedBytes = Math.max(0, Number(u.usedBytes) || 0);
      var usedTodayBytes = Math.max(0, Number(u.usedTodayBytes) || 0);
      var dailyQuotaBytes = Number(u.dailyQuotaBytes) || 0;
      var remainingBytes = null;
      if (quotaBytes > 0) remainingBytes = Math.max(0, quotaBytes - usedBytes);

      var quotaTxt = quotaBytes > 0 ? fmtBytes(quotaBytes) : T('unlimited');
      var remainingTxt = remainingBytes === null ? T('unlimited') : fmtBytes(remainingBytes);
      var usedTxt = fmtBytes(usedBytes);

      var stKey = u.status === 'active' ? 'active' : u.status === 'expired' ? 'expired' : u.status === 'disabled' ? 'disabled' : 'unknown';
      var statusTxt = T(stKey);
      var countTxt = fmtInt(n) + ' ' + unit('configs', n);
      var createdTxt = u.createdAt ? fmtDate(u.createdAt) : '\u2014';
      var lastTxt = u.lastDay ? fmtDate(String(u.lastDay) + 'T00:00:00Z') : '\u2014';

      var protosAll = (D.protocols && Array.isArray(D.protocols.list)) ? D.protocols.list.slice() : [];
      if (!protosAll.length) {
        var counts = {};
        configs.forEach(function (c) { if (c && c.proto) counts[c.proto] = (counts[c.proto] || 0) + 1; });
        protosAll = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      }
      var protoSummary = protosAll.length
        ? (protosAll.length > 3 ? (protosAll.slice(0, 3).join(' \xB7 ') + ' +' + fmtInt(protosAll.length - 3)) : protosAll.join(' \xB7 '))
        : '\u2014';
      var protosTxt = (D.protocols && (isFa ? D.protocols.summaryFa : D.protocols.summaryEn)) || protoSummary;
      var protosTitle = protosAll.length ? protosAll.join(' \xB7 ') : '\u2014';

      setStat('days', daysTxt, isFa);
      setStat('remaining', remainingTxt, isFa);
      setStat('used', usedTxt, isFa);
      setStat('quota', quotaTxt, isFa);
      setStat('status', statusTxt, isFa);
      setStat('configs', countTxt, isFa);
      setStat('created', createdTxt, isFa, { empty: createdTxt === '\u2014' });
      setStat('last', lastTxt, isFa, { empty: lastTxt === '\u2014' });
      setStat('uuid', maskUuid(u.uuid), isFa, { dir: 'ltr' });
      setStat('protocols', protosTxt, isFa, { dir: 'ltr', cls: 'sm', on: protosTxt.length > 11, title: protosTitle });

      var st = $('statusText'); if (st) st.textContent = statusTxt;
      var sp = $('statusPill'); if (sp) { sp.classList.remove('active', 'disabled', 'expired'); sp.classList.add(stKey === 'active' ? 'active' : (stKey === 'expired' ? 'expired' : 'disabled')); }
      var cp = $('countPill'); if (cp) cp.textContent = countTxt;
      var ep = $('expiryPill'); if (ep) ep.textContent = daysTxt;
      var ccp = $('cfgCountPill'); if (ccp) ccp.textContent = countTxt;
      var sl = $('subLinkText'); if (sl) sl.textContent = D.subUrl || '';

      var badge = document.querySelector('[data-bar="todayBadge"]');
      if (badge) badge.textContent = T('today') + ' \xB7 ' + fmtBytes(usedTodayBytes);

      var totalFill = $('barTotalFill');
      var totalPct = document.querySelector('[data-bar="totalPct"]');
      var totalMeta = document.querySelector('[data-bar="totalMeta"]');
      if (quotaBytes > 0) {
        var pct = Math.min(100, Math.max(0, (usedBytes / quotaBytes) * 100));
        if (totalFill) { totalFill.style.width = pct.toFixed(1) + '%'; totalFill.className = 'bar-fill' + (pct > 90 ? ' bad' : (pct > 75 ? ' warn' : '')); }
        if (totalPct) totalPct.textContent = fmtNum(pct.toFixed(1)) + (isFa ? '\u066A' : '%');
        if (totalMeta) totalMeta.textContent = fmtBytes(usedBytes) + ' / ' + fmtBytes(quotaBytes);
      } else {
        if (totalFill) { totalFill.style.width = '100%'; totalFill.className = 'bar-fill full'; }
        if (totalPct) totalPct.textContent = T('unlimited');
        if (totalMeta) totalMeta.textContent = fmtBytes(usedBytes) + ' / \u221E';
      }

      var dailyFill = $('barDailyFill');
      var dailyPct = document.querySelector('[data-bar="dailyPct"]');
      var dailyMeta = document.querySelector('[data-bar="dailyMeta"]');
      if (dailyQuotaBytes > 0) {
        var dpct = Math.min(100, Math.max(0, (usedTodayBytes / dailyQuotaBytes) * 100));
        if (dailyFill) { dailyFill.style.width = dpct.toFixed(1) + '%'; dailyFill.className = 'bar-fill' + (dpct > 90 ? ' bad' : (dpct > 75 ? ' warn' : '')); }
        if (dailyPct) dailyPct.textContent = fmtNum(dpct.toFixed(1)) + (isFa ? '\u066A' : '%');
        if (dailyMeta) dailyMeta.textContent = fmtBytes(usedTodayBytes) + ' / ' + fmtBytes(dailyQuotaBytes);
      } else {
        if (dailyFill) { dailyFill.style.width = '100%'; dailyFill.className = 'bar-fill full'; }
        if (dailyPct) dailyPct.textContent = T('unlimited');
        if (dailyMeta) dailyMeta.textContent = fmtBytes(usedTodayBytes) + ' / \u221E';
      }

      document.title = (D.brand || 'REZA PANEL') + ' \xB7 ' + T('subtitle');
    } catch (e) {}
  }

  function setView(name) {
    state.view = name === 'configs' ? 'configs' : 'account';
    qs('.tab').forEach(function (b) {
      var on = b.getAttribute('data-view') === state.view;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var vAcc = $('viewAccount'), vCfg = $('viewConfigs');
    if (vAcc) vAcc.hidden = state.view !== 'account';
    if (vCfg) vCfg.hidden = state.view !== 'configs';
    var activeView = state.view === 'configs' ? vCfg : vAcc;
    if (activeView) {
      activeView.classList.remove('view-in');
      void activeView.offsetWidth;
      activeView.classList.add('view-in');
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function showToast(msg) {
    var el = $('toast'); var tx = $('toastText');
    if (!el || !tx) return;
    tx.textContent = msg || '';
    el.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2100);
  }

  function copyText(text, okMsg) {
    if (!text) return;
    function done() { showToast(okMsg || T('copyDone')); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else showToast(T('copyFail'));
      } catch (e) { showToast(T('copyFail')); }
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
  }

  function drawQr(text) {
    var cv = $('qrCanvas');
    if (!cv) return false;
    try {
      if (typeof window.qrcode !== 'function') return false;
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      var n = qr.getModuleCount();
      var scale = 6, pad = 4 * scale, size = n * scale + pad * 2;
      cv.width = size; cv.height = size;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#07101f';
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (qr.isDark(r, c)) ctx.fillRect(pad + c * scale, pad + r * scale, scale, scale);
        }
      }
      return true;
    } catch (e) { return false; }
  }

  function openQr(text, title, desc, copyMsg) {
    if (!text) return;
    state.qrText = text;
    state.qrCopyMsg = copyMsg || T('copyDone');
    state.lastFocus = document.activeElement;
    var qt = $('qrTitle'); if (qt) qt.textContent = title || T('qrSubTitle');
    var qd = $('qrDesc'); if (qd) qd.textContent = desc || T('qrScan');
    var qu = $('qrUrl'); if (qu) qu.textContent = text;
    if (!drawQr(text)) showToast(T('qrFail'));
    var modal = $('qrModal');
    if (modal) modal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(function () { var b = $('qrClose'); if (b) { try { b.focus(); } catch (e) {} } }, 40);
  }
  function closeQr() {
    var modal = $('qrModal');
    if (modal) modal.hidden = true;
    document.body.classList.remove('modal-open');
    state.qrText = '';
    if (state.lastFocus && state.lastFocus.focus) { try { state.lastFocus.focus(); } catch (e) {} }
  }

  function init() {
    state.theme = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    state.lang = html.getAttribute('data-lang') === 'en' ? 'en' : 'fa';

    var themeBtn = $('themeBtn');
    if (themeBtn) themeBtn.addEventListener('click', function () { applyTheme(state.theme === 'dark' ? 'light' : 'dark', true); });
    var langBtn = $('langBtn');
    if (langBtn) langBtn.addEventListener('click', function () { applyLang(state.lang === 'fa' ? 'en' : 'fa', true); });

    qs('.tab').forEach(function (tab) { tab.addEventListener('click', function () { setView(tab.getAttribute('data-view')); }); });

    var cs = $('copySubBtn'); if (cs) cs.addEventListener('click', function () { copyText(D.subUrl, T('copyDone')); });
    var cs2 = $('copySubBtn2'); if (cs2) cs2.addEventListener('click', function () { copyText(D.subUrl, T('copyDone')); });
    var qsub = $('qrSubBtn'); if (qsub) qsub.addEventListener('click', function () { openQr(D.subUrl, T('qrSubTitle'), T('qrScan'), T('copyDone')); });
    var qsub2 = $('qrSubBtn2'); if (qsub2) qsub2.addEventListener('click', function () { openQr(D.subUrl, T('qrSubTitle'), T('qrScan'), T('copyDone')); });

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var copyBtn = t.closest('[data-copy-cfg]');
      if (copyBtn) {
        var i = Number(copyBtn.getAttribute('data-copy-cfg'));
        var cfg = (D.configs || [])[i];
        if (cfg) copyText(cfg.uri, T('configCopied'));
        return;
      }
      var qrBtn = t.closest('[data-qr-cfg]');
      if (qrBtn) {
        var j = Number(qrBtn.getAttribute('data-qr-cfg'));
        var c = (D.configs || [])[j];
        if (c) openQr(c.uri, c.name || ('Config ' + (j + 1)), T('qrScan'), T('configCopied'));
        return;
      }
      var uuidBtn = t.closest('[data-copy-uuid]');
      if (uuidBtn && D.user && D.user.uuid) { copyText(D.user.uuid, T('uuidCopied')); return; }
      var fmtBtn = t.closest('[data-fmt]');
      if (fmtBtn) {
        var fk = fmtBtn.getAttribute('data-fmt');
        var url = D.formats && D.formats[fk];
        if (url) {
          var label = fmtBtn.querySelector('.fmt-kicker');
          copyText(url, T('fmtCopied').replace('{fmt}', label ? label.textContent : fk));
        }
      }
    });

    var qc = $('qrClose'); if (qc) qc.addEventListener('click', closeQr);
    var qcb = $('qrCloseBtn'); if (qcb) qcb.addEventListener('click', closeQr);
    var qbk = $('qrBackdrop'); if (qbk) qbk.addEventListener('click', closeQr);
    var qcp = $('qrCopyBtn'); if (qcp) qcp.addEventListener('click', function () { if (state.qrText) copyText(state.qrText, state.qrCopyMsg || T('copyDone')); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.keyCode === 27)) { var m = $('qrModal'); if (m && !m.hidden) closeQr(); }
    });

    applyTheme(state.theme, false);
    applyLang(state.lang, false);
    setView('account');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
`;
var REZA_QR_JS = `var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},l={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="\u2588",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="\u2588",h+=t<1&&r+1>=c?l[i]:g[i];h+="\\\\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("\u2580"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("\u2588\u2588"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\\\\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("\u53CB");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\\\\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});`;
var REZA_NOTICE_HTML = `<!doctype html>
<html lang="fa" dir="rtl" data-theme="dark" data-lang="fa">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0a0e14">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>__BK_BRAND_UPPER__ \xB7 __BK_PAGE_TITLE__</title>
<script>try{var h=document.documentElement,t=localStorage.getItem('reza_sub_theme'),l=localStorage.getItem('reza_sub_lang');if(t==='light'||t==='dark')h.setAttribute('data-theme',t);if(l==='en'||l==='fa'){h.setAttribute('data-lang',l);h.setAttribute('lang',l);h.setAttribute('dir',l==='fa'?'rtl':'ltr');}}catch(e){}<\/script>
<style>__BK_CSS__</style>
</head>
<body>
<main class="status-shell">
  <header class="topbar glass">
    <div class="who">
      <span class="icon-box clock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.6V12l2.9 1.9"/></svg></span>
      <div class="who-text">
        <b class="who-name">__BK_BRAND_UPPER__</b>
        <span class="who-sub">\u067E\u0646\u0644 \u0627\u0634\u062A\u0631\u0627\u06A9 \xB7 Subscription Panel</span>
      </div>
    </div>
    <div class="tools">
      <a class="icon-box tg-btn" href="__BK_CHANNEL_URL__" target="_blank" rel="noopener" aria-label="Telegram" title="Telegram"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.04 15.47l-.38 5.39c.54 0 .78-.23 1.06-.51l2.55-2.44 5.28 3.87c.97.53 1.66.25 1.92-.9L22.9 5.3c.31-1.44-.52-2.1-1.47-1.74L3.3 10.9c-1.43.56-1.41 1.37-.25 1.73l4.63 1.45L18.44 6.9c.5-.33.96-.15.58.18l-9.98 9.39z"/></svg></a>
      <button type="button" class="icon-box theme-btn" id="themeBtn" aria-label="\u062A\u063A\u06CC\u06CC\u0631 \u062A\u0645" title="\u062A\u06CC\u0631\u0647 / \u0631\u0648\u0634\u0646">
        <svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.6v2.1M12 19.3v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.6 12h2.1M19.3 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/></svg>
        <svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.6A8.3 8.3 0 0 1 9.4 4 8.5 8.5 0 1 0 20 14.6z"/></svg>
      </button>
      <button type="button" class="icon-box lang-btn" id="langBtn" aria-label="\u062A\u063A\u06CC\u06CC\u0631 \u0632\u0628\u0627\u0646" title="\u0641\u0627\u0631\u0633\u06CC / English">FA</button>
    </div>
  </header>

  <section class="card status-card">
    <div class="status-icon __BK_TONE__">__BK_ICON__</div>
    <span class="pill status disabled"><i class="dot"></i><span id="pillText">__BK_PILL_FA__</span></span>
    <h1 class="status-title" id="noticeTitle">__BK_TITLE_FA__</h1>
    <div class="status-body" id="noticeBody" style="display:flex;flex-direction:column;gap:10px">
      <p style="margin:0" id="noticeFa">__BK_BODY_FA__</p>
      <p style="margin:0;direction:ltr;text-align:left" id="noticeEn">__BK_BODY_EN__</p>
    </div>
    __BK_NOTICE_EXTRA__
    <a class="btn-status" href="__BK_CHANNEL_URL__" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.04 15.47l-.38 5.39c.54 0 .78-.23 1.06-.51l2.55-2.44 5.28 3.87c.97.53 1.66.25 1.92-.9L22.9 5.3c.31-1.44-.52-2.1-1.47-1.74L3.3 10.9c-1.43.56-1.41 1.37-.25 1.73l4.63 1.45L18.44 6.9c.5-.33.96-.15.58.18l-9.98 9.39z"/></svg>
      <span id="tgCta">\u067E\u06CC\u0627\u0645 \u062F\u0631 \u062A\u0644\u06AF\u0631\u0627\u0645 \xB7 Message on Telegram</span>
    </a>
    <p class="status-brand">__BK_BRAND_UPPER__</p>
  </section>
  <p class="status-foot">__BK_CHANNEL_LABEL__</p>
</main>
<script>
(function () {
  var T = __BK_NOTICE_JSON__;
  var html = document.documentElement;
  var LS_T = 'reza_sub_theme', LS_L = 'reza_sub_lang';
  function $(id) { return document.getElementById(id); }
  function apply() {
    var lang = html.getAttribute('data-lang') === 'en' ? 'en' : 'fa';
    var d = T[lang] || T.fa;
    if ($('pillText')) $('pillText').textContent = d.pill;
    if ($('noticeTitle')) $('noticeTitle').textContent = d.title;
    if ($('telegramLabel')) $('telegramLabel').textContent = d.tg;
  }
  var tb = $('themeBtn');
  if (tb) tb.addEventListener('click', function () {
    var next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    try { localStorage.setItem(LS_T, next); } catch (e) {}
  });
  var lb = $('langBtn');
  var cur = html.getAttribute('data-lang') === 'en' ? 'en' : 'fa';
  if (lb) lb.textContent = cur === 'fa' ? 'FA' : 'EN';
  if (lb) lb.addEventListener('click', function () {
    var next = (html.getAttribute('data-lang') === 'en') ? 'fa' : 'en';
    html.setAttribute('data-lang', next);
    html.setAttribute('lang', next);
    html.setAttribute('dir', next === 'fa' ? 'rtl' : 'ltr');
    lb.textContent = next === 'fa' ? 'FA' : 'EN';
    apply();
    try { localStorage.setItem(LS_L, next); } catch (e) {}
  });
  apply();
})();
<\/script>
</body>
</html>
`;

// src/rezaPortal.js
var REZA_CLIENT_UA_RE = /v2ray|xray|sing-box|singbox|clash|mihomo|shadowrocket|streisand|nekoray|nekobox|hiddify|happ|quantumult|surge|loon|stash|karing|foxray|fair|passwall|openclash|v2box|curl|wget|python|okhttp|go-http-client|axios|httpie|libwww|java\//i;
var REZA_FORMAT_PARAMS = [
  "flag",
  "format",
  "raw",
  "base64",
  "clash",
  "singbox",
  "sing-box",
  "sb",
  "vjson",
  "v2ray",
  "yaml",
  "json",
  "insecure"
];
function isPortalBrowserRequest(request, url) {
  try {
    const q = url.searchParams;
    const view = String(q.get("view") || "").toLowerCase();
    const flag = String(q.get("flag") || q.get("format") || "").toLowerCase();
    if (view === "html" || flag === "html") return true;
    for (const k of REZA_FORMAT_PARAMS) {
      if (q.has(k)) return false;
    }
    const ua = String(request.headers.get("user-agent") || "");
    if (REZA_CLIENT_UA_RE.test(ua)) return false;
    const accept = String(request.headers.get("accept") || "").toLowerCase();
    const dest = String(request.headers.get("sec-fetch-dest") || "").toLowerCase();
    return dest === "document" || accept.includes("text/html");
  } catch (e) {
    return false;
  }
}
function escHtml(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function safeJson(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function toFaDigits(v) {
  try {
    return String(v).replace(/[0-9]/g, (d) => "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9"[Number(d)]);
  } catch (e) {
    return String(v);
  }
}
function portalCss() {
  return String(REZA_PORTAL_CSS || "").replace(/__FONT_AR__/g, () => String(REZA_FONT_AR || "")).replace(/__FONT_LAT__/g, () => String(REZA_FONT_LAT || ""));
}
function fillTemplate(tpl, tokens) {
  return String(tpl || "").replace(
    /__BK_[A-Z0-9_]+__/g,
    (t) => Object.prototype.hasOwnProperty.call(tokens, t) ? tokens[t] : t
  );
}
function proxyNameLabel(proto) {
  const p = String(proto || "").toLowerCase();
  if (p === "vless") return { protoKey: "vless", label: "VLESS" };
  if (p === "trojan") return { protoKey: "trojan", label: "Trojan" };
  if (p === "vmess") return { protoKey: "vmess", label: "VMess" };
  if (p === "shadowsocks" || p === "ss") return { protoKey: "shadowsocks", label: "Shadowsocks" };
  return { protoKey: "other", label: (p.toUpperCase() || "OTHER").slice(0, 12) };
}
async function collectPortalConfigs(hostName, targetSub, allowInsecure = false) {
  const out = [];
  try {
    const entries = await buildUriProfileEntries(hostName, targetSub, allowInsecure);
    if (!Array.isArray(entries)) return out;
    entries.forEach((e, i) => {
      if (!e || typeof e.uri !== "string" || !e.uri) return;
      const pi = proxyNameLabel(e.proto);
      out.push({
        name: String(e.name || "Config " + (i + 1)),
        proto: pi.label,
        protoKey: pi.protoKey,
        label: String(e.label || ""),
        uri: e.uri
      });
    });
  } catch (e) {
  }
  return out;
}
function computePortalUserModel(targetUser) {
  const u = targetUser && typeof targetUser === "object" ? targetUser : {};
  let usedBytes = 0;
  let usedTodayBytes = 0;
  let lastDay = null;
  let quotaBytes = 0;
  let dailyQuotaBytes = 0;
  let id = "";
  let now = Date.now();
  let todayStr = "";
  try {
    now = Date.now();
    todayStr = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    id = String(u.id || state.activeDeviceId || "");
    const idClean = id.replace(/-/g, "").toLowerCase();
    const usersMap = state.sysUsageCache && state.sysUsageCache.users ? state.sysUsageCache.users : null;
    const sysU = usersMap && idClean ? usersMap[idClean] : null;
    if (sysU) {
      usedBytes = Math.max(0, Number(usageTotalBytes(sysU)) || 0);
      usedTodayBytes = Math.max(0, Number(usageDailyBytes(sysU, todayStr)) || 0);
      if (usedBytes > 0 || (Number(sysU.reqs) || 0) > 0) lastDay = sysU.lastDay || null;
    }
    quotaBytes = u.limitTotalReq ? Math.max(0, Math.floor(limitReqToBytes(u.limitTotalReq))) : 0;
    dailyQuotaBytes = u.limitDailyReq ? Math.max(0, Math.floor(limitReqToBytes(u.limitDailyReq))) : 0;
  } catch (e) {
  }
  const expiryMs = Number(u.expiryMs) || 0;
  const createdAtMs = Number(u.createdAt) || 0;
  let status = "active";
  if (expiryMs && now > expiryMs) status = "expired";
  else if (u.isPaused) status = "disabled";
  else if (quotaBytes > 0 && usedBytes >= quotaBytes) status = "disabled";
  else if (dailyQuotaBytes > 0 && usedTodayBytes >= dailyQuotaBytes) status = "disabled";
  let daysLeft = null;
  if (expiryMs) {
    try {
      daysLeft = Math.max(0, Math.ceil((expiryMs - now) / 864e5));
    } catch (e) {
      daysLeft = 0;
    }
  }
  let expiresAt = null;
  let createdAt = null;
  try {
    expiresAt = expiryMs ? new Date(expiryMs).toISOString() : null;
  } catch (e) {
  }
  try {
    createdAt = createdAtMs ? new Date(createdAtMs).toISOString() : null;
  } catch (e) {
  }
  const remainingBytes = quotaBytes > 0 ? Math.max(0, quotaBytes - usedBytes) : null;
  return {
    name: String(u.name || "Default"),
    uuid: id,
    status,
    expiresAt,
    createdAt,
    lastDay,
    daysLeft,
    quotaBytes,
    dailyQuotaBytes,
    usedBytes: Math.floor(usedBytes),
    usedTodayBytes: Math.floor(usedTodayBytes),
    remainingBytes: remainingBytes === null ? null : Math.floor(remainingBytes),
    quotaGB: quotaBytes > 0 ? Number((quotaBytes / 1073741824).toFixed(2)) : null,
    dailyQuotaGB: dailyQuotaBytes > 0 ? Number((dailyQuotaBytes / 1073741824).toFixed(2)) : null,
    disabledReason: String(u.disabledReason || ""),
    notes: String(u.notes || "")
  };
}
function buildProtocolSummary(configs) {
  const counts = {};
  try {
    (Array.isArray(configs) ? configs : []).forEach((c) => {
      if (c && c.proto) counts[c.proto] = (counts[c.proto] || 0) + 1;
    });
  } catch (e) {
  }
  const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const summaryFa = list.length ? list.length > 3 ? list.slice(0, 3).join(" \xB7 ") + " +" + toFaDigits(list.length - 3) : list.join(" \xB7 ") : "\u2014";
  const summaryEn = list.length ? list.length > 3 ? list.slice(0, 3).join(" \xB7 ") + " +" + (list.length - 3) : list.join(" \xB7 ") : "\u2014";
  return { list, summaryFa, summaryEn };
}
function configItemHtml(c, i) {
  const iconCopy = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H5.7A2.2 2.2 0 0 0 3.5 6.2v7.6a2.2 2.2 0 0 0 2.2 2.2h2.3"/></svg>';
  const iconQr = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/><path d="M14 14h2.4v2.4H14zM18 14h2.5v2.4H18zM14 18.2h2.4v2.3H14zM18.5 18.5h2v2h-2z"/></svg>';
  return '<div class="cfg-item"><div class="cfg-info"><b class="cfg-name">' + escHtml(c.name) + '</b><div class="cfg-sub"><span class="proto-badge p-' + escHtml(c.protoKey) + '">' + escHtml(c.proto) + '</span><small class="cfg-meta">' + escHtml(c.label || c.proto) + '</small></div></div><div class="cfg-actions"><button type="button" class="cfg-act" data-copy-cfg="' + i + '" aria-label="\u06A9\u067E\u06CC \u06A9\u0627\u0646\u0641\u06CC\u06AF" title="\u06A9\u067E\u06CC \u06A9\u0627\u0646\u0641\u06CC\u06AF">' + iconCopy + '</button><button type="button" class="cfg-act" data-qr-cfg="' + i + '" aria-label="\u0646\u0645\u0627\u06CC\u0634 QR" title="\u0646\u0645\u0627\u06CC\u0634 QR">' + iconQr + "</button></div></div>";
}
var STATUS_FA = { active: "\u0641\u0639\u0627\u0644", disabled: "\u063A\u06CC\u0631\u0641\u0639\u0627\u0644", expired: "\u0645\u0646\u0642\u0636\u06CC" };
var DAY_FA = "\u0631\u0648\u0632";
var GB_FA = "\u06AF\u06CC\u06AF\u0627\u0628\u0627\u06CC\u062A";
var MB_FA = "\u0645\u06AF\u0627\u0628\u0627\u06CC\u062A";
var KB_FA = "\u06A9\u06CC\u0644\u0648\u0628\u0627\u06CC\u062A";
var B_FA = "\u0628\u0627\u06CC\u062A";
function faBytes(b) {
  try {
    const v = Number(b) || 0;
    if (v >= 1073741824) return toFaDigits((v / 1073741824).toFixed(2).replace(/\.?0+$/, "")) + " " + GB_FA;
    if (v >= 1048576) return toFaDigits((v / 1048576).toFixed(1).replace(/\.0$/, "")) + " " + MB_FA;
    if (v >= 1024) return toFaDigits((v / 1024).toFixed(1).replace(/\.0$/, "")) + " " + KB_FA;
    return toFaDigits(String(Math.floor(v))) + " " + B_FA;
  } catch (e) {
    return "\u2014";
  }
}
function renderRezaPortal(model) {
  try {
    const m = model && typeof model === "object" ? model : {};
    const user = m.user && typeof m.user === "object" ? m.user : {};
    const configs = Array.isArray(m.configs) ? m.configs : [];
    const st = ["active", "disabled", "expired"].includes(user.status) ? user.status : "disabled";
    const faStatus = STATUS_FA[st] || "\u0646\u0627\u0645\u0634\u062E\u0635";
    const daysTxtFa = user.expiresAt ? user.daysLeft === null || user.daysLeft === void 0 ? "\u2014" : toFaDigits(String(Math.max(1, Number(user.daysLeft) || 0))) + " " + DAY_FA : "\u0646\u0627\u0645\u062D\u062F\u0648\u062F";
    const quotaBytes = Number(user.quotaBytes) || 0;
    const quotaFa = quotaBytes > 0 ? faBytes(quotaBytes) : "\u0646\u0627\u0645\u062D\u062F\u0648\u062F";
    const remainingFa = user.remainingBytes === null || user.remainingBytes === void 0 ? "\u0646\u0627\u0645\u062D\u062F\u0648\u062F" : faBytes(user.remainingBytes);
    const usedFa = faBytes(Number(user.usedBytes) || 0);
    const countFa = toFaDigits(configs.length) + " \u06A9\u0627\u0646\u0641\u06CC\u06AF";
    const protos = m.protocols && Array.isArray(m.protocols.list) ? m.protocols.list : buildProtocolSummary(configs).list;
    const protoTitle = protos.length ? protos.join(" \xB7 ") : "\u2014";
    const protoSummaryFa = m.protocols && m.protocols.summaryFa || "\u2014";
    const configsHtml = configs.length ? configs.map((c, i) => configItemHtml(c, i)).join("") : '<div class="empty-state"><span class="ce-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5h15M7 16v-4.5M12 16V7.5M17 16v-7"/></svg></span><b data-i18n="noConfigs">\u06A9\u0627\u0646\u0641\u06CC\u06AF\u06CC \u0628\u0631\u0627\u06CC \u0646\u0645\u0627\u06CC\u0634 \u0646\u06CC\u0633\u062A</b><span data-i18n="noConfigsBody">\u0647\u0646\u0648\u0632 \u0647\u06CC\u0686 \u06A9\u0627\u0646\u0641\u06CC\u06AF\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0633\u0627\u062E\u062A\u0647 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.</span></div>';
    const contentTypeCls = st === "active" ? "active" : st === "expired" ? "expired" : "disabled";
    const statusTone = st === "active" ? "t-emerald" : st === "expired" ? "t-rose" : "t-amber";
    const brandUpper = String(m.brand || REZA_BRAND.upper).toUpperCase();
    const tokens = {
      "__BK_BRAND_UPPER__": escHtml(brandUpper),
      "__BK_CHANNEL_URL__": escHtml(m.channelUrl || REZA_BRAND.channelUrl),
      "__BK_USERNAME__": escHtml(user.name || "\u2014"),
      "__BK_SUB_URL__": escHtml(m.subUrl || ""),
      "__BK_STATUS_CLASS__": escHtml(contentTypeCls),
      "__BK_STATUS_TONE__": escHtml(statusTone),
      "__BK_STATUS_TEXT__": escHtml(faStatus),
      "__BK_COUNT_TEXT__": escHtml(countFa),
      "__BK_EXPIRY_PILL__": escHtml(daysTxtFa),
      "__BK_STAT_DAYS__": escHtml(daysTxtFa),
      "__BK_STAT_REMAINING__": escHtml(remainingFa),
      "__BK_STAT_USED__": escHtml(usedFa),
      "__BK_STAT_QUOTA__": escHtml(quotaFa),
      "__BK_STAT_STATUS__": escHtml(faStatus),
      "__BK_STAT_CONFIGS__": escHtml(countFa),
      "__BK_STAT_CREATED__": "\u2014",
      "__BK_STAT_CREATED_CLASS__": "empty",
      "__BK_STAT_LAST__": "\u2014",
      "__BK_STAT_LAST_CLASS__": "empty",
      "__BK_STAT_UUID__": escHtml(user.uuid ? String(user.uuid).slice(0, 8) + "\u2026" + String(user.uuid).slice(-4) : "\u2014"),
      "__BK_STAT_PROTOCOLS__": escHtml(protoSummaryFa),
      "__BK_STAT_PROTOCOLS_TITLE__": escHtml(protoTitle),
      "__BK_STAT_PROTOCOLS_CLASS__": protoSummaryFa.length > 11 ? "sm" : "",
      "__BK_CONFIGS_HTML__": configsHtml,
      "__BK_CSS__": portalCss(),
      "__BK_JSON__": safeJson(m),
      "__BK_SCRIPT__": String(REZA_QR_JS || "") + "\n" + String(REZA_PORTAL_JS || "")
    };
    const html = fillTemplate(REZA_PORTAL_HTML, tokens);
    if (!html || html.length < 500) throw new Error("portal-template-empty");
    return html;
  } catch (e) {
    return renderNoticePage({
      tone: "t-rose",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.2"/></svg>',
      fa: {
        pill: "\u062E\u0637\u0627",
        title: "\u0646\u0645\u0627\u06CC\u0634 \u067E\u0646\u0644 \u0645\u0645\u06A9\u0646 \u0646\u0634\u062F",
        body: "\u062F\u0631 \u0646\u0645\u0627\u06CC\u0634 \u067E\u0646\u0644 \u0627\u0634\u062A\u0631\u0627\u06A9 \u062E\u0637\u0627\u06CC\u06CC \u0631\u062E \u062F\u0627\u062F. \u0686\u0646\u062F \u0644\u062D\u0638\u0647 \u0628\u0639\u062F \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646 \u06CC\u0627 \u0627\u0632 \u062A\u0644\u06AF\u0631\u0627\u0645 \u067E\u06CC\u0627\u0645 \u0628\u062F\u0647 \u062A\u0627 \u0628\u0631\u0631\u0633\u06CC \u0634\u0648\u062F."
      },
      en: {
        pill: "Error",
        title: "Could not render the portal",
        body: "Something went wrong while rendering the subscription panel. Try again in a moment or message us on Telegram."
      }
    });
  }
}
function renderNoticePage(opts) {
  try {
    const o = opts && typeof opts === "object" ? opts : {};
    const fa = o.fa && typeof o.fa === "object" ? o.fa : {};
    const en = o.en && typeof o.en === "object" ? o.en : {};
    const noticeJson = {
      fa: { pill: fa.pill || "\u0627\u0637\u0644\u0627\u0639", title: fa.title || "\u0627\u0637\u0644\u0627\u0639\u200C\u0631\u0633\u0627\u0646\u06CC", body: fa.body || "", tg: fa.tg || "\u067E\u06CC\u0627\u0645 \u062F\u0631 \u062A\u0644\u06AF\u0631\u0627\u0645" },
      en: { pill: en.pill || "Notice", title: en.title || "Notice", body: en.body || "", tg: en.tg || "Message on Telegram" }
    };
    const tokens = {
      "__BK_BRAND_UPPER__": escHtml(REZA_BRAND.upper),
      "__BK_CHANNEL_URL__": escHtml(o.channelUrl || REZA_BRAND.channelUrl),
      "__BK_CHANNEL_LABEL__": escHtml(String(o.channelUrl || REZA_BRAND.channelUrl).replace(/^https?:\/\//i, "").replace(/\/+$/, "")),
      "__BK_PAGE_TITLE__": escHtml(fa.title || "Notice"),
      "__BK_PILL_FA__": escHtml(fa.pill || "\u0627\u0637\u0644\u0627\u0639"),
      "__BK_TITLE_FA__": escHtml(fa.title || "\u0627\u0637\u0644\u0627\u0639"),
      "__BK_BODY_FA__": escHtml(fa.body || ""),
      "__BK_BODY_EN__": escHtml(en.body || ""),
      "__BK_TONE__": escHtml(o.tone || "t-amber"),
      "__BK_ICON__": o.icon || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.2"/></svg>',
      "__BK_NOTICE_EXTRA__": o.extraHtml ? String(o.extraHtml) : "",
      "__BK_NOTICE_JSON__": safeJson(noticeJson),
      "__BK_CSS__": portalCss()
    };
    const html = fillTemplate(REZA_NOTICE_HTML, tokens);
    if (!html || html.length < 300) throw new Error("notice-template-empty");
    return html;
  } catch (e) {
    return '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>REZA PANEL</title><body style="background:#0a0e14;color:#f3f6fb;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;margin:0"><div style="max-width:420px;padding:24px;text-align:center"><h2 style="margin:0 0 10px">REZA PANEL</h2><p style="color:#8b98ad;line-height:1.9;margin:0">\u062F\u0631 \u062D\u0627\u0644 \u062D\u0627\u0636\u0631 \u0646\u0645\u0627\u06CC\u0634 \u0627\u06CC\u0646 \u0635\u0641\u062D\u0647 \u0645\u0645\u06A9\u0646 \u0646\u06CC\u0633\u062A. \xB7 This page cannot be displayed right now.</p></div></body></html>';
  }
}
function renderNotFoundPage() {
  return renderNoticePage({
    tone: "t-amber",
    fa: {
      pill: "\u06CC\u0627\u0641\u062A \u0646\u0634\u062F",
      title: "\u0627\u0634\u062A\u0631\u0627\u06A9 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F",
      body: "\u0627\u06CC\u0646 \u0644\u06CC\u0646\u06A9 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A \u06CC\u0627 \u062D\u0630\u0641 \u0634\u062F\u0647 \u0627\u0633\u062A. \u0627\u0632 \u0645\u062F\u06CC\u0631 \u067E\u0646\u0644 \u0644\u06CC\u0646\u06A9 \u062C\u062F\u06CC\u062F \u0628\u06AF\u06CC\u0631\u06CC\u062F."
    },
    en: {
      pill: "Not found",
      title: "Subscription not found",
      body: "This subscription link is not valid or has been removed. Ask the panel admin for a new link."
    }
  });
}
function renderSetupGuidePage() {
  const extra = '<div class="qr-url" style="max-height:none;text-align:left">[[d1_databases]]\nbinding = "IOT_DB"\ndatabase_name = "reza-panel-db"\ndatabase_id = "&lt;YOUR_D1_ID&gt;"</div>';
  return renderNoticePage({
    tone: "t-amber",
    extraHtml: extra,
    fa: {
      pill: "\u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0646\u0638\u06CC\u0645",
      title: "\u067E\u0627\u06CC\u06AF\u0627\u0647\u200C\u062F\u0627\u062F\u0647\u0654 D1 \u0645\u062A\u0635\u0644 \u0646\u06CC\u0633\u062A",
      body: "\u0628\u0631\u0627\u06CC \u06A9\u0627\u0631 \u06A9\u0631\u062F\u0646 \u067E\u0646\u0644\u060C \u0628\u0627\u06CC\u062F \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 D1 \u0628\u0627 \u0646\u0627\u0645 IOT_DB \u0628\u0647 \u0648\u0631\u06A9\u0631 \u0645\u062A\u0635\u0644 \u0634\u0648\u062F. \u0627\u06AF\u0631 \u0628\u0627 \u0635\u0641\u062D\u0647\u0654 index.html \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u06CC\u06A9\u200C\u06A9\u0644\u06CC\u06A9\u06CC \u062F\u06CC\u067E\u0644\u0648\u06CC \u06A9\u0631\u062F\u0647\u200C\u0627\u06CC\u060C \u06CC\u06A9 \u0628\u0627\u0631 \u062F\u06CC\u06AF\u0631 \u062F\u06CC\u067E\u0644\u0648\u06CC \u06A9\u0646 \u062A\u0627 \u062F\u06CC\u062A\u0627\u0628\u06CC\u0633 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0633\u0627\u062E\u062A\u0647 \u0648 \u0645\u062A\u0635\u0644 \u0634\u0648\u062F\u061B \u06CC\u0627 \u062F\u0631 wrangler.toml \u0645\u0642\u062F\u0627\u0631 database_id \u0631\u0627 \u0642\u0631\u0627\u0631 \u0628\u062F\u0647."
    },
    en: {
      pill: "Setup required",
      title: "D1 database is not bound",
      body: "The worker needs a D1 database bound as IOT_DB to work. If you deployed with the 1-click index.html page, deploy again so the database is created and bound automatically; or paste your database_id into wrangler.toml."
    }
  });
}
function renderWorkerErrorPage(errorInfo) {
  try {
    const info = errorInfo && typeof errorInfo === "object" ? errorInfo : {};
    const safeName = String(info.name || "Error").slice(0, 60).replace(/[^A-Za-z0-9_.-]/g, "");
    const safeMsg = String(info.message || "").replace(/[A-Za-z0-9_+/=-]{28,}/g, "\u2026").slice(0, 180);
    const route = String(info.route || "/").split("?")[0].slice(0, 120);
    const ts = String(info.time || (/* @__PURE__ */ new Date()).toISOString());
    const detail = escHtml(safeName + ": " + safeMsg + " \xB7 route " + route + " \xB7 " + ts);
    const isJson = Boolean(info.json);
    if (isJson) {
      return new Response(JSON.stringify({ success: false, error: "worker_error", message: safeName, route, time: ts }), {
        status: 500,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
    const html = renderNoticePage({
      tone: "t-rose",
      fa: {
        pill: "\u062E\u0637\u0627\u06CC \u0645\u0648\u0642\u062A",
        title: "\u062E\u0637\u0627\u06CC\u06CC \u062F\u0631 \u0648\u0631\u06A9\u0631 \u0631\u062E \u062F\u0627\u062F",
        body: "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0634\u0645\u0627 \u0628\u0647 \u062E\u0637\u0627\u06CC \u063A\u06CC\u0631\u0645\u0646\u062A\u0638\u0631\u0647 \u0628\u0631\u062E\u0648\u0631\u062F \u06A9\u0631\u062F. \u0635\u0641\u062D\u0647 \u0631\u0627 \u062F\u0648\u0628\u0627\u0631\u0647 \u0628\u0627\u0632 \u06A9\u0646\u061B \u0627\u06AF\u0631 \u062A\u06A9\u0631\u0627\u0631 \u0634\u062F \u0627\u0632 \u062A\u0644\u06AF\u0631\u0627\u0645 \u067E\u06CC\u0627\u0645 \u0628\u062F\u0647."
      },
      en: {
        pill: "Temporary error",
        title: "The worker hit an unexpected error",
        body: "Your request failed unexpectedly. Reload the page; if it keeps happening, message us on Telegram."
      },
      extraHtml: '<div class="qr-url" style="max-height:none;text-align:left">' + detail + "</div>"
    });
    return new Response(html, {
      status: 500,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
    });
  } catch (e) {
    return new Response("Worker error", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}
function buildSubscriptionUserinfo(userModel) {
  try {
    const u = userModel && typeof userModel === "object" ? userModel : {};
    const used = Math.max(0, Math.floor(Number(u.usedBytes) || 0));
    const total = Math.max(0, Math.floor(Number(u.quotaBytes) || 0));
    let expire = 0;
    if (u.expiresAt) {
      const t = Date.parse(u.expiresAt);
      if (isFinite(t)) expire = Math.max(0, Math.floor(t / 1e3));
    }
    return "upload=0; download=" + used + "; total=" + total + "; expire=" + expire;
  } catch (e) {
    return "upload=0; download=0; total=0; expire=0";
  }
}

// worker.js
function htmlResponse(html, status = 200) {
  return new Response(String(html == null ? "" : html), {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate"
    }
  });
}
function safeDecode(s) {
  try {
    return decodeURIComponent(String(s == null ? "" : s));
  } catch (e) {
    return String(s == null ? "" : s);
  }
}
function resolveSubscriptionTarget(reqPath, routeBase, url, sysConfig) {
  try {
    let targetSub = url.searchParams.get("sub") || url.searchParams.get("user") || url.searchParams.get("token") || url.searchParams.get("id");
    const reservedNames = ["sync", "sub", "subscription", "dash", "api", "tg", "deploy", "docs", "wiki", "help", "index", "dashboard"];
    const cfg = sysConfig && typeof sysConfig === "object" ? sysConfig : {};
    if (targetSub && reservedNames.includes(String(targetSub).toLowerCase().trim())) {
      targetSub = null;
    }
    const cleanPath = reqPath.endsWith(".html") ? reqPath.slice(0, -5) : reqPath;
    const isSubPath = reqPath === routeBase || cleanPath === "/sub" || cleanPath === "/subscription" || cleanPath === `${routeBase}/sub` || cleanPath.startsWith("/sub/") || cleanPath.startsWith("/subscription/") || cleanPath.startsWith(`${routeBase}/sub/`);
    if (!targetSub) {
      if (cleanPath.startsWith(`${routeBase}/sub/`)) {
        targetSub = safeDecode(cleanPath.slice(`${routeBase}/sub/`.length));
      } else if (cleanPath.startsWith("/sub/")) {
        targetSub = safeDecode(cleanPath.slice(5));
      } else if (cleanPath.startsWith("/subscription/")) {
        targetSub = safeDecode(cleanPath.slice(14));
      } else if (cleanPath.startsWith(`${routeBase}/`)) {
        const remainder = safeDecode(cleanPath.slice(routeBase.length + 1));
        if (!remainder.startsWith("dash") && !remainder.startsWith("api") && !remainder.startsWith("tg")) {
          targetSub = remainder;
        }
      } else if (cleanPath.length > 1 && cleanPath !== "/" && !cleanPath.includes(".")) {
        const remainder = safeDecode(cleanPath.slice(1));
        if (Array.isArray(cfg.users)) {
          const match = cfg.users.find(
            (u) => u && typeof u === "object" && (String(u.name || "").toLowerCase() === remainder.toLowerCase() || String(u.id || "").toLowerCase() === remainder.toLowerCase() || String(u.id || "").replace(/-/g, "").toLowerCase() === remainder.replace(/-/g, "").toLowerCase())
          );
          if (match) targetSub = match.name;
        }
      }
    }
    if (targetSub && reservedNames.includes(String(targetSub).toLowerCase().trim())) {
      targetSub = null;
    }
    return { isSubRoute: isSubPath || Boolean(targetSub), targetSub };
  } catch (e) {
    return { isSubRoute: reqPath === routeBase, targetSub: null };
  }
}
async function renderSubscriberPortal(request, url, targetUser, clientHost, env) {
  try {
    const hasMultiUser = Array.isArray(state.sysConfig.users) && state.sysConfig.users.length > 0;
    const allowInsecure = url.searchParams.get("insecure") === "true";
    const safeName = String(targetUser && (targetUser.name || targetUser.id) || "Default");
    const subParam = safeName;
    const userModel = computePortalUserModel(targetUser || {});
    const configs = await collectPortalConfigs(clientHost, subParam, allowInsecure);
    const protocols = buildProtocolSummary(configs);
    const proto = url.protocol || "https:";
    const syncBase = `${proto}//${clientHost}/${encodeURI(state.sysConfig.apiRoute || "sync")}`;
    const subUrl = targetUser && targetUser.name === "Default" && !hasMultiUser ? syncBase : `${syncBase}?sub=${encodeURIComponent(safeName)}`;
    const withFlag = (flag) => subUrl + (subUrl.includes("?") ? "&" : "?") + "flag=" + flag;
    const model = {
      brand: REZA_BRAND.upper,
      channelUrl: REZA_BRAND.channelUrl,
      subUrl,
      formats: {
        clash: withFlag("clash"),
        singbox: withFlag("singbox"),
        v2ray: withFlag("vjson"),
        base64: subUrl
      },
      user: userModel,
      configs,
      protocols
    };
    const html = renderRezaPortal(model);
    return htmlResponse(html, 200);
  } catch (e) {
    try {
      const fallback = {
        brand: REZA_BRAND.upper,
        channelUrl: REZA_BRAND.channelUrl,
        subUrl: "",
        formats: {},
        user: computePortalUserModel(targetUser || {}),
        configs: [],
        protocols: { list: [], summaryFa: "\u2014", summaryEn: "\u2014" }
      };
      return htmlResponse(renderRezaPortal(fallback), 200);
    } catch (e2) {
      return renderWorkerErrorPage({
        name: e && e.name || "PortalError",
        message: e && e.message || "portal-render-failed",
        route: url && url.pathname || "/"
      });
    }
  }
}
async function serveMaintenancePage(request, url) {
  if (breakerLevel() >= 1) return new Response("Not Found", { status: 404 });
  const fakeList = state.sysConfig.maintenanceHost ? state.sysConfig.maintenanceHost.split(",").map((s) => s.trim()).filter(Boolean) : ["https://www.ubuntu.com"];
  const clientIP = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  const ipHash = Array.from(clientIP).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const targetStr = fakeList[ipHash % fakeList.length].startsWith("http") ? fakeList[ipHash % fakeList.length] : `https://${fakeList[ipHash % fakeList.length]}`;
  try {
    const targetUrl = new URL(targetStr);
    if (url.pathname !== "/") targetUrl.pathname = url.pathname;
    targetUrl.search = url.search;
    const cleanHeaders = new Headers(request.headers);
    cleanHeaders.set("Host", targetUrl.hostname);
    cleanHeaders.delete("cf-connecting-ip");
    cleanHeaders.delete("x-forwarded-for");
    const fetchInit = { method: request.method, headers: cleanHeaders, redirect: "follow" };
    if (request.method !== "GET" && request.method !== "HEAD") fetchInit.body = request.body;
    return await fetchT(new Request(targetUrl.toString(), fetchInit));
  } catch (e) {
    return new Response("Not Found", { status: 404 });
  }
}
var worker_default = {
  async fetch(request, env, ctx) {
    try {
      if (!env || typeof env !== "object") env = {};
      if (!ctx || typeof ctx !== "object") ctx = {};
      if (!state.isolateStartTime) state.isolateStartTime = Date.now();
      state.INFLIGHT_HTTP = Math.max(0, Number(state.INFLIGHT_HTTP) || 0) + 1;
      if (state.configRegistry.size > 1e4) {
        state.configRegistry.clear();
        state.trojanHashCache.clear();
      }
      await loadSysConfig(env, ctx);
      const nowRs = Date.now();
      if (nowRs - state.lastRelaySweep > 6e4) {
        state.lastRelaySweep = nowRs;
        if (ctx?.waitUntil) {
          ctx.waitUntil(
            (async () => {
              try {
                await probeDeadRelays(env);
              } catch (e) {
              }
              try {
                await probeGraveyard(env);
              } catch (e) {
              }
            })()
          );
        }
      }
      state.activeDeviceId = state.sysConfig.deviceId || generateHardwareId(state.sysConfig.apiRoute);
      const url = new URL(request.url);
      const upgradeHeader = request.headers.get("Upgrade");
      const isTelemetryStream = upgradeHeader && upgradeHeader.toLowerCase() === "websocket";
      let reqPath = url.pathname;
      if (reqPath.endsWith("/") && reqPath.length > 1) reqPath = reqPath.slice(0, -1);
      const routeBase = `/${encodeURI(state.sysConfig.apiRoute)}`;
      const { isSubRoute, targetSub } = resolveSubscriptionTarget(reqPath, routeBase, url, state.sysConfig);
      const isAuthorizedRoute = isSubRoute || reqPath === `${routeBase}/dash` || reqPath === `${routeBase}/api/auth` || reqPath === `${routeBase}/api/sync` || reqPath === `${routeBase}/tg` || reqPath === `${routeBase}/tg/sync_panel` || reqPath === `${routeBase}/api/logs` || reqPath.endsWith("/api/sync") || reqPath.endsWith("/api/users") || reqPath.endsWith("/api/stats") || reqPath.endsWith("/api/update") || reqPath.endsWith("/api/keys");
      const isPortalRoute = reqPath === "/" || reqPath === "/index.html" || reqPath === "/deploy" || reqPath === "/docs" || reqPath === "/wiki" || reqPath === "/help";
      if (isPortalRoute && !isTelemetryStream) {
        if (env.ASSETS) {
          try {
            const assetResp = await env.ASSETS.fetch(request);
            if (assetResp.status < 400) return assetResp;
          } catch (e) {
          }
        }
        return new Response(getPortalHtml(), {
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }
      if (!isTelemetryStream && !isAuthorizedRoute) {
        return serveMaintenancePage(request, url);
      }
      if (state.sysConfig.maintenanceMode && (isTelemetryStream || reqPath === routeBase)) {
        if (isTelemetryStream) return new Response(null, { status: 503 });
        return new Response("Maintenance in progress, retry later", {
          status: 503,
          headers: { "Retry-After": "120" }
        });
      }
      if (!isTelemetryStream) {
        if (!env.IOT_DB && (isSubRoute || reqPath === `${routeBase}/dash`)) {
          if (reqPath === `${routeBase}/dash` || isPortalBrowserRequest(request, url)) {
            return htmlResponse(renderSetupGuidePage(), 200);
          }
          return new Response("Reza Panel: D1 database (IOT_DB) is not bound. Bind IOT_DB or redeploy via index.html.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
          });
        }
        if (reqPath === `${routeBase}/dash`) {
          let html = "";
          if (env.DASHBOARD_URL) {
            try {
              const resp = await fetchT(env.DASHBOARD_URL, {}, 4e3);
              if (resp.ok) html = await resp.text();
            } catch (e) {
            }
          }
          if (!html && env.ASSETS) {
            try {
              const assetResp = await env.ASSETS.fetch(new Request(new URL("/dashboard.html", url)));
              if (assetResp.status < 400) html = await assetResp.text();
            } catch (e) {
            }
          }
          if (!html) {
            try {
              const fallbackUrl = "https://raw.githubusercontent.com/reza1reza2r/reza-nahan/main/dashboard.html";
              const resp = await fetchT(fallbackUrl, {}, 5e3);
              if (resp.ok) html = await resp.text();
            } catch (e) {
            }
          }
          if (html) {
            html = html.replace(/__CURRENT_VERSION__/g, CURRENT_VERSION);
            html = html.replace("__HAS_DB_WARNING__", env.IOT_DB !== void 0 ? "" : `<div class="mb-5 p-4 rounded-2xl flex items-start gap-3" style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);"><span style="color:#f87171;">\u26A0\uFE0F</span><span class="text-sm" style="color:#fca5a5;">Database not connected. Settings won't be saved.</span></div>`);
            return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8" } });
          }
          return new Response("Failed to load dashboard", { status: 502 });
        }
        if (reqPath === `${routeBase}/api/auth`) return await handleAuth(request, url.hostname, ctx, env);
        if (reqPath === `${routeBase}/api/sync` || reqPath.endsWith("/api/sync")) {
          if (request.method === "OPTIONS") {
            return new Response(null, {
              status: 204,
              headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Authorization"
              }
            });
          }
          if (request.method !== "POST") return new Response("405", { status: 405 });
          const syncRes = await handleConfigSync(request, env, ctx);
          syncRes.headers.set("Access-Control-Allow-Origin", "*");
          return syncRes;
        }
        if (reqPath === `${routeBase}/api/logs`) return await handleLogs(request, env, isAuthorized);
        if (reqPath.endsWith("/api/users")) return await handleUsersApi(request, env, ctx);
        if (reqPath.endsWith("/api/stats")) return await handleStatsApi(request, env);
        if (reqPath.endsWith("/api/update")) return await handleUpdateApi(request, env, ctx);
        if (reqPath.endsWith("/api/keys")) return await handleApiKeys(request, env, ctx);
        if (reqPath === `${routeBase}/tg/sync_panel`) return await handleSyncPanel(request, env, ctx);
        if (reqPath === `${routeBase}/tg`) return await handleTelegramWebhook(request, env, url.hostname, ctx);
        if (isSubRoute) {
          const clientHost = request.headers.get("Host") || url.hostname;
          const hasMultiUser = Array.isArray(state.sysConfig.users) && state.sysConfig.users.length > 0;
          let targetUser = null;
          let isValidUser = false;
          if (hasMultiUser) {
            if (targetSub) {
              const cleanSub = String(targetSub).trim();
              targetUser = state.sysConfig.users.find(
                (u) => u && typeof u === "object" && (String(u.name || "").toLowerCase() === cleanSub.toLowerCase() || String(u.id || "").toLowerCase() === cleanSub.toLowerCase() || String(u.id || "").replace(/-/g, "").toLowerCase() === cleanSub.replace(/-/g, "").toLowerCase())
              ) || null;
              isValidUser = Boolean(targetUser);
            } else {
              targetUser = state.sysConfig.users[0] || null;
              isValidUser = Boolean(targetUser);
            }
          } else {
            isValidUser = true;
            targetUser = {
              id: state.activeDeviceId,
              name: "Default",
              limitTotalReq: state.sysConfig.limitTotalReq || 0,
              limitDailyReq: state.sysConfig.limitDailyReq || 0,
              expiryMs: state.sysConfig.expiryMs || 0
            };
          }
          let flag = String(url.searchParams.get("flag") || url.searchParams.get("format") || "").toLowerCase();
          if (!flag) {
            if (url.searchParams.has("raw")) flag = "raw";
            else if (url.searchParams.has("base64")) flag = "base64";
            else if (url.searchParams.has("clash")) flag = "clash";
            else if (url.searchParams.has("singbox") || url.searchParams.has("sing-box") || url.searchParams.has("sb")) flag = "singbox";
            else if (url.searchParams.has("vjson") || url.searchParams.has("v2ray")) flag = "vjson";
            else if (url.searchParams.has("yaml")) flag = "clash";
            else if (url.searchParams.has("json")) flag = "json";
          }
          const ua = (request.headers.get("User-Agent") || "").toLowerCase();
          const wantsPortal = isPortalBrowserRequest(request, url);
          if (wantsPortal) {
            if (!isValidUser || !targetUser) {
              return htmlResponse(renderNotFoundPage(), 404);
            }
            return await renderSubscriberPortal(request, url, targetUser, clientHost, env);
          }
          if (hasMultiUser && !isValidUser) {
            return new Response("Forbidden", {
              status: 403,
              headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
            });
          }
          if (!targetUser) {
            return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
          }
          const allowInsecure = url.searchParams.get("insecure") === "true";
          const resHeaders = new Headers();
          resHeaders.set("Cache-Control", "no-store");
          resHeaders.set("Access-Control-Allow-Origin", "*");
          resHeaders.set("Profile-Update-Interval", "12");
          const portalUser = computePortalUserModel(targetUser);
          resHeaders.set("Subscription-Userinfo", buildSubscriptionUserinfo(portalUser));
          if (flag === "json" || flag === "info") {
            const userName = targetUser.name || "Default";
            const userId = targetUser.id || state.activeDeviceId || "00000000-0000-0000-0000-000000000000";
            const todayStr = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
            const sysU = state.sysUsageCache?.users?.[String(userId).replace(/-/g, "").toLowerCase()] || { reqs: 0, dReqs: 0, lastDay: "" };
            const totalBytesUsed = usageTotalBytes(sysU);
            const dailyBytesUsed = usageDailyBytes(sysU, todayStr);
            const limitTotalBytes = limitReqToBytes(targetUser.limitTotalReq || 0);
            const limitDailyBytes = limitReqToBytes(targetUser.limitDailyReq || 0);
            const proto = url.protocol || "https:";
            const syncBase = `${proto}//${clientHost}/${encodeURI(state.sysConfig.apiRoute || "sync")}`;
            const hasUsers = Array.isArray(state.sysConfig.users) && state.sysConfig.users.length > 0;
            const syncNormal = targetUser.name === "Default" && !hasUsers ? syncBase : `${syncBase}?sub=${encodeURIComponent(targetUser.name || targetUser.id || "")}`;
            const syncRaw = `${syncNormal}${syncNormal.includes("?") ? "&" : "?"}flag=raw`;
            const withQ = (q) => `${syncNormal}${syncNormal.includes("?") ? "&" : "?"}${q}`;
            let expiryDateStr = "Unlimited";
            if (targetUser.expiryMs) {
              const expDate = new Date(targetUser.expiryMs);
              expiryDateStr = expDate.toISOString().split("T")[0] + " " + expDate.toTimeString().split(" ")[0].slice(0, 5);
            }
            let configs = [];
            try {
              configs = await collectPortalConfigs(clientHost, targetUser.name, allowInsecure);
            } catch (e) {
              configs = [];
            }
            const protocols = buildProtocolSummary(configs);
            return new Response(JSON.stringify({
              userName,
              userId,
              totalGb: (totalBytesUsed / 1073741824).toFixed(2),
              limitTotalGb: targetUser.limitTotalReq ? (limitTotalBytes / 1073741824).toFixed(2) : "Unlimited",
              dailyGb: (dailyBytesUsed / 1073741824).toFixed(2),
              limitDailyGb: targetUser.limitDailyReq ? (limitDailyBytes / 1073741824).toFixed(2) : "Unlimited",
              expiryDate: expiryDateStr,
              statusCode: targetUser.isPaused ? "paused" : "active",
              syncNormal,
              syncRaw,
              syncNormalBase64: safeBtoa(syncNormal),
              // Reza Panel portal fields (real D1 accounting)
              brand: REZA_BRAND.upper,
              channelUrl: REZA_BRAND.channelUrl,
              status: portalUser.status,
              createdAt: portalUser.createdAt,
              lastDay: portalUser.lastDay,
              daysLeft: portalUser.daysLeft,
              usedBytes: portalUser.usedBytes,
              usedTodayBytes: portalUser.usedTodayBytes,
              quotaBytes: portalUser.quotaBytes,
              dailyQuotaBytes: portalUser.dailyQuotaBytes,
              remainingBytes: portalUser.remainingBytes,
              configsCount: configs.length,
              protocols,
              formats: {
                clash: withQ("flag=clash"),
                singbox: withQ("flag=singbox"),
                v2ray: withQ("flag=vjson"),
                base64: syncNormal
              }
            }), { headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Subscription-Userinfo": resHeaders.get("Subscription-Userinfo") || "" } });
          }
          let isClashYaml = flag === "clash" || flag === "yaml" || flag === "meta";
          let isSingboxJson = flag === "sing" || flag === "singbox" || flag === "sing-box" || flag === "sb";
          let isClashJson = flag === "clash-json" || flag === "b";
          let isVJson = flag === "vjson" || flag === "v" || flag === "v2ray" || flag === "xray";
          let isRaw = flag === "raw" || flag === "text" || flag === "uri";
          if (!isClashYaml && !isSingboxJson && !isClashJson && !isVJson && !isRaw) {
            if (ua.includes(getGamma()) || ua.includes("meta") || ua.includes("mihomo")) isClashYaml = true;
            else if (ua.includes("sing-box") || ua.includes("singbox") || ua.includes("hiddify")) isSingboxJson = true;
          }
          const subParam = targetUser.name || targetSub;
          if (isClashYaml) {
            resHeaders.set("Content-Type", "text/yaml; charset=utf-8");
            return new Response(await buildYamlProfile(clientHost, subParam, allowInsecure), { headers: resHeaders });
          } else if (isSingboxJson) {
            resHeaders.set("Content-Type", "application/json; charset=utf-8");
            return new Response(JSON.stringify(await buildSingBoxJsonProfile(clientHost, subParam, allowInsecure), null, 2), { headers: resHeaders });
          } else if (isClashJson) {
            resHeaders.set("Content-Type", "application/json; charset=utf-8");
            return new Response(JSON.stringify(await buildClashJsonProfile(clientHost, subParam, allowInsecure), null, 2), { headers: resHeaders });
          } else if (isVJson) {
            resHeaders.set("Content-Type", "application/json; charset=utf-8");
            return new Response(JSON.stringify(await buildVJsonProfile(clientHost, subParam, allowInsecure), null, 2), { headers: resHeaders });
          } else if (isRaw) {
            resHeaders.set("Content-Type", "text/plain; charset=utf-8");
            return new Response(await buildUriProfile(clientHost, subParam, allowInsecure), { headers: resHeaders });
          } else {
            resHeaders.set("Content-Type", "text/plain; charset=utf-8");
            return new Response(safeBtoa(await buildUriProfile(clientHost, subParam, allowInsecure)), { headers: resHeaders });
          }
        }
      }
      if (isTelemetryStream) {
        if (state.sysConfig.isPaused) return new Response(null, { status: 503 });
        const wip = request.headers.get("cf-connecting-ip") || "unknown";
        const wr = wsRateCheck(wip);
        if (wr === "refuse") return new Response("Too many requests", { status: 429 });
        if (wr === "tarpit") await sleepMs(1500);
        let wsRelayIdx = -1;
        const riParam = url.searchParams.get("ri");
        if (riParam !== null) wsRelayIdx = parseInt(riParam, 10);
        return await processTelemetryStream(env, ctx, wsRelayIdx);
      }
      return new Response(null, { status: 404 });
    } catch (err) {
      try {
        let routePath = "/";
        let wantsJson = false;
        try {
          const u = new URL(request.url);
          routePath = u.pathname || "/";
          const accept = String(request.headers.get("Accept") || "").toLowerCase();
          wantsJson = accept.includes("application/json") || routePath.includes("/api/") || routePath.endsWith("/api/sync");
        } catch (e0) {
        }
        return renderWorkerErrorPage({
          json: wantsJson,
          name: err && err.name || "WorkerError",
          message: err && err.message || "unexpected-error",
          route: routePath,
          time: (/* @__PURE__ */ new Date()).toISOString()
        });
      } catch (e1) {
        try {
          return new Response("Reza Panel: internal worker error", {
            status: 500,
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
          });
        } catch (e2) {
          return new Response(null, { status: 500 });
        }
      }
    } finally {
      try {
        state.INFLIGHT_HTTP = Math.max(0, (Number(state.INFLIGHT_HTTP) || 0) - 1);
      } catch (e) {
      }
    }
  },
  async scheduled(event, env, ctx) {
    try {
      if (!env || typeof env !== "object") env = {};
      if (!ctx || typeof ctx !== "object") ctx = {};
      await loadSysConfig(env, ctx);
      if (state.sysConfig.autoUpdate) {
      }
    } catch (e) {
    }
  }
};
export {
  worker_default as default
};
