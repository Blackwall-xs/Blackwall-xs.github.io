<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Subtle red cyberpunk glyph rain on a fixed canvas behind the page.
// Sparse columns, slow fall, low alpha, 30 fps, pauses when hidden and
// renders a still frame under prefers-reduced-motion.
const GLYPHS =
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF<>[]{}/\\=+*#%&'

interface Column {
  x: number
  y: number
  cell: number
  fontSize: number
  speed: number
  trail: number
  alpha: number
  hue: string
  glow: string
  glyphs: string[]
  lastRow: number
  active: boolean
}

const canvas = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let columns: Column[] = []
let width = 0
let height = 0
let dpr = 1
let raf = 0
let lastFrame = 0
let lastMutate = 0
let paused = false
let reduced = false
let ro: ResizeObserver | null = null

function pickGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '0'
}

function makeColumn(x: number, band: number, active: boolean): Column {
  const fontSize = band === 0 ? 13 + Math.random() * 3 : 16 + Math.random() * 4
  const cell = Math.round(fontSize * 1.45)
  const trail = Math.round(14 + Math.random() * 18)
  const speed = (band === 0 ? 20 : 32) + Math.random() * (band === 0 ? 22 : 36)
  const hueRoll = Math.random()
  const hue = hueRoll < 0.16 ? '255, 110, 118' : hueRoll < 0.5 ? '229, 9, 20' : '190, 8, 18'
  const glow = hueRoll < 0.16 ? '255, 80, 90' : '229, 9, 20'
  const glyphs = Array.from({ length: trail + 2 }, pickGlyph)
  const y = active ? Math.random() * (height + trail * cell) - trail * cell : -9999
  return {
    x,
    y,
    cell,
    fontSize,
    speed,
    trail,
    alpha: (band === 0 ? 0.20 : 0.28) + Math.random() * 0.2,
    hue,
    glow,
    glyphs,
    lastRow: Math.floor(y / cell),
    active,
  }
}

function buildColumns() {
  const colWidth = width < 640 ? 48 : width < 1100 ? 36 : 30
  const count = Math.max(4, Math.floor(width / colWidth))
  const next: Column[] = []
  for (let i = 0; i < count; i += 1) {
    // Leave clear gaps between clusters so the page stays clean.
    const gap = Math.random() < 0.18
    if (gap) continue
    const band = Math.random() < 0.45 ? 0 : 1
    const x = i * colWidth + colWidth * 0.5 + (Math.random() - 0.5) * 10
    next.push(makeColumn(x, band, true))
  }
  columns = next
}

function resize() {
  const el = canvas.value
  if (!el) return
  width = window.innerWidth
  height = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  el.width = Math.round(width * dpr)
  el.height = Math.round(height * dpr)
  el.style.width = `${width}px`
  el.style.height = `${height}px`
  ctx = el.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  buildColumns()
  draw(0)
}

function draw(dt: number) {
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  if (reduced) {
    for (const col of columns) {
      const baseY = ((col.x * 7.3 + col.speed * 11) % (height + col.cell)) - col.cell
      ctx.font = `600 ${col.fontSize}px "Cascadia Mono", Consolas, monospace`
      for (let k = 0; k < col.trail; k += 1) {
        const y = baseY - k * col.cell
        if (y < -col.cell || y > height + col.cell) continue
        const fade = Math.pow(1 - k / col.trail, 1.7)
        ctx.fillStyle = `rgba(${col.hue}, ${(col.alpha * fade).toFixed(3)})`
        ctx.fillText(col.glyphs[k] ?? '0', col.x, y)
      }
    }
    return
  }

  const now = performance.now()
  const mutate = now - lastMutate > 140
  if (mutate) lastMutate = now

  for (const col of columns) {
    col.y += col.speed * dt
    const row = Math.floor(col.y / col.cell)
    while (row > col.lastRow) {
      col.glyphs.unshift(pickGlyph())
      col.glyphs.pop()
      col.lastRow += 1
    }
    // A little glitch: occasionally swap one trail glyph.
    if (mutate && Math.random() < 0.03) {
      const at = 1 + Math.floor(Math.random() * (col.trail - 1))
      col.glyphs[at] = pickGlyph()
    }
    const tailY = col.y - col.trail * col.cell
    if (tailY > height + col.cell) {
      col.y = -col.cell * (2 + Math.random() * 10)
      col.lastRow = Math.floor(col.y / col.cell)
      col.speed = 20 + Math.random() * 40
      col.alpha = 0.2 + Math.random() * 0.22
    }

    ctx.font = `600 ${col.fontSize}px "Cascadia Mono", Consolas, monospace`
    for (let k = col.trail - 1; k >= 0; k -= 1) {
      const y = col.y - k * col.cell
      if (y < -col.cell || y > height + col.cell) continue
      const fade = Math.pow(1 - k / col.trail, 1.9)
      const a = col.alpha * fade
      if (k === 0) {
        ctx.shadowColor = `rgba(${col.glow}, 0.75)`
        ctx.shadowBlur = 10
        ctx.fillStyle = `rgba(${col.hue}, ${Math.min(0.9, col.alpha * 2.1).toFixed(3)})`
      } else {
        ctx.shadowBlur = 0
        ctx.fillStyle = `rgba(${col.hue}, ${a.toFixed(3)})`
      }
      ctx.fillText(col.glyphs[k] ?? '0', col.x, y)
    }
  }
  ctx.shadowBlur = 0
}

function frame(t: number) {
  if (paused || reduced) return
  const step = 1000 / 30
  if (t - lastFrame >= step) {
    const dt = Math.min(0.1, (t - lastFrame) / 1000)
    lastFrame = t
    draw(dt)
  }
  raf = requestAnimationFrame(frame)
}

function start() {
  cancelAnimationFrame(raf)
  if (reduced) {
    draw(0)
    return
  }
  lastFrame = performance.now()
  raf = requestAnimationFrame(frame)
}

function onVisibility() {
  paused = document.hidden
  if (!paused) start()
}

onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resize()
  start()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', onVisibility)
  if ('ResizeObserver' in window && canvas.value) {
    ro = new ResizeObserver(() => resize())
    ro.observe(document.documentElement)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
  document.removeEventListener('visibilitychange', onVisibility)
  ro?.disconnect()
})
</script>

<template>
  <canvas ref="canvas" class="matrix-rain" aria-hidden="true" data-matrix-rain></canvas>
</template>

<style scoped>
.matrix-rain {
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  opacity: 0.9;
  /* Keep the center calmer so the content stays clean. */
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.95), rgba(0, 0, 0, 0.62) 38%, rgba(0, 0, 0, 0.9));
  -webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.95), rgba(0, 0, 0, 0.62) 38%, rgba(0, 0, 0, 0.9));
}

@media (prefers-reduced-motion: reduce) {
  .matrix-rain {
    opacity: 0.68;
  }
}
</style>
