> Canonical BLACKWALL design system package, version 1.3.0. Single source of
> truth for the tokens, Tailwind preset and brand assets of every Blackwall
> project (site, core docs, launcher, tooling), not only the website.

# BLACKWALL Design System & Style Guide
**Version:** 1.3.0
**Aesthetic:** Industrial security interface: aggressive firewall framing, high contrast, controlled signal effects.

> **Direction change (1.2.0):** the interface is no longer an all-square frame.
> Panels, cards and controls use the rounded corner scale in §4.1. Hard angles
> remain the rule for brackets, chamfer accents and signal markers.
>
> **Brand update (1.3.0):** the new blackwall, BW and iceberg logos and the
> official vector Blackwall icon (`assets/logos/blackwall-logo.svg`) replace the
> old placeholder artwork. Launcher, window, taskbar, favicon and app icons use
> the tiled `assets/icons/blackwall-icon.svg` and its `.ico`/PNG derivatives.

---

## 0. Portable package (use in any Blackwall project)

Everything needed by a project lives in this folder and uses paths relative to
it; nothing here imports from the website source tree.

```
design-system/
  tokens.css                    CSS custom properties (canonical tokens)
  tailwind.preset.cjs           Tailwind preset mirroring the tokens
  tailwind.config.sample.js     example consumer config
  assets/manifest.json          machine-readable list of every asset and rule
  assets/originals/             source JPEGs: blackwall.jpeg, bw.jpeg, iceberg.jpeg
  assets/logos/                 logo derivatives + blackwall-logo.svg (vector mark)
  assets/icons/                 tiled vector icon, blackwall-icon.ico, PNG sizes, favicon
  assets/social/                og-blackwall-1200x630.jpg
  tools/build_assets.py         derives logos, social card and ICO from originals
  tools/build_animated_mark.py  builds the animated hero mark from blackwall-logo.svg
  tools/build_animated_icon.py  builds the animated tiled icon from blackwall-icon.svg
  tools/render_icons.mjs        rasterizes the vector icon with Playwright
```

Consume it in any project:

- **Plain CSS:** `@import "./path/to/design-system/tokens.css";` at the top of
  the project stylesheet. All variables (`--bg`, `--accent`, `--radius`,
  `--status-*`, fonts) are then available.
- **Tailwind:** add the preset in the project's `tailwind.config.js`:
  ```js
  module.exports = {
    content: ['./index.html', './src/**/*.{vue,ts,html}'],
    presets: [require('./path/to/design-system/tailwind.preset.cjs')],
  }
  ```
  The preset is the only place Tailwind's colors, fonts, radii, shadows and
  animations are defined; projects should not copy-paste token values.
- **Assets:** reference or copy files from `design-system/assets/` using the
  rules in §5.1 and the list in `assets/manifest.json`. Keep the folder intact
  when vendoring (copying) the design system into another repository and note
  the source commit, so updates stay traceable.
- The site in this repository is one consumer: `src/styles/base.css` imports
  `tokens.css`, `tailwind.config.js` loads `tailwind.preset.cjs`, and the header,
  hero, favicon and social card use the assets here.
- Regenerate derived assets from a project that has Pillow and Playwright
  installed: `node design-system/tools/render_icons.mjs` then
  `python design-system/tools/build_assets.py --public-dir public`.

---

## 1. Vision & Core Philosophy

The **BLACKWALL** visual identity is built around a digital security barrier: a high-contrast interface that separates a protected network from untrusted traffic, with tight machined containment and no decorative noise.

### Core Principles:
*   **High Contrast & Threat:** The digital environment is dangerous. Use absolute blacks, dark carbon grays, and razor-sharp, glowing crimson-to-neon red accents.
*   **Hard Angles, Controlled Radius:** Containment is rounded, accents are not. Panels, cards, buttons and meters take the radius tokens from §4.1; brackets, chamfers (45-degree cuts) and signal bars stay hard-edged. Radius is structure, never softness for its own sake.
*   **Segmented & Structural:** Leverage brackets, HUD grids, code-scraps, and UI frame indicators to partition information (Segmented Architecture).
*   **Volatile & Digital:** Integrate subtle glitch patterns, scanlines and signal-noise effects to suggest a barrier under constant load.

