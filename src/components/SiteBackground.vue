<script setup lang="ts">
import MatrixRain from './MatrixRain.vue'
import iceberg from '../../design-system/assets/logos/blackwall-logo-animated.svg?raw'
</script>

<template>
  <div class="site-background" aria-hidden="true" data-site-background>
    <div class="iceberg-bg" data-background-iceberg v-html="iceberg"></div>
    <MatrixRain />
  </div>
</template>

<style scoped>
.site-background {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.site-background::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: min(92vmin, 900px);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  background: radial-gradient(closest-side, rgba(229, 9, 20, 0.22), rgba(229, 9, 20, 0.07) 48%, transparent 72%);
  pointer-events: none;
}

.iceberg-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: grid;
  place-items: center;
}

.iceberg-bg :deep(svg) {
  display: block;
  width: min(74vmin, 720px);
  height: auto;
  opacity: 0.52;
  filter: drop-shadow(0 0 42px rgba(229, 9, 20, 0.35));
}

.site-background :deep(.matrix-rain) {
  z-index: 1;
}
</style>
