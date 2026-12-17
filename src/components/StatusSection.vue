<script setup lang="ts">
import { computed } from 'vue'
import type { CoreInfoData, Lang, StatusData, UiStrings } from '../content/types'

const props = defineProps<{
  ui: UiStrings
  status: StatusData
  coreInfo: CoreInfoData
  lang: Lang
}>()

const locale = computed(() => (props.lang === 'pt' ? 'pt-PT' : 'en-GB'))

const pulseClasses = computed(() => {
  const s = ciState.value
  if (s === 'success') return 'bg-ok'
  if (s === 'failure') return 'bg-danger'
  if (s === 'running') return 'bg-warn'
  return 'bg-faint'
})

const stageFillClass = (state: string) => {
  if (state === 'done') return 'bg-[var(--status-done)]'
  if (state === 'active') return 'bg-[var(--status-active)]'
  return 'bg-[var(--status-queued)]'
}

const updatedLabel = computed(() => {
  const date = new Date(`${props.status.updated}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return props.status.updated
  return new Intl.DateTimeFormat(locale.value, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
})

const ciTime = computed(() => {
  const raw = props.status.ci.at
  if (!raw) return null
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(locale.value, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(date)
})

const ciState = computed(() => props.status.ci.conclusion)
const ciLabel = computed(() => props.ui.status.runLabels[ciState.value] ?? props.ui.status.ciUnknown)

const percent = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100))

const coreUpdatedLabel = computed(() => {
  const date = new Date(`${props.coreInfo.updated}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return props.coreInfo.updated
  return new Intl.DateTimeFormat(locale.value, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
})

const coveragePercent = computed(() => props.coreInfo.coverage.percent.toFixed(1))
const coverageWidth = computed(() => Math.min(100, Math.max(0, props.coreInfo.coverage.percent)))

// The snapshot lists only the subsystems still below 100%, or every subsystem
// when all are complete. Say which list this is and how many of the total it
// shows, so a single 4/5 row never reads as the whole coverage picture.
const subsystemLabel = computed(() =>
  props.coreInfo.subsystems.some((row) => row.percent < 100)
    ? props.ui.status.subsystemsBelow
    : props.ui.status.subsystemsAll,
)

const overall = computed(() => percent(props.status.totals.done, props.status.totals.total))
const activePercent = computed(() =>
  props.status.totals.total === 0
    ? 0
    : Math.round((props.status.totals.active / props.status.totals.total) * 100),
)
const blockedPercent = computed(() => percent(props.status.totals.blocked, props.status.totals.total))
const queuedPercent = computed(() => percent(props.status.totals.queued, props.status.totals.total))

const titleTesting = computed(() => props.status.titleTesting)
const titleProgress = computed(() => titleTesting.value.progress)
// Stage names, the stage label and the estimate live in ui.status (en.ts/pt.ts),
// so they render in the reader's language instead of the snapshot language.
const titleStageName = computed(
  () => props.ui.status.titleTestingStageLabels[titleTesting.value.stage],
)
const titleEstimate = computed(() => props.ui.status.titleTestingEstimate)
const titleState = computed(() => titleTesting.value.stage)
const titleStages = computed(() =>
  titleTesting.value.stages.map((stage, index) => ({
    done: stage.done,
    isNext:
      !stage.done && titleTesting.value.stages.slice(0, index).every((s) => s.done),
    name: props.ui.status.titleTestingStages[index] ?? '',
  })),
)
</script>

<template>
  <section id="status" class="status" aria-labelledby="status-title">
    <div class="wrap">
      <header class="head slide-up" style="animation-delay: 0.1s">
        <div class="head-copy">
          <p class="eyebrow">{{ ui.nav.status }}</p>
          <h2 id="status-title" class="head-title">{{ ui.status.title }}</h2>
          <p class="intro">{{ ui.status.intro }}</p>
        </div>
        <p class="stamp">
          <span class="stamp-label">{{ ui.status.updated }}</span>
          <time :datetime="status.updated" class="stamp-value">{{ updatedLabel }}</time>
        </p>
      </header>

      <div class="summary slide-up" style="animation-delay: 0.2s">
        <div class="score">
          <p class="score-value">
            {{ status.totals.done }}<span class="of">/{{ status.totals.total }}</span>
          </p>
          <p class="score-label">{{ ui.status.ofTasks }}</p>
        </div>

        <div class="score-bars">
          <div class="bars-top">
            <span class="metric-label">{{ ui.status.stageProgress }}</span>
            <span class="bars-pct">{{ overall }}%</span>
          </div>
          <div class="bar" aria-hidden="true">
            <span class="fill done" :style="{ width: `${overall}%` }"></span>
            <span class="fill active" :style="{ width: `${activePercent}%`, left: `${overall}%` }"></span>
            <span class="fill blocked" :style="{ width: `${blockedPercent}%`, left: `${overall + activePercent}%` }"></span>
            <span class="fill queued" :style="{ width: `${queuedPercent}%`, left: `${overall + activePercent + blockedPercent}%` }"></span>
          </div>
          <ul class="legend" role="list">
            <li><span class="swatch swatch-done"></span>{{ status.totals.done }} {{ ui.status.done }}</li>
            <li><span class="swatch swatch-active"></span>{{ status.totals.active }} {{ ui.status.active }}</li>
            <li class="legend-blocked"><span class="swatch swatch-blocked"></span>{{ status.totals.blocked }} {{ ui.status.blocked }}</li>
            <li><span class="swatch swatch-queued"></span>{{ status.totals.queued }} {{ ui.status.queued }}</li>
          </ul>
        </div>

        <div class="ci" :data-state="ciState">
          <p class="metric-label">{{ ui.status.ciTitle }}</p>
          <p class="ci-value">
            <span class="pulse" :class="pulseClasses" aria-hidden="true"></span>
            {{ ciLabel }}
          </p>
          <p class="ci-meta">
            <span class="mono">{{ status.ci.branch }}</span>
            <template v-if="ciTime"> · {{ ui.status.ciLastRun }} {{ ciTime }} UTC</template>
          </p>
        </div>
      </div>

      <div class="block slide-up" style="animation-delay: 0.25s">
        <div class="block-head">
          <h3>{{ ui.status.stageTitle }}</h3>
          <p class="note">{{ ui.status.stageNote }}</p>
        </div>
        <ol class="stages">
          <li
            v-for="stage in status.stages"
            :key="stage.id"
            class="stage"
            :data-state="stage.state"
            :aria-current="stage.state === 'active' ? 'step' : undefined"
          >
            <span class="stage-top">
              <span class="stage-num">{{ String(stage.id).padStart(2, '0') }}</span>
              <span class="stage-state">{{ ui.status.stateLabels[stage.state] }}</span>
            </span>
            <span class="stage-name">{{ ui.status.stageNames[String(stage.id)] }}</span>
            <span class="stage-meter">
              <span class="stage-pct">
                <span class="pct-value">{{ stage.percent }}%</span>
                <span class="pct-bar">
                  <span class="pct-fill" :class="stageFillClass(stage.state)" :style="{ width: `${stage.percent}%` }"></span>
                </span>
              </span>
            </span>
          </li>
        </ol>
      </div>

      <!-- Coverage is not a plan number: it comes from the runner's own status
           block, written by scripts/fetch-core-readme.mjs into core-info.json. -->
      <div class="block slide-up" style="animation-delay: 0.3s">
        <div class="block-head">
          <h3>{{ ui.status.coverageTitle }}</h3>
          <p class="note">{{ ui.status.coverageNote }}</p>
        </div>
        <div class="coverage">
          <div class="coverage-main">
            <p class="metric-label">{{ ui.status.coverageLabel }}</p>
            <p class="coverage-value">{{ coveragePercent }}<span class="pct-sign">%</span></p>
            <span class="coverage-bar">
              <span class="coverage-fill" :style="{ width: `${coverageWidth}%` }"></span>
            </span>
            <p class="coverage-count mono" :data-updated="coreInfo.updated">
              {{ coreInfo.coverage.covered }} / {{ coreInfo.coverage.total }} {{ ui.status.coverageItems }}
              <span class="coverage-stamp"> · {{ ui.status.updated }} {{ coreUpdatedLabel }}</span>
            </p>
          </div>
          <dl class="coverage-figures">
            <div class="figure">
              <dt>{{ ui.status.coverageExports }}</dt>
              <dd class="mono">{{ coreInfo.exports }}</dd>
            </div>
            <div class="figure">
              <dt>{{ ui.status.coverageTests }}</dt>
              <dd class="mono">{{ coreInfo.tests.passed }}/{{ coreInfo.tests.total }}</dd>
            </div>
            <div v-if="coreInfo.opcodes" class="figure">
              <dt>{{ ui.status.coverageOpcodes }}</dt>
              <dd class="mono">{{ coreInfo.opcodes.covered }}/{{ coreInfo.opcodes.total }}</dd>
            </div>
          </dl>
        </div>

        <div class="subsystems-head">
          <p class="metric-label">{{ subsystemLabel }}</p>
          <span class="subsystems-count mono">{{ coreInfo.subsystems.length }} / {{ coreInfo.subsystemCount }}</span>
        </div>
        <ul class="subsystems" role="list">
          <li v-for="row in coreInfo.subsystems" :key="row.name" class="subsystem">
            <span class="subsystem-top">
              <span class="subsystem-name">{{ row.name }}</span>
              <span class="subsystem-count mono">{{ row.covered }}/{{ row.total }}</span>
            </span>
            <span class="subsystem-bar">
              <span class="subsystem-fill" :style="{ width: `${row.percent}%` }"></span>
            </span>
          </li>
        </ul>
      </div>

      <div class="block slide-up" style="animation-delay: 0.32s">
        <div class="block-head">
          <h3>{{ ui.status.titleTestingTitle }}</h3>
          <p class="note">{{ ui.status.titleTestingNote }}</p>
        </div>
        <div class="title-testing" :data-state="titleState">
          <div class="tt-head">
            <span class="tt-game">{{ titleTesting.title }}</span>
            <span class="tt-stage" :data-state="titleState">
              <span class="tt-stage-dot" aria-hidden="true"></span>
              {{ titleStageName }}
            </span>
          </div>
          <p v-if="titleState === 'notStarted'" class="tt-exec mono">
            <span class="tt-exec-dot" aria-hidden="true"></span>
            {{ ui.status.titleTestingNotRunning }}
          </p>
          <div class="tt-bar-row" :data-state="titleState">
            <span class="tt-bar">
              <span class="tt-fill" :style="{ width: `${titleProgress}%` }"></span>
            </span>
            <span class="tt-pct mono">{{ titleProgress }}%</span>
          </div>
          <ol class="tt-steps">
            <li
              v-for="(s, index) in titleStages"
              :key="index"
              class="tt-step"
              :class="{ 'is-done': s.done, 'is-next': s.isNext }"
            >
              <span class="tt-step-num mono">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="tt-step-name">{{ s.name }}</span>
              <span class="tt-step-mark" aria-hidden="true"></span>
            </li>
          </ol>
          <p class="tt-estimate">{{ titleEstimate }}</p>
        </div>
      </div>

      <div class="columns slide-up" style="animation-delay: 0.36s">
        <div class="block">
          <div class="block-head">
            <h3>{{ ui.status.gatesTitle }}</h3>
            <p class="note">{{ ui.status.gatesNote }}</p>
          </div>
          <ul class="gates" role="list">
            <li v-for="gate in status.gates" :key="gate.id" class="gate" :data-state="gate.state">
              <span class="gate-id mono">{{ gate.id }}</span>
              <span class="gate-body">
                <span class="gate-name">{{ ui.status.gateNames[gate.id]?.name }}</span>
                <span class="gate-checks">{{ ui.status.gateNames[gate.id]?.checks }}</span>
              </span>
              <span class="gate-state mono">{{ ui.status.gateLabels[gate.state] }}</span>
            </li>
          </ul>
        </div>

        <div class="block">
          <div class="block-head">
            <h3>{{ ui.status.tracksTitle }}</h3>
            <p class="note">{{ ui.status.tracksNote }}</p>
          </div>
          <ul class="tracks" role="list">
            <li v-for="track in status.tracks" :key="track.id" class="track">
              <span class="track-top">
                <span class="track-name">{{ ui.status.trackNames[track.id] }}</span>
                <span class="track-count mono">
                  {{ track.done }}/{{ track.total }}<span v-if="track.blocked > 0" class="track-blocked"> · {{ track.blocked }} {{ ui.status.blocked }}</span>
                </span>
              </span>
              <span class="bar track-bar">
                <span class="fill done" :style="{ width: `${percent(track.done, track.total)}%` }"></span>
                <span class="fill active" :style="{ width: `${percent(track.active, track.total)}%`, left: `${percent(track.done, track.total)}%` }"></span>
                <span class="fill blocked" :style="{ width: `${percent(track.blocked, track.total)}%`, left: `${percent(track.done, track.total) + percent(track.active, track.total)}%` }"></span>
                <span class="fill queued" :style="{ width: `${percent(track.queued, track.total)}%`, left: `${percent(track.done, track.total) + percent(track.active, track.total) + percent(track.blocked, track.total)}%` }"></span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <p class="snapshot">{{ ui.status.snapshotNote }}</p>
    </div>
  </section>
</template>

<style scoped>
/* Section frame: the status panel is the page's data surface, so it sits on a
   slightly lifted band and every block inside shares one card treatment. */
.status {
  padding: var(--section-space) 0;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(180deg, rgba(18, 18, 18, 0.55), transparent 60%);
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 2rem;
  margin-bottom: 2.75rem;
}

.head-copy {
  max-width: 62ch;
}

.head-title {
  margin-top: 0.75rem;
  font-size: clamp(1.8rem, 3vw, 2.45rem);
}

.intro {
  margin-top: 0.9rem;
  color: var(--muted);
  font-size: 1.02rem;
  line-height: 1.78;
}

/* The snapshot date is provenance, not a metric: a quiet stamp that still
   reads as a deliberate element instead of a floating caption. */
.stamp {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.55rem 0.8rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-sm);
  background: rgba(18, 18, 18, 0.7);
}

.stamp-label {
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--faint);
}

