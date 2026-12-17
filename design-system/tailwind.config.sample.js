// Example consumer config for a project that uses the BLACKWALL design system.
// Copy or adapt this file; the token values live in tailwind.preset.cjs.
//
//   module.exports = {
//     content: ['./index.html', './src/**/*.{vue,ts,html}'],
//     presets: [require('./path/to/design-system/tailwind.preset.cjs')],
//   }

module.exports = {
  content: ['./index.html', './src/**/*.{vue,ts,html}'],
  presets: [require('./tailwind.preset.cjs')],
}
