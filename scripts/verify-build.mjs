#!/usr/bin/env node
// End-to-end check of the production build against the real GitHub Pages path.
//
//   npm run verify
//
// Builds the site, serves dist/ at the site root / (the org Pages path), and
// drives it in headless Chromium. Fails on any console error, missing
// status data, wrong default language, or horizontal overflow.
import { execSync } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { statusSnapshotProblems } from './snapshot-guards.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const OUT = join(ROOT, 'test-results')
const STATUS = join(ROOT, 'src', 'content', 'status.json')
const BASE = '/'
const PORT = 4173
const ORIGIN = `http://127.0.0.1:${PORT}`

const failures = []
function check(name, condition, detail = '') {
  if (condition) {
    console.log(`  ok   ${name}`)
  } else {
    failures.push(`${name}${detail ? ` (${detail})` : ''}`)
    console.log(`  FAIL ${name}${detail ? ` (${detail})` : ''}`)
  }
}

function rgbChannels(value) {
  const match = value.match(/rgba?\(([^)]+)\)/)
  if (!match) return null
  const [r, g, b] = match[1].split(',').map(Number)
  return [r, g, b].every(Number.isFinite) ? [r, g, b] : null
}

function luminance([r, g, b]) {
  const channel = (value) => {
    const channelValue = value / 255
    return channelValue <= 0.04045 ? channelValue / 12.92 : ((channelValue + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrastRatio(foreground, background) {
  const a = luminance(foreground)
  const b = luminance(background)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.map': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
}

function serve() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, ORIGIN)
    let pathname = decodeURIComponent(url.pathname)
    if (!pathname.startsWith(BASE)) {
      res.writeHead(404, { 'content-type': 'text/plain' })
      res.end('not found')
      return
    }
    pathname = pathname.slice(BASE.length)
    if (pathname === '' || pathname.endsWith('/')) pathname += 'index.html'
    const file = join(DIST, normalize(pathname))
    if (!file.startsWith(DIST) || !existsSync(file)) {
      res.writeHead(404, { 'content-type': 'text/plain' })
      res.end('not found')
      return
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' })
    res.end(readFileSync(file))
  })
  return new Promise((done) => server.listen(PORT, '127.0.0.1', () => done(server)))
}

console.log('build')
execSync('npm run build', { cwd: ROOT, stdio: 'inherit' })

const indexHtml = readFileSync(join(DIST, 'index.html'), 'utf8')
check('dist/index.html exists', indexHtml.length > 0)
check('dist assets are served from /assets/', indexHtml.includes(`${BASE}assets/`))
check('dist html carries no /blackwall-site/ path', !indexHtml.includes('/blackwall-site/'))
check('dist html declares English', /<html lang="en"/.test(indexHtml))
const statusSource = readFileSync(join(ROOT, 'src', 'components', 'StatusSection.vue'), 'utf8')
check(
  'source carries no internal working note',
  !/verbatim instruction|Importer\/caller/i.test(statusSource),
  'StatusSection.vue carries an agent note',
)

// Metadata: a 1200x630 unfurl card, an explicit canonical URL and a title that
// says the project is not shipping yet.
check('title says in development', /<title>[^<]*in development[^<]*<\/title>/.test(indexHtml), indexHtml.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
check('meta description drops the live claim', !/Live project status/i.test(indexHtml))
// The organisation task board is private. Search engines and link unfurls read
// the built head, so the metadata must say the runner core and its task issues
// are public, never the board, and never link the private board. The stale
// wording "task board are public" fails here.
const headMetaTags = indexHtml.match(/<meta\b[^>]*>/gis) ?? []
const metaContent = (attr, key) => {
  const tag = headMetaTags.find((candidate) => new RegExp(`${attr}="${key}"`).test(candidate)) ?? ''
  return tag.match(/content="([^"]*)"/i)?.[1] ?? ''
}
const description = metaContent('name', 'description')
const ogDescription = metaContent('property', 'og:description')
const staleBoardWording = /task\s+board|orgs\/Blackwall-xs\/projects\/1/i
check(
  'built head never claims a public task board',
  !staleBoardWording.test(indexHtml),
  indexHtml.match(staleBoardWording)?.[0] ?? '',
)
check(
  'description and og:description say the runner core and its task issues are public',
  [description, ogDescription].every((text) => /runner core/i.test(text) && /task issues/i.test(text)) &&
    [description, ogDescription].every((text) => !staleBoardWording.test(text)),
  `${description} || ${ogDescription}`,
)
// Match the canonical link tag itself: og:image and twitter:image also carry
// the Pages prefix, so a loose substring check would pass on a partial revert.
check(
  'canonical url present',
  /<link[^>]+rel="canonical"[^>]+href="https:\/\/blackwall-xs\.github\.io\/"/.test(indexHtml) &&
    !indexHtml.includes('/blackwall-site/') &&
    !indexHtml.includes('blackwall-6.github.io'),
)
check('og:url and og:locale present', indexHtml.includes('property="og:url"') && indexHtml.includes('property="og:locale"'))
check(
  'og:image is declared 1200x630',
  /property="og:image:width" content="1200"/.test(indexHtml) && /property="og:image:height" content="630"/.test(indexHtml),
)
const ogImage = join(DIST, 'og-blackwall-1200x630.jpg')
check('og image file is published', existsSync(ogImage))
if (existsSync(ogImage)) {
  const bytes = readFileSync(ogImage)
  // JPEG SOF marker: dimensions are the two 16-bit big-endian words after it.
  let size = null
  for (let i = 2; i < bytes.length - 8; i += 1) {
    if (bytes[i] === 0xff && [0xc0, 0xc1, 0xc2].includes(bytes[i + 1])) {
      size = [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)]
      break
    }
  }
  check('og image is 1200x630 pixels', !!size && size[0] === 1200 && size[1] === 630, size ? size.join('x') : 'unreadable')
}

const favicon = readFileSync(join(DIST, 'favicon.svg'), 'utf8')
check('favicon draws letters as paths', !/<text/i.test(favicon) && !/font-family/i.test(favicon))

mkdirSync(OUT, { recursive: true })
const server = await serve()

// Use Playwright's own Chromium when it is installed, otherwise fall back to any
// Chromium build already on the machine, so the check runs without a download.
function chromiumCandidates() {
  const candidates = [undefined]
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) candidates.push(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE)
  const cache = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : null
  if (cache && existsSync(cache)) {
    for (const entry of readdirSync(cache)) {
      if (!entry.startsWith('chromium-')) continue
      for (const sub of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe', 'chrome-linux/chrome']) {
        const candidate = join(cache, entry, sub)
        if (existsSync(candidate)) candidates.push(candidate)
      }
    }
  }
  for (const candidate of [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ]) {
    if (existsSync(candidate)) candidates.push(candidate)
  }
  return candidates
}

