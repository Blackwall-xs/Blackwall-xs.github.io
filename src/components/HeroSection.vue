<script setup lang="ts">
import { computed } from 'vue'
import type { StatusData, UiStrings } from '../content/types'
import banner from '../assets/blackwall-banner.webp'

const props = defineProps<{
  ui: UiStrings
  status: StatusData
}>()

const emit = defineEmits<{
  (event: 'select-tab', tab: 'simple' | 'advanced'): void
}>()

const gatesTotal = computed(() => props.status.gates.length)
const gatesPassing = computed(() => props.status.gates.filter((gate) => gate.state === 'pass').length)

const pipelineSteps = computed(() => props.ui.hero.pipeline.steps)

const currentStageName = computed(() => props.ui.status.stageNames[String(props.status.stage.current)] ?? '')
</script>

<template>
  <section class="hero">
    <div class="glow" aria-hidden="true"></div>

    <div class="wrap grid">
      <div class="copy">
        <p class="eyebrow live">
          <span class="pip" aria-hidden="true"></span>
          {{ ui.hero.eyebrow }}
        </p>
        <h1 class="fade-in">
          {{ ui.hero.title }}
          <span class="accent block">{{ ui.hero.titleAccent }}</span>
        </h1>
        <p class="lead fade-in" style="animation-delay: 0.1s">
          {{ ui.hero.lead }}
        </p>

        <p class="privacy fade-in" style="animation-delay: 0.15s">
          <span class="privacy-label mono">{{ ui.hero.privacyLabel }}</span>
          {{ ui.hero.privacy }}
          <a href="#contribute">{{ ui.hero.privacyLink }}</a>
        </p>

        <ul class="chips fade-in" role="list" style="animation-delay: 0.2s">
          <li class="chip chip-accent">
            {{ ui.hero.stageWord }} {{ status.stage.current }} {{ ui.hero.ofWord }} {{ status.stage.total }} · {{ currentStageName }}
          </li>
          <li class="chip">{{ ui.hero.core }}</li>
          <li class="chip">{{ ui.hero.license }}</li>
        </ul>

        <div class="actions fade-in" style="animation-delay: 0.3s">
          <a class="btn btn-primary" href="#status">
            {{ ui.nav.status }}
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M8 3v8M4.5 7.5 8 11l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a class="btn" href="#content" @click="emit('select-tab', 'advanced')">{{ ui.nav.advanced }}</a>
        </div>

        <p class="no-build mono fade-in" style="animation-delay: 0.35s">{{ ui.hero.noBuild }}</p>
      </div>

      <aside class="side">
        <figure class="cover slide-up">
          <img :src="banner" alt="" width="1100" height="825" fetchpriority="high" decoding="async" />
        </figure>

        <div class="panel hud slide-up" aria-hidden="true" style="animation-delay: 0.2s">
          <div class="panel-head">
            <span class="dot"></span>
            <span class="panel-label mono">{{ ui.hero.pipeline.label }}</span>
            <span class="panel-hint mono">{{ ui.hero.pipeline.hint }}</span>
          </div>
          <ol class="flow">
            <li v-for="(step, i) in pipelineSteps" :key="i">
              <span class="step mono">{{ i + 1 }}</span>
              <span class="what">{{ step.what }}</span>
              <span class="note mono">{{ step.note }}</span>
            </li>
          </ol>
        </div>
      </aside>
    </div>

    <div class="wrap">
      <dl class="stats fade-in" style="animation-delay: 0.4s">
        <div class="stat">
          <dt class="mono">{{ ui.hero.statStages }}</dt>
          <dd>
            {{ status.stage.current }}<span class="of">/{{ status.stage.total }}</span>
            <span class="stage-name mono">{{ currentStageName }}</span>
          </dd>
        </div>
        <div class="stat">
          <dt class="mono">{{ ui.hero.statTasks }}</dt>
          <dd>
            {{ status.totals.done }}<span class="of">/{{ status.totals.total }}</span>
          </dd>
        </div>
        <div class="stat">
          <dt class="mono">{{ ui.hero.statGates }}</dt>
          <dd class="ok">
            {{ gatesPassing }}<span class="of">/{{ gatesTotal }}</span>
          </dd>
        </div>
        <div class="stat wide">
          <dt class="mono">{{ ui.hero.statStack }}</dt>
          <dd class="stack">{{ ui.hero.statStackValue }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding: 3rem 0 0;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
}

