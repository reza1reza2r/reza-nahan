# Reza Panel — Cloudflare Worker (بر پایهٔ Nahan)

<p dir="rtl">
پنل اشتراک و گیت‌وی <b>Reza Panel</b> برای اجرا روی <b>Cloudflare Workers + D1</b>؛ موتور اصلی و خروجی‌ها دقیقاً همان موتور <a href="https://github.com/itsyebekhe/nahan">itsyebekhe/nahan</a> است (VLESS/Trojan روی WebSocket، خروجی Clash / Sing-box / V2Ray / Base64، محاسبهٔ واقعی مصرف بایت هر کاربر، محدودیت روزانه/کل، تاریخ انقضا، رلهٔ خودترمیم و ربات تلگرام اختیاری) که با برند <b>REZA PANEL</b> و صفحهٔ اشتراک اختصاصی دوتبی (تیره/روشن + فارسی/انگلیسی) سفارشی‌سازی شده است.

کانال تلگرام: <a href="https://t.me/Reza_S86">t.me/Reza_S86</a>
</p>

---

## ✨ چه چیزهایی سفارشی‌سازی شده؟ | What is customized?

| | |
|---|---|
| 🎨 **Branding** | همه‌جا **Reza Panel** / **REZA PANEL** + لینک تلگرام `https://t.me/Reza_S86` (داشبورد، صفحهٔ دیپلوی ۱ کلیکی، صفحهٔ اشتراک، متون ربات تلگرام). |
| 📱 **Custom Subscription Portal** | وقتی لینک اشتراک را **مرورگر** باز می‌کند، یک صفحهٔ کامل و آفلاین (بدون CDN) با تم تیرهٔ پیش‌فرض `#0a0e14` + سایان `#2dd4bf`، سوییچ تیره/روشن و FA/EN (تاریخ جلالی با `Intl.DateTimeFormat('fa-IR-u-ca-persian')`)، هدر شناور با نام کاربر + دکمهٔ تلگرام (بدون آیکون تلفن)، هیرو کارت با `REZA PANEL`، «کپی لینک اشتراک» و «QR اشتراک» (QR آفلاین)، گرید ۲ستونی آمار و **دقیقاً دو تب**: «اطلاعات حساب» و «کانفیگ‌ها» نمایش داده می‌شود. |
| 📊 **Real D1 Stats** | همهٔ آمار صفحهٔ اشتراک واقعی است و از D1 خوانده می‌شود: `مصرف کل` (upload+download واقعی)، `حجم باقی‌مانده`، `حجم کل`، `مصرف امروز / سقف روزانه`، `زمان باقی‌مانده`، `وضعیت حساب` (فعال/غیرفعال/منقضی)، `تعداد کانفیگ`، `تاریخ ساخت`، `آخرین اتصال` (آخرین روزِ ثبت‌شدهٔ مصرف)، `UUID` و `پروتکل‌ها`. هیچ عدد ساختگی وجود ندارد. |
| 🧩 **Configs Tab** | فهرست تمام URIهای واقعی تولیدشده برای همان کاربر با بج پروتکل (VLESS/Trojan)، دکمهٔ کپی و QR برای هر کانفیگ + دکمه‌های کپی سریع لینک فرمت‌ها: **Clash / Sing-box / V2Ray / Base64**. |
| 🤝 **VPN Client Negotiation** | همان لینک برای اپ‌های VPN و ابزارهای CLI (v2rayN/xray/sing-box/clash/mihomo/shadowrocket/streisand/nekoray/hiddify/happ/curl/wget/okhttp/go-http-client/...) یا با پارامتر صریح (`?flag=clash`، `?format=clash`، `?raw=1`، `?flag=singbox`، `?flag=vjson`، ...) **دقیقاً همان خروجی دست‌نخوردهٔ Nahan** را برمی‌گرداند و هدر `Subscription-Userinfo` هم با مصرف واقعی کاربر ست می‌شود. |
| 🛡️ **Error 1101 Hardening** | جزئیات در بخش «مقاوم‌سازی Error 1101» پایین‌تر. |
| 🤖 **Telegram bot optional** | ربات تلگرام مثل قبل کاملاً اختیاری است؛ بدون تنظیم توکن هم همه‌چیز بدون خطا کار می‌کند. |

---

## 🚀 دیپلوی سریع (فارسی)

### روش A — دیپلوی ۱ کلیکی در مرورگر (`index.html`)

1. فایل‌های ریپو را روی یک آدرس HTTPS سرو کن (مثلاً همین صفحهٔ ریشهٔ ورکر یا در پوشهٔ ریپو `python3 -m http.server 8000` و بعد `http://localhost:8000/index.html`).
2. در صفحهٔ **`index.html`** وارد کن:
   - **Cloudflare Account ID**
   - **Cloudflare API Token** با دسترسی‌های **Workers:Edit** و **D1:Edit** (از داشبورد کلودفلر → My Profile → API Tokens)
