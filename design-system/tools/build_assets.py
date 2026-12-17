#!/usr/bin/env python3
"""Derive the BLACKWALL brand raster/icon set from the source logos.

Source files (assets/originals):
  blackwall.jpeg - primary wordmark (square)
  bw.jpeg        - connected BW monogram (square)
  iceberg.jpeg   - alternate iceberg mark (square)

Outputs:
  assets/logos/*       web and print derivatives
  assets/icons/*       favicon SVG/PNG, apple touch icon, blackwall-icon.ico
  assets/social/*      og-blackwall-1200x630.jpg
  assets/manifest.json machine-readable list of the assets

Optional:
  --public-dir DIR     copy favicon.svg, apple-touch-icon.png and
                       og-blackwall-1200x630.jpg into a site's static folder

Requires Python 3 with Pillow. Run from the design-system folder:
  python tools/build_assets.py --public-dir public
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import shutil
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS = ROOT / "assets" / "originals"
LOGOS = ROOT / "assets" / "logos"
ICONS = ROOT / "assets" / "icons"
SOCIAL = ROOT / "assets" / "social"

ACCENT = (229, 9, 20)
WARM = (255, 31, 41)
CYAN = (34, 211, 238)
MAGENTA = (232, 121, 249)
BG = (8, 8, 8)


def load(name: str) -> Image.Image:
    return Image.open(ORIGINALS / f"{name}.jpeg").convert("RGB")


def save_webp(im: Image.Image, path: Path, size: int, quality: int = 90) -> None:
    out = im.resize((size, size), Image.LANCZOS)
    out.save(path, "WEBP", quality=quality, method=6)
    print(f"{path.relative_to(ROOT)} {out.size} {path.stat().st_size} B")


def save_jpg(im: Image.Image, path: Path, size, quality: int = 88) -> None:
    out = im.resize(size, Image.LANCZOS) if isinstance(size, tuple) else im.resize((size, size), Image.LANCZOS)
    out.save(path, "JPEG", quality=quality, optimize=True, progressive=True)
    print(f"{path.relative_to(ROOT)} {out.size} {path.stat().st_size} B")


def center_crop(im: Image.Image, box: int) -> Image.Image:
    w, h = im.size
    x = (w - box) // 2
    y = (h - box) // 2
    return im.crop((x, y, x + box, y + box))


def make_social(blackwall: Image.Image) -> None:
    w, h = 1200, 630
    card = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(card)
    # thin frame and corner brackets
    d.rectangle((28, 28, w - 29, h - 29), outline=(43, 43, 47), width=2)
    d.line((28, 28, 96, 28), fill=CYAN, width=4)
    d.line((28, 28, 28, 96), fill=CYAN, width=4)
    d.line((w - 29, h - 29, w - 97, h - 29), fill=MAGENTA, width=4)
    d.line((w - 29, h - 29, w - 29, h - 97), fill=MAGENTA, width=4)
    logo = blackwall.resize((510, 510), Image.LANCZOS)
    card.paste(logo, ((w - 510) // 2, (h - 510) // 2))
    # small red tick marks above and below the mark
    d.line((w // 2 - 46, 44, w // 2 + 46, 44), fill=WARM, width=3)
    d.line((w // 2 - 46, h - 45, w // 2 + 46, h - 45), fill=WARM, width=3)
    path = SOCIAL / "og-blackwall-1200x630.jpg"
    card.save(path, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"{path.relative_to(ROOT)} {card.size} {path.stat().st_size} B")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--public-dir", default=None)
    ns = ap.parse_args()

    for d in (LOGOS, ICONS, SOCIAL):
        d.mkdir(parents=True, exist_ok=True)

    blackwall = load("blackwall")
    bw = load("bw")
    iceberg = load("iceberg")

    # Full-square logos, 1024 and 512 web derivatives with JPEG fallbacks.
    save_webp(blackwall, LOGOS / "blackwall-logo-1024.webp", 1024)
    save_webp(blackwall, LOGOS / "blackwall-logo-512.webp", 512)
    save_jpg(blackwall, LOGOS / "blackwall-logo-1024.jpg", 1024)
    save_webp(bw, LOGOS / "bw-logo-512.webp", 512)
    save_webp(bw, LOGOS / "bw-logo-256.webp", 256)
    save_jpg(bw, LOGOS / "bw-logo-512.jpg", 512)
    save_webp(iceberg, LOGOS / "iceberg-logo-1024.webp", 1024)
    save_webp(iceberg, LOGOS / "iceberg-logo-512.webp", 512)
    save_jpg(iceberg, LOGOS / "iceberg-logo-1024.jpg", 1024)

    # Tight central mark for small UI slots and favicons (drops the outer frame).
    bw_mark = center_crop(bw, 1580)
    save_webp(bw_mark, LOGOS / "bw-mark-256.webp", 256)
    save_webp(bw_mark, LOGOS / "bw-mark-128.webp", 128)
    icon_svg = ICONS / "blackwall-icon.svg"
    if icon_svg.exists():
        import shutil as _sh
        _sh.copyfile(icon_svg, ICONS / "favicon.svg")
        print("assets/icons/favicon.svg copied from blackwall-icon.svg")
    make_social(blackwall)

    icon512 = ICONS / "icon-512.png"
    if icon512.exists():
        ico_im = Image.open(icon512).convert("RGBA")
        ico_im.save(ICONS / "blackwall-icon.ico", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
        print(f"assets/icons/blackwall-icon.ico {(ICONS / 'blackwall-icon.ico').stat().st_size} B")

    manifest = {
        "version": "1.3.0",
        "updated": "2026-12-17",
        "colors": {
            "background": "#080808",
            "accent": "#e50914",
            "warm": "#ff1f29",
            "text": "#f2f2f7",
        },
        "originals": [
            {"name": "blackwall", "path": "assets/originals/blackwall.jpeg", "pixels": [2048, 2048], "role": "primary wordmark logo"},
            {"name": "bw", "path": "assets/originals/bw.jpeg", "pixels": [2048, 2048], "role": "alternate connected BW monogram"},
            {"name": "iceberg", "path": "assets/originals/iceberg.jpeg", "pixels": [2048, 2048], "role": "alternate iceberg mark"},
        ],
        "logos": [
            {"path": "assets/logos/blackwall-logo-1024.webp", "pixels": [1024, 1024], "use": "hero, banners, large cards"},
            {"path": "assets/logos/blackwall-logo-512.webp", "pixels": [512, 512], "use": "medium cards"},
            {"path": "assets/logos/blackwall-logo-1024.jpg", "pixels": [1024, 1024], "use": "JPEG fallback"},
            {"path": "assets/logos/bw-logo-512.webp", "pixels": [512, 512], "use": "alternate monogram, launcher tile"},
            {"path": "assets/logos/bw-logo-256.webp", "pixels": [256, 256], "use": "alternate monogram, small icon"},
            {"path": "assets/logos/bw-logo-512.jpg", "pixels": [512, 512], "use": "JPEG fallback"},
            {"path": "assets/logos/bw-mark-256.webp", "pixels": [256, 256], "use": "tight alternate monogram for small UI and docs"},
            {"path": "assets/logos/bw-mark-128.webp", "pixels": [128, 128], "use": "tight monogram small"},
            {"path": "assets/logos/iceberg-logo-1024.webp", "pixels": [1024, 1024], "use": "alternate iceberg mark, large"},
            {"path": "assets/logos/iceberg-logo-512.webp", "pixels": [512, 512], "use": "alternate iceberg mark, medium"},
            {"path": "assets/logos/iceberg-logo-1024.jpg", "pixels": [1024, 1024], "use": "JPEG fallback"},
        ],
        "vector": [
            {"name": "blackwall-logo", "path": "assets/logos/blackwall-logo.svg", "role": "official vector mark supplied by the owner; transparent background"},
            {"name": "blackwall-icon", "path": "assets/icons/blackwall-icon.svg", "role": "tiled vector icon on #080808 for launcher, window icon, favicon and app tiles"},
        ],
        "icons": [
            {"path": "assets/icons/favicon.svg", "use": "site favicon and browser tab icon (tiled vector, no text/fonts)"},
            {"path": "assets/icons/blackwall-icon.ico", "pixels": [16, 24, 32, 48, 64, 128, 256], "use": "Windows executable, launcher and window icon"},
            {"path": "assets/icons/favicon-32.png", "pixels": [32, 32], "use": "PNG favicon"},
            {"path": "assets/icons/favicon-512.png", "pixels": [512, 512], "use": "PWA/app icon"},
            {"path": "assets/icons/apple-touch-icon.png", "pixels": [180, 180], "use": "apple touch icon"},
            {"path": "assets/icons/icon-256.png", "pixels": [256, 256], "use": "launcher window/header icon"},
            {"path": "assets/icons/icon-512.png", "pixels": [512, 512], "use": "high-DPI launcher and store tile"},
        ],
        "social": [
            {"path": "assets/social/og-blackwall-1200x630.jpg", "pixels": [1200, 630], "use": "Open Graph / Twitter card"},
        ],
        "rules": [
            "Use the square source logos on a near-black (#080808) surface; do not recolour the mark.",
            "Keep at least 8% clear space around the logo; never stretch or crop the outer frame.",
            "Use bw mark at 64px or smaller (header, favicon, task bar); use the full blackwall or iceberg logo above 128px.",
            "Do not put the mark on light or busy backgrounds; if a light surface is required, place it inside a #080808 tile.",
        ],
    }
    (ROOT / "assets" / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("assets/manifest.json written")

    if ns.public_dir:
        pub = Path(ns.public_dir)
        pub.mkdir(parents=True, exist_ok=True)
        for src, dst in [
            (ICONS / "favicon.svg", pub / "favicon.svg"),
            (ICONS / "apple-touch-icon.png", pub / "apple-touch-icon.png"),
            (SOCIAL / "og-blackwall-1200x630.jpg", pub / "og-blackwall-1200x630.jpg"),
        ]:
            shutil.copyfile(src, dst)
            print(f"copied {dst}")


if __name__ == "__main__":
    main()
