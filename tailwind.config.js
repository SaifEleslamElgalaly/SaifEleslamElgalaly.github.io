/**
 * Tailwind source config.
 *
 * The compiled output is committed at assets/css/site.css, so deploying needs
 * no build step. Only re-run `npm run css` if you edit index.html or
 * src/input.css. See README.md.
 */
module.exports = {
  content: ['./index.html', './assets/js/site.js', './assets/js/demo.js'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      // Every colour resolves to a CSS custom property so the light/dark
      // toggle is a single attribute flip with no duplicated utilities.
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        raised: 'var(--raised)',
        line: 'var(--line)',
        fg: 'var(--fg)',
        muted: 'var(--muted)',
        accent: 'var(--accent)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      // A deliberately tight display scale: few sizes, big jumps.
      fontSize: {
        display: ['clamp(2.75rem, 7vw, 5.25rem)', { lineHeight: '0.95', letterSpacing: '-0.03em' }],
        title: ['clamp(1.75rem, 3.2vw, 2.5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        metric: ['clamp(2.5rem, 5vw, 3.75rem)', { lineHeight: '1', letterSpacing: '-0.03em' }],
      },
      maxWidth: { measure: '68ch' },
    },
  },
  plugins: [],
};