3. روی **Deploy to Cloudflare** بزن. دیپلوی‌ر به‌صورت خودکار:
   - دیتابیس D1 با نام `reza-panel-db` را پیدا/می‌سازد و به‌صورت `IOT_DB` به ورکر متصل می‌کند.
   - همهٔ ماژول‌های ES را از گراف `import` (شامل `src/rezaPortal.js` و `src/portalAssets.js`) با مسیر نسبی دقیق آپلود می‌کند؛ اگر API آپلود چندماژولی را نپذیرفت، به‌صورت خودکار بستهٔ تک‌فایلی `worker.bundle.js` را آپلود می‌کند.
   - `compatibility_date = "2024-09-23"` و `compatibility_flags = ["nodejs_compat"]` را ست می‌کند (لازم برای `cloudflare:sockets`).
   - ساب‌دامین `workers.dev` را فعال می‌کند.
4. آدرس‌های خروجی:
   - داشبورد: `https://<worker-name>.workers.dev/sync/dash` (کلید پیش‌فرض: `admin` — فوراً عوضش کن)
   - لینک اشتراک: `https://<worker-name>.workers.dev/sync?sub=<USERNAME>`

> نکته: اولین بار که لینک اشتراک را در مرورگر باز کنی، پنل اشتراک REZA PANEL را می‌بینی؛ همان لینک را در اپ VPN وارد کنی، کانفیگ‌ها را می‌گیری.

### روش B — GitHub / Wrangler CLI

```bash
npm install
npx wrangler login

# ساخت دیتابیس D1 (یا استفاده از دیتابیس موجود)
npx wrangler d1 create reza-panel-db
# مقدار database_id را در wrangler.toml قرار بده

npm run deploy
```