async function launch() {
  for (const candidate of chromiumCandidates()) {
    try {
      return await chromium.launch(candidate ? { executablePath: candidate } : {})
    } catch {
      /* try the next candidate */
    }
  }
  throw new Error('no usable Chromium build: run `npx playwright install chromium` first')
}

const browser = await launch()

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  const failedRequests = []
  page.on('requestfailed', (request) => failedRequests.push(request.url()))

  await page.goto(`${ORIGIN}${BASE}`, { waitUntil: 'networkidle' })

  // Default language: English, whatever the visitor's locale.
  check('document lang is en', (await page.getAttribute('html', 'lang')) === 'en')
  const statusData = JSON.parse(readFileSync(STATUS, 'utf8'))
  // The shared guard rejects a cancelled, skipped or neutral CI run as the
  // snapshot source and checks that gates follow the recorded verdict.
  const snapshotProblems = statusSnapshotProblems(statusData)
  check(
    'status snapshot records a real CI run verdict and gates follow it',
    snapshotProblems.length === 0,
    snapshotProblems.join('; ') ||
      `${statusData.ci.conclusion} <- ${statusData.ci.runConclusion} (run ${statusData.ci.runId}) -> ${statusData.gates
        .map((gate) => `${gate.id}:${gate.state}`)
        .join(' ')}`,
  )
  const h1 = (await page.textContent('h1'))?.trim() ?? ''
  check('hero headline is English', h1.includes('Xbox Series X|S titles'), h1)
  check('stage chip comes from status data', (await page.textContent('.chip-accent'))?.includes('Stage 3 of 4 · Core'))

  // Status section.
  const stageCards = await page.locator('.stage').count()
  check('five stages rendered', stageCards === 5, String(stageCards))
  const activeStages = await page.locator('.stage[data-state="active"]').count()
  check('active stages highlighted', activeStages >= 1, String(activeStages))
  const gateIds = await page.locator('.gate .gate-id').allTextContents()
  check('gates G1-G4 rendered', ['G1', 'G2', 'G3', 'G4'].every((id) => gateIds.includes(id)), gateIds.join(','))
  const gateStates = await page.locator('.gate[data-state="pass"]').count()
  check('gate states shown', gateStates === 4, String(gateStates))
  const gatesText = (await page.locator('.gates').innerText()) ?? ''
  check(
    'G2 describes the public link check, not removed task front matter',
    /relative markdown link resolves/i.test(gatesText) && !/front matter/i.test(gatesText),
    gatesText.replace(/\s+/g, ' ').slice(0, 220),
  )
  check('G4 status gate is described', /Status artifacts/i.test(gatesText) && /status artifacts are fresh/i.test(gatesText))
  const trackRows = await page.locator('.track').count()
  check('four task tracks rendered', trackRows === 4, String(trackRows))
  const overall = (await page.textContent('.score-value'))?.replace(/\s+/g, '') ?? ''
  check(
    'task totals rendered',
    overall === `${statusData.totals.done}/${statusData.totals.total}`,
    `${overall} vs ${statusData.totals.done}/${statusData.totals.total}`,
  )
  const heroStats = ((await page.locator('.hero .stats').innerText()) ?? '').replace(/\s+/g, ' ')
  const passingGates = statusData.gates.filter((gate) => gate.state === 'pass').length
  check(
    'hero figures match the status snapshot',
    heroStats.includes(`${statusData.totals.done}/${statusData.totals.total}`) &&
      heroStats.includes(`${passingGates}/${statusData.gates.length}`),
    heroStats.slice(0, 140),
  )
  const blockedLegend = page.locator('.legend .legend-blocked')
  const blockedText = (await blockedLegend.innerText()) ?? ''
  check('blocked task count rendered', (await blockedLegend.count()) === 1 && /\d+ blocked/.test(blockedText), blockedText)
  check('blocked bar segment rendered', (await page.locator('.score-bars .bar .fill.blocked').count()) === 1)
  // The queued segment has to match the snapshot it is drawn from: a visible
  // bar while tasks are waiting, a collapsed one once nothing is queued. A
  // fixed "width > 0" assumption goes stale the moment the queued count hits 0.
  const queuedTotal = JSON.parse(readFileSync(STATUS, 'utf8')).totals.queued
  const queuedBar = await page.evaluate(() => {
    const queued = document.querySelector('.score-bars .bar .fill.queued')
    return queued ? queued.getBoundingClientRect().width : null
  })
  check(
    'queued bar segment matches totals.queued',
    queuedBar !== null && (queuedTotal > 0 ? queuedBar > 0 : queuedBar === 0),
    `${queuedTotal} queued, ${queuedBar === null ? 'segment missing' : `${queuedBar.toFixed(1)}px`}`,
  )
  const stageStates = await page.evaluate(() =>
    [...document.querySelectorAll('.stage')].map((stage) => ({
      state: stage.getAttribute('data-state'),
      percent: stage.querySelector('.pct-value')?.textContent?.trim(),
    })),
  )
  check(
    'closed proofs-of-concept stage is done and 100%',
    stageStates[2]?.state === 'done' && stageStates[2]?.percent === '100%',
    JSON.stringify(stageStates[2]),
  )
  const stageNums = (await page.locator('.stage .stage-num').allTextContents()).map((text) => text.trim())
  check('stage cards carry the plan stage ids 00 to 04', stageNums.join(',') === '00,01,02,03,04', stageNums.join(','))
  const activeStageNum = (await page.locator('.stage[data-state="active"] .stage-num').innerText()).trim()
  const stageSnapshot = statusData.stage
  check(
    'active stage card number matches the stage in the hero',
    activeStageNum === String(stageSnapshot.current).padStart(2, '0'),
    `${activeStageNum} vs ${stageSnapshot.current}`,
  )
  check(
    'status copy names the source repository',
    ((await page.textContent('.status .intro')) ?? '').includes('blackwall-core'),
  )
  const statusColours = await page.evaluate(() => {
    const background = (selector) => {
      const el = document.querySelector(selector)
      return el ? window.getComputedStyle(el).backgroundColor : ''
    }
    return {
      swatches: ['.swatch-done', '.swatch-active', '.swatch-blocked', '.swatch-queued'].map(background),
      barFills: ['.bar .fill.done', '.bar .fill.active', '.bar .fill.blocked', '.bar .fill.queued'].map(background),
      stageFills: ['.stage[data-state="done"] .pct-fill', '.stage[data-state="active"] .pct-fill'].map(background),
    }
  })
  check(
    'status legend uses four distinct colours',
    new Set(statusColours.swatches).size === 4 && statusColours.swatches.every(Boolean),
    statusColours.swatches.join(' | '),
  )
  check(
    'done, active, blocked and queued bars use different colours',
    new Set(statusColours.barFills).size === 4 && statusColours.barFills.every(Boolean),
    statusColours.barFills.join(' | '),
  )
  check(
    'done and active stage fills use different colours',
    new Set(statusColours.stageFills).size === 2 && statusColours.stageFills.every(Boolean),
    statusColours.stageFills.join(' | '),
  )
  const palette = await page.evaluate(() => {
    const probe = document.createElement('span')
    document.body.appendChild(probe)
    const tokens = Object.fromEntries(
      ['done', 'active', 'blocked', 'queued', 'pass', 'fail'].map((state) => {
        probe.style.color = `var(--status-${state})`
        return [state, window.getComputedStyle(probe).color]
      }),
    )
    probe.remove()
    return {
      tokens,
      panel: window.getComputedStyle(document.querySelector('.score')).backgroundColor,
      track: window.getComputedStyle(document.querySelector('.score-bars .bar')).backgroundColor,
    }
  })
  const panel = rgbChannels(palette.panel)
  const track = rgbChannels(palette.track)
  const panelContrast = Object.fromEntries(
    Object.entries(palette.tokens).map(([state, color]) => {
      const channels = rgbChannels(color)
      return [state, channels && panel ? contrastRatio(channels, panel) : Number.NaN]
    }),
  )
  const trackContrast = Object.fromEntries(
    Object.entries(palette.tokens).map(([state, color]) => {
      const channels = rgbChannels(color)
      return [state, channels && track ? contrastRatio(channels, track) : Number.NaN]
    }),
  )
  const formatRatios = (ratios) =>
    Object.entries(ratios)
      .map(([state, ratio]) => `${state} ${Number.isFinite(ratio) ? ratio.toFixed(2) : 'n/a'}`)
      .join(', ')
  check(
    'status colours meet 4.5:1 against the panel',
    Object.values(panelContrast).every((ratio) => ratio >= 4.5),
    formatRatios(panelContrast),
  )
  check(
    'status bar fills meet 3:1 against the track',
    Object.values(trackContrast).every((ratio) => ratio >= 3),
    formatRatios(trackContrast),
  )
  check('CI state rendered', (await page.locator('.ci-value').innerText()).length > 0)

  // Title testing panel: StatusSection.vue reads status.titleTesting.progress,
  // .stage and .stages. A snapshot refresh that drops the field makes the panel
  // throw and vanish, so the rendered values are checked against the file.
  const titleTesting = JSON.parse(readFileSync(STATUS, 'utf8')).titleTesting
  check('status snapshot carries titleTesting', Boolean(titleTesting), 'titleTesting is missing')
  const ttTitle = (await page.textContent('.tt-game'))?.trim() ?? ''
  const ttPercent = (await page.textContent('.tt-pct'))?.trim() ?? ''
  const ttSteps = await page.locator('.tt-step').count()
  check(
    'title testing panel matches the snapshot',
    Boolean(titleTesting) &&
      ttTitle === titleTesting.title &&
      ttPercent === `${titleTesting.progress}%` &&
      ttSteps === titleTesting.stages.length,
    `${ttTitle || 'no title'} / ${ttPercent || 'no progress'} / ${ttSteps} steps`,
  )
  const stagePercents = (await page.locator('.stage .pct-value').allTextContents()).map((text) => text.trim())
  const expectedStagePercents = statusData.stages.map((stage) => `${stage.percent}%`)
  check(
    'stage percentages match the snapshot',
    stagePercents.join(',') === expectedStagePercents.join(','),
    `${stagePercents.join(',')} vs ${expectedStagePercents.join(',')}`,
  )

  // Decoration is cyan, violet or ash. A status hue (green, amber, magenta, red)
  // used as a card, FAQ or footer accent would read as a state.
  const DECORATION = ['rgb(34, 211, 238)', 'rgb(139, 92, 246)', 'rgb(142, 142, 147)']

  // Coverage block: figures come from the runner snapshot (core-info.json), so
  // they are checked against that file rather than against hand-written copy.
  const coreInfo = JSON.parse(readFileSync(join(ROOT, 'src', 'content', 'core-info.json'), 'utf8'))
  const coverageValue = (await page.textContent('.coverage-value'))?.replace(/\s+/g, '') ?? ''
  check(
    'coverage figure matches the runner snapshot',
    coverageValue === `${coreInfo.coverage.percent.toFixed(1)}%`,
    `${coverageValue} vs ${coreInfo.coverage.percent.toFixed(1)}%`,
  )
  const subsystemRows = await page.locator('.subsystem').count()
  check(
    'coverage lists the subsystems the snapshot carries',
    subsystemRows === coreInfo.subsystems.length && subsystemRows > 0,
    `${subsystemRows} rendered, ${coreInfo.subsystems.length} in the snapshot`,
  )
  const subsystemHead = ((await page.locator('.subsystems-head').innerText()) ?? '').replace(/\s+/g, ' ').trim()
  const expectsBelow = coreInfo.subsystems.some((row) => row.percent < 100)
  check(
    'subsystem list states its scope and count',
    subsystemHead.includes(`${coreInfo.subsystems.length} / ${coreInfo.subsystemCount}`) &&
      (expectsBelow ? /below full coverage/i.test(subsystemHead) : /subsystems/i.test(subsystemHead)),
    subsystemHead,
  )
  const coverageStamp = await page.getAttribute('.coverage-count', 'data-updated')
  check('coverage block carries the coverage snapshot date', coverageStamp === coreInfo.updated, `${coverageStamp} vs ${coreInfo.updated}`)
  const exportsFigure = ((await page.locator('.coverage-figures .figure').nth(0).innerText()) ?? '').replace(/\s+/g, ' ')
  check(
    'exports figure matches the runner snapshot',
    exportsFigure.includes(String(coreInfo.exports)),
    `${exportsFigure} vs ${coreInfo.exports}`,
  )
  const testsFigure = ((await page.locator('.coverage-figures .figure').nth(1).innerText()) ?? '').replace(/\s+/g, ' ')
  check(
    'tests figure matches the runner snapshot',
    testsFigure.includes(`${coreInfo.tests.passed}/${coreInfo.tests.total}`),
    `${testsFigure} vs ${coreInfo.tests.passed}/${coreInfo.tests.total}`,
  )
  if (coreInfo.opcodes) {
    const opcodesFigure = ((await page.locator('.coverage-figures .figure').nth(2).innerText()) ?? '').replace(/\s+/g, ' ')
    check(
      'opcodes figure matches the runner snapshot',
      opcodesFigure.includes(`${coreInfo.opcodes.covered}/${coreInfo.opcodes.total}`),
      `${opcodesFigure} vs ${coreInfo.opcodes.covered}/${coreInfo.opcodes.total}`,
    )
  }
  const coverageCountText = ((await page.locator('.coverage-count').innerText()) ?? '').replace(/\s+/g, ' ')
  check(
    'coverage block prints the coverage snapshot date',
    /snapshot updated/i.test(coverageCountText),
    coverageCountText,
  )

  const footerIconLinks = await page.evaluate(() =>
    [...document.querySelectorAll('.site-footer .icon-link')].map((link) => ({
      label: link.getAttribute('aria-label'),
      href: link.getAttribute('href'),
      icons: link.querySelectorAll('svg').length,
      colour: window.getComputedStyle(link.querySelector('.icon')).color,
    })),
  )
  check(
    'footer carries a Discord icon link',
    footerIconLinks.some(
      (link) => link.icons === 1 && /Discord/.test(link.label ?? '') && link.href === 'https://discord.gg/eeuYhcP3av',
    ),
    JSON.stringify(footerIconLinks),
  )
  check(
    'footer carries a website icon link',
    footerIconLinks.some(
      (link) =>
        link.icons === 1 &&
        /Site repository/.test(link.label ?? '') &&
        link.href === 'https://github.com/Blackwall-xs/Blackwall-xs.github.io',
    ),
    JSON.stringify(footerIconLinks),
  )
  const footerIconColours = [...new Set(footerIconLinks.map((link) => link.colour))]
  check(
    'footer icons use decoration colours only',
    footerIconColours.length >= 2 && footerIconColours.every((colour) => DECORATION.includes(colour)),
    footerIconColours.join(' | '),
  )
  check(
    'footer drops the licence block and the section index',
    (await page.locator('.site-footer .meta, .site-footer .footer-nav').count()) === 0,
  )

  // Sections added beside the status panel.
  const featureCards = await page.locator('#features .card').count()
  check('feature cards rendered', featureCards === 6, String(featureCards))
  const faqItems = await page.locator('#faq details').count()
  check('faq items rendered', faqItems === 8, String(faqItems))
  await page.locator('#faq summary').first().click()
  const faqOpen = await page.locator('#faq details').first().getAttribute('open')
  check('faq accordion opens', faqOpen !== null)

  // Decoration is cyan, violet or ash. A status hue (green, amber, magenta, red)
  // used as a card or FAQ accent would read as a state.
  const decorativeAccents = (colours) => {
    const unique = [...new Set(colours)]
    return {
      ok: unique.length >= 2 && unique.every((colour) => DECORATION.includes(colour)),
      detail: unique.join(' | '),
    }
  }
  const faqAccents = decorativeAccents(
    await page.evaluate(() =>
      [...document.querySelectorAll('#faq .item')].map((item) => window.getComputedStyle(item).borderLeftColor),
    ),
  )
  check('FAQ rows use decoration colours only', faqAccents.ok, faqAccents.detail)
  const cardAccents = decorativeAccents(
    await page.evaluate(() =>
      [...document.querySelectorAll('#features .card')].map((card) =>
        window.getComputedStyle(card).borderTopColor,
      ),
    ),
  )
  check('feature cards use decoration colours only', cardAccents.ok, cardAccents.detail)
  const statusHues = ['rgb(74, 222, 128)', 'rgb(251, 191, 36)', 'rgb(232, 121, 249)', 'rgb(248, 113, 113)']
  const privacyBorder = await page.evaluate(
    () => window.getComputedStyle(document.querySelector('.hero .privacy')).borderLeftColor,
  )
  check('public-access callout is not the in-progress hue', !statusHues.includes(privacyBorder), privacyBorder)

  // The hero must actually move the content tab, not just scroll.
  const activeTabTitle = async () => (await page.textContent('#content-title'))?.trim() ?? ''
  await page.getByRole('link', { name: 'Advanced', exact: true }).first().click()
  await page.waitForTimeout(150)
  const tabAfterHero = await activeTabTitle()
  check('hero Advanced button selects the advanced tab', tabAfterHero === 'How it works inside', tabAfterHero)
  const tabHeights = await page.evaluate(() =>
    [...document.querySelectorAll('.tablist .tab')].map((tab) => tab.getBoundingClientRect().height),
  )
  check('content tabs are 44px tall or more', tabHeights.every((height) => height >= 44), tabHeights.join(', '))
  const langTargets = await page.evaluate(() =>
    [...document.querySelectorAll('.lang .lang-btn')].map((button) => {
      const box = button.getBoundingClientRect()
      return [box.width, box.height]
    }),
  )
  check(
    'language buttons are 44px tap targets',
    langTargets.length === 2 && langTargets.every(([width, height]) => width >= 44 && height >= 44),
    JSON.stringify(langTargets),
  )
  const ariaControls = await page.evaluate(() => {
    const dangling = []
    for (const element of document.querySelectorAll('[aria-controls]')) {
      const ids = (element.getAttribute('aria-controls') ?? '').split(/\s+/).filter(Boolean)
      for (const id of ids) if (!document.getElementById(id)) dangling.push(`${element.tagName}#${element.id}->${id}`)
    }
    return dangling
  })
  check('every aria-controls target exists', ariaControls.length === 0, ariaControls.join(', '))
  check(
    'brand link is announced as the home link',
    (await page.getAttribute('.brand', 'aria-label')) === 'Blackwall, back to top',
    (await page.getAttribute('.brand', 'aria-label')) ?? '',
  )
  const linkLabels = (await page.locator('.links a').allTextContents()).map((text) => text.trim())
  check('navigation is four destinations', linkLabels.length === 4, linkLabels.join(' | '))
  check('ranking is not in the navigation', !linkLabels.some((text) => /ranking/i.test(text)), linkLabels.join(' | '))

  // Muted body text has to stay readable outside the status tokens too.
  const mutedContrast = await page.evaluate(() => {
    const parse = (value) => {
      const match = value.match(/rgba?\(([^)]+)\)/)
      return match ? match[1].split(',').slice(0, 3).map(Number) : null
    }
    const lum = ([r, g, b]) => {
      const channel = (v) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
    }
    const ratio = (text, background) => {
      const a = lum(parse(text))
      const b = lum(parse(background))
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    }
    const samples = [
      ['.content .intro', '.content'],
      ['.content .body p', '.content .section'],
      ['.faq .intro', '.faq'],
      ['.contribute .intro', '.contribute'],
      ['.site-footer .blurb', '.site-footer'],
    ]
    return samples.map(([textSelector, backgroundSelector]) => {
      const text = document.querySelector(textSelector)
      const background = document.querySelector(backgroundSelector)
      if (!text || !background) return [textSelector, Number.NaN]
      return [textSelector, ratio(getComputedStyle(text).color, getComputedStyle(background).backgroundColor)]
    })
  })
  check(
    'muted copy meets 4.5:1 on its own background',
    mutedContrast.every(([, ratio]) => ratio >= 4.5),
    mutedContrast.map(([name, ratio]) => `${name} ${Number.isFinite(ratio) ? ratio.toFixed(2) : 'n/a'}`).join(', '),
  )

  // The no-build message is explicit, in the hero and in the FAQ.
  check('hero says no build is downloadable', /no build to download/i.test((await page.textContent('.hero .no-build')) ?? ''))
  check(
    'faq answers whether it can be downloaded',
    (await page.locator('#faq details summary', { hasText: 'download it today' }).count()) === 1,
  )
  // The animated iceberg is now a background layer: centered, hidden from AT,
  // slowly looping while the red glyph rain draws in front of it.
  const bgArt = await page.evaluate(() => {
    const svg = document.querySelector('[data-background-iceberg] svg')
    if (!svg) return null
    const styles = [...svg.querySelectorAll('style')].map((node) => node.textContent ?? '')
    const box = svg.getBoundingClientRect()
    const cx = box.left + box.width / 2
    const cy = box.top + box.height / 2
    return {
      viewBox: svg.getAttribute('viewBox'),
      fragments: svg.querySelectorAll('polygon.bw-frag').length,
      lines: svg.querySelectorAll('line').length,
      loop: styles.some((text) => /bwPiece/.test(text) && /infinite/.test(text)),
      reduced: styles.some((text) => /prefers-reduced-motion/.test(text)),
      hidden: !!svg.closest('[aria-hidden="true"]'),
      heroCover: !!document.querySelector('.hero .cover, .hero .cover-art'),
      width: Math.round(box.width),
      dx: Math.round(cx - window.innerWidth / 2),
      dy: Math.round(cy - window.innerHeight / 2),
      opacity: Number.parseFloat(getComputedStyle(svg).opacity),
    }
  })
  check(
    'animated iceberg is centered in the background layer',
    !!bgArt &&
      bgArt.viewBox === '0 0 512 512' &&
      bgArt.fragments >= 40 &&
      bgArt.lines === 0 &&
      bgArt.loop &&
      bgArt.reduced &&
      bgArt.hidden &&
      !bgArt.heroCover &&
      bgArt.width >= 240 &&
      Math.abs(bgArt.dx) <= 2 &&
      Math.abs(bgArt.dy) <= 2 &&
      bgArt.opacity >= 0.3 &&
      bgArt.opacity <= 0.75,
    JSON.stringify(bgArt),
  )

  const matrix = await page.evaluate(() => {
    const el = document.querySelector('canvas[data-matrix-rain]')
    if (!el) return null
    const box = el.getBoundingClientRect()
    const ctx = el.getContext('2d')
    let lit = 0
    if (ctx && el.width > 0 && el.height > 0) {
      const data = ctx.getImageData(0, 0, el.width, el.height).data
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 8) lit += 1
      }
    }
    const style = getComputedStyle(el)
    return {
      fixed: style.position === 'fixed',
      pointerEvents: style.pointerEvents,
      ariaHidden: el.getAttribute('aria-hidden'),
      width: Math.round(box.width),
      height: Math.round(box.height),
      lit,
      opacity: Number.parseFloat(style.opacity),
    }
  })
  check(
    'background matrix rain canvas draws behind content',
    !!matrix &&
      matrix.fixed &&
      matrix.pointerEvents === 'none' &&
      matrix.ariaHidden === 'true' &&
      matrix.width >= 300 &&
      matrix.height >= 300 &&
      matrix.lit > 300 &&
      matrix.opacity >= 0.7,
    JSON.stringify(matrix),
  )

  const brandIcon = await page.evaluate(() => {
    const svg = document.querySelector('.brand .monogram svg')
    if (!svg) return null
    const styles = [...svg.querySelectorAll('style')].map((node) => node.textContent ?? '')
    return {
      viewBox: svg.getAttribute('viewBox'),
      fragments: svg.querySelectorAll('polygon.bw-frag').length,
      loop: styles.some((text) => /bwIconPiece/.test(text) && /infinite/.test(text)),
      reduced: styles.some((text) => /prefers-reduced-motion/.test(text)),
      width: Math.round(svg.getBoundingClientRect().width),
    }
  })
  check(
    'header monogram is the animated iceberg icon SVG',
    !!brandIcon &&
      brandIcon.viewBox === '0 0 512 512' &&
      brandIcon.fragments >= 40 &&
      brandIcon.loop &&
      brandIcon.reduced &&
      brandIcon.width >= 28,
    JSON.stringify(brandIcon),
  )

  // The contribution section is mounted and the public-repository message is explicit.
  const contribute = page.locator('#contribute')
  check('contribute section is mounted', (await contribute.count()) === 1)
  check(
    'public development is explicit',
    ((await contribute.innerText()) ?? '').toLowerCase().includes('public repositories'),
  )
  const pageBody = (await page.textContent('body')) ?? ''
  const pageHead = await page.evaluate(() =>
    [
      document.title,
      ...[...document.querySelectorAll('meta[name], meta[property]')].map(
        (meta) => `${meta.getAttribute('name') ?? meta.getAttribute('property')}: ${meta.getAttribute('content') ?? ''}`,
      ),
    ].join('\n'),
  )
  check(
    'page never points at the private organisation board',
    !/orgs\/Blackwall-xs\/projects\/1/.test(pageBody) &&
      !/organisation board/i.test(pageBody) &&
      !/task\s+board/i.test(pageBody) &&
      !/orgs\/Blackwall-xs\/projects\/1/.test(pageHead) &&
      !/task\s+board/i.test(pageHead),
    'private board, organisation board or task board mention found in the body or head',
  )
  check(
    'rendered head metadata says the runner core and its task issues are public',
    /runner core/i.test(pageHead) && /task issues/i.test(pageHead) && !/task\s+board/i.test(pageHead),
    pageHead.replace(/\s+/g, ' ').slice(0, 260),
  )
  const boardLinks = await page.evaluate(() =>
    [...document.querySelectorAll('#contribute .board-link')].map((link) => ({
      href: link.getAttribute('href'),
      target: link.getAttribute('target'),
      rel: link.getAttribute('rel') ?? '',
    })),
  )
  check(
    'task queue links to the public issues and the plan',
    boardLinks.some((link) => link.href === 'https://github.com/Blackwall-xs/blackwall-core/issues') &&
      boardLinks.some((link) => link.href === 'https://github.com/Blackwall-xs/blackwall-core/blob/main/docs/plan/PLAN.md') &&
      boardLinks.every((link) => link.target === '_blank' && link.rel.includes('noreferrer') && link.rel.includes('noopener')),
    JSON.stringify(boardLinks),
  )
  const boardLinkHeights = await page.evaluate(() =>
    [...document.querySelectorAll('#contribute .board-link')].map((link) => Math.round(link.getBoundingClientRect().height)),
  )
  check(
    'task queue links are at least 44px tall',
    boardLinkHeights.length === boardLinks.length && boardLinkHeights.every((height) => height >= 44),
    boardLinkHeights.join(', '),
  )
  const queueRows = await page.evaluate(() =>
    [...document.querySelectorAll('#contribute .board-row')].map((row) => (row.textContent ?? '').replace(/\s+/g, ' ').trim()),
  )
  check(
    'task queue does not label a row as board access',
    queueRows.every((row) => !/^(access|acesso)\b/i.test(row)),
    queueRows.join(' | '),
  )
  const filledControls = await page.evaluate(() => {
    const parse = (value) => {
      const match = value.match(/rgba?\(([^)]+)\)/)
      if (!match) return null
      const parts = match[1].split(',').map(Number)
      if (parts.length > 3 && parts[3] === 0) return null
      return parts.slice(0, 3)
    }
    const lum = ([r, g, b]) => {
      const channel = (v) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
    }
    const ratio = (fg, bg) => {
      const a = lum(fg)
      const b = lum(bg)
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    }
    const bodyBg = parse(getComputedStyle(document.body).backgroundColor)
    return ['.lang-btn.on', '.hero .btn-primary', '#contribute .btn.solid', '#contribute .num'].map((selector) => {
      const el = document.querySelector(selector)
      if (!el) return [selector, Number.NaN]
      const style = getComputedStyle(el)
      const bg = parse(style.backgroundColor)
      const background = bg && bg.every(Number.isFinite) ? bg : bodyBg
      const fg = parse(style.color)
      return [selector, fg && background ? ratio(fg, background) : Number.NaN]
    })
  })
  check(
    'filled controls meet 4.5:1 text contrast',
    filledControls.every(([, ratio]) => ratio >= 4.5),
    filledControls.map(([name, ratio]) => `${name} ${Number.isFinite(ratio) ? ratio.toFixed(2) : 'n/a'}`).join(', '),
  )
  const tinyLabels = await page.evaluate(() => {
    const small = []
    for (const el of document.querySelectorAll('p, span, li, a, dt, dd, summary, button, h1, h2, h3, time')) {
      const hasText = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())
      if (!hasText) continue
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) continue
      const style = getComputedStyle(el)
      if (style.visibility === 'hidden' || style.display === 'none') continue
      if (parseFloat(style.fontSize) < 11) {
        small.push(`${el.tagName}.${el.className} ${style.fontSize} ${el.textContent.trim().slice(0, 30)}`)
      }
    }
    return small
  })
  check('visible text is at least 11px', tinyLabels.length === 0, tinyLabels.slice(0, 5).join(' | '))
  check(
    'hero states the public repositories',
    ((await page.textContent('.hero .privacy')) ?? '').includes('GitHub'),
  )
  const discordHref = await page.getAttribute('.header-discord', 'href')
  check(
    'header Discord button points at the Discord invite',
    discordHref === 'https://discord.gg/eeuYhcP3av',
    discordHref ?? '',
  )
  check('header Discord button is visible', await page.locator('.header-discord').isVisible())
  const navBox = await page.locator('.links').boundingBox()
  const discordBox = await page.locator('.header-discord').boundingBox()
  const langBox = await page.locator('.lang').boundingBox()
  check(
    'Discord sits between navigation and language switch',
    !!navBox &&
      !!discordBox &&
      !!langBox &&
      navBox.x + navBox.width <= discordBox.x + 1 &&
      discordBox.x + discordBox.width <= langBox.x + 1,
    [navBox?.x, discordBox?.x, langBox?.x].join(' | '),
  )
  const githubHref = await page.getAttribute('.header-github', 'href')
  check(
    'header GitHub button points at the organisation',
    githubHref === 'https://github.com/Blackwall-xs',
    githubHref ?? '',
  )
  const githubTarget = await page.getAttribute('.header-github', 'target')
  const githubRel = (await page.getAttribute('.header-github', 'rel')) ?? ''
  check(
    'header GitHub button opens in a new tab safely',
    githubTarget === '_blank' && githubRel.includes('noreferrer') && githubRel.includes('noopener'),
    `${githubTarget ?? ''} / ${githubRel}`,
  )
  check('header GitHub button is visible', await page.locator('.header-github').isVisible())
  const githubBox = await page.locator('.header-github').boundingBox()
  check(
    'GitHub sits between navigation and language switch',
    !!navBox &&
      !!githubBox &&
      !!discordBox &&
      !!langBox &&
      navBox.x + navBox.width <= githubBox.x + 1 &&
      githubBox.x + githubBox.width <= discordBox.x + 1 &&
      discordBox.x + discordBox.width <= langBox.x + 1,
    [navBox?.x, githubBox?.x, discordBox?.x, langBox?.x].join(' | '),
  )
  check(
    'header GitHub button is labelled for screen readers',
    (await page.getAttribute('.header-github', 'aria-label')) === 'Blackwall on GitHub',
    (await page.getAttribute('.header-github', 'aria-label')) ?? '',
  )

  // The Contribute CTA row carries the GitHub button beside Discord and status.
  const ctaGithub = page.locator('#contribute .cta a.cta-github')
  const ctaGithubCount = await ctaGithub.count()
  const ctaGithubHref = ctaGithubCount === 1 ? await ctaGithub.getAttribute('href') : null
  check(
    'Contribute GitHub button points at blackwall-core',
    ctaGithubHref === 'https://github.com/Blackwall-xs/blackwall-core',
    ctaGithubHref ?? '',
  )
  const ctaGithubTarget = ctaGithubCount === 1 ? await ctaGithub.getAttribute('target') : null
  const ctaGithubRel = ctaGithubCount === 1 ? (await ctaGithub.getAttribute('rel')) ?? '' : ''
  check(
    'Contribute GitHub button opens in a new tab safely',
    ctaGithubTarget === '_blank' && ctaGithubRel.includes('noreferrer') && ctaGithubRel.includes('noopener'),
    `${ctaGithubTarget ?? ''} / ${ctaGithubRel}`,
  )
  check(
    'Contribute GitHub button is visible in the CTA row',
    ctaGithubCount === 1 && (await ctaGithub.isVisible()),
  )
  check('Source button removed from header', (await page.locator('.site-header .source, .site-header .mobile-source').count()) === 0)
  const repoLinks = await page.evaluate(() =>
    [...document.querySelectorAll('a[href*="github.com"]')].map((link) => link.getAttribute('href')),
  )
  check(
    'every linked repository is in the public org',
    repoLinks.every((href) => !href || /^https:\/\/github\.com\/Blackwall-xs(?:\/|$)/.test(href)),
    repoLinks.join(' | '),
  )
  check(
    'the public site repository is linked once',
    repoLinks.filter((href) => href === 'https://github.com/Blackwall-xs/Blackwall-xs.github.io').length === 1,
    repoLinks.join(' | '),
  )

  // Tabs. The hero button above already moved them, so start from Simple.
  await page.getByRole('tab', { name: 'Simple' }).click()
  const firstTitle = (await page.textContent('#content-title'))?.trim() ?? ''
  await page.getByRole('tab', { name: 'Advanced' }).click()
  const secondTitle = (await page.textContent('#content-title'))?.trim() ?? ''
  check('tabs switch content', firstTitle !== secondTitle, `${firstTitle} -> ${secondTitle}`)
  check('advanced panel has a code block', (await page.locator('.code').count()) === 1)
  const tabLabelsEn = (await page.locator('.tablist .tab').allTextContents()).map((text) => text.trim())
  check('tab strip lists the two detail views', tabLabelsEn.length === 2, tabLabelsEn.join(' | '))

  // Language switch: two real buttons, and every string follows, tabs included.
  await page.getByRole('button', { name: 'Português' }).click()
  const ptHeadline = (await page.textContent('h1'))?.trim() ?? ''
  check('toggle switches to Portuguese', ptHeadline.includes('Títulos do Xbox Series X|S'), ptHeadline)
  check('document lang follows the toggle', (await page.getAttribute('html', 'lang')) === 'pt-PT')
  check('document title follows the toggle', (await page.title()).includes('runner de títulos'), await page.title())
  const ptBody = (await page.textContent('body')) ?? ''
  const ptQueueRows = await page.evaluate(() =>
    [...document.querySelectorAll('#contribute .board-row')].map((row) => (row.textContent ?? '').replace(/\s+/g, ' ').trim()),
  )
  check(
    'private board is not mentioned in Portuguese either',
    !/projects\/1/.test(ptBody) &&
      !/quadro da organização/i.test(ptBody) &&
      !/task\s+board/i.test(ptBody) &&
      ptQueueRows.every((row) => !/^(access|acesso)\b/i.test(row)),
  )
  const tabLabelsPt = (await page.locator('.tablist .tab').allTextContents()).map((text) => text.trim())
  check('tab labels follow the language change', tabLabelsPt.join('|') === 'Simples|Avançado', tabLabelsPt.join(' | '))
  const pressedStates = await page.evaluate(() =>
    [...document.querySelectorAll('.lang .lang-btn')].map((button) => ({
      label: button.getAttribute('aria-label'),
      pressed: button.getAttribute('aria-pressed'),
    })),
  )
  check(
    'language buttons expose aria-pressed',
    pressedStates.length === 2 &&
      pressedStates.some((state) => state.label === 'Português' && state.pressed === 'true') &&
      pressedStates.some((state) => state.label === 'English' && state.pressed === 'false'),
    JSON.stringify(pressedStates),
  )
  check(
    'no Netwatch/barrier caption remains',
    !/NETWATCH|BARRIER ONLINE|BARREIRA ONLINE/i.test((await page.textContent('body')) ?? ''),
  )
  check(
    'primary nav label follows the toggle',
    (await page.getAttribute('.links', 'aria-label')) === 'Navegação principal',
    (await page.getAttribute('.links', 'aria-label')) ?? '',
  )
  check(
    'nav labels follow the toggle',
    ((await page.textContent('.links a')) ?? '').includes('Estado'),
    (await page.textContent('.links a')) ?? '',
  )
  check(
    'public notice follows the toggle',
    ((await page.textContent('.hero .privacy')) ?? '').includes('GitHub'),
  )
  check(
    'status copy follows the toggle',
    ((await page.textContent('.status .intro')) ?? '').includes('plano público em Blackwall-xs/blackwall-core'),
    (await page.textContent('.status .intro')) ?? '',
  )
  await page.screenshot({ path: join(OUT, 'site-pt-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: 'English' }).click()
  check('toggle returns to English', ((await page.textContent('h1')) ?? '').includes('Xbox Series X|S titles'))
  check('document title returns to English', (await page.title()).includes('Xbox Series X|S title runner'), await page.title())

  // One current marker in the navigation, not one per mechanism.
  const currentMarkers = await page.evaluate(() => {
    window.scrollTo({ top: document.getElementById('status').offsetTop + 40, behavior: 'instant' })
    return [...document.querySelectorAll('.links a')].filter((link) => link.dataset.current === 'true').length
  })
  check('the navigation marks one current item', currentMarkers === 1, String(currentMarkers))

  // Smooth scrolling would race the capture, so jump instantly.
  const jump = async (target) => {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), target)
    await page.waitForTimeout(150)
  }
  await jump(0)
  await page.screenshot({ path: join(OUT, 'site-en-hero.png') })
  await jump(await page.evaluate(() => document.getElementById('status').offsetTop))
  await page.screenshot({ path: join(OUT, 'site-en-status.png') })
  await page.screenshot({ path: join(OUT, 'site-en-desktop.png'), fullPage: true })

  // The desktop nav gains a Discord button; it must still fit below 1080px.
  const tablet = await browser.newPage({ viewport: { width: 1024, height: 800 } })
  await tablet.goto(`${ORIGIN}${BASE}`, { waitUntil: 'networkidle' })
  const tabletOverflow = await tablet.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  check('no horizontal overflow at 1024px', tabletOverflow <= 0, `${tabletOverflow}px`)
  check('header Discord button visible at 1024px', await tablet.locator('.header-discord').isVisible())
  check('header GitHub button visible at 1024px', await tablet.locator('.header-github').isVisible())
  await tablet.close()

  // Narrow tablet and small-phone widths must keep the header controls inside the page.
  for (const width of [320, 360, 768]) {
    const viewportPage = await browser.newPage({ viewport: { width, height: 800 } })
    await viewportPage.goto(`${ORIGIN}${BASE}`, { waitUntil: 'networkidle' })
    const viewportOverflow = await viewportPage.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    check(`no horizontal overflow at ${width}px`, viewportOverflow <= 0, `${viewportOverflow}px`)
    check(`header Discord button visible at ${width}px`, await viewportPage.locator('.header-discord').isVisible())
    check(`header GitHub button visible at ${width}px`, await viewportPage.locator('.header-github').isVisible())
    await viewportPage.close()
  }

  // Mobile layout must not scroll sideways.
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await mobile.goto(`${ORIGIN}${BASE}`, { waitUntil: 'networkidle' })
  const overflow = await mobile.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  check('no horizontal overflow at 390px', overflow <= 0, `${overflow}px`)

  // Chips wrap instead of one chip stretching across the whole content width.
  const chipLayout = await mobile.evaluate(() => {
    const list = document.querySelector('.chips')
    const style = window.getComputedStyle(list)
    const listWidth = list.getBoundingClientRect().width
    const chips = [...list.querySelectorAll('.chip')].map((chip) => {
      const box = chip.getBoundingClientRect()
      return { width: box.width, top: Math.round(box.top) }
    })
    return { listWidth, chips, rowGap: parseFloat(style.rowGap) || 0, rows: new Set(chips.map((chip) => chip.top)).size }
  })
  check(
    'no hero chip spans the content width at 390px',
    chipLayout.chips.every((chip) => chip.width < chipLayout.listWidth - 8),
    JSON.stringify(chipLayout),
  )
  check('hero chips keep a row gap when they wrap', chipLayout.rowGap > 0, `${chipLayout.rowGap}px`)

  // The compact header must keep Status and FAQ reachable on phones. Every
  // matching control is measured, not only the first one, and the same check
  // runs again in Portuguese.
  const CONTROL_SELECTORS = [
    '.header-github',
    '.header-discord',
    '.menu-toggle',
    '.top-link',
    '.icon-link',
    '#contribute .btn',
    '#contribute .board-link',
  ]
  const measureMobileControls = (target) =>
    target.evaluate(
      (selectors) =>
        selectors.flatMap((selector) =>
          [...document.querySelectorAll(selector)].map((el, index) => {
            const box = el.getBoundingClientRect()
            return {
              selector,
              index,
              width: Math.round(box.width),
              height: Math.round(box.height),
              label: (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 24),
            }
          }),
        ),
      CONTROL_SELECTORS,
    )
  const formatControls = (controls) =>
    controls.map(({ selector, index, width, height }) => `${selector}[${index}] ${width}x${height}`).join(', ')
  const missingControlGroups = (controls) =>
    CONTROL_SELECTORS.filter((selector) => !controls.some((control) => control.selector === selector))
  const mobileChrome = await measureMobileControls(mobile)
  check(
    'header, footer, task queue and call-to-action controls are at least 44px tall on mobile',
    missingControlGroups(mobileChrome).length === 0 && mobileChrome.every(({ height }) => height >= 44),
    missingControlGroups(mobileChrome).length
      ? `missing: ${missingControlGroups(mobileChrome).join(', ')}`
      : formatControls(mobileChrome),
  )
  await mobile.getByRole('button', { name: 'Português' }).click()
  check('mobile page switches to Portuguese', ((await mobile.textContent('h1')) ?? '').includes('Títulos do Xbox Series X|S'))
  const mobileChromePt = await measureMobileControls(mobile)
  const mobileChromePtComplete =
    missingControlGroups(mobileChromePt).length === 0 &&
    CONTROL_SELECTORS.every(
      (selector) =>
        mobileChromePt.filter((control) => control.selector === selector).length ===
        mobileChrome.filter((control) => control.selector === selector).length,
    )
  check(
    'every control is at least 44px tall on mobile in Portuguese too',
    mobileChromePtComplete && mobileChromePt.every(({ height }) => height >= 44),
    formatControls(mobileChromePt),
  )
  await mobile.getByRole('button', { name: 'English' }).click()
  check('mobile page returns to English', ((await mobile.textContent('h1')) ?? '').includes('Xbox Series X|S titles'))
  const menuButton = mobile.getByRole('button', { name: 'Menu' })
  check('mobile menu button is visible', await menuButton.isVisible())
  await menuButton.click()
  const mobileNav = mobile.locator('#mobile-nav')
  check('mobile menu opens', await mobileNav.isVisible())
  const mobileLinks = (await mobileNav.locator('a').allTextContents()).map((text) => text.trim())
  check(
    'mobile menu keeps Status, FAQ, Discord and GitHub',
    mobileLinks.some((text) => text.startsWith('Status')) &&
      mobileLinks.some((text) => text.startsWith('FAQ')) &&
      mobileLinks.some((text) => text.startsWith('Discord')) &&
      mobileLinks.some((text) => text.startsWith('GitHub')),
    mobileLinks.join(' | '),
  )
  const mobileGithub = mobileNav.locator('a.mobile-github')
  const mobileGithubCount = await mobileGithub.count()
  check(
    'mobile menu carries a visible GitHub entry',
    mobileGithubCount === 1 && (await mobileGithub.isVisible()),
    String(mobileGithubCount),
  )
  const mobileGithubHref = mobileGithubCount === 1 ? await mobileGithub.getAttribute('href') : null
  check(
    'mobile GitHub entry points at the organisation',
    mobileGithubHref === 'https://github.com/Blackwall-xs',
    mobileGithubHref ?? '',
  )
  const mobileGithubTarget = mobileGithubCount === 1 ? await mobileGithub.getAttribute('target') : null
  const mobileGithubRel = mobileGithubCount === 1 ? (await mobileGithub.getAttribute('rel')) ?? '' : ''
  check(
    'mobile GitHub entry opens in a new tab safely',
    mobileGithubTarget === '_blank' && mobileGithubRel.includes('noreferrer') && mobileGithubRel.includes('noopener'),
    `${mobileGithubTarget ?? ''} / ${mobileGithubRel}`,
  )
  await mobile.screenshot({ path: join(OUT, 'site-en-mobile-menu.png'), fullPage: false })
  await mobileNav.locator('a[href="#status"]').click()
  await mobile.waitForTimeout(100)
  check('mobile menu closes after navigation', (await mobile.locator('#mobile-nav').count()) === 0)

  await mobile.screenshot({ path: join(OUT, 'site-en-mobile.png'), fullPage: true })

  check('no console errors', errors.length === 0, errors.join(' | '))
  check('no failed requests', failedRequests.length === 0, failedRequests.join(' | '))
} finally {
  await browser.close()
  server.close()
}

if (failures.length > 0) {
  console.error(`\nverify: ${failures.length} check(s) failed`)
  process.exit(1)
}
console.log('\nverify: all checks passed')
