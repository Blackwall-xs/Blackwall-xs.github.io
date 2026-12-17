# Contributing to Blackwall-xs.github.io

This repository is the public site for Blackwall, the experimental Xbox Series
X|S title runner for Windows x64. It is a small static site: Vite, Vue 3 and
TypeScript, one page, two languages, no backend.

Everything in this repository is public. The runner core and the plan live in
the public repository `Blackwall-xs/blackwall-core`; both it and this site are
on GitHub under GPL-3.0-or-later. The former planning repository was archived on
2026-12-15 and folded into core: its issues moved with numbers preserved and the
plan docs live at `docs/plan/` (`docs/plan/PLAN.md`, `docs/plan/README.md`).
Tasks are tracked as public issues in the core repository (`label:task`), listed
at <https://github.com/Blackwall-xs/blackwall-core/issues>. The organisation
project board is maintainer-side and not public, so the site never points
visitors at it. Contribution happens through public issues and pull requests:
pick a task, agree the scope first, and send a pull request. The Blackwall
Discord (<https://discord.gg/eeuYhcP3av>) is for coordination and questions, not
for access.

No build is published yet: there is no release, no download and no installer.
Testing on other people's machines is not open at this stage.

## Before you write code

Open an issue first, or comment on the one that already describes the work. Say
what you want to change and why. Scope is agreed before code lands, so a pull
request does not stall on direction after the work is done.

Good first changes are small and measurable: a content fix, a missing string in
one of the two languages, an accessibility defect, a check added to
`scripts/verify-build.mjs`.

## Run the site locally

Node 20 or newer. No secrets and no network access beyond `npm ci`.

```sh
git clone https://github.com/Blackwall-xs/Blackwall-xs.github.io.git
cd Blackwall-xs.github.io
npm ci
npm run dev       # http://localhost:5173/
npm run verify    # production build, then headless checks
```

`npm run verify` is the gate before a pull request. It rebuilds the site, serves
`dist/` at the site root `/` (the path GitHub Pages uses) and drives it in
headless Chromium: default language, status data (G1 to G4, stage numbering,
coverage provenance and subsystem context), tabs, the PT/EN toggle and page
title, private-board references, control contrast, label size, tap targets,
console errors, failed requests and horizontal overflow from 320px to 1024px.
It writes screenshots to `test-results/`.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | `vue-tsc --noEmit`, then `vite build` into `dist/` |
| `npm run preview` | serves the built `dist/` |
| `npm run status` | refreshes `src/content/status.json` from the task issues and the last CI run |
| `npm run core-info` | refreshes `src/content/core-info.json` from the runner README status block |

## What a change has to respect

- **Two languages, always.** Every visible string lives in `src/content/en.ts`
  and `src/content/pt.ts`. A pull request that adds English without Portuguese
  is incomplete. English is the default; the toggle must switch every string.
- **The base path.** `vite.config.ts` sets `base: '/'` because this repository
  is the organisation Pages site, served from the domain root. Asset URLs are
  `/assets/...`, and the workflow fails the build if `dist/index.html` loses
  that path.
- **No runtime API calls.** The status section reads a committed snapshot. The
  page must stay static and reproducible: no fetch to GitHub, no trackers, no
  cookies, no webfonts.
- **Accessibility.** Keyboard reachable controls, visible focus, a skip link,
  `aria-*` where a control needs it, and no motion that ignores
  `prefers-reduced-motion`.
- **No new dependency without a reason.** The site has one runtime dependency
  (Vue). A framework, a CSS library or an icon set is a review conversation, not
  a default.
- **Status is data, decoration is not.** Green, amber, magenta and red belong to
  status only. Feature cards, FAQ rows, footer links and callouts use cyan,
  violet or ash, so no decorative accent can read as a state.
- **Never commit game data.** No retail keys, captures, proprietary Microsoft or
  Xbox binaries, executable offsets or title logs. This rule has no exception
  and a commit that breaks it is removed, not amended.

## Pull requests

- Branch from `main`, keep one subject per pull request, and write in English:
  the title, the description, the commits and the review replies.
- Describe what you changed, why, and how you checked it. Paste the
  `npm run verify` result or the relevant part of it.
- Performance claims need a measurement. A component that switches language
  needs the measurement attached to the decision.
- Keep `package-lock.json` in the commit when dependencies move. CI runs
  `npm ci`, which fails without the lock file.
- Do not commit `dist/` or `test-results/`: both are generated and ignored.

## Review and merge

Two maintainers review this repository. Either may merge, but nobody merges
their own pull request, so every change gets a second pair of eyes. Review looks
at three things: does it do what the issue asked, does it follow the rules
above, and is the claim in the description backed by what the checks show.

Expect comments about scope before comments about style. A review that finds a
real defect is worth more than one that agrees. The ranking copy still exists in
both language files, but the tab is hidden while there is nothing to rank, so a
substantive review counts toward the ranking once it is published.

## Licence

GPL-3.0-or-later, organisation-wide. By opening a pull request you agree that
your contribution is licensed under the same terms.