.stamp-value {
  font-family: var(--mono);
  font-size: 0.92rem;
  color: var(--text);
}

.metric-label {
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--faint);
}

/* Summary: one framed surface split by hairlines, not three separate boxes. */
.summary {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, 0.9fr);
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-lg);
  background: var(--border);
  box-shadow: 0 20px 40px -30px rgba(0, 0, 0, 0.9);
}

.summary > * {
  background: var(--panel);
}

.score {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 1.6rem 1.8rem;
}

.score-value {
  font-family: var(--mono);
  font-size: 2.35rem;
  font-weight: 650;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--text);
}

.score-value .of {
  margin-left: 0.15rem;
  font-size: 1.15rem;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--faint);
}

.score-label {
  margin-top: 0.45rem;
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--faint);
}

.score-bars {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.7rem;
  padding: 1.6rem 1.8rem;
  min-width: 0;
}

.bars-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.bars-pct {
  font-family: var(--mono);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text);
}

/* Meters: pill track, pill fill, 8px tall so the segments stay countable. */
.bar {
  position: relative;
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--track);
}

.fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}

.fill.done {
  background: var(--status-done);
}
.fill.active {
  background: var(--status-active);
}
.fill.blocked {
  background: var(--status-blocked);
}
.fill.queued {
  background: var(--status-queued);
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 1.35rem;
  padding: 0;
  margin: 0;
  list-style: none;
  font-size: 0.82rem;
  color: var(--muted);
}

