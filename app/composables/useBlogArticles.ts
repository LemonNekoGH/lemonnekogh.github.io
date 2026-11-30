import type { ArticlesCollectionItem } from '@nuxt/content'
import { colorForTag, formatYearMonth } from '~/utils/colors'

export type BlogArticle = ArticlesCollectionItem

export function useBlogArticles() {
  const { data } = useAsyncData('blog-articles', () =>
    queryCollection('articles').order('createTime', 'DESC').all(),
  )

  const posts = computed<BlogArticle[]>(() => data.value ?? [])

  const tags = computed<string[]>(() => {
    const set = new Set<string>()
    for (const post of posts.value) {
      if (Array.isArray(post.tags)) {
        for (const tag of post.tags) {
          set.add(tag)
        }
      }
    }
    return [...set]
  })

  const categories = computed<string[]>(() => {
    const set = new Set<string>()
    for (const post of posts.value) {
      if (post.category) {
        set.add(post.category)
      }
    }
    return [...set]
  })

  const tagColorMap = computed<Record<string, string>>(() => {
    const map: Record<string, string> = {}
    for (const tag of tags.value) {
      map[tag] = colorForTag(tag)
    }
    return map
  })

  const postsByMonth = computed<Record<string, BlogArticle[]>>(() => {
    const grouped: Record<string, BlogArticle[]> = {}
    for (const post of posts.value) {
      const month = formatYearMonth(post.createTime)
      if (!grouped[month]) {
        grouped[month] = []
      }
      grouped[month].push(post)
    }
    return grouped
  })

  return {
    posts,
    tags,
    categories,
    tagColorMap,
    postsByMonth,
  }
}
