#!/usr/bin/env python3
"""Builds src/portalAssets.js from the editable template files in scripts/portal_src/.

Run from the repository root:
    python3 scripts/gen_portal_assets.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "scripts", "portal_src")
OUT = os.path.join(ROOT, "src", "portalAssets.js")


def read(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as f:
        return f.read()


def js_string(value):
    # JSON is a valid JS string literal. Escape U+2028/U+2029 too.
    return (
        json.dumps(value, ensure_ascii=False)
        .replace("\u2028", "\\u2028")
        .replace("\u2029", "\\u2029")
    )


def main():
    items = {
        "REZA_FONT_AR": read("font_ar.b64").strip(),
        "REZA_FONT_LAT": read("font_lat.b64").strip(),
        "REZA_PORTAL_CSS": read("portal.css"),
        "REZA_PORTAL_HTML": read("portal.html"),
        "REZA_PORTAL_JS": read("portal.js"),
        "REZA_QR_JS": read("qrcode.min.js"),
        "REZA_NOTICE_HTML": read("notice.html"),
    }
    lines = [
        "/*",
        " * Reza Panel - Embedded Subscription Portal assets (auto-generated).",
        " * Source templates live in scripts/portal_src/. Regenerate with:",
        " *   python3 scripts/gen_portal_assets.py",
        " *",
        " * Self-contained: fonts are embedded as base64 WOFF2 so the portal works",
        " * offline and behind firewalls with zero external CDN requests.",
        " */",
        "",
    ]
    for key, value in items.items():
        lines.append("export const %s = %s;" % (key, js_string(value)))
        lines.append("")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    size = os.path.getsize(OUT)
    print("Wrote %s (%d bytes)" % (OUT, size))


if __name__ == "__main__":
    main()