.legend li {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  margin: 0;
}

.swatch {
  width: 9px;
  height: 9px;
  border-radius: var(--radius-xs);
  flex: none;
}

.swatch-done {
  background: var(--status-done);
}
.swatch-active {
  background: var(--status-active);
}
.swatch-blocked {
  background: var(--status-blocked);
}
.swatch-queued {
  background: var(--status-queued);
}

.ci {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.35rem;
  padding: 1.6rem 1.8rem;
}

.ci-value {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 1.08rem;
  font-weight: 600;
  color: var(--text);
}

.ci-meta {
  font-family: var(--mono);
  font-size: 0.78rem;
  color: var(--muted);
}

.pulse {
  width: 8px;
  height: 8px;
  flex: none;
  border-radius: var(--radius-pill);
  background: var(--faint);
}

.pulse.bg-ok {
  background: var(--ok);
  box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.14);
}
.pulse.bg-danger {
  background: var(--danger);
  box-shadow: 0 0 0 4px rgba(248, 113, 113, 0.14);
}
.pulse.bg-warn {
  background: var(--warn);
  box-shadow: 0 0 0 4px rgba(251, 191, 36, 0.2);
}
.pulse.bg-faint {
  background: var(--faint);
}

/* Blocks: one head pattern for stages, coverage, title testing, gates, tracks.
   The note sits under its title so every block starts on the same left edge as
   the cards it describes. */
