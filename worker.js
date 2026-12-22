/*
 * Project Nahan (نهان) - IoT Device Telemetry Gateway
 * Modular High-Performance Cloudflare Worker
 */

import {
    state,
    CURRENT_VERSION,
    breakerLevel,
    sleepMs,
    fetchT,
    usageTotalBytes,
    usageDailyBytes,
    limitReqToBytes,
    getGamma,
} from "./src/config.js";
import { safeBtoa, generateHardwareId } from "./src/crypto.js";
import { loadSysConfig, handleLogs } from "./src/db.js";
import { probeDeadRelays, probeGraveyard } from "./src/relays.js";
import { processTelemetryStream, wsRateCheck } from "./src/tunnel.js";
import { handleTelegramWebhook } from "./src/telegram/bot.js";
import {
    handleAuth,
    handleConfigSync,
    handleUsersApi,
    handleStatsApi,
    handleUpdateApi,
    handleApiKeys,
    handleSyncPanel,
    isAuthorized,
} from "./src/api.js";
import {
    buildUriProfile,
    buildYamlProfile,
    buildClashJsonProfile,
    buildSingBoxJsonProfile,
    buildVJsonProfile,
} from "./src/subs/generators.js";
import { getPortalHtml } from "./src/portalHtml.js";
import {
    REZA_BRAND,
    isPortalBrowserRequest,
    collectPortalConfigs,
    computePortalUserModel,
    buildProtocolSummary,
    renderRezaPortal,
    renderNotFoundPage,
    renderSetupGuidePage,
    renderWorkerErrorPage,
    buildSubscriptionUserinfo,
} from "./src/rezaPortal.js";

function htmlResponse(html, status = 200) {
    return new Response(String(html == null ? "" : html), {
        status,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store, no-cache, must-revalidate",
        },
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

        const isSubPath =
            reqPath === routeBase ||
            cleanPath === "/sub" ||
            cleanPath === "/subscription" ||
            cleanPath === `${routeBase}/sub` ||
            cleanPath.startsWith("/sub/") ||
            cleanPath.startsWith("/subscription/") ||
            cleanPath.startsWith(`${routeBase}/sub/`);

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
                        (u) =>
                            u &&
                            typeof u === "object" &&
                            (String(u.name || "").toLowerCase() === remainder.toLowerCase() ||
                                String(u.id || "").toLowerCase() === remainder.toLowerCase() ||
                                String(u.id || "").replace(/-/g, "").toLowerCase() === remainder.replace(/-/g, "").toLowerCase()),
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
    // Defensive: building the portal must never throw an uncaught error.
    try {
        const hasMultiUser = Array.isArray(state.sysConfig.users) && state.sysConfig.users.length > 0;
        const allowInsecure = url.searchParams.get("insecure") === "true";
        const safeName = String((targetUser && (targetUser.name || targetUser.id)) || "Default");
        const subParam = safeName;

        const userModel = computePortalUserModel(targetUser || {});
        const configs = await collectPortalConfigs(clientHost, subParam, allowInsecure);
        const protocols = buildProtocolSummary(configs);

        const proto = url.protocol || "https:";
        const syncBase = `${proto}//${clientHost}/${encodeURI(state.sysConfig.apiRoute || "sync")}`;
        const subUrl = (targetUser && targetUser.name === "Default" && !hasMultiUser)
            ? syncBase
            : `${syncBase}?sub=${encodeURIComponent(safeName)}`;
        const withFlag = (flag) => subUrl + (subUrl.includes("?") ? "&" : "?") + "flag=" + flag;

        const model = {
            brand: REZA_BRAND.upper,
            channelUrl: REZA_BRAND.channelUrl,
            subUrl,
            formats: {
                clash: withFlag("clash"),
                singbox: withFlag("singbox"),
                v2ray: withFlag("vjson"),
                base64: subUrl,
            },
            user: userModel,
            configs,
            protocols,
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
                protocols: { list: [], summaryFa: "—", summaryEn: "—" },
            };
            return htmlResponse(renderRezaPortal(fallback), 200);
        } catch (e2) {
            return renderWorkerErrorPage({
                name: (e && e.name) || "PortalError",
                message: (e && e.message) || "portal-render-failed",
                route: (url && url.pathname) || "/",
            });
        }
    }
}

