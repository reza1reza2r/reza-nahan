/*
 * Generates the static subscription.html preview (demo data) from src/rezaPortal.js.
 * The Worker itself renders the portal dynamically per user from D1; this file is only
 * a standalone preview that ships in the repo. Run: node scripts/gen_subscription_demo.mjs
 */
import { build } from "esbuild";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const work = await mkdtemp(path.join(tmpdir(), "reza-demo-"));
const out = path.join(work, "portal.mjs");
await build({
    absWorkingDir: ROOT,
    entryPoints: [path.join(ROOT, "src", "rezaPortal.js")],
    bundle: true,
    format: "esm",
    target: "es2022",
    outfile: out,
    external: ["node:*", "cloudflare:*"],
    logLevel: "silent",
});
const mod = await import(pathToFileURL(out).href);

const GB = 1073741824;
const demoConfigs = [
    { name: "🇩🇪 Germany · WS-TLS 1", proto: "VLESS", protoKey: "vless", label: "🇩🇪 Germany · 104.21.32.1:443", uri: "vless://6a2b2714-1111-4222-8333-000000000634@104.21.32.1:443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#Germany" },
    { name: "🇩🇪 Germany · WS-TLS 2", proto: "VLESS", protoKey: "vless", label: "🇩🇪 Germany · 172.67.12.4:443", uri: "vless://6a2b2714-1111-4222-8333-000000000635@172.67.12.4:443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#Germany-2" },
    { name: "🇳🇱 Netherlands · Trojan", proto: "Trojan", protoKey: "trojan", label: "🇳🇱 Netherlands · 104.21.44.9:443", uri: "trojan://6a2b2714-1111-4222-8333-000000000634@104.21.44.9:443?security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#Netherlands" },
    { name: "🇺🇸 United States · WS-TLS", proto: "VLESS", protoKey: "vless", label: "🇺🇸 United States · 104.21.66.7:443", uri: "vless://6a2b2714-1111-4222-8333-000000000636@104.21.66.7:443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#USA" },
    { name: "🇺🇸 United States · Trojan", proto: "Trojan", protoKey: "trojan", label: "🇺🇸 United States · 172.67.77.5:443", uri: "trojan://6a2b2714-1111-4222-8333-000000000634@172.67.77.5:443?security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#USA-Trojan" },
    { name: "🇬🇧 United Kingdom · WS-TLS", proto: "VLESS", protoKey: "vless", label: "🇬🇧 United Kingdom · 104.21.88.3:443", uri: "vless://6a2b2714-1111-4222-8333-000000000637@104.21.88.3:443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#UK" },
    { name: "🇫🇷 France · WS-TLS", proto: "VLESS", protoKey: "vless", label: "🇫🇷 France · 104.21.99.1:8443", uri: "vless://6a2b2714-1111-4222-8333-000000000638@104.21.99.1:8443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#France" },
    { name: "🇫🇮 Finland · Trojan", proto: "Trojan", protoKey: "trojan", label: "🇫🇮 Finland · 172.67.10.8:443", uri: "trojan://6a2b2714-1111-4222-8333-000000000634@172.67.10.8:443?security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#Finland" },
    { name: "🇬🇷 Greece · WS-TLS", proto: "VLESS", protoKey: "vless", label: "🇬🇷 Greece · 104.21.12.12:443", uri: "vless://6a2b2714-1111-4222-8333-000000000639@104.21.12.12:443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#Greece" },
    { name: "🇹🇷 Turkey · WS-TLS", proto: "VLESS", protoKey: "vless", label: "🇹🇷 Turkey · 104.21.14.10:443", uri: "vless://6a2b2714-1111-4222-8333-000000000640@104.21.14.10:443?encryption=none&security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#Turkey" },
    { name: "🇦🇪 UAE · Trojan", proto: "Trojan", protoKey: "trojan", label: "🇦🇪 UAE · 172.67.16.14:443", uri: "trojan://6a2b2714-1111-4222-8333-000000000634@172.67.16.14:443?security=tls&sni=reza.workers.dev&type=ws&path=%2Fsync#UAE" },
    { name: "🇮🇷 Iran Direct · WS", proto: "VLESS", protoKey: "vless", label: "🇮🇷 Iran · 104.21.18.16:8080", uri: "vless://6a2b2714-1111-4222-8333-000000000641@104.21.18.16:8080?encryption=none&security=none&sni=reza.workers.dev&type=ws&path=%2Fsync#Iran" },
];

const now = new Date();
const base = "https://reza-panel.workers.dev/sync?sub=reza";
const withFlag = (f) => base + "&flag=" + f;
const demoToday = now.toISOString().split("T")[0];
const model = {
    brand: mod.REZA_BRAND.upper,
    channelUrl: mod.REZA_BRAND.channelUrl,
    subUrl: base,
    formats: { clash: withFlag("clash"), singbox: withFlag("singbox"), v2ray: withFlag("vjson"), base64: base },
    user: {
        name: "reza",
        uuid: "6a2b2714-1111-4222-8333-000000000634",
        status: "active",
        expiresAt: new Date(now.getTime() + 7 * 86400000).toISOString(),
        createdAt: new Date(now.getTime() - 5 * 86400000).toISOString(),
        lastDay: demoToday,
        daysLeft: 7,
        quotaBytes: 20 * GB,
        dailyQuotaBytes: 5 * GB,
        usedBytes: Math.round(420.4 * 1048576),
        usedTodayBytes: Math.round(100 * 1048576),
        remainingBytes: Math.round(20 * GB - 420.4 * 1048576),
        quotaGB: 20,
        dailyQuotaGB: 5,
        disabledReason: "",
        notes: "",
    },
    configs: demoConfigs,
    protocols: mod.buildProtocolSummary(demoConfigs),
};
const html = mod.renderRezaPortal(model);
await writeFile(path.join(ROOT, "subscription.html"), html, "utf-8");
console.log("Wrote subscription.html (" + html.length + " bytes)");
await rm(work, { recursive: true, force: true });
