import { PRELOADER_COOLDOWN_MS, PRELOADER_FORCE_QUERY, PRELOADER_STORAGE_KEY } from './app/utils/preloader'

const SITE_URL = 'https://lemonnekogh.github.io'

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/devtools',
    '@nuxtjs/sitemap',
    '@unocss/nuxt',
  ],
  devtools: { enabled: true },
  app: {
    head: {
      titleTemplate: '%s - 柠喵的布洛阁',
      title: '柠喵的布洛阁',
      htmlAttrs: {
        lang: 'zh-CN',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '柠喵的博客，用于记录各种各样的东西' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/images/favicon.png' },
        { rel: 'alternate', type: 'application/rss+xml', title: '柠喵的布洛阁', href: `${SITE_URL}/rss.xml` },
      ],
      script: [
        {
          innerHTML: `try{const force=new URLSearchParams(location.search).has('${PRELOADER_FORCE_QUERY}');if(!force&&Date.now()-(+localStorage.getItem('${PRELOADER_STORAGE_KEY}')||0)<${PRELOADER_COOLDOWN_MS})document.documentElement.classList.add('preloader-skip')}catch{}`,
          tagPosition: 'head',
        },
      ],
      noscript: [
        { innerHTML: '<style>#loading-page{display:none!important}</style>' },
      ],
    },
    pageTransition: {
      name: 'fade-slide',
      mode: 'out-in',
    },
  },
  css: [
    'uno.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
  ],
  site: {
    url: SITE_URL,
    name: '柠喵的布洛阁',
  },
  content: {
    experimental: {
      sqliteConnector: 'native',
    },
    build: {
      markdown: {
        highlight: {
          theme: 'github-light',
          langs: ['ts', 'js', 'vue', 'html', 'css', 'less', 'json', 'bash', 'shell', 'xml', 'kotlin', 'go', 'sql'],
        },
      },
    },
  },
  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
    },
  },
  routeRules: {
    '/archive': { redirect: { to: '/timeline', statusCode: 301 } },
  },
  devServer: {
    host: '127.0.0.1',
    port: 5773,
  },
  compatibilityDate: '2026-11-30',
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/rss.xml'],
    },
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
  unocss: {
    autoImport: false,
  },
})
