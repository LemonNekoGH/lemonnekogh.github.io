<template>
  <div>
    <PreloaderOverlay />
    <PageTransitionOverlay />
    <NuxtLoadingIndicator
      color="#000000"
      :height="2"
    />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { public: { siteUrl } } = useRuntimeConfig()

useSeoMeta({
  ogType: 'website',
  ogSiteName: '柠喵的布洛阁',
  ogImage: `${siteUrl}/images/og.png`,
  twitterCard: 'summary_large_image',
  twitterImage: `${siteUrl}/images/og.png`,
})

useHead({
  link: [
    { rel: 'canonical', href: () => `${siteUrl}${route.path.replace(/\/+$/, '') || '/'}` },
  ],
})
</script>
