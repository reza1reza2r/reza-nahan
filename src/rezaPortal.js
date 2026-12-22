/*
 * Reza Panel - Custom Browser Subscription Portal (Cloudflare Worker edition)
 *
 * - Serves a self-contained HTML portal (zero external CDN, embedded fonts + QR lib)
 *   for real browsers visiting a subscription URL.
 * - Powered by REAL per-user accounting from Nahan's D1 (`sys_usage`) and the
 *   live user record (`sys_config.users`): byte totals, daily usage, expiry,
 *   quota, status and generated config URIs. No fake numbers.
 * - Never throws: every renderer is defensive and has a graceful fallback page.
 */

import { state, usageTotalBytes, usageDailyBytes, limitReqToBytes, REZA_BRAND } from "./config.js";
import { buildUriProfileEntries } from "./subs/generators.js";
import {
    REZA_FONT_AR,
    REZA_FONT_LAT,
    REZA_PORTAL_CSS,
    REZA_PORTAL_HTML,
    REZA_PORTAL_JS,
    REZA_QR_JS,
    REZA_NOTICE_HTML,
} from "./portalAssets.js";

export { REZA_BRAND };

/* VPN clients / CLI agents must receive the raw subscription payload (never HTML). */
export const REZA_CLIENT_UA_RE = /v2ray|xray|sing-box|singbox|clash|mihomo|shadowrocket|streisand|nekoray|nekobox|hiddify|happ|quantumult|surge|loon|stash|karing|foxray|fair|passwall|openclash|v2box|curl|wget|python|okhttp|go-http-client|axios|httpie|libwww|java\//i;

/* Any of these query keys means the caller explicitly asked for a machine format. */
export const REZA_FORMAT_PARAMS = [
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
    "insecure",
];

export function isPortalBrowserRequest(request, url) {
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
    return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function safeJson(obj) {
    return JSON.stringify(obj)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

function toFaDigits(v) {
    try {
        return String(v).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
    } catch (e) {
        return String(v);
    }
}

function portalCss() {
    return String(REZA_PORTAL_CSS || "")
        .replace(/__FONT_AR__/g, () => String(REZA_FONT_AR || ""))
        .replace(/__FONT_LAT__/g, () => String(REZA_FONT_LAT || ""));
}

function fillTemplate(tpl, tokens) {
    return String(tpl || "").replace(/__BK_[A-Z0-9_]+__/g, (t) =>
        Object.prototype.hasOwnProperty.call(tokens, t) ? tokens[t] : t,
    );
}

export function proxyNameLabel(proto) {
    const p = String(proto || "").toLowerCase();
    if (p === "vless") return { protoKey: "vless", label: "VLESS" };
    if (p === "trojan") return { protoKey: "trojan", label: "Trojan" };
    if (p === "vmess") return { protoKey: "vmess", label: "VMess" };
    if (p === "shadowsocks" || p === "ss") return { protoKey: "shadowsocks", label: "Shadowsocks" };
    return { protoKey: "other", label: (p.toUpperCase() || "OTHER").slice(0, 12) };
}

/**
 * Collect real config URIs for the portal configs tab.
 * Always resolves to an array (never throws).
 */
export async function collectPortalConfigs(hostName, targetSub, allowInsecure = false) {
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
                uri: e.uri,
            });
        });
    } catch (e) {}
    return out;
}

/**
 * Compute the real D1-backed account model for a Nahan user record.
 * Never throws: every field is guarded and defaults to a safe value.
 */
export function computePortalUserModel(targetUser) {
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
        todayStr = new Date().toISOString().split("T")[0];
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
    } catch (e) {}

    const expiryMs = Number(u.expiryMs) || 0;
    const createdAtMs = Number(u.createdAt) || 0;

    let status = "active";
    if (expiryMs && now > expiryMs) status = "expired";
    else if (u.isPaused) status = "disabled";
    else if (quotaBytes > 0 && usedBytes >= quotaBytes) status = "disabled";
    else if (dailyQuotaBytes > 0 && usedTodayBytes >= dailyQuotaBytes) status = "disabled";

    let daysLeft = null;
    if (expiryMs) {
        try { daysLeft = Math.max(0, Math.ceil((expiryMs - now) / 86400000)); } catch (e) { daysLeft = 0; }
    }

    let expiresAt = null;
    let createdAt = null;
    try { expiresAt = expiryMs ? new Date(expiryMs).toISOString() : null; } catch (e) {}
    try { createdAt = createdAtMs ? new Date(createdAtMs).toISOString() : null; } catch (e) {}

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
        notes: String(u.notes || ""),
    };
}

