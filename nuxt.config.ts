export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/devtools',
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
    '~/assets/css/main.css',
  ],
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
  devServer: {
    host: '127.0.0.1',
    port: 5773,
  },
  compatibilityDate: '2026-11-30',
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/'],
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
