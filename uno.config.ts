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
      'ink': 'var(--color-ink)',
      'paper': 'var(--color-paper)',
      'surface': 'var(--color-surface)',
      'subtle': 'var(--color-subtle)',
      'muted': 'var(--color-text-muted)',
      'line': 'var(--color-border-subtle)',
      'on-accent': 'var(--color-on-accent)',
      'on-ink': 'var(--color-on-ink)',
      'accent': {
        DEFAULT: 'var(--color-accent)',
        text: 'var(--color-accent-text)',
      },
      'warning': {
        DEFAULT: 'var(--color-warning-border)',
        bg: 'var(--color-warning-bg)',
        text: 'var(--color-warning-text)',
      },
      'preloader': {
        pink: 'var(--color-preloader-pink)',
        blue: 'var(--color-preloader-blue)',
      },
    },
    fontSize: {
      'xs': ['var(--text-xs)', 'var(--leading-xs)'],
      'sm': ['var(--text-sm)', 'var(--leading-sm)'],
      'base': ['var(--text-base)', 'var(--leading-base)'],
      'lg': ['var(--text-lg)', 'var(--leading-lg)'],
      'xl': ['var(--text-xl)', 'var(--leading-xl)'],
      '2xl': ['var(--text-2xl)', 'var(--leading-2xl)'],
      '3xl': ['var(--text-3xl)', 'var(--leading-3xl)'],
      '4xl': ['var(--text-4xl)', 'var(--leading-4xl)'],
      'display': ['var(--text-display)', 'var(--leading-display)'],
      'control-sm': ['var(--text-sm)', 'var(--leading-control)'],
      'control-md': ['var(--text-base)', 'var(--leading-control)'],
    },
    fontFamily: {
      sans: 'var(--font-sans)',
      mono: 'var(--font-mono)',
    },
    maxWidth: {
      page: 'var(--layout-page)',
      content: 'var(--layout-content)',
    },
    borderRadius: {
      full: 'var(--radius-full)',
    },
  },
  shortcuts: {
    'page': 'mx-auto w-full max-w-page',
    'page-content': 'mx-auto w-full max-w-content',
    'page-stack': 'flex flex-col gap-[var(--layout-stack)]',
    'page-gutter': 'px-[var(--layout-gutter)] md:px-[var(--layout-gutter-md)]',
    'surface': 'border-2 border-solid border-ink bg-surface',
    'chip': 'inline-flex items-center gap-1.5 bg-ink px-3.5 py-1.5 text-sm font-semibold no-underline text-on-ink border-2 border-solid transition-[transform,border-color] duration-[var(--duration-fast)] hover:-translate-y-px hover:border-ink',
    'divider': 'h-0.5 border-t-2 border-solid border-ink',
    'divider-right': 'border-r-2 border-solid border-ink',
  },
})