.block {
  margin-top: 2.5rem;
}

.block-head {
  margin-bottom: 1.05rem;
}

.block-head h3 {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.98rem;
  letter-spacing: 0.07em;
  color: var(--text);
}

.block-head h3::before {
  content: '';
  width: 15px;
  height: 2px;
  flex: none;
  background: var(--accent);
}

.note {
  max-width: 78ch;
  margin-top: 0.4rem;
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--muted);
}

/* Stage cards: state lives in the top edge and the label, so the card body
   stays a readable neutral surface. */
.stages {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.7rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

/* List rows carry their own gap from the grid; the prose `li + li` margin in
   base.css must not offset every sibling by 6px inside a card grid. */
.stage,
.gate,
.track,
.subsystem {
  margin: 0;
}

.stage {
  --stage-color: var(--border-strong);
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 0;
  padding: 0.9rem 1rem 1rem;
  border: 1px solid var(--panel-border);
  border-top: 2px solid var(--stage-color);
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--panel-card), var(--panel-card-2));
  box-shadow: inset 0 1px 0 var(--inset-highlight);
}

.stage[data-state='done'] {
  --stage-color: var(--status-done);
}

.stage[data-state='active'] {
  --stage-color: var(--status-active);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--status-active) 8%, var(--panel-card)),
    var(--panel-card-2)
  );
}

