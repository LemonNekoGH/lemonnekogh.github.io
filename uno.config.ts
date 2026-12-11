import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3({ preflight: false }),
  ],
  content: {
    filesystem: [
      'app/**/*.{vue,ts}',
    ],
  },
  theme: {
    colors: {
      ink: 'var(--color-ink)',
      paper: 'var(--color-paper)',
      muted: 'var(--color-muted)',
      surface: 'var(--color-surface)',
      accent: {
        DEFAULT: 'var(--color-accent)',
        dark: 'var(--color-accent-dark)',
        light: 'var(--color-accent-light)',
      },
    },
  },
  shortcuts: {
    'surface': 'border-2 border-solid border-ink bg-paper',
    'nav-link': 'font-bold no-underline text-ink border-2 border-solid px-2.5 py-[5px] transition-colors duration-[250ms] hover:border-ink active:bg-ink active:text-paper',
  },
})
