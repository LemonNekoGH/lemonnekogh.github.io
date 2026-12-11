import { HstNuxt } from '@histoire/plugin-nuxt'
import { HstVue } from '@histoire/plugin-vue'
import { defineConfig } from 'histoire'

export default defineConfig({
  plugins: [
    HstVue(),
    HstNuxt({
      // Nuxt 4.7's client prefetch plugin touches `document` while stories are collected in Node.
      excludePlugins: ['deferred-prefetch'],
    }),
  ],
  storyMatch: ['app/**/*.story.vue'],
  theme: {
    title: '柠喵的布洛阁',
  },
  ui: {
    defaultArrange: 'list',
  },
})