.stage-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.stage-num {
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  color: var(--faint);
}

.stage[data-state='done'] .stage-num {
  color: var(--status-done);
}

.stage[data-state='active'] .stage-num {
  color: var(--status-active);
}

.stage-name {
  font-size: 0.9rem;
  line-height: 1.35;
  color: var(--text);
}

.stage-meter {
  margin-top: auto;
  padding-top: 0.55rem;
}

.stage-pct {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pct-value {
  font-family: var(--mono);
  font-size: 0.74rem;
  color: var(--text);
  min-width: 2.5rem;
}

.pct-bar {
  position: relative;
  flex: 1;
  height: 4px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--track);
}

.pct-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--radius-pill);
}

.stage-state {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.15rem;
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--stage-color);
}

.stage-state::before {
  content: '';
  width: 5px;
  height: 5px;
  flex: none;
  border-radius: 1px;
  background: currentColor;
}

.stage:not([data-state='done']):not([data-state='active']) .stage-state {
  color: var(--faint);
}

/* Coverage: runner data, so the meters use decoration colour, never a status
   hue. The figure rows share the height of the coverage card. */
.coverage {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 0.75rem;
  align-items: stretch;
}

.coverage-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.6rem;
  min-width: 0;
  padding: 1.2rem 1.35rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--panel-card), var(--panel-card-2));
  box-shadow: inset 0 1px 0 var(--inset-highlight);
}

.coverage-value {
  font-family: var(--mono);
  font-size: 2.15rem;
  font-weight: 650;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--text);
}

.coverage-value .pct-sign {
  margin-left: 0.1rem;
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--faint);
}

.coverage-bar {
  position: relative;
  display: block;
  height: 8px;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--track);
}

.coverage-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--radius-pill);
  background: var(--signal-cyan);
  box-shadow: 0 0 12px color-mix(in srgb, var(--signal-cyan) 45%, transparent);
}

.coverage-count {
  font-size: 0.78rem;
  color: var(--muted);
}

.coverage-stamp {
  color: var(--faint);
}

.coverage-figures {
  display: grid;
  grid-auto-rows: minmax(0, 1fr);
  gap: 0.75rem;
  margin: 0;
}

.figure {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-width: 0;
  padding: 0.65rem 0.95rem;
  border: 1px solid var(--panel-border);
  border-left: 2px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--panel-card);
}

.figure dt {
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
}

.figure dd {
  margin: 0;
  font-size: 1rem;
  color: var(--text);
}

.subsystems-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
}

.subsystems-count {
  flex: none;
  font-size: 0.74rem;
  color: var(--muted);
}

/* auto-fit collapses the empty tracks when only one subsystem is listed, so a
   single partial row spans the block instead of sitting in a lonely third. */
.subsystems {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18.5rem), 1fr));
  gap: 0.6rem;
  padding: 0;
  margin: 0.45rem 0 0;
  list-style: none;
}

