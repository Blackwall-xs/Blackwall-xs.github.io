#!/usr/bin/env python3
"""Build blackwall-icon-animated.svg from blackwall-icon.svg.

Same triangle-by-triangle break-apart and reassemble loop as the hero mark,
scaled for the tiled monogram: every facet detaches, fades, and snaps back,
staggered from the tip down. Pure SVG/CSS; stops under prefers-reduced-motion.
"""
import math
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "icons" / "blackwall-icon.svg"
OUT = ROOT / "assets" / "icons" / "blackwall-icon-animated.svg"

s = SRC.read_text(encoding="utf-8")
orig_defs = s[s.index("<defs>"): s.index("</defs>") + len("</defs>")]

POLY = re.compile(r"<polygon\s+points=\"([^\"]+)\"[^>]*?/>", re.S)


def group(group_id):
    m = re.search(rf'<g id="{group_id}"[^>]*>(.*?)</g>', s, re.S)
    open_tag = re.search(rf'<g id="{group_id}"[^>]*>', s, re.S).group(0)
    return open_tag, m.group(1)


bottom_open, bottom_inner = group("iceberg-bottom")
tip_open, tip_inner = group("iceberg-tip")


def centroid(points):
    nums = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", points)]
    xs = nums[0::2]
    ys = nums[1::2]
    return sum(xs) / len(xs), sum(ys) / len(ys)


def facets(inner, kind, start_idx, rng):
    out = []
    items = []
    for m in POLY.finditer(inner):
        cx, cy = centroid(m.group(1))
        items.append((m.group(0), cx, cy))
    items.sort(key=lambda t: (round(t[2] / 14), t[1]))
    for raw, cx, cy in items:
        idx = start_idx + len(out)
        vx = cx - 256.0
        vy = cy - 235.0
        norm = math.hypot(vx, vy) or 1.0
        ux, uy = vx / norm, vy / norm
        if kind == "tip":
            dx = ux * rng.uniform(24, 40)
            dy = uy * rng.uniform(16, 28) - rng.uniform(12, 22)
            rot = rng.choice([-1, 1]) * rng.uniform(24, 56)
            sc = rng.uniform(0.72, 0.88)
        else:
            dx = ux * rng.uniform(26, 44)
            dy = uy * rng.uniform(18, 30) + rng.uniform(16, 30)
            rot = rng.choice([-1, 1]) * rng.uniform(22, 52)
            sc = rng.uniform(0.74, 0.9)
        d = (idx / 50.0) * 1.05
        dx2 = dx * 1.08
        dy2 = dy * 1.06
        style = (
            f"--dx:{dx:.1f}px;--dy:{dy:.1f}px;--dx2:{dx2:.1f}px;--dy2:{dy2:.1f}px;"
            f"--rot:{rot:.1f}deg;--rot2:{rot * 1.1:.1f}deg;--sc:{sc:.3f};--d:{d:.2f}s"
        )
        out.append(raw[:-2].rstrip() + f' class="bw-frag" style="{style}" />')
    return out


rng = random.Random(421)
tip_polys = facets(tip_inner, "tip", 0, rng)
bottom_polys = facets(bottom_inner, "bottom", len(tip_polys), rng)

style = """
  <style>
    .bw-frag {
      transform-box: fill-box;
      transform-origin: center;
      animation: bwIconPiece 7.4s cubic-bezier(0.45, 0.05, 0.3, 1) infinite;
      animation-delay: var(--d);
      will-change: transform, opacity;
    }
    @keyframes bwIconPiece {
      0%, 8% {
        transform: translate(0px, 0px) rotate(0deg) scale(1);
        opacity: 1;
      }
      36% {
        transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(var(--sc));
        opacity: 0.34;
      }
      46% {
        transform: translate(var(--dx2), var(--dy2)) rotate(var(--rot2)) scale(var(--sc));
        opacity: 0.24;
      }
      72%, 100% {
        transform: translate(0px, 0px) rotate(0deg) scale(1);
        opacity: 1;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bw-frag { animation: none; }
    }
  </style>
"""

out = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" '
    'role="img" aria-label="Blackwall iceberg symbol">\n'
    + style
    + """
  <defs>
    <radialGradient id="bwIconHaloGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FF1F29" stop-opacity="0.5" />
      <stop offset="55%" stop-color="#E50914" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#080808" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect x="4" y="4" width="504" height="504" rx="72" fill="#080808" />
  <ellipse cx="256" cy="258" rx="168" ry="160" fill="url(#bwIconHaloGrad)" />
  <rect x="10" y="10" width="492" height="492" rx="66" fill="none" stroke="#E50914" stroke-width="8" opacity="0.85" />
  <g transform="translate(38 38) scale(0.852)">
    """
    + orig_defs
    + "\n    "
    + tip_open
    + "\n      "
    + "\n      ".join(tip_polys)
    + "\n    </g>\n    "
    + bottom_open
    + "\n      "
    + "\n      ".join(bottom_polys)
    + "\n    </g>\n  </g>\n</svg>\n"
)
OUT.write_text(out, encoding="utf-8", newline="\n")
print(f"wrote {OUT.name} {len(out)} bytes, facets={len(tip_polys) + len(bottom_polys)}")