async function serveMaintenancePage(request, url) {
    if (breakerLevel() >= 1) return new Response("Not Found", { status: 404 });
    const fakeList = state.sysConfig.maintenanceHost
        ? state.sysConfig.maintenanceHost.split(",").map((s) => s.trim()).filter(Boolean)
        : ["https://www.ubuntu.com"];
    const clientIP = request.headers.get("cf-connecting-ip") || "0.0.0.0";
    const ipHash = Array.from(clientIP).reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const targetStr = fakeList[ipHash % fakeList.length].startsWith("http")
        ? fakeList[ipHash % fakeList.length]
        : `https://${fakeList[ipHash % fakeList.length]}`;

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

export default {
    async fetch(request, env, ctx) {
        try {
            if (!env || typeof env !== "object") env = {};
            if (!ctx || typeof ctx !== "object") ctx = {};
            if (!state.isolateStartTime) state.isolateStartTime = Date.now();
            state.INFLIGHT_HTTP = Math.max(0, Number(state.INFLIGHT_HTTP) || 0) + 1;
            if (state.configRegistry.size > 10000) {
                state.configRegistry.clear();
                state.trojanHashCache.clear();
            }
            await loadSysConfig(env, ctx);

            const nowRs = Date.now();
            if (nowRs - state.lastRelaySweep > 60000) {
                state.lastRelaySweep = nowRs;
                if (ctx?.waitUntil) {
                    ctx.waitUntil(
                        (async () => {
                            try { await probeDeadRelays(env); } catch (e) {}
                            try { await probeGraveyard(env); } catch (e) {}
                        })(),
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
            const isAuthorizedRoute =
                isSubRoute ||
                reqPath === `${routeBase}/dash` ||
                reqPath === `${routeBase}/api/auth` ||
                reqPath === `${routeBase}/api/sync` ||
                reqPath === `${routeBase}/tg` ||
                reqPath === `${routeBase}/tg/sync_panel` ||
                reqPath === `${routeBase}/api/logs` ||
                reqPath.endsWith("/api/sync") ||
                reqPath.endsWith("/api/users") ||
                reqPath.endsWith("/api/stats") ||
                reqPath.endsWith("/api/update") ||
                reqPath.endsWith("/api/keys");

            const isPortalRoute =
                reqPath === "/" ||
                reqPath === "/index.html" ||
                reqPath === "/deploy" ||
                reqPath === "/docs" ||
                reqPath === "/wiki" ||
                reqPath === "/help";

            if (isPortalRoute && !isTelemetryStream) {
                if (env.ASSETS) {
                    try {
                        const assetResp = await env.ASSETS.fetch(request);
                        if (assetResp.status < 400) return assetResp;
                    } catch (e) {}
                }
                return new Response(getPortalHtml(), {
                    headers: { "Content-Type": "text/html; charset=utf-8" },
                });
            }

            if (!isTelemetryStream && !isAuthorizedRoute) {
                return serveMaintenancePage(request, url);
            }

            if (state.sysConfig.maintenanceMode && (isTelemetryStream || reqPath === routeBase)) {
                if (isTelemetryStream) return new Response(null, { status: 503 });
                return new Response("Maintenance in progress, retry later", {
                    status: 503,
                    headers: { "Retry-After": "120" },
                });
            }

            if (!isTelemetryStream) {
                // --- Error 1101 hardening: missing D1 binding -> friendly bilingual setup guide (never throw) ---
                if (!env.IOT_DB && (isSubRoute || reqPath === `${routeBase}/dash`)) {
                    if (reqPath === `${routeBase}/dash` || isPortalBrowserRequest(request, url)) {
                        return htmlResponse(renderSetupGuidePage(), 200);
                    }
                    return new Response("Reza Panel: D1 database (IOT_DB) is not bound. Bind IOT_DB or redeploy via index.html.", {
                        status: 503,
                        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
                    });
                }
                if (reqPath === `${routeBase}/dash`) {
                    let html = "";
                    if (env.DASHBOARD_URL) {
                        try {
                            const resp = await fetchT(env.DASHBOARD_URL, {}, 4000);
                            if (resp.ok) html = await resp.text();
                        } catch (e) {}
                    }
                    if (!html && env.ASSETS) {
                        try {
                            const assetResp = await env.ASSETS.fetch(new Request(new URL("/dashboard.html", url)));
                            if (assetResp.status < 400) html = await assetResp.text();
                        } catch (e) {}
                    }
                    if (!html) {
                        try {
                            const fallbackUrl = "https://raw.githubusercontent.com/reza1reza2r/reza-nahan/main/dashboard.html";
                            const resp = await fetchT(fallbackUrl, {}, 5000);
                            if (resp.ok) html = await resp.text();
                        } catch (e) {}
                    }
                    if (html) {
                        html = html.replace(/__CURRENT_VERSION__/g, CURRENT_VERSION);
                        html = html.replace("__HAS_DB_WARNING__", env.IOT_DB !== undefined ? "" : '<div class="mb-5 p-4 rounded-2xl flex items-start gap-3" style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);"><span style="color:#f87171;">⚠️</span><span class="text-sm" style="color:#fca5a5;">Database not connected. Settings won\'t be saved.</span></div>');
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
                                "Access-Control-Allow-Headers": "Content-Type, Authorization",
                            },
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
                                (u) =>
                                    u &&
                                    typeof u === "object" &&
                                    (String(u.name || "").toLowerCase() === cleanSub.toLowerCase() ||
                                        String(u.id || "").toLowerCase() === cleanSub.toLowerCase() ||
                                        String(u.id || "").replace(/-/g, "").toLowerCase() === cleanSub.replace(/-/g, "").toLowerCase()),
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
                            expiryMs: state.sysConfig.expiryMs || 0,
                        };
                    }

                    // Explicit machine-format flags: ?flag=..., ?format=..., ?raw=1, ?clash, ...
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
                            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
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

                    // Real D1-backed usage header for VPN clients (upload+download are tracked together by Nahan).
                    const portalUser = computePortalUserModel(targetUser);
                    resHeaders.set("Subscription-Userinfo", buildSubscriptionUserinfo(portalUser));

                    if (flag === "json" || flag === "info") {
                        const userName = targetUser.name || "Default";
                        const userId = targetUser.id || state.activeDeviceId || "00000000-0000-0000-0000-000000000000";
                        const todayStr = new Date().toISOString().split("T")[0];
                        const sysU = state.sysUsageCache?.users?.[String(userId).replace(/-/g, "").toLowerCase()] || { reqs: 0, dReqs: 0, lastDay: "" };
                        const totalBytesUsed = usageTotalBytes(sysU);
                        const dailyBytesUsed = usageDailyBytes(sysU, todayStr);
                        const limitTotalBytes = limitReqToBytes(targetUser.limitTotalReq || 0);
                        const limitDailyBytes = limitReqToBytes(targetUser.limitDailyReq || 0);
                        const proto = url.protocol || "https:";
                        const syncBase = `${proto}//${clientHost}/${encodeURI(state.sysConfig.apiRoute || "sync")}`;
                        const hasUsers = Array.isArray(state.sysConfig.users) && state.sysConfig.users.length > 0;
                        const syncNormal = (targetUser.name === "Default" && !hasUsers)
                            ? syncBase
                            : `${syncBase}?sub=${encodeURIComponent(targetUser.name || targetUser.id || "")}`;
                        const syncRaw = `${syncNormal}${syncNormal.includes("?") ? "&" : "?"}flag=raw`;
                        const withQ = (q) => `${syncNormal}${syncNormal.includes("?") ? "&" : "?"}${q}`;

                        let expiryDateStr = "Unlimited";
                        if (targetUser.expiryMs) {
                            const expDate = new Date(targetUser.expiryMs);
                            expiryDateStr = expDate.toISOString().split("T")[0] + " " + expDate.toTimeString().split(" ")[0].slice(0, 5);
                        }

                        let configs = [];
                        try { configs = await collectPortalConfigs(clientHost, targetUser.name, allowInsecure); } catch (e) { configs = []; }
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
                                base64: syncNormal,
                            },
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
            // Error 1101 hardening: never let an exception bubble out of fetch().
            // Return a clean diagnostic 500 page (HTML or JSON) without leaking secrets.
            try {
                let routePath = "/";
                let wantsJson = false;
                try {
                    const u = new URL(request.url);
                    routePath = u.pathname || "/";
                    const accept = String(request.headers.get("Accept") || "").toLowerCase();
                    wantsJson = accept.includes("application/json") || routePath.includes("/api/") || routePath.endsWith("/api/sync");
                } catch (e0) {}
                return renderWorkerErrorPage({
                    json: wantsJson,
                    name: (err && err.name) || "WorkerError",
                    message: (err && err.message) || "unexpected-error",
                    route: routePath,
                    time: new Date().toISOString(),
                });
            } catch (e1) {
                try {
                    return new Response("Reza Panel: internal worker error", {
                        status: 500,
                        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
                    });
                } catch (e2) {
                    return new Response(null, { status: 500 });
                }
            }
        } finally {
            try {
                state.INFLIGHT_HTTP = Math.max(0, (Number(state.INFLIGHT_HTTP) || 0) - 1);
            } catch (e) {}
        }
    },

    async scheduled(event, env, ctx) {
        try {
            if (!env || typeof env !== "object") env = {};
            if (!ctx || typeof ctx !== "object") ctx = {};
            await loadSysConfig(env, ctx);
            if (state.sysConfig.autoUpdate) {
                // Background update task trigger
            }
        } catch (e) {
            // Never throw from scheduled() either (avoids repeated 1101-style failures).
        }
    },
};