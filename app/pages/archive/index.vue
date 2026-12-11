<template>
  <div class="max-w-[900px] mx-auto">
    <div class="timeline">
      <section
        v-for="(monthPosts, month) of postsByMonth"
        :key="month"
        class="timeline-item"
      >
        <div
          class="timeline-dot"
          aria-hidden="true"
        />
        <div class="timeline-card">
          <h2 class="timeline-month">
            {{ month }}
          </h2>
          <div class="neko-divider" />
          <ul class="timeline-list">
            <li
              v-for="post in monthPosts"
              :key="post.path"
              class="timeline-row"
            >
              <NuxtLink
                :to="post.path"
                class="timeline-link"
              >
                {{ post.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { postsByMonth } = useBlogArticles()

useSeoMeta({
  title: '归档',
})
</script>

<style scoped>
.timeline {
  position: relative;
  padding-left: 28px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: var(--color-ink);
}

.timeline-item {
  position: relative;
}

.timeline-dot {
  position: absolute;
  left: -28px;
  top: 20px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--color-accent);
  border: var(--border);
}

.timeline-card {
  border: var(--border);
}

.timeline-month {
  margin: 0;
  padding: 14px 20px;
  font-size: 18px;
  font-weight: bold;
}

.timeline-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.timeline-row {
  border-bottom: 1px solid rgb(0 0 0 / 14%);
}

.timeline-row:last-child {
  border-bottom: none;
}

.timeline-link {
  display: block;
  padding: 12px 20px;
  text-decoration: none;
  color: inherit;
  transition:
    background-color 200ms ease,
    color 200ms ease;
}

.timeline-link:hover {
  background: var(--color-ink);
  color: var(--color-paper);
}
</style>