.glow {
  position: absolute;
  inset: -30% -10% auto 40%;
  height: 34rem;
  background:
    radial-gradient(closest-side, rgba(229, 9, 20, 0.18), transparent 70%),
    radial-gradient(closest-side at 30% 40%, rgba(255, 31, 41, 0.1), transparent 72%);
  filter: blur(10px);
  pointer-events: none;
}

.grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
  gap: 3rem;
  align-items: start;
}

.live {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 1.1rem;
}

.pip {
  width: 6px;
  height: 6px;
  background: var(--signal-cyan);
  border-radius: var(--radius-pill);
  box-shadow: 0 0 9px rgba(34, 211, 238, 0.85);
}

h1 {
  font-size: clamp(2.05rem, 4.4vw, 3.4rem);
  line-height: 1.04;
  max-width: 22ch;
  margin-bottom: 1.2rem;
  font-weight: 900;
}

.accent {
  display: block;
  color: var(--warm);
  text-shadow:
    2px 0 rgba(229, 9, 20, 0.45),
    -2px 0 rgba(142, 142, 147, 0.22),
    0 0 26px rgba(255, 31, 41, 0.35);
}

.lead {
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.75;
  max-width: 58ch;
  margin-bottom: 1.6rem;
}

.privacy {
  max-width: 58ch;
  margin: -0.2rem 0 0;
  padding: 0.7rem 0.85rem;
  border-left: 2px solid var(--accent);
  border-radius: var(--radius-sm);
  background: rgba(229, 9, 20, 0.055);
  color: var(--muted);
  font-size: 0.85rem;
  line-height: 1.65;
}

.privacy-label {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--warm);
  font-size: var(--fs-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.privacy a {
  color: var(--text);
  border-bottom: 1px solid var(--accent);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 0.5rem;
  list-style: none;
  padding: 0;
  margin: 1.6rem 0 0;
}

.chip {
  margin: 0;
  font-family: var(--mono);
  font-size: 0.7rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  padding: 0.32rem 0.68rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-pill);
  background: rgba(22, 22, 24, 0.85);
  color: var(--muted);
}

.chip-accent {
  color: var(--status-active);
  border-color: color-mix(in srgb, var(--status-active) 50%, transparent);
  background: color-mix(in srgb, var(--status-active) 10%, transparent);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.8rem;
}

.no-build {
  margin-top: 0.9rem;
  font-size: 0.74rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--muted);
}

.no-build::before {
  content: "// ";
  color: var(--warm);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--mono);
  font-size: 0.76rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  padding: 0.72rem 1.1rem;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--panel);
  color: var(--text);
  transition:
    background-color 0.05s steps(1),
    color 0.05s steps(1),
    border-color 0.05s steps(1);
}

.btn svg {
  width: 0.9rem;
  height: 0.9rem;
}

.btn:hover {
  text-decoration: none;
  border-color: var(--warm);
  color: var(--warm);
}

.btn:active {
  transform: scale(0.98);
}

.btn-primary {
  background: var(--warm);
  border-color: var(--warm);
  color: #080808;
}

.btn-primary:hover {
  background: color-mix(in srgb, var(--warm) 82%, #ffffff);
  border-color: color-mix(in srgb, var(--warm) 82%, #ffffff);
  color: #080808;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.cover {
  position: relative;
  margin: 0;
  padding: 6px;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius);
  background: #0b0b0b;
}

.cover::before,
.cover::after {
  content: "";
  position: absolute;
  width: 16px;
  height: 16px;
  pointer-events: none;
}

.cover::before {
  top: 7px;
  left: 7px;
  border-top: 2px solid var(--signal-cyan);
  border-left: 2px solid var(--signal-cyan);
  border-top-left-radius: var(--radius-sm);
}

.cover::after {
  bottom: 7px;
  right: 7px;
  border-bottom: 2px solid var(--signal-magenta);
  border-right: 2px solid var(--signal-magenta);
  border-bottom-right-radius: var(--radius-sm);
}

.cover img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--radius-sm);
  filter: contrast(1.04) saturate(1.05);
}

