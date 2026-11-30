<template>
  <div class="friends-container">
    <div class="grid">
      <a
        v-for="data of cards"
        :key="data.url"
        class="friend-card"
        :href="data.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        <div class="friend-avatar-wrap">
          <img
            :src="data.imageUrl"
            :alt="data.name"
            class="friend-avatar"
            loading="lazy"
          >
        </div>
        <div class="friend-name">{{ data.name }}</div>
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

<style lang="less" scoped>
.friends-container {
  max-width: 1220px;
  margin: 0 auto;
}

.grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.friend-card {
  display: flex;
  flex-direction: column;
  border: 2px solid #000000;
  text-decoration: none;
  color: inherit;
  overflow: hidden;
  transition: transform 200ms ease, background-color 200ms ease, color 200ms ease;

  &:hover {
    transform: translateY(-2px);
    background: #000000;
    color: #ffffff;
  }
}

.friend-avatar-wrap {
  aspect-ratio: 1 / 1;
  width: 100%;
  background: #f5f5f5;
  overflow: hidden;
  border-bottom: 2px solid #000000;
}

.friend-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.friend-name {
  padding: 14px 16px;
  font-size: 18px;
  font-weight: bold;
}

@media screen and (max-width: 600px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