یا از طریق GitHub Actions: سکرت‌های `CLOUDFLARE_API_TOKEN` و `CLOUDFLARE_ACCOUNT_ID` (و اختیاری `D1_DATABASE_ID`) را در ریپو تنظیم کن؛ ورک‌فلوهای آمادهٔ `deploy.yml` / `encode.yml` در ریپوی upstream یعنی [itsyebekhe/nahan](https://github.com/itsyebekhe/nahan/tree/main/.github/workflows) قرار دارند و می‌توانی آن‌ها را در تب Actions → New workflow یا با کپی در مسیر `.github/workflows/` اضافه کنی.

> نکته: پوشهٔ `.github/workflows/` عمداً در این ریپو نیست چون توکن GitHubِ متصل به Pickle اجازهٔ ساخت/تغییر فایل‌های workflow را ندارد؛ دیپلوی ۱ کلیکی (`index.html`) و Wrangler بدون آن کار می‌کنند.

### ساخت مجدد فایل‌ها (برای توسعه)

```bash
python3 scripts/gen_portal_assets.py     # ساخت src/portalAssets.js از قالب‌های scripts/portal_src/
npm run bundle                            # ساخت worker.bundle.js (تک‌فایلی برای دیپلوی ۱ کلیکی)
npm test                                  # تست کامل ورکر با D1 شبیه‌سازی‌شده (بدون نیاز به کلودفلر)
```

---

## 🚀 Quick Start (English)

### Option A — 1-Click Browser Deployer (`index.html`)

1. Serve the repo over HTTPS (or locally with `python3 -m http.server 8000` and open `http://localhost:8000/index.html`).
2. Enter your **Cloudflare Account ID** and **API Token** with **Workers:Edit** + **D1:Edit** permissions.
3. Click **Deploy to Cloudflare**. The deployer automatically creates/finds the D1 database `reza-panel-db`, binds it as `IOT_DB`, uploads every imported ES module (including `src/rezaPortal.js` and `src/portalAssets.js`) using the exact relative module paths (with a bundled `worker.bundle.js` fallback), sets `compatibility_date = "2024-09-23"` and `compatibility_flags = ["nodejs_compat"]`, and enables the `workers.dev` subdomain.
4. Open `https://<worker-name>.workers.dev/sync/dash` (default login key: `admin` — change it immediately) and share `https://<worker-name>.workers.dev/sync?sub=<USERNAME>`.

### Option B — GitHub / Wrangler CLI

```bash
npm install
npx wrangler login
npx wrangler d1 create reza-panel-db   # put the database_id into wrangler.toml
npm run deploy
```

---

## 🔗 Routes & Formats

| Route | Description |
|---|---|
| `GET /sync?sub=<username>` | **Browser** (`Accept: text/html`, non-VPN UA, no format param) → Reza Panel HTML portal. **VPN client / CLI** → Nahan's untouched base64 URI subscription + `Subscription-Userinfo` header. |
| `GET /sync?sub=<username>&flag=clash` (or `&format=clash`) | Clash Meta / Mihomo YAML |
| `GET /sync?sub=<username>&flag=singbox` | Sing-box JSON |
| `GET /sync?sub=<username>&flag=vjson` (or `&format=v2ray`) | V2Ray / Xray JSON |
| `GET /sync?sub=<username>&raw=1` (or `&flag=raw`) | Plain URI list (not base64) |
| `GET /sync?sub=<username>&flag=json` | Metadata JSON (legacy keys + real portal fields) |
| `GET /sync/dash` | Admin web dashboard (Reza Panel branding) |
| `GET /` | Portal / 1-click deployer page |

The portal link itself (`/sync?sub=<username>`) also works as the import URL in clients such as v2rayNG, Hiddify, Sing-box, Clash and Streisand.

---

## 🛡️ Error 1101 Hardening (مقاوم‌سازی خطای 1101 کلودفلر)

Cloudflare **Error 1101** means "Worker threw an uncaught exception". This repo is hardened so that cannot happen from the common causes:

1. **Top-level `try/catch` in `fetch()` and `scheduled()`** — any unexpected exception is caught and rendered as a clean styled **500** diagnostic page (or JSON for `/api/*`), without leaking secrets (long token-like strings are stripped). `fetch()` never throws.
2. **Safe D1 (`IOT_DB`) handling & auto-init** — `d1Init()` runs `CREATE TABLE IF NOT EXISTS kv_store (...)` inside a guarded block (never throws even if `prepare` throws). All D1 reads/writes are wrapped; corrupted `sys_config` JSON falls back to defaults.
3. **Missing `IOT_DB` binding** — instead of crashing, browsers get a styled **bilingual (FA/EN) setup guide** explaining how to bind `IOT_DB` or redeploy via `index.html`; machine clients get a clean `503` text response.
4. **`nodejs_compat` + valid `compatibility_date`** — set explicitly in both `wrangler.toml` and the 1-click deployer metadata (`2024-09-23`, `["nodejs_compat"]`).
5. **Complete module upload** — the deployer recursively parses `import ... from "./..."` starting at `worker.js` and uploads every referenced module (including `src/rezaPortal.js` + `src/portalAssets.js` + `src/portalHtml.js`) under the exact resolved relative path, with a single-file `worker.bundle.js` fallback.
6. **Defensive portal renderer** — `renderRezaPortal()` and `computePortalUserModel()` guard every field (`user`, `createdAt`, `expiresAt`, `configCount`, `protocols`, missing/odd values), and the client JS falls back from `Intl.DateTimeFormat('fa-IR-u-ca-persian')` to standard formatting if `Intl` is unavailable.
7. **Verified by mock tests** — `npm test` runs the worker in Node with both a mocked D1 and a **missing/broken** `IOT_DB`, asserting zero uncaught exceptions (52 checks).

---

## 📁 Repository layout

- `worker.js` — entry point (router, subscription negotiation, portal renderer, error handler)
- `src/config.js` — defaults, brand constants, byte math
- `src/db.js` — D1 layer (hardened `d1Init`, safe reads/writes)
- `src/tunnel.js`, `src/relays.js`, `src/crypto.js` — Nahan proxy engine (intact)
- `src/subs/transformers.js`, `src/subs/generators.js`, `src/subs/geo.js` — subscription generators (intact + `buildUriProfileEntries`)
- `src/api.js` — admin REST API
- `src/telegram/*` — optional Telegram bot
- `src/rezaPortal.js` — Reza Panel portal server logic (real D1 model, notice/setup/error pages)
- `src/portalAssets.js` — generated self-contained portal assets (CSS, HTML, JS, QR, embedded WOFF2 fonts)
- `scripts/portal_src/*` — editable portal templates/CSS/JS
- `scripts/gen_portal_assets.py` — regenerates `src/portalAssets.js`
- `index.html` — 1-click Cloudflare deployer (Reza Panel branded)
- `dashboard.html` — admin dashboard (Reza Panel branded)
- `subscription.html` — standalone static preview of the subscription portal (demo data)
- `worker.bundle.js` — single-file bundle used by the 1-click deployer fallback
- `tests/portal-check.mjs` — offline Node verification suite

---

## 📄 License & Attribution

Distributed under the **MIT License** (see `LICENSE`).

Based on [**itsyebekhe/nahan**](https://github.com/itsyebekhe/nahan) ("Project Nahan" gateway) — all core engine logic, D1 accounting, subscription generators and UI foundations are credited to its original author under the MIT License. Reza Panel customizations (branding, custom bilingual dark/light subscription portal, portal-backed real D1 stats, Error 1101 hardening, deployer module uploader) are added on top.

Telegram channel: [t.me/Reza_S86](https://t.me/Reza_S86)
