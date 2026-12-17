<script setup lang="ts">
import type { Feature, UiStrings } from '../content/types'

defineProps<{
  ui: UiStrings
  features: Feature[]
}>()

const pad = (index: number) => String(index + 1).padStart(2, '0')

// Decoration only: cyan, violet and ash. Status hues (green, amber, magenta,
// red) are reserved for data so no accent can read as a state.
const accents = ['var(--signal-cyan)', 'var(--signal-violet)', 'var(--faint)']

const accent = (index: number) => accents[index % accents.length]
</script>

<template>
  <section id="features" class="features" aria-labelledby="features-title">
    <div class="wrap">
      <header class="head">
        <p class="eyebrow">{{ ui.features.eyebrow }}</p>
        <h2 id="features-title">{{ ui.features.title }}</h2>
        <p class="intro">{{ ui.features.intro }}</p>
      </header>

      <ul class="grid" role="list">
        <li v-for="(feature, index) in features" :key="feature.title" class="card" :style="{ '--card-accent': accent(index) }">
          <div class="card-top">
            <span class="meta">{{ feature.meta }}</span>
            <span class="index mono" aria-hidden="true">{{ pad(index) }}</span>
          </div>
          <h3>{{ feature.title }}</h3>
          <p class="body">{{ feature.body }}</p>
          <span class="tag">
            <span class="tag-dot" aria-hidden="true"></span>
            {{ feature.tag }}
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.features {
  padding: var(--section-space) 0;
  border-bottom: 1px solid var(--border);
}

.head {
  max-width: 62ch;
}

h2 {
  font-size: clamp(1.55rem, 2.6vw, 2.05rem);
  margin-top: 0.6rem;
}

.intro {
  color: var(--muted);
  margin-top: 0.7rem;
  font-size: 0.98rem;
  line-height: 1.7;
}

.grid {
  list-style: none;
  margin: 2rem 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  /* The grid gap owns the spacing; the prose `li + li` rule would offset every
     card after the first. */
  margin: 0;
  padding: 1.3rem 1.35rem 1.2rem;
  border: 1px solid var(--panel-border);
  border-top: 2px solid var(--card-accent, var(--signal-cyan));
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--panel-card), var(--panel-card-2));
  transition:
    border-color 0.05s steps(1),
    transform 0.05s steps(1),
    box-shadow 0.05s steps(1);
}

.card:hover {
  border-color: var(--card-accent, var(--signal-cyan));
  box-shadow: 0 0 24px color-mix(in srgb, var(--card-accent, var(--signal-cyan)) 16%, transparent);
  transform: translateY(-2px);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.meta {
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--card-accent, var(--signal-cyan));
  border: 1px solid color-mix(in srgb, var(--card-accent, var(--signal-cyan)) 45%, transparent);
  background: color-mix(in srgb, var(--card-accent, var(--signal-cyan)) 12%, transparent);
  border-radius: var(--radius-pill);
  padding: 0.18rem 0.55rem;
}

.index {
  font-size: var(--fs-label);
  color: color-mix(in srgb, var(--card-accent, var(--signal-cyan)) 70%, var(--faint));
  letter-spacing: 0.1em;
}

h3 {
  font-size: 1.02rem;
  letter-spacing: -0.005em;
  color: var(--text);
}

.body {
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.68;
  flex: 1;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: 0.05em;
  color: var(--faint);
  padding-top: 0.7rem;
  border-top: 1px solid var(--border);
}

.tag-dot {
  width: 5px;
  height: 5px;
  background: var(--card-accent, var(--signal-cyan));
  border-radius: var(--radius-pill);
  box-shadow: 0 0 7px color-mix(in srgb, var(--card-accent, var(--signal-cyan)) 80%, transparent);
}

@media (max-width: 1000px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .features {
    padding: var(--section-space) 0;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
