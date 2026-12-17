/*
 * BLACKWALL design system - canonical Tailwind preset (version 1.3.0).
 *
 * Any Tailwind project can reuse the brand tokens without copying values:
 *
 *   // tailwind.config.js
 *   const blackwall = require('./path/to/design-system/tailwind.preset.cjs')
 *   module.exports = {
 *     content: ['./index.html', './src/**\/*.{vue,ts,html}'],
 *     presets: [blackwall],
 *   }
 *
 * For non-Tailwind projects use tokens.css, which carries the CSS custom
 * properties this preset references.
 */
module.exports = {
  theme: {
    extend: {
      colors: {
        bg: '#080808',
        'bg-soft': '#0b0b0b',
        panel: 'var(--panel)',
        'panel-2': 'var(--panel-2)',
        'panel-card': 'var(--panel-card)',
        border: 'var(--panel-border)',
        hairline: 'var(--border)',
        track: 'var(--track)',
        'border-strong': 'var(--border-strong)',
        text: '#f2f2f7',
        muted: 'var(--muted)',
        faint: '#8e8e93',
        accent: '#e50914',
        'accent-dim': 'rgba(229, 9, 20, 0.12)',
        warm: '#ff1f29',
        ok: '#4ade80',
        warn: '#fbbf24',
        danger: '#f87171',
        signal: {
          cyan: '#22d3ee',
          amber: '#fbbf24',
          magenta: '#e879f9',
          violet: '#8b5cf6',
          green: '#4ade80',
          red: '#f87171',
        },
        status: {
          done: 'var(--status-done)',
          active: 'var(--status-active)',
          blocked: 'var(--status-blocked)',
          queued: 'var(--status-queued)',
          pass: 'var(--status-pass)',
          fail: 'var(--status-fail)',
        },
        blackwall: {
          void: '#080808',
          carbon: '#121212',
          gray: '#1e1e1e',
          red: '#e50914',
          neon: '#ff1f29',
          ash: '#8e8e93',
          white: '#f2f2f7',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"Cascadia Mono"', 'Consolas', '"Courier New"', 'monospace'],
        display: ['"Arial Black"', '"Segoe UI"', 'Impact', 'Haettenschweiler', '"Franklin Gothic Heavy"', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius)',
        lg: 'var(--radius-lg)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        'glow-red': '0 0 10px #e50914, 0 0 25px rgba(229, 9, 20, 0.4)',
        'flicker-neon': '0 0 15px #ff1f29, 0 0 35px rgba(255, 31, 41, 0.6)',
      },
      spacing: {
        maxw: '1200px',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
}
