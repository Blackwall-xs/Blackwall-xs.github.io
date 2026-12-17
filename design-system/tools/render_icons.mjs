#!/usr/bin/env node
// Rasterize the vector Blackwall icon into the PNG sizes used by launchers,
// window icons, favicons and app tiles.
//
// Usage (from a project that has playwright installed, e.g. the site repo):
//   node design-system/tools/render_icons.mjs
//
// Outputs under design-system/assets/icons:
//   icon-16.png, icon-24.png, icon-32.png, icon-48.png, icon-64.png,
//   icon-128.png, icon-180.png, icon-256.png, icon-512.png,
//   favicon-32.png, favicon-512.png, apple-touch-icon.png
// Then run tools/build_assets.py (it packs blackwall-icon.ico from icon-512.png).

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ICONS = join(ROOT, 'assets', 'icons')
const SVG = join(ICONS, 'blackwall-icon.svg')

let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch (err) {
  console.error('playwright is required to render the icon PNGs (run from a project that has it installed).')
  throw err
}

function chromiumCandidates() {
  const candidates = []
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) candidates.push(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE)
  if (process.env.LOCALAPPDATA) {
    const cache = join(process.env.LOCALAPPDATA, 'ms-playwright')
    if (existsSync(cache)) {
      for (const entry of readdirSync(cache)) {
        if (!entry.startsWith('chromium-')) continue
        for (const sub of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe', 'chrome-linux/chrome']) {
          const candidate = join(cache, entry, sub)
          if (existsSync(candidate)) candidates.push(candidate)
        }
      }
    }
  }
  for (const c of [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ]) {
    if (existsSync(c)) candidates.push(c)
  }
  return candidates
}

const svg = readFileSync(SVG, 'utf8')
const sizes = [16, 24, 32, 48, 64, 128, 180, 256, 512]
mkdirSync(ICONS, { recursive: true })

let browser
let lastErr
for (const executablePath of [undefined, ...chromiumCandidates()]) {
  try {
    browser = await chromium.launch(executablePath ? { executablePath } : {})
    break
  } catch (err) {
    lastErr = err
  }
}
if (!browser) throw lastErr ?? new Error('no chromium executable found')

try {
  const context = await browser.newContext({ deviceScaleFactor: 1 })
  for (const size of sizes) {
    const page = await context.newPage()
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(
      `<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style></head><body>${svg}</body></html>`,
      { waitUntil: 'load' },
    )
    const png = await page.screenshot({ omitBackground: true, type: 'png' })
    const out = join(ICONS, `icon-${size}.png`)
    writeFileSync(out, png)
    console.log(`assets/icons/icon-${size}.png ${png.length} B`)
    if (size === 32) writeFileSync(join(ICONS, 'favicon-32.png'), png)
    if (size === 180) writeFileSync(join(ICONS, 'apple-touch-icon.png'), png)
    if (size === 512) writeFileSync(join(ICONS, 'favicon-512.png'), png)
    await page.close()
  }
} finally {
  await browser.close()
}
// Public favicon SVG is the tiled vector icon.
writeFileSync(join(ICONS, 'favicon.svg'), readFileSync(SVG))
console.log('assets/icons/favicon.svg written')
