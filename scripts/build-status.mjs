#!/usr/bin/env node
// Regenerates src/content/status.json from the blackwall-core task issues and CI
// runs.
//
// Usage:
//   npm run status                 # uses the local `gh` login
//   GH_TOKEN=... npm run status
//
// The site never calls GitHub at runtime: it renders the committed snapshot, so
// the build stays offline and reproducible. Run this to refresh the snapshot.
//
// An API failure fails the run (exit 1) on purpose: the workflow has to go red
// instead of silently keeping an old snapshot.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ciFromRuns, gateStateFromConclusion } from './ci-run-selector.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, 'src/content/status.json')

const CORE_REPO = 'Blackwall-xs/blackwall-core'
const TRACK_BY_PREFIX = { E: 'studies', V: 'pocs', N: 'core', M: 'bench' }
const TRACK_ORDER = ['studies', 'pocs', 'core', 'bench']

// The archived plan repository was folded into blackwall-core, so every task
// lives there now, marked with the `task` label. The E/V/N/M id in the title
// says which track a task belongs to; an N task or a task with no id at all is
// core work.
const TRACK_SOURCE = {
  repo: CORE_REPO,
  label: 'core',
  track: (title, labels) => {
    // Hygiene issues carry the label but no task id; they are not tasks.
    if (!labels.includes('task')) return null
    const match = /^\[?([EVNM])\d+\b/.exec(title)
    return match ? TRACK_BY_PREFIX[match[1]] : 'core'
  },
}

// Stages are a plan decision, not something the API can tell us. Stages 0 to 2
// closed (the four proofs of concept are done); stage 3 is the core, in progress.
// `percent` is a judgement about how much of each stage is done, kept next to
// the state so one edit moves both. The page renders it as the stage bar.
// Stage 3 reflects the completed core phases A-E synthetic readiness and the
// 20/20 plan tasks closed behind them, so it sits at 80. The last 20 is held
// back on purpose: stage 3 only closes when its exit gate is reached, a title
// booting to a frame, so the stage stays active until then.
const STAGES = [
  { id: 0, state: 'done', percent: 100 },
  { id: 1, state: 'done', percent: 100 },
  { id: 2, state: 'done', percent: 100 },
  { id: 3, state: 'active', percent: 80 },
  { id: 4, state: 'pending', percent: 0 },
]
const CURRENT_STAGE = 3

// The title test panel is a plan decision too: which title is being tracked,
// how far compatibility-mode testing has got, and which of the five stages are
// closed. It is kept here and not only in status.json because this script
// rewrites that file: a field maintained by hand alone is deleted by the next
// `npm run status`, and StatusSection.vue then throws on titleTesting.progress
// and drops the whole status panel from the page. Stage names and the estimate
// are UI strings in src/content/en.ts and pt.ts, so the snapshot carries only
// the done flags.
// Note: The title is playable in compatibility mode (blackwall-compatibility,
// bwcompat.exe). STAGES above still tracks the native blackwall-core plan,
// where stage 3 remains active at 80% until Core reaches its own exit gate.
const TITLE_TESTING = {
  title: 'The title',
  stage: 'done',
  progress: 100,
  stages: Array.from({ length: 5 }, () => ({ done: true })),
}

function hasGh() {
  try {
    execFileSync('gh', ['--version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function ghApi(path) {
  // --slurp wraps every page in one array, so the output is always valid JSON.
  const out = execFileSync('gh', ['api', '--paginate', '--slurp', path], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  const pages = JSON.parse(out)
  return pages.flatMap((page) => (Array.isArray(page) ? page : [page]))
}

// One request, no pagination. `gh api` prints the response body as it comes: an
// object for endpoints like the workflow runs list, an array for list
// endpoints. Callers normalize both shapes.
function ghApiSingle(path) {
  const out = execFileSync('gh', ['api', path], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  return JSON.parse(out)
}

// No fallback on purpose: a stale snapshot must not look like a healthy refresh.
function fail(reason) {
  console.error(`status: ${reason}; the snapshot was not refreshed.`)
  process.exit(1)
}

if (!hasGh()) fail('the gh CLI is not available')

function loadTasks(source) {
  const issues = ghApi(`repos/${source.repo}/issues?state=all&per_page=100`)
  const byKey = new Map()
  for (const issue of issues) {
    if (issue.pull_request) continue
    const labels = (issue.labels ?? []).map((label) => (typeof label === 'string' ? label : label.name))
    const title = issue.title ?? ''
    const track = source.track(title, labels)
    if (!track || !TRACK_ORDER.includes(track)) continue
    // One task can have an older duplicate issue, so keep the newest per id.
    const id = /^\[?([EVNM]\d+)\b/.exec(title)?.[1] ?? null
    const key = id ?? String(issue.number)
    const previous = byKey.get(key)
    if (!previous || previous.number < issue.number) {
      byKey.set(key, { id, number: issue.number, track, state: issue.state, labels })
    }
  }
  return [...byKey.values()]
}

let runs
let tasks = []
try {
  tasks = loadTasks(TRACK_SOURCE)
  const open = tasks.filter((task) => task.state !== 'closed').length
  console.log(`status: ${TRACK_SOURCE.label} task issues in ${TRACK_SOURCE.repo}: ${tasks.length} tasks, ${open} open`)
  // Gates follow the runner core's CI workflow on main: it is the workflow
  // that builds and tests the runner itself. Ask for completed runs only, so
  // a deploy that lands while the next core run is still booting keeps the
  // last known gate result instead of flipping every gate to unknown. Core CI
  // cancels superseded main runs, so a page of 10 completed runs is fetched and
  // ci-run-selector.mjs picks the newest one whose conclusion is a real verdict
  // (success, failure, timed_out, startup_failure), skipping cancelled, skipped
  // and neutral runs. One request only: --paginate would walk every CI run page
  // (hundreds of requests) when ten runs already cover a busy merge hour.
  runs = ghApiSingle(
    `repos/${CORE_REPO}/actions/workflows/ci.yml/runs?branch=main&status=completed&per_page=10`,
  )
} catch (error) {
  fail(`the GitHub API call failed (${String(error.message).split('\n')[0]})`)
}

const tracks = new Map(
  TRACK_ORDER.map((id) => [id, { id, done: 0, active: 0, queued: 0, blocked: 0, total: 0 }]),
)
for (const task of tasks) {
  const track = tracks.get(task.track)
  if (!track) continue
  track.total += 1
  if (task.state === 'closed') track.done += 1
  else if (task.labels.includes('blocked')) track.blocked += 1
  else if (task.labels.includes('in-progress')) track.active += 1
  else track.queued += 1
}

const ordered = TRACK_ORDER.map((id) => tracks.get(id))
const totals = ordered.reduce(
  (acc, track) => ({
    done: acc.done + track.done,
    active: acc.active + track.active,
    queued: acc.queued + track.queued,
    blocked: acc.blocked + track.blocked,
    total: acc.total + track.total,
  }),
  { done: 0, active: 0, queued: 0, blocked: 0, total: 0 },
)

// The runs endpoint answers with { workflow_runs: [...] }, not a bare array. A
// list endpoint would answer with an array and a single run is one object, so
// every shape normalizes to a list.
const runList = Array.isArray(runs)
  ? runs
  : Array.isArray(runs?.workflow_runs)
    ? runs.workflow_runs
    : runs
      ? [runs]
      : []
// The newest real-verdict run decides the CI state; its raw conclusion is kept
// in the snapshot so verify-build.mjs can reject a cancelled or skipped source.
// No verdict run leaves the fields unknown (there is no in-progress branch: the
// query asks for completed runs only).
const ciFields = ciFromRuns(runList)
const conclusion = ciFields.conclusion

// G1 to G4 are the gates tools/check_gates.py runs in the runner repository.
const gates = ['G1', 'G2', 'G3', 'G4'].map((id) => ({
  id,
  state: gateStateFromConclusion(conclusion),
}))

const status = {
  updated: new Date().toISOString().slice(0, 10),
  stage: { current: CURRENT_STAGE, total: 4 },
  stages: STAGES,
  gates,
  tracks: ordered,
  totals,
  ci: {
    workflow: 'CI',
    conclusion,
    runConclusion: ciFields.runConclusion,
    runId: ciFields.runId,
    branch: ciFields.branch,
    at: ciFields.at,
  },
  titleTesting: TITLE_TESTING,
}

writeFileSync(OUT, `${JSON.stringify(status, null, 2)}\n`, 'utf8')
console.log(
  `status: wrote ${OUT} (${totals.done}/${totals.total} tasks done, ${totals.blocked} blocked, ci ${
    ciFields.runConclusion ?? 'unknown'
  }${ciFields.runId ? ` run ${ciFields.runId}` : ''}, gates ${gates
    .map((gate) => `${gate.id}:${gate.state}`)
    .join(' ')})`,
)
