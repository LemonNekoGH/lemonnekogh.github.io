<template>
  <div>
    <PreloaderOverlay />
    <NuxtLoadingIndicator
      color="#000000"
      :height="2"
    />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
