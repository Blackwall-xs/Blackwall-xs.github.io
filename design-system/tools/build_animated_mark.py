#!/usr/bin/env python3
"""Build blackwall-logo-animated.svg from blackwall-logo.svg.

The loop is a triangle-by-triangle disassembly and reconstruction of the
iceberg: each facet detaches outward (tip shards rise/out, red body shards
drift down/out), fades, then flies back and settles, staggered from the tip
down to the base. Pure SVG/CSS, no scripts; stops under
prefers-reduced-motion.
"""
import math
import random
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "logos" / "blackwall-logo.svg"
OUT = ROOT / "assets" / "logos" / "blackwall-logo-animated.svg"

s = SRC.read_text(encoding="utf-8")
orig_defs = s[s.index("<defs>"): s.index("</defs>") + len("</defs>")]

# Extract the two facet groups and the waterline.
def group(group_id):
    m = re.search(rf'<g id="{group_id}"[^>]*>(.*?)</g>', s, re.S)
    open_tag = re.search(rf'<g id="{group_id}"[^>]*>', s, re.S).group(0)
    return open_tag, m.group(1)

bottom_open, bottom_inner = group("iceberg-bottom")
tip_open, tip_inner = group("iceberg-tip")

POLY = re.compile(r"<polygon\s+points=\"([^\"]+)\"[^>]*?/>", re.S)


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
    # cascade from the tip down: sort by y then x inside each group
    items.sort(key=lambda t: (round(t[2] / 14), t[1]))
    for raw, cx, cy in items:
        idx = start_idx + len(out)
        vx = cx - 256.0
        vy = cy - 235.0
        norm = math.hypot(vx, vy) or 1.0
        ux, uy = vx / norm, vy / norm
        jitter = rng.uniform(-1, 1)
        # tip shards fly up/out, red lower-body shards fall down/out
        if kind == "tip":
            dx = ux * rng.uniform(34, 58) + jitter * 10
            dy = uy * rng.uniform(24, 44) - rng.uniform(18, 30)
            rot = rng.choice([-1, 1]) * rng.uniform(28, 70)
            sc = rng.uniform(0.70, 0.86)
            d = (idx / 50.0) * 1.5
        else:
            dx = ux * rng.uniform(38, 66) + jitter * 12
            dy = uy * rng.uniform(26, 44) + rng.uniform(24, 46)
            rot = rng.choice([-1, 1]) * rng.uniform(24, 62)
            sc = rng.uniform(0.72, 0.88)
            d = (idx / 50.0) * 1.5
        dx2 = dx * 1.10
        dy2 = dy * 1.08
        style = (
            f"--dx:{dx:.1f}px;--dy:{dy:.1f}px;--dx2:{dx2:.1f}px;--dy2:{dy2:.1f}px;"
            f"--rot:{rot:.1f}deg;--rot2:{rot * 1.12:.1f}deg;--sc:{sc:.3f};--d:{d:.2f}s"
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
      animation: bwPiece 8.2s cubic-bezier(0.45, 0.05, 0.3, 1) infinite;
      animation-delay: var(--d);
      will-change: transform, opacity;
    }
    @keyframes bwPiece {
      0%, 8% {
        transform: translate(0px, 0px) rotate(0deg) scale(1);
        opacity: 1;
      }
      36% {
        transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(var(--sc));
        opacity: 0.32;
      }
      46% {
        transform: translate(var(--dx2), var(--dy2)) rotate(var(--rot2)) scale(var(--sc));
        opacity: 0.22;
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
    'role="img" aria-labelledby="bw-iceberg-title bw-iceberg-desc">\n'
    '  <title id="bw-iceberg-title">Blackwall iceberg symbol</title>\n'
    '  <desc id="bw-iceberg-desc">An animated iceberg with a white tip and a glowing red lower body; its triangular facets break apart and reassemble in a loop.</desc>\n'
    + style
    + "\n  "
    + orig_defs
    + "\n  "
    + tip_open
    + "\n    "
    + "\n    ".join(tip_polys)
    + "\n  </g>\n  "
    + bottom_open
    + "\n    "
    + "\n    ".join(bottom_polys)
    + "\n  </g>"
    + "\n</svg>\n"
)
OUT.write_text(out, encoding="utf-8", newline="\n")
print(f"wrote {OUT.name} {len(out)} bytes, facets={len(tip_polys) + len(bottom_polys)}")