.subsystem {
  min-width: 0;
  padding: 0.65rem 0.9rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-sm);
  background: var(--panel-card);
}

.subsystem-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.subsystem-name {
  font-size: 0.84rem;
  line-height: 1.35;
  color: var(--text);
}

.subsystem-count {
  font-size: 0.74rem;
  color: var(--muted);
  white-space: nowrap;
}

.subsystem-bar {
  position: relative;
  display: block;
  height: 4px;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--track);
}

.subsystem-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--radius-pill);
  background: var(--signal-violet);
  box-shadow: 0 0 10px color-mix(in srgb, var(--signal-violet) 40%, transparent);
}

/* Title testing: header, one meter, then a segmented step strip. Like the
   gates, the card stays neutral and the state lives in the chip, the exec
   line and the left status edge. */
.title-testing {
  padding: 1.2rem 1.35rem 1.15rem;
  border: 1px solid var(--panel-border);
  border-left: 2px solid var(--border-strong);
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--panel-card), var(--panel-card-2));
  box-shadow: inset 0 1px 0 var(--inset-highlight);
}

.title-testing[data-state='notStarted'] {
  border-left-color: var(--status-queued);
}

.title-testing[data-state='inProgress'] {
  border-left-color: var(--status-active);
}

.title-testing[data-state='done'] {
  border-left-color: var(--status-done);
}

.tt-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem 1rem;
}

.tt-game {
  font-family: var(--mono);
  font-size: 0.92rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text);
}

.tt-stage {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--mono);
  font-size: var(--fs-label);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.22rem 0.6rem 0.22rem 0.5rem;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-pill);
  color: var(--muted);
}

/* The dot is the running read: hollow is off, filled is live. It follows the
   chip's text colour, so each state styles one rule. */
.tt-stage-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: var(--radius-pill);
  border: 1px solid currentColor;
}

.tt-stage[data-state='notStarted'] {
  color: var(--text);
  border-color: var(--border-strong);
  background: color-mix(in srgb, var(--border-strong) 16%, transparent);
}

.tt-stage[data-state='inProgress'] {
  color: var(--status-active);
  border-color: color-mix(in srgb, var(--status-active) 55%, transparent);
  background: color-mix(in srgb, var(--status-active) 10%, transparent);
}

.tt-stage[data-state='inProgress'] .tt-stage-dot {
  background: currentColor;
  border-color: transparent;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--status-active) 18%, transparent);
}

.tt-stage[data-state='done'] {
  color: var(--status-done);
  border-color: color-mix(in srgb, var(--status-done) 55%, transparent);
  background: color-mix(in srgb, var(--status-done) 10%, transparent);
}

.tt-stage[data-state='done'] .tt-stage-dot {
  background: currentColor;
  border-color: transparent;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--status-done) 16%, transparent);
}

/* The not-running readout: one mono line, rendered only while nothing has
   begun. Hollow dot, like the chip. */
.tt-exec {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.7rem;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

.tt-exec-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: var(--radius-pill);
  border: 1px solid currentColor;
}

.tt-bar-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-top: 0.85rem;
}

/* Progress semantics: at 0% the empty meter carries the idle hatch, so an
   empty bar reads as "nothing has run yet", not as a stalled run. */
.tt-bar-row[data-state='notStarted'] .tt-bar {
  background: repeating-linear-gradient(
    -45deg,
    var(--track) 0 7px,
    color-mix(in srgb, var(--track) 45%, transparent) 7px 14px
  );
}

.tt-bar-row[data-state='notStarted'] .tt-pct {
  color: var(--muted);
  font-weight: 500;
}

.tt-bar {
  position: relative;
  flex: 1;
  height: 10px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--track);
}

.tt-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--radius-pill);
  background: var(--status-active);
}

.tt-pct {
  flex: none;
  min-width: 2.8rem;
  text-align: right;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text);
}

.tt-steps {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  margin: 0.9rem 0 0;
  padding: 1px;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--border);
}

.tt-step {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
  margin: 0;
  padding: 0.55rem 0.65rem 0.6rem;
  background: var(--panel);
}

.tt-step-num {
  font-size: var(--fs-label);
  letter-spacing: 0.1em;
  color: var(--faint);
}

.tt-step-name {
  font-size: 0.76rem;
  line-height: 1.3;
  color: var(--muted);
}

