import { Feed } from 'feed'
import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async (event) => {
  const { public: { siteUrl } } = useRuntimeConfig(event)
  const articles = await queryCollection(event, 'articles')
    .order('createTime', 'DESC')
    .all()

  const feed = new Feed({
    title: '柠喵的布洛阁',
    description: '柠喵的博客，用于记录各种各样的东西',
    id: siteUrl,
    link: siteUrl,
    language: 'zh-CN',
    image: `${siteUrl}/images/og.png`,
    favicon: `${siteUrl}/images/favicon.png`,
    copyright: `© ${new Date().getFullYear()} 柠喵`,
    updated: new Date(),
    feedLinks: {
      rss2: `${siteUrl}/rss.xml`,
    },
    author: {
      name: '柠喵',
      link: siteUrl,
    },
  })

  for (const article of articles) {
    const link = `${siteUrl}${article.path}`

    feed.addItem({
      title: article.title ?? '无标题',
      id: link,
      link,
      description: article.description ?? '',
      date: new Date(article.createTime),
    })
  }

  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  return feed.rss2()
})