export function buildProtocolSummary(configs) {
    const counts = {};
    try {
        (Array.isArray(configs) ? configs : []).forEach((c) => {
            if (c && c.proto) counts[c.proto] = (counts[c.proto] || 0) + 1;
        });
    } catch (e) {}
    const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    const summaryFa = list.length
        ? (list.length > 3 ? list.slice(0, 3).join(" · ") + " +" + toFaDigits(list.length - 3) : list.join(" · "))
        : "—";
    const summaryEn = list.length
        ? (list.length > 3 ? list.slice(0, 3).join(" · ") + " +" + (list.length - 3) : list.join(" · "))
        : "—";
    return { list, summaryFa, summaryEn };
}

function configItemHtml(c, i) {
    const iconCopy = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H5.7A2.2 2.2 0 0 0 3.5 6.2v7.6a2.2 2.2 0 0 0 2.2 2.2h2.3"/></svg>';
    const iconQr = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/><path d="M14 14h2.4v2.4H14zM18 14h2.5v2.4H18zM14 18.2h2.4v2.3H14zM18.5 18.5h2v2h-2z"/></svg>';
    return (
        '<div class="cfg-item">' +
            '<div class="cfg-info">' +
                '<b class="cfg-name">' + escHtml(c.name) + "</b>" +
                '<div class="cfg-sub"><span class="proto-badge p-' + escHtml(c.protoKey) + '">' + escHtml(c.proto) + '</span><small class="cfg-meta">' + escHtml(c.label || c.proto) + "</small></div>" +
            "</div>" +
            '<div class="cfg-actions">' +
                '<button type="button" class="cfg-act" data-copy-cfg="' + i + '" aria-label="کپی کانفیگ" title="کپی کانفیگ">' + iconCopy + "</button>" +
                '<button type="button" class="cfg-act" data-qr-cfg="' + i + '" aria-label="نمایش QR" title="نمایش QR">' + iconQr + "</button>" +
            "</div>" +
        "</div>"
    );
}

const STATUS_FA = { active: "فعال", disabled: "غیرفعال", expired: "منقضی" };
const DAY_FA = "روز";
const GB_FA = "گیگابایت";
const MB_FA = "مگابایت";
const KB_FA = "کیلوبایت";
const B_FA = "بایت";

function faBytes(b) {
    try {
        const v = Number(b) || 0;
        if (v >= 1073741824) return toFaDigits((v / 1073741824).toFixed(2).replace(/\.?0+$/, "")) + " " + GB_FA;
        if (v >= 1048576) return toFaDigits((v / 1048576).toFixed(1).replace(/\.0$/, "")) + " " + MB_FA;
        if (v >= 1024) return toFaDigits((v / 1024).toFixed(1).replace(/\.0$/, "")) + " " + KB_FA;
        return toFaDigits(String(Math.floor(v))) + " " + B_FA;
    } catch (e) {
        return "—";
    }
}

/**
 * Render the main subscription portal page from real D1 data.
 * Never throws: falls back to a styled notice page if anything unexpected happens.
 */
