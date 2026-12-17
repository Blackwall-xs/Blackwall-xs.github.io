/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,ts,html}'],
  darkMode: 'class',
  presets: [require('./design-system/tailwind.preset.cjs')],
}