---

## 2. Color Palette (Security Protocol)

Always prioritize deep blacks to ensure your glowing red and high-contrast digital elements pop, maintaining readability.

| Color Role | HEX Code | CSS Variable | Description |
| :--- | :--- | :--- | :--- |
| **Void Black** | `#080808` | `--bg` | Background / Main Interface backdrop |
| **Carbon** | `#121212` | `--panel` | Elevated containers, terminal cards, sidebars |
| **Dark Gray** | `#1E1E1E` | `--border` | Inactive borders, grid overlay lines, inactive status |
| **Blackwall Red** | `#E50914` | `--accent` | Accent base, primary interactive border, high alert |
| **Alert Red** | `#FF1F29` | `--warm` | Signal glow, active state hover, critical data, text accents |
| **Digital Ash** | `#8E8E93` | `--faint` | Muted descriptions, code inputs, inactive menus |
| **Data White** | `#F2F2F7` | `--text` | High-importance UI, active headers |
| **Signal Cyan** | `#22D3EE` | `--signal-cyan` | Completed states, informational tabs, secondary accents |
| **Signal Amber** | `#FBBF24` | `--signal-amber` | Active/in-progress states, warnings |
| **Signal Magenta** | `#E879F9` | `--signal-magenta` | Blocked states, secondary card accents |
| **Signal Violet** | `#8B5CF6` | `--signal-violet` | Decorative card accents |
| **Signal Green** | `#4ADE80` | `--signal-green` | Passing states, decorative accents |
| **Signal Red** | `#F87171` | `--signal-red` | Failing states, decorative accents |

### 2.1 Semantic Status Colors

Status is data, not decoration. Every state gets its own hue and a text label in the legend.

| State | Token | Hex | Use |
| :--- | :--- | :--- | :--- |
| **Done** | `--status-done` | `#22D3EE` | Completed tasks and finished stages |
| **Active** | `--status-active` | `#FBBF24` | In-progress tasks and the current stage |
| **Blocked** | `--status-blocked` | `#E879F9` | Blocked work |
| **Queued** | `--status-queued` | `#A1A1AA` | Work that has not started |
| **Pass** | `--status-pass` | `#4ADE80` | Passing gates and CI |
| **Fail** | `--status-fail` | `#F87171` | Failing gates and CI |

**Hard rule:** never reuse a hue for two states in the same view. In particular, `done` and `active` must differ in hue, not just in brightness or gradient. Brand red (`--accent`, `--warm`) is for identity and primary calls to action, not a generic status fill; red is reserved for failure and alert.

Implementation rules:

- Tokens live in `tokens.css`; `tailwind.preset.cjs` exposes them as `status.*` and `signal.*`.
- Components use `var(--status-*)` for state and `var(--signal-*)` for non-semantic accents. Do not hardcode state hex values in components.
- Non-semantic decoration (feature cards, FAQ rows, footer links) cycles the signal palette; it must not imply a state.
- Every filled bar or swatch has a legend label. Never rely on colour alone.
- Contrast: status colours must reach **4.5:1** against `--panel` and **3:1** against the bar track; the consuming project's verification checks both ratios (the site's `npm run verify`).
- Adding a state means adding a token, a legend entry, a contrast check and a distinct-colour check in the consuming project's verify step.

### 2.2 Surfaces & Outlines

Cards sit one step above the page and carry an outline that is visible at a glance,
without turning the HUD into a stack of bright boxes.

| Token | Value | Use |
| :--- | :--- | :--- |
| `--panel-card` | `#161618` | Top of the card gradient (cards, stage tiles, metric rows) |
| `--panel-card-2` | `#121213` | Bottom of the card gradient |
| `--panel-border` | `#2B2B2F` | Frame of a panel or card, and the sticky header rule |
| `--border` | `#1E1E1E` | Hairlines inside a surface, grid overlay, gap between adjacent cells |
| `--border-strong` | `#47474D` | Control outlines, inactive status edges, emphasis |
| `--track` | `#26262A` | Meter track behind a progress fill |
| `--inset-highlight` | `rgba(255,255,255,0.05)` | 1px inset top edge on a card, so dark surfaces keep an edge |