.tt-step-mark {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  width: 6px;
  height: 6px;
  border-radius: 1px;
  border: 1px solid var(--border-strong);
}

.tt-step.is-done .tt-step-num {
  color: var(--status-done);
}

.tt-step.is-done .tt-step-name {
  color: var(--text);
}

.tt-step.is-done .tt-step-mark {
  border-color: var(--status-done);
  background: var(--status-done);
}

/* The next stage to clear, amber like the active edge on the main stages. */
.tt-step.is-next {
  box-shadow: inset 0 2px 0 0 color-mix(in srgb, var(--status-active) 65%, transparent);
}

.tt-step.is-next .tt-step-num {
  color: var(--status-active);
}

.tt-step.is-next .tt-step-mark {
  border-color: var(--status-active);
}

.tt-estimate {
  margin-top: 0.7rem;
  font-size: 0.78rem;
  color: var(--faint);
}

/* Gates and tracks share the row treatment: neutral card, status only in the
   state chip and the pass edge. */
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 2.5rem;
  margin-top: 2.5rem;
}

.columns .block {
  margin-top: 0;
  min-width: 0;
}

.gates,
.tracks {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

.gate {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.85rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--panel-border);
  border-left: 2px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--panel-card);
}

.gate[data-state='pass'] {
  border-left-color: var(--status-pass);
}

.gate[data-state='fail'] {
  border-left-color: var(--status-fail);
}

.gate-id {
  width: 2.5rem;
  padding: 0.12rem 0;
  text-align: center;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--muted);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-xs);
  background: rgba(255, 255, 255, 0.03);
}

.gate-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.gate-name {
  font-size: 0.9rem;
  color: var(--text);
}

.gate-checks {
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--muted);
}

.gate-state {
  padding: 0.2rem 0.55rem;
  font-size: var(--fs-label);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  white-space: nowrap;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-pill);
  color: var(--faint);
}

.gate[data-state='pass'] .gate-state {
  color: var(--status-pass);
  border-color: color-mix(in srgb, var(--status-pass) 45%, transparent);
  background: color-mix(in srgb, var(--status-pass) 10%, transparent);
}

.gate[data-state='fail'] .gate-state {
  color: var(--status-fail);
  border-color: color-mix(in srgb, var(--status-fail) 45%, transparent);
  background: color-mix(in srgb, var(--status-fail) 10%, transparent);
}

.track {
  margin: 0;
  padding: 0.7rem 0.9rem 0.75rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-sm);
  background: var(--panel-card);
}

.track-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.55rem;
}

.track-name {
  font-size: 0.9rem;
  color: var(--text);
}

.track-count {
  font-size: 0.76rem;
  color: var(--muted);
}

.track-blocked {
  color: var(--status-blocked);
}

.track-bar {
  display: block;
  height: 6px;
}

.snapshot {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  max-width: 84ch;
  margin-top: 1.9rem;
  padding: 0.7rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.015);
  font-size: 0.78rem;
  line-height: 1.6;
  color: var(--muted);
}

.snapshot::before {
  content: '';
  flex: none;
  width: 6px;
  height: 6px;
  margin-top: 0.45rem;
  border-radius: 1px;
  background: var(--signal-cyan);
}

@media (max-width: 1000px) {
  .summary {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .ci {
    grid-column: 1 / -1;
    border-top: 1px solid var(--border);
  }
  .stages {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .coverage {
    grid-template-columns: minmax(0, 1fr);
  }
  .coverage-figures {
    grid-auto-rows: auto;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .tt-steps {
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  }
  .columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }
}

@media (max-width: 760px) {
  .stages {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .coverage-figures {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 620px) {
  .status {
    padding: var(--section-space) 0;
  }
  .head {
    flex-direction: column;
    gap: 1.1rem;
  }
  .summary {
    grid-template-columns: minmax(0, 1fr);
  }
  .block {
    margin-top: 2rem;
  }
  .block-head {
    margin-bottom: 0.85rem;
  }
  .title-testing {
    padding: 1rem 1rem 0.95rem;
  }
  .gate {
    grid-template-columns: 2.4rem minmax(0, 1fr);
    align-items: start;
  }
  .gate-state {
    grid-column: 2;
    justify-self: start;
  }
  .tt-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .tt-step:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}

/* One column at 360px and below; two stage cards fit from 361px up. */
@media (max-width: 360px) {
  .stages {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
