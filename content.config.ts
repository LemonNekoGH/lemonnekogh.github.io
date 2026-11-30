import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    articles: defineCollection({
      type: 'page',
      source: 'articles/**/*.md',
      schema: z.object({
        createTime: z.number(),
        category: z.string().optional(),
        tags: z.array(z.string()).optional(),
        abbrlink: z.union([z.string(), z.number()]).optional(),
        wip: z.boolean().optional(),
      }),
    }),
  },
})