export function renderRezaPortal(model) {
    try {
        const m = model && typeof model === "object" ? model : {};
        const user = m.user && typeof m.user === "object" ? m.user : {};
        const configs = Array.isArray(m.configs) ? m.configs : [];
        const st = ["active", "disabled", "expired"].includes(user.status) ? user.status : "disabled";
        const faStatus = STATUS_FA[st] || "نامشخص";

        const daysTxtFa = user.expiresAt
            ? (user.daysLeft === null || user.daysLeft === undefined ? "—" : toFaDigits(String(Math.max(1, Number(user.daysLeft) || 0))) + " " + DAY_FA)
            : "نامحدود";
        const quotaBytes = Number(user.quotaBytes) || 0;
        const quotaFa = quotaBytes > 0 ? faBytes(quotaBytes) : "نامحدود";
        const remainingFa = user.remainingBytes === null || user.remainingBytes === undefined ? "نامحدود" : faBytes(user.remainingBytes);
        const usedFa = faBytes(Number(user.usedBytes) || 0);
        const countFa = toFaDigits(configs.length) + " کانفیگ";
        const protos = m.protocols && Array.isArray(m.protocols.list) ? m.protocols.list : buildProtocolSummary(configs).list;
        const protoTitle = protos.length ? protos.join(" · ") : "—";
        const protoSummaryFa = (m.protocols && m.protocols.summaryFa) || "—";

        const configsHtml = configs.length
            ? configs.map((c, i) => configItemHtml(c, i)).join("")
            : '<div class="empty-state"><span class="ce-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5h15M7 16v-4.5M12 16V7.5M17 16v-7"/></svg></span><b data-i18n="noConfigs">کانفیگی برای نمایش نیست</b><span data-i18n="noConfigsBody">هنوز هیچ کانفیگی برای این اشتراک ساخته نشده است.</span></div>';

        const contentTypeCls = st === "active" ? "active" : st === "expired" ? "expired" : "disabled";
        const statusTone = st === "active" ? "t-emerald" : st === "expired" ? "t-rose" : "t-amber";
        const brandUpper = String(m.brand || REZA_BRAND.upper).toUpperCase();

        const tokens = {
            "__BK_BRAND_UPPER__": escHtml(brandUpper),
            "__BK_CHANNEL_URL__": escHtml(m.channelUrl || REZA_BRAND.channelUrl),
            "__BK_USERNAME__": escHtml(user.name || "—"),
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
            "__BK_STAT_CREATED__": "—",
            "__BK_STAT_CREATED_CLASS__": "empty",
            "__BK_STAT_LAST__": "—",
            "__BK_STAT_LAST_CLASS__": "empty",
            "__BK_STAT_UUID__": escHtml(user.uuid ? String(user.uuid).slice(0, 8) + "…" + String(user.uuid).slice(-4) : "—"),
            "__BK_STAT_PROTOCOLS__": escHtml(protoSummaryFa),
            "__BK_STAT_PROTOCOLS_TITLE__": escHtml(protoTitle),
            "__BK_STAT_PROTOCOLS_CLASS__": protoSummaryFa.length > 11 ? "sm" : "",
            "__BK_CONFIGS_HTML__": configsHtml,
            "__BK_CSS__": portalCss(),
            "__BK_JSON__": safeJson(m),
            "__BK_SCRIPT__": String(REZA_QR_JS || "") + "\n" + String(REZA_PORTAL_JS || ""),
        };
        const html = fillTemplate(REZA_PORTAL_HTML, tokens);
        if (!html || html.length < 500) throw new Error("portal-template-empty");
        return html;
    } catch (e) {
        return renderNoticePage({
            tone: "t-rose",
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.2"/></svg>',
            fa: {
                pill: "خطا",
                title: "نمایش پنل ممکن نشد",
                body: "در نمایش پنل اشتراک خطایی رخ داد. چند لحظه بعد دوباره تلاش کن یا از تلگرام پیام بده تا بررسی شود.",
            },
            en: {
                pill: "Error",
                title: "Could not render the portal",
                body: "Something went wrong while rendering the subscription panel. Try again in a moment or message us on Telegram.",
            },
        });
    }
}

/**
 * Styled bilingual notice page (notice.html + embedded portal CSS).
 * Never throws.
 */
