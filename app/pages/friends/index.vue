<template>
  <div class="max-w-[1220px] mx-auto">
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <a
        v-for="data of cards"
        :key="data.url"
        class="surface flex flex-col overflow-hidden text-inherit no-underline transition-[transform,background-color,color] duration-200 hover:-translate-y-0.5 hover:bg-ink hover:text-paper"
        :href="data.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div class="aspect-square w-full overflow-hidden border-b-2 border-solid border-ink bg-[#f5f5f5]">
          <img
            :src="data.imageUrl"
            :alt="data.name"
            class="block h-full w-full object-cover"
            loading="lazy"
          >
        </div>
        <div class="px-4 py-3.5 text-lg font-bold">{{ data.name }}</div>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
interface CardData {
  name: string
  imageUrl: string
  url: string
}

const cards: CardData[] = [
  { name: 'NekoHit', imageUrl: 'https://www.nekohit.com/assets/images/cat-dark.png', url: 'https://www.nekohit.com' },
  { name: 'Arcucy', imageUrl: 'https://avatars.githubusercontent.com/u/73817556?s=200&v=4', url: 'https://github.com/Arcucy' },
  { name: 'ArcLight', imageUrl: '/images/arclight.png', url: 'https://arclight.arcucy.io' },
  { name: 'AyakaNeko', imageUrl: 'https://neko.ayaka.moe/img/avatar.jpg', url: 'https://neko.ayaka.moe/' },
  { name: '朵琳', imageUrl: 'http://blog.high-spirits.me/images/avatar.jpg', url: 'http://blog.high-spirits.me/' },
  { name: 'Remi IO 🦇', imageUrl: 'https://raw.githubusercontent.com/u-u-z/u-u-z/main/img/Remi_IO.JPG', url: 'https://linux.dog' },
]

useSeoMeta({
  title: '友链',
})
</script>
