<script setup lang="ts">
import type { UiStrings } from '../content/types'

defineProps<{
  ui: UiStrings
}>()

const DISCORD = 'https://discord.gg/eeuYhcP3av'
const GITHUB_REPO = 'https://github.com/Blackwall-xs/blackwall-core'
</script>

<template>
  <section id="contribute" class="contribute" aria-labelledby="contribute-title">
    <div class="wrap">
      <div class="band">
        <header class="head">
          <p class="eyebrow">{{ ui.contribute.eyebrow }}</p>
          <h2 id="contribute-title">{{ ui.contribute.title }}</h2>
          <p class="intro">{{ ui.contribute.intro }}</p>
        </header>

        <div class="cta">
          <a class="btn solid" :href="DISCORD" target="_blank" rel="noreferrer noopener">
            {{ ui.contribute.ctaDiscord }}
          </a>
          <a class="btn cta-github" :href="GITHUB_REPO" target="_blank" rel="noreferrer noopener">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                fill="currentColor"
              />
            </svg>
            {{ ui.contribute.ctaGithub }}
          </a>
          <a class="btn" href="#status">{{ ui.contribute.ctaStatus }}</a>
        </div>
      </div>

      <div class="columns">
        <div class="steps">
          <p class="label">{{ ui.contribute.stepsTitle }}</p>
          <ol class="step-list">
            <li v-for="(step, index) in ui.contribute.steps" :key="step.title">
              <span class="num mono">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="step-body">
                <span class="step-title">{{ step.title }}</span>
                <span class="step-text">{{ step.body }}</span>
              </span>
            </li>
          </ol>
        </div>

        <div class="side">
          <div class="terminal">
            <div class="terminal-head">
              <span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="terminal-title mono">{{ ui.contribute.boardTitle }}</span>
            </div>
            <dl class="board">
              <div v-for="row in ui.contribute.boardRows" :key="row.label" class="board-row">
                <dt class="board-label mono">{{ row.label }}</dt>
                <dd class="board-value">
                  <a v-if="row.href" class="board-link" :href="row.href" target="_blank" rel="noreferrer noopener">
                    {{ row.value }}
                  </a>
                  <template v-else>{{ row.value }}</template>
                </dd>
              </div>
            </dl>
            <p class="note">{{ ui.contribute.boardNote }}</p>
          </div>

          <div class="rules">
            <p class="label">{{ ui.contribute.rulesTitle }}</p>
            <ul class="rule-list" role="list">
              <li v-for="rule in ui.contribute.rules" :key="rule">{{ rule }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contribute {
  padding: var(--section-space) 0;
  border-bottom: 1px solid var(--border);
}

.band {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
  padding: 1.85rem 1.95rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(120% 140% at 0% 0%, rgba(229, 9, 20, 0.14), transparent 62%),
    linear-gradient(180deg, var(--panel-card), var(--panel-card-2));
  box-shadow: inset 0 1px 0 var(--inset-highlight);
}

.head {
  max-width: 58ch;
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

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  border: 1px solid var(--accent);
  border-radius: var(--radius-sm);
  padding: 0.65rem 1.05rem;
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text);
  background: var(--panel);
  transition:
    border-color 0.05s steps(1),
    color 0.05s steps(1),
    background 0.05s steps(1);
}

.btn:hover {
  text-decoration: none;
  border-color: var(--warm);
  background: var(--warm);
  color: #080808;
}

.btn.solid {
  background: var(--warm);
  border-color: var(--warm);
  color: #080808;
}

.btn.solid:hover {
  background: color-mix(in srgb, var(--warm) 82%, #ffffff);
  border-color: color-mix(in srgb, var(--warm) 82%, #ffffff);
  color: #080808;
}

.cta-github {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.cta-github svg {
  width: 0.9rem;
  height: 0.9rem;
  flex: none;
}

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2.25rem;
  margin-top: 2.25rem;
}

.steps,
.side {
  min-width: 0;
}

.label {
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--faint);
  margin-bottom: 0.9rem;
}

.step-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.step-list li {
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr);
  gap: 0.75rem;
  position: relative;
  margin: 0;
}

.num {
  font-size: var(--fs-label);
  letter-spacing: 0.08em;
  color: var(--warm);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-xs);
  height: 1.55rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.step-body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.step-title {
  font-size: 0.95rem;
  font-weight: 550;
}

.step-text {
  font-size: 0.88rem;
  color: var(--muted);
  line-height: 1.68;
}

.terminal {
  min-width: 0;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius);
  background: #0b0b0b;
  overflow: hidden;
}

.terminal-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.55rem 0.85rem;
  border-bottom: 1px solid var(--border);
  background: rgba(23, 23, 23, 0.8);
}

.lights {
  display: inline-flex;
  gap: 0.3rem;
}

.lights i {
  width: 7px;
  height: 7px;
  border-radius: var(--radius-pill);
  background: var(--border-strong);
}

.lights i:first-child {
  background: var(--signal-cyan);
}

.lights i:nth-child(2) {
  background: var(--signal-violet);
}

.lights i:nth-child(3) {
  background: var(--faint);
}

.terminal-title {
  font-size: var(--fs-label);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--faint);
}

.board {
  margin: 0;
  padding: 0.95rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.board-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin: 0;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid var(--border);
}

.board-row:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.board-label {
  color: var(--faint);
  font-size: var(--fs-label);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.board-value {
  margin: 0;
  color: var(--text);
  font-size: 0.84rem;
  text-align: right;
  min-width: 0;
}

.board-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: var(--signal-cyan);
  border-bottom: 1px solid color-mix(in srgb, var(--signal-cyan) 45%, transparent);
  overflow-wrap: anywhere;
}

.board-link:hover {
  color: var(--text);
  text-decoration: none;
  border-bottom-color: var(--signal-cyan);
}

.note {
  padding: 0 1rem 0.9rem;
  font-size: 0.76rem;
  color: var(--faint);
}

.rules {
  margin-top: 1.5rem;
}

.rule-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rule-list li {
  position: relative;
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.87rem;
  color: var(--muted);
  line-height: 1.64;
}

.rule-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.5rem;
  width: 5px;
  height: 5px;
  border-radius: var(--radius-pill);
  background: var(--warm);
  box-shadow: 0 0 7px rgba(255, 31, 41, 0.8);
}

@media (max-width: 900px) {
  .contribute {
    padding: var(--section-space) 0;
  }
  .columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.9rem;
  }
  .band {
    padding: 1.5rem 1.3rem;
  }
}
</style>