.panel {
  position: relative;
  padding: 1.05rem 1.15rem 1.15rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--panel-card), var(--panel-card-2));
  box-shadow: inset 0 1px 0 var(--inset-highlight);
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding-bottom: 0.75rem;
  margin-bottom: 0.25rem;
  border-bottom: 1px solid var(--border);
}

.dot {
  width: 7px;
  height: 7px;
  background: var(--signal-cyan);
  border-radius: var(--radius-pill);
  box-shadow: 0 0 8px rgba(34, 211, 238, 0.8);
}

.panel-label {
  font-size: var(--fs-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
}

.panel-hint {
  margin-left: auto;
  font-size: var(--fs-label);
  letter-spacing: 0.08em;
  color: var(--faint);
}

.flow {
  list-style: none;
  margin: 0;
  padding: 0;
}

.flow li {
  position: relative;
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr);
  gap: 0.5rem;
  padding: 0.66rem 0;
  margin: 0;
}

.flow li::after {
  content: "";
  position: absolute;
  left: 0.58rem;
  top: 2rem;
  bottom: -0.1rem;
  width: 1px;
  background: linear-gradient(180deg, var(--border-strong), transparent);
}

.flow li:last-child::after {
  display: none;
}

.step {
  font-size: var(--fs-label);
  color: var(--signal-cyan);
  letter-spacing: 0.08em;
  padding-top: 0.18rem;
}

.what {
  font-size: 0.86rem;
  color: var(--text);
  line-height: 1.4;
}

.note {
  grid-column: 2;
  font-size: 0.72rem;
  color: var(--muted);
  letter-spacing: 0.02em;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 0.7fr)) minmax(0, 1.3fr);
  gap: 1px;
  margin: 2.6rem 0 0;
  padding: 0;
  border: 1px solid var(--panel-border);
  border-bottom: 0;
  border-radius: var(--radius) var(--radius) 0 0;
  overflow: hidden;
  background: var(--border);
}

.stat {
  margin: 0;
  padding: 1rem 1.3rem 1.1rem;
  background: var(--panel);
}

.stat dt {
  font-size: var(--fs-label);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.stat dd {
  margin: 0.35rem 0 0;
  font-family: var(--display);
  font-weight: 800;
  font-size: 1.6rem;
  letter-spacing: 0.02em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.stat dd.ok {
  color: var(--ok);
}

.stat dd .of {
  color: var(--faint);
  font-size: 0.9rem;
  font-weight: 500;
  margin-left: 0.1rem;
}

.stat dd .stage-name {
  display: block;
  margin-top: 0.2rem;
  font-size: var(--fs-label);
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

.stat dd.stack {
  font-family: var(--mono);
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.02em;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
    gap: 2.25rem;
  }
  .hero {
    padding: 2.6rem 0 0;
  }
  h1 {
    max-width: 26ch;
  }
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .stat.wide {
    grid-column: 1 / -1;
  }
  .cover {
    max-width: 30rem;
  }
}

@media (max-width: 640px) {
  .hero {
    padding: 2.2rem 0 0;
  }
  h1 {
    margin-bottom: 0.9rem;
  }
  .lead {
    margin-bottom: 1.15rem;
  }
  .chips {
    margin-top: 1.15rem;
  }
  .actions {
    margin-top: 1.25rem;
  }
  .no-build {
    margin-top: 0.75rem;
  }
  /* Keep the banner as a shallow strip on phones. Measured at 390x844 this
     cuts the hero by about 250px (to 1645px EN, 1726px PT); the status section
     still starts about two screens down, not one. */
  .cover img {
    aspect-ratio: 2 / 1;
  }
  .panel {
    padding: 0.85rem 1rem 0.9rem;
  }
  .flow li {
    padding: 0.5rem 0;
  }
  .flow li::after {
    top: 1.7rem;
  }
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 2rem;
  }
  .stat {
    padding: 0.85rem 0.95rem 0.95rem;
  }
  .stat.wide {
    grid-column: auto;
  }
  .stat dd.stack {
    font-size: 0.72rem;
  }
}

@media (max-width: 460px) {
  .stat dd {
    font-size: 1.25rem;
  }
  .chip {
    font-size: var(--fs-label);
    padding: 0.26rem 0.5rem;
  }
}
</style>