export function renderNoticePage(opts) {
    try {
        const o = opts && typeof opts === "object" ? opts : {};
        const fa = o.fa && typeof o.fa === "object" ? o.fa : {};
        const en = o.en && typeof o.en === "object" ? o.en : {};
        const noticeJson = {
            fa: { pill: fa.pill || "اطلاع", title: fa.title || "اطلاع‌رسانی", body: fa.body || "", tg: fa.tg || "پیام در تلگرام" },
            en: { pill: en.pill || "Notice", title: en.title || "Notice", body: en.body || "", tg: en.tg || "Message on Telegram" },
        };
        const tokens = {
            "__BK_BRAND_UPPER__": escHtml(REZA_BRAND.upper),
            "__BK_CHANNEL_URL__": escHtml(o.channelUrl || REZA_BRAND.channelUrl),
            "__BK_CHANNEL_LABEL__": escHtml(String(o.channelUrl || REZA_BRAND.channelUrl).replace(/^https?:\/\//i, "").replace(/\/+$/, "")),
            "__BK_PAGE_TITLE__": escHtml(fa.title || "Notice"),
            "__BK_PILL_FA__": escHtml(fa.pill || "اطلاع"),
            "__BK_TITLE_FA__": escHtml(fa.title || "اطلاع"),
            "__BK_BODY_FA__": escHtml(fa.body || ""),
            "__BK_BODY_EN__": escHtml(en.body || ""),
            "__BK_TONE__": escHtml(o.tone || "t-amber"),
            "__BK_ICON__": o.icon || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16.2v.2"/></svg>',
            "__BK_NOTICE_EXTRA__": o.extraHtml ? String(o.extraHtml) : "",
            "__BK_NOTICE_JSON__": safeJson(noticeJson),
            "__BK_CSS__": portalCss(),
        };
        const html = fillTemplate(REZA_NOTICE_HTML, tokens);
        if (!html || html.length < 300) throw new Error("notice-template-empty");
        return html;
    } catch (e) {
        // Last resort: tiny dependency-free HTML page.
        return '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>REZA PANEL</title><body style="background:#0a0e14;color:#f3f6fb;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;margin:0"><div style="max-width:420px;padding:24px;text-align:center"><h2 style="margin:0 0 10px">REZA PANEL</h2><p style="color:#8b98ad;line-height:1.9;margin:0">در حال حاضر نمایش این صفحه ممکن نیست. · This page cannot be displayed right now.</p></div></body></html>';
    }
}

export function renderNotFoundPage() {
    return renderNoticePage({
        tone: "t-amber",
        fa: {
            pill: "یافت نشد",
            title: "اشتراک پیدا نشد",
            body: "این لینک اشتراک معتبر نیست یا حذف شده است. از مدیر پنل لینک جدید بگیرید.",
        },
        en: {
            pill: "Not found",
            title: "Subscription not found",
            body: "This subscription link is not valid or has been removed. Ask the panel admin for a new link.",
        },
    });
}

export function renderSetupGuidePage() {
    const extra = '<div class="qr-url" style="max-height:none;text-align:left">[[d1_databases]]\nbinding = "IOT_DB"\ndatabase_name = "reza-panel-db"\ndatabase_id = "&lt;YOUR_D1_ID&gt;"</div>';
    return renderNoticePage({
        tone: "t-amber",
        extraHtml: extra,
        fa: {
            pill: "نیاز به تنظیم",
            title: "پایگاه‌دادهٔ D1 متصل نیست",
            body: "برای کار کردن پنل، باید دیتابیس D1 با نام IOT_DB به ورکر متصل شود. اگر با صفحهٔ index.html به‌صورت یک‌کلیکی دیپلوی کرده‌ای، یک بار دیگر دیپلوی کن تا دیتابیس خودکار ساخته و متصل شود؛ یا در wrangler.toml مقدار database_id را قرار بده.",
        },
        en: {
            pill: "Setup required",
            title: "D1 database is not bound",
            body: "The worker needs a D1 database bound as IOT_DB to work. If you deployed with the 1-click index.html page, deploy again so the database is created and bound automatically; or paste your database_id into wrangler.toml.",
        },
    });
}

export function renderWorkerErrorPage(errorInfo) {
    try {
        const info = errorInfo && typeof errorInfo === "object" ? errorInfo : {};
        const safeName = String(info.name || "Error").slice(0, 60).replace(/[^A-Za-z0-9_.-]/g, "");
        const safeMsg = String(info.message || "")
            .replace(/[A-Za-z0-9_+/=-]{28,}/g, "…")
            .slice(0, 180);
        const route = String(info.route || "/").split("?")[0].slice(0, 120);
        const ts = String(info.time || new Date().toISOString());
        const detail = escHtml(safeName + ": " + safeMsg + " · route " + route + " · " + ts);
        const isJson = Boolean(info.json);
        if (isJson) {
            return new Response(JSON.stringify({ success: false, error: "worker_error", message: safeName, route, time: ts }), {
                status: 500,
                headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
            });
        }
        const html = renderNoticePage({
            tone: "t-rose",
            fa: {
                pill: "خطای موقت",
                title: "خطایی در ورکر رخ داد",
                body: "درخواست شما به خطای غیرمنتظره برخورد کرد. صفحه را دوباره باز کن؛ اگر تکرار شد از تلگرام پیام بده.",
            },
            en: {
                pill: "Temporary error",
                title: "The worker hit an unexpected error",
                body: "Your request failed unexpectedly. Reload the page; if it keeps happening, message us on Telegram.",
            },
            extraHtml: '<div class="qr-url" style="max-height:none;text-align:left">' + detail + "</div>",
        });
        return new Response(html, {
            status: 500,
            headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
        });
    } catch (e) {
        return new Response("Worker error", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
}

/**
 * Standard Subscription-Userinfo header for VPN clients.
 * Nahan tracks combined upload+download bytes, so they are reported as download.
 */
export function buildSubscriptionUserinfo(userModel) {
    try {
        const u = userModel && typeof userModel === "object" ? userModel : {};
        const used = Math.max(0, Math.floor(Number(u.usedBytes) || 0));
        const total = Math.max(0, Math.floor(Number(u.quotaBytes) || 0));
        let expire = 0;
        if (u.expiresAt) {
            const t = Date.parse(u.expiresAt);
            if (isFinite(t)) expire = Math.max(0, Math.floor(t / 1000));
        }
        return "upload=0; download=" + used + "; total=" + total + "; expire=" + expire;
    } catch (e) {
        return "upload=0; download=0; total=0; expire=0";
    }
}