A panel uses `--panel-border` plus `--inset-highlight`; a divider inside a panel
stays `--border`. Never use a status hue as a panel outline: status colour belongs
to the data the panel shows.

---

## 3. Typography

Fonts must feel militarized, machine-generated, or industrial. Use only sharp, highly visible typefaces.

### Font Hierarchy:
*   **Display & Headers (Headline H1/H2/H3):** Use Stencil, Industrial block caps, or heavy geometric sans-serif (e.g., *Orbitron*, *Share Tech*, *Teko*, or standard *Impact/Arial Black* if fallback needed).
    *   *Rules:* Always UPPERCASE. Extra letter spacing (`letter-spacing: 0.1em`). Add glitch text shadow or high-intensity borders if using large fonts.
*   **Subheads & Interface Elements (H4/H5/Utility):** All-caps Monospace (e.g., *JetBrains Mono*, *Fira Code*, *Share Tech Mono*).
*   **Body & Standard Code:** Monospace (`Courier New`, `JetBrains Mono`, `Consolas`). Always flat and compact.

### Type scale tokens

Micro-labels were previously set per component (0.62–0.68rem) and read as
inconsistent. Two tokens now cover every uppercase label:

| Token | Value | Use |
| :--- | :--- | :--- |
| `--fs-label` | `0.7rem` | Eyebrows, metric names, state tags |
| `--tracking-label` | `0.14em` | Tracking for the label size above |

Body copy is `16px / 1.78` in the system UI sans stack, with no extra tracking; monospace stays for code and technical labels. Numeric
values (`dd`, `time`, `.mono`) use tabular figures so meters do not shift as a
value changes. Section titles (`h2`) carry a 3px `--accent` wall edge on the
left, so every section opens with the same mark.

---

## 4. UI Layout & HUD Architecture

The interfaces must look like security operations consoles or command terminals. Use grid frameworks and structural frames.

### Border & Corner Treatment (Rounded HUD Framing):

Contained surfaces are rounded. The 1.2.0 direction replaced the square frame with a
small, fixed radius scale, so a panel reads as machined hardware instead of a raw
rectangle. The HUD atmosphere comes from the brackets and signal accents, not from
square corners.

Rules:
*   Take every radius from the tokens below. Do not invent one-off pixel values.
*   Radius is proportional to the surface: badges and chips get the small tokens,
    cards and buttons the default, page-scale panels the large one.
*   Keep the framing readable: a rounded panel still uses corner brackets and a
    1px `--border` / `--border-strong` outline.
*   Corner brackets sit *inside* the rounded frame (offset a few pixels) and take a
    small radius of their own, so they read as reticles rather than cutting the curve.
*   Meters, progress fills and dots are fully pill-shaped; legend swatches and gate
    ids stay near-square so a value still reads as a hard marker.
*   Never round a full-bleed section edge, a hairline divider or a status bar edge
    that has to line up with the grid.
*   Still available for accent work on hover or interaction, where a chamfer reads
    better than a radius:
    ```css
    clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
    ```

### 4.1 Radius Tokens

| Token | Value | Use |
| :--- | :--- | :--- |
| `--radius-xs` | `4px` | Gate ids, legend swatches, number badges |
| `--radius-sm` | `10px` | Buttons, chips of chrome, tabs, gate/track rows, code blocks |
| `--radius` | `16px` | Cards, panels, terminal frames, tab strip |
| `--radius-lg` | `24px` | Page-scale panels: status summary, content panel, contribute band |
| `--radius-pill` | `999px` | Pills, meta chips, status labels, progress meters, dots |

Tokens live in `tokens.css`; `tailwind.preset.cjs` exposes the same scale as
`rounded-xs` / `rounded-sm` / `rounded` / `rounded-md` / `rounded-lg` / `rounded-pill`.
Prefer the token over a literal in component CSS:

```css
.card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
```

### Modular UI Grids:
Build with heavy modular layouts using UI scanning crosshairs (`+`), structural boundaries, and HUD grid data streams (`010011` overlays).

---

