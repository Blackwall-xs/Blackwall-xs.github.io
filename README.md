# Blackwall-xs.github.io

Public site for Blackwall: the experimental Xbox Series X|S title runner for
Windows x64. Static, no trackers, no cookies, published on GitHub Pages.

Live: https://blackwall-xs.github.io/

The runner core and the plan live in `Blackwall-xs/blackwall-core`, public on
GitHub under GPL-3.0-or-later, and so is this site. The former planning
repository was archived on 2026-12-15 and folded into core: its issues moved
with numbers preserved and the plan docs live at `docs/plan/`
(`docs/plan/PLAN.md`, `docs/plan/README.md`). Tasks are tracked as public
issues in the core repository (`label:task`), listed at
<https://github.com/Blackwall-xs/blackwall-core/issues>. The organisation
project board is maintainer-side and not public, so the site never points
visitors at it. Contribution happens through public issues and pull requests:
pick a task, agree the scope in an issue, and send a pull request with a second
reviewer. The Blackwall Discord (<https://discord.gg/eeuYhcP3av>) is for
coordination and questions, not for access.

## What exists today

No build is published yet: there is no release, no download and no installer.
Testing on other people's machines is not open at this stage.

## Stack

- Vite 5 + Vue 3 + TypeScript. `npm run build` type-checks first with
  `vue-tsc --noEmit`, so a broken component or a mistyped prop fails the build,
  not the browser.
- Tailwind 3 utilities plus the shared BLACKWALL design system in
  `design-system/`: `tokens.css` is imported by `src/styles/base.css` and
  `tailwind.preset.cjs` is loaded by `tailwind.config.js`, so the site consumes
  the same tokens and brand assets as every other Blackwall project. Component
  styles are scoped per component.
- No webfonts. The font stacks name only families the OS ships (Arial Black,
  Impact, Cascadia Mono, Consolas) plus a generic fallback, so a request to a
  font CDN is never made and the stack cannot claim a face it does not load.
- Visual language: the BLACKWALL industrial security design system in
  `design-system/` (palette, typography, HUD framing, rounded containment). Only
  cyan, violet and ash are used as non-semantic decoration; green, amber,
  magenta and red are reserved for status data.
- English is the default language. The PT/EN switch in the header is two real
  buttons with `aria-pressed`, and the choice is kept in `localStorage`; a first
  visit is always English.

## Commands

```sh
npm ci            # install exactly what package-lock.json pins
npm run dev       # dev server at http://localhost:5173/
npm run build     # vue-tsc --noEmit, then vite build into dist/
npm run preview   # serve the built dist/
npm run status    # refresh the status snapshot from the task issues
npm run core-info # refresh the coverage snapshot from the runner README
npm run test:selector    # unit tests for the CI run selection rule and snapshot guard
npm run verify:snapshots # static snapshot guards, no build and no browser
npm run verify    # build, serve dist at the site root /, drive it in Chromium
```

`npm run verify` is the check that matters before a pull request: it rebuilds the
site, serves `dist/` under the same path prefix GitHub Pages uses, and asserts
the default language, the status section data (G1 to G4, one bar segment per
state, the stage numbering, the coverage snapshot date and subsystem list
context), the tabs and that the tab labels follow a language change, that the
hero and footer tab links really switch the tab, that the page title follows a
language change, that no private organisation board is linked, that every
`aria-controls` target exists, that only cyan/violet/ash are used as decoration,
muted-text and filled-control contrast, that visible labels are at least 11px,
the 1200x630 unfurl image, the tap-target sizes, no console errors, no failed
requests and no horizontal overflow between 320px and 1024px. It writes
screenshots to `test-results/`.

## Page structure

One page, sections in this order:

| Section | Component | Data |
|---|---|---|
| Sticky header, scroll progress, current-section marker | `AppHeader.vue` | nav labels in `en.ts` / `pt.ts` |
| Hero, stage chips, four figure cards, pipeline panel | `HeroSection.vue` | `status.json` for the figures |
| Project status: stage cards with percentages, gates G1 to G4, task progress, core coverage with subsystem context, CI | `StatusSection.vue` | `status.json`, `core-info.json` |
| Six cards: five runner layers and the repository gates | `FeatureSection.vue` | `features` in `en.ts` / `pt.ts` |
| Simple / Advanced tabs (the ranking copy stays in both language files, the tab is hidden until there is data) | `ContentTabs.vue` | `tabs` in `en.ts` / `pt.ts` |
| FAQ accordion | `FaqSection.vue` | `faq` in `en.ts` / `pt.ts` |
| Contribution band, access steps, task-queue terminal, rules | `ContributeSection.vue` | `contribute` in `en.ts` / `pt.ts` |
| Footer with its own copy, the back-to-top link and the Discord and site icons | `AppFooter.vue` | `ui.footer` |

Every string exists twice, once per language. `src/content/types.ts` is the
contract: adding a field there forces both files to supply it, so the build
fails on a half-translated change.

## Metadata and art

`index.html` carries the canonical URL, `og:url`, `og:locale`, `og:site_name`
and a 1200x630 card (`public/og-blackwall-1200x630.jpg`, declared with
`og:image:width`/`height` so unfurls do not crop it). `public/favicon.svg` and
`public/apple-touch-icon.png` are the tiled Blackwall vector icon from
`design-system/assets/icons/` (no text or fonts); the header monogram imports
the same SVG and the hero uses the new blackwall logo from
`design-system/assets/logos/`. Regenerate the derived icons and social card
with `python design-system/tools/build_assets.py --public-dir public` and
`node design-system/tools/render_icons.mjs`; regenerate the animated hero
mark with `python design-system/tools/build_animated_mark.py` and
`python design-system/tools/build_animated_icon.py`. The hero art is an inline vector SVG, so it scales sharply and needs no
image request.

## The status snapshot

The status section (`src/components/StatusSection.vue`) renders
`src/content/status.json`:

- `stages`: plan stages and their state.
- `gates`: the repository gates (G1 to G4) and whether the last CI run on
  `main` with a real verdict passed. A core run that is still in progress does
  not flip the gates to unknown.
- `tracks` / `totals`: task counts per track, from the task issues in
  `Blackwall-xs/blackwall-core`: the `task` label marks a task, an `E`/`V`/`N`/`M`
  id in the title names the track, and an `N` task or one with no id counts as
  core. Closed = done, open with the `blocked` label = blocked, open with the
  `in-progress` label = active, the rest = queued.
- `ci`: the last `CI` workflow run on `main` that reached a verdict, with its
  raw `runConclusion` and `runId`. A run that is still in progress is ignored.
  Core CI cancels superseded runs on `main`, so a completed run can be
  `cancelled`, `skipped` or `neutral`; the selector skips those and picks the
  newest run whose conclusion is `success`, `failure`, `timed_out` or
  `startup_failure`. When no run reached a verdict the fields stay `unknown`.
  `npm run verify:snapshots` and `npm run verify` reject a snapshot that
  records any other conclusion as its source, or whose gates do not follow it.

The page never calls the GitHub API at runtime: a static snapshot keeps the
build offline and reproducible. `npm run status` regenerates the file with the local
`gh` login or `GH_TOKEN` from the environment (the Pages deploy refresh passes
`secrets.GITHUB_TOKEN`), and the refreshed file is committed with the change
that moved the numbers. When `gh` is missing or the API call fails, the script
exits non-zero and leaves `src/content/status.json` untouched.

Stage states are a plan decision, not something the API reports, so they live at
the top of `scripts/build-status.mjs` (`STAGES`, `CURRENT_STAGE`).

## The coverage snapshot

The coverage block in the same section renders `src/content/core-info.json`,
which is read from the status block of the `Blackwall-xs/blackwall-core` README
(between its `BLACKWALL_STATUS_START` and `BLACKWALL_STATUS_END` markers): total
coverage, the export and test counts, the GFX10 opcode figure and the subsystems
that are not at 100% yet.

That README block is generated by the runner's own tooling, so the numbers are
never retyped here. `npm run core-info` fetches it with the local `gh` login (or
`BLACKWALL_STATUS_TOKEN`), parses the block, and writes the snapshot; commit the
refreshed file with the change that moved the numbers. The parser refuses to
write a half-read snapshot: when a required line is missing, `gh` is not
authenticated for that public repository, or the call fails, the script warns
and keeps the committed snapshot, so the build stays offline and reproducible.
Coverage counts shim and API items, not titles that run, and the panel says so.
The panel lists only the subsystems still below 100% (or every subsystem when
all are complete), with the count shown against `subsystemCount`, so a single
partial row is not read as the whole coverage picture. The coverage snapshot
date is printed under the coverage figure.

## Deploy

`.github/workflows/pages.yml` builds and publishes on every push to `main`, on a
schedule every 15 minutes and by hand (`workflow_dispatch`):

1. `npm ci`, then on every non-pull-request run `npm run status` and
   `npm run core-info` with `GH_TOKEN` (`secrets.GITHUB_TOKEN`), so the deployed
   page carries fresh figures without pushing to protected `main`.
2. `npm run test:selector` and `npm run verify:snapshots` on every event, so a
   deploy build that regenerated the snapshots is checked by the same rules as
   a pull request.
3. `npm run build`.
4. The build fails if `dist/index.html` does not reference `/assets/`.
5. `dist/` is uploaded as the Pages artifact and deployed.
6. On a pull request the same job skips the refresh and builds from the
   committed snapshots, installs Chromium and runs `npm run verify`, so the
   check stays offline and reproducible and a broken page is caught before the
   merge that would publish it.

The deployed snapshots refresh every 15 minutes automatically, so a merged core
change appears on the site without anyone running the refresh skill; GitHub can
delay a scheduled run under load. The committed snapshots
(`src/content/status.json`, `src/content/core-info.json`) still change only
through a normal pull request. To refresh the deployment by hand, run
`gh workflow run pages.yml -R Blackwall-xs/Blackwall-xs.github.io`.

`dist/` is not tracked: `.gitignore` keeps it out and the workflow owns it. The
site is served from `https://blackwall-xs.github.io/`, the organisation root, so
`vite.config.ts` sets `base: '/'`; this repository is the organisation Pages
repository, one of the two names Pages serves at the root. Changing that base
without a matching repository rename breaks every asset URL.

Pages must stay on **GitHub Actions** as its source (`gh api
repos/Blackwall-xs/Blackwall-xs.github.io/pages` reports `"build_type": "workflow"`). If it
is switched to "deploy from a branch", Pages publishes the repository root,
which has no built assets, and the site renders as an empty page with the title
only. The workflow publishes a build artifact, so the source setting is part of
the contract.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before your first pull request. In short:
open an issue first, one subject per pull request, English, both languages, no
game data, and `npm run verify` passing before you push.

## License

GPL-3.0-or-later, like the rest of the organisation. The full licence text is
in [LICENSE](LICENSE).
