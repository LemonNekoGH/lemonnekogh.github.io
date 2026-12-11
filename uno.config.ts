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
      warning: {
        DEFAULT: 'var(--color-warning-border)',
        bg: 'var(--color-warning-bg)',
        text: 'var(--color-warning-text)',
      },
      preloader: {
        pink: 'var(--color-preloader-pink)',
        blue: 'var(--color-preloader-blue)',
      },
    },
  },
  shortcuts: {
    'surface': 'border-2 border-solid border-ink bg-paper',
    'nav-link': 'font-bold no-underline text-ink border-2 border-solid px-2.5 py-[5px] transition-colors duration-[250ms] hover:border-ink active:bg-ink active:text-paper',
    'chip': 'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold no-underline text-paper border-2 border-solid transition-[transform,border-color] duration-150 hover:-translate-y-px hover:border-ink',
    'divider': 'h-0.5 border-t-2 border-solid border-ink',
    'divider-right': 'border-r-2 border-solid border-ink',
  },
})
