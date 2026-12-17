<script setup lang="ts">
import { computed } from 'vue'
import type { TabId, UiStrings, SiteData } from '../content/types'

const props = defineProps<{
  ui: UiStrings
  data: SiteData
  activeTab: TabId
}>()

const emit = defineEmits<{
  (event: 'update:activeTab', tab: TabId): void
}>()

// The strip lists detail levels only. The ranking copy stays in both language
// files, but the tab is hidden until there is data to rank.
const tabs = computed<{ id: TabId; label: string }[]>(() => [
  { id: 'simple', label: props.ui.nav.simple },
  { id: 'advanced', label: props.ui.nav.advanced },
])

const PANEL_ID = 'content-panel'

function select(tab: TabId) {
  emit('update:activeTab', tab)
}

function onKeydown(event: KeyboardEvent, index: number) {
  const list = tabs.value
  const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: 0, End: list.length - 1 }
  const step = keys[event.key]
  if (step === undefined) return
  event.preventDefault()
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : (index + step + list.length) % list.length
  select(list[next].id)
  const el = document.getElementById(`tab-${list[next].id}`)
  el?.focus()
}
</script>

<template>
  <section id="content" class="content" aria-labelledby="content-title">
    <div class="wrap">
      <div class="tabs-head">
        <p class="eyebrow">{{ ui.contentEyebrow }}</p>
        <h2 id="content-title">{{ data.tabs[activeTab].title }}</h2>
        <p class="intro">{{ data.tabs[activeTab].intro }}</p>
      </div>

      <div class="tablist" role="tablist" :aria-label="ui.a11y.contentTabs">
        <button
          v-for="(tab, index) in tabs"
          :id="`tab-${tab.id}`"
          :key="tab.id"
          class="tab"
          role="tab"
          type="button"
          :aria-selected="activeTab === tab.id"
          :aria-controls="PANEL_ID"
          :tabindex="activeTab === tab.id ? 0 : -1"
          :data-active="activeTab === tab.id"
          @click="select(tab.id)"
          @keydown="onKeydown($event, index)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div
        :id="PANEL_ID"
        class="panel"
        role="tabpanel"
        :aria-labelledby="`tab-${activeTab}`"
        tabindex="0"
      >
        <article v-for="section in data.tabs[activeTab].sections" :id="section.id" :key="section.id" class="section">
          <h3>{{ section.heading }}</h3>
          <div class="body">
            <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
            <ul v-if="section.bullets" class="bullets">
              <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
            </ul>
            <pre v-if="section.code" class="code"><code>{{ section.code }}</code></pre>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.content {
  padding: var(--section-space) 0;
  border-bottom: 1px solid var(--border);
}

.tabs-head {
  max-width: 70ch;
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

.tablist {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 1.85rem 0 0;
  padding: 0.35rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius);
  background: var(--panel);
  width: fit-content;
  max-width: 100%;
}

.tab {
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--faint);
  background: none;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  padding: 0.46rem 1rem;
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  transition:
    color 0.05s steps(1),
    background 0.05s steps(1),
    border-color 0.05s steps(1);
}

.tab:hover {
  color: var(--signal-cyan);
}

.tab[data-active='true'] {
  color: var(--signal-cyan);
  background: rgba(34, 211, 238, 0.1);
  border-color: var(--signal-cyan);
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.16);
}

.panel {
  margin-top: 1.85rem;
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: var(--border);
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.section {
  background: var(--panel);
  padding: 1.6rem 1.7rem;
  display: grid;
  grid-template-columns: minmax(0, 0.52fr) minmax(0, 1fr);
  gap: 1.75rem;
}

h3 {
  font-size: 1rem;
  color: var(--text);
  letter-spacing: 0.02em;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  min-width: 0;
}

.body p {
  color: var(--muted);
  font-size: 0.94rem;
  line-height: 1.72;
}

.bullets {
  margin: 0;
  padding-left: 1.1rem;
  color: var(--muted);
  font-size: 0.94rem;
  line-height: 1.7;
}

.bullets li::marker {
  color: var(--signal-cyan);
}

.code {
  margin: 0;
  padding: 1.05rem 1.15rem;
  background: #0b0b0b;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow-x: auto;
  color: #d6d6dd;
  font-size: 0.82rem;
  line-height: 1.65;
}

@media (max-width: 820px) {
  .section {
    grid-template-columns: 1fr;
    gap: 0.8rem;
    padding: 1.3rem 1.2rem;
  }
  .content {
    padding: var(--section-space) 0;
  }
}
</style>
