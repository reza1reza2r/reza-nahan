# Reza Panel (نسخهٔ فارسی)

راهنمای کامل فارسی و انگلیسی در فایل اصلی [`README.md`](README.md) قرار دارد.

خلاصهٔ خیلی کوتاه:

- **دیپلوی ۱ کلیکی:** صفحهٔ `index.html` را باز کن، Cloudflare Account ID و API Token (با دسترسی Workers:Edit و D1:Edit) را وارد کن و Deploy بزن؛ دیتابیس D1 (`reza-panel-db`) و اتصال `IOT_DB` را خودکار می‌سازد.
- **دیپلوی با Wrangler:** `npm install` → `npx wrangler login` → `npx wrangler d1 create reza-panel-db` → قرار دادن `database_id` در `wrangler.toml` → `npm run deploy`.
- **لینک اشتراک:** `https://<worker>.workers.dev/sync?sub=<USERNAME>` — در مرورگر پنل اختصاصی REZA PANEL (تم تیره/روشن + FA/EN + آمار واقعی D1) و در اپ VPN کانفیگ‌های دست‌نخوردهٔ Nahan را می‌دهد.
- **کانال تلگرام:** [t.me/Reza_S86](https://t.me/Reza_S86)
- **لایسنس:** MIT — بر پایهٔ [itsyebekhe/nahan](https://github.com/itsyebekhe/nahan)