## 5. UI Elements & State Behaviors

### 5.1 Brand assets: logo, official icon and monograms

All assets are square and sit on `#080808`. Use `assets/manifest.json` as the
authoritative list; the variants are:

| Asset | Files | Use |
| :--- | :--- | :--- |
| **Primary logo (blackwall)** | `assets/logos/blackwall-logo-1024.webp`, `blackwall-logo-512.webp`, `blackwall-logo-1024.jpg` | Hero, banners, documentation covers, large cards |
| **Official vector icon** | `assets/logos/blackwall-logo.svg` (transparent mark, owner-supplied: iceberg with a white tip and a red lower body) | Source vector for print, UI and derived icon sets |
| **Animated vector mark** | `assets/logos/blackwall-logo-animated.svg` | Hero/banner loop for web UI; facets break apart and reassemble triangle by triangle; pure SVG/CSS, pauses under `prefers-reduced-motion` |
| **Tiled vector icon** | `assets/icons/blackwall-icon.svg`, `assets/icons/favicon.svg` | Launcher icon, Blackwall window icon, taskbar, favicon, app tiles |
| **Animated tiled icon** | `assets/icons/blackwall-icon-animated.svg` | Header monogram / small icon loop; same triangle-by-triangle break-apart and reassemble at icon scale; reduced-motion aware |
| **Windows/launcher icon set** | `assets/icons/blackwall-icon.ico` (16, 24, 32, 48, 64, 128, 256), `icon-16.png` to `icon-512.png`, `apple-touch-icon.png` (180) | Executable resource, launcher icon, window icon (`WM_SETICON`/`.ico`), PWA/app icons |
| **BW monogram (alternate)** | `assets/logos/bw-logo-512.webp`, `bw-logo-256.webp`, `bw-logo-512.jpg`, `bw-mark-256.webp`, `bw-mark-128.webp` | Alternate monogram for places that already carried the BW mark; not the default project icon |
| **Iceberg logo (alternate)** | `assets/logos/iceberg-logo-1024.webp`, `iceberg-logo-512.webp`, `iceberg-logo-1024.jpg` | Alternate raster rendering of the iceberg mark for large artwork |
| **Social card** | `assets/social/og-blackwall-1200x630.jpg` | Open Graph / Twitter preview card |

Rules:

- Use the tiled vector icon (`blackwall-icon.svg` / `blackwall-icon.ico` / PNG
  set) for every small slot: launcher icon, window icon, taskbar, favicon and
  app tile. Do not redraw the BW letters as text for these slots.
- Use the primary logo for hero/large slots; use the iceberg raster only when
  the alternate mark is wanted. Never stretch, recolour or crop the outer frame.
- Keep at least 8% clear space around the mark. On a light surface, place the
  mark inside a `#080808` rounded tile first.
- Icons contain no text elements or font references; the SVG favicon embeds the
  tiled vector icon so every viewer renders the same mark.
- Sources are in `assets/originals/`; derivatives are regenerated with
  `tools/render_icons.mjs` and `tools/build_assets.py`, not hand-edited.

### 5.2 Buttons & Navigation LinkStates:
*   **Idle:** Solid `#121212` with a sharp red border (`#E50914`), the `--radius-sm` corner token and all-caps Monospace text.
*   **Hover / Focused:** Immediate change to `#FF1F29` background or aggressive text color transition, with a flickering glitch effect. No smooth/slow 300ms animations; make it instant, robotic, or with a rapid `.05s` stepping transition.
*   **Selected/informational:** Cyan. **In progress:** Amber. **Blocked:** Magenta. Red remains the primary CTA and failure colour.
*   **Active (Click):** Scale 98%, intense glitch animation, and data distortion overlays.

### 5.3 Glitch & Scanline FX (Web/Interactives):
Add a subtle animated back overlay using scanlines:
```css
background: linear-gradient(
  rgba(18, 18, 18, 0) 50%, 
  rgba(229, 9, 20, 0.05) 50%
), linear-gradient(
  90deg, 
  rgba(255, 0, 0, 0.03), 
  rgba(0, 0, 0, 0)
);
background-size: 100% 4px, 6px 100%;