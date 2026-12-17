// Selection rule for the core CI run shown in the status snapshot.
//
// Core CI cancels superseded runs on main (`concurrency: cancel-in-progress`),
// so the newest completed run is often a cancelled one. The gates only speak
// for a run that reached a verdict, so the snapshot picks the newest completed
// run whose conclusion is a real verdict and skips cancelled, skipped and
// neutral runs. When no run reached a verdict the snapshot stays unknown.
//
// Pure functions only: scripts/build-status.mjs imports them, and
// scripts/ci-run-selector.test.mjs exercises them without touching the network.

// Conclusions that are a verdict on the code: the run finished and said pass
// or fail. Everything GitHub can also report (cancelled, skipped, neutral,
// stale, action_required) is not a verdict on the commit.
export const VERDICT_CONCLUSIONS = ['success', 'failure', 'timed_out', 'startup_failure']

export function isVerdictConclusion(conclusion) {
  return VERDICT_CONCLUSIONS.includes(conclusion)
}

function createdTime(run) {
  const ms = Date.parse(run?.created_at ?? '')
  return Number.isFinite(ms) ? ms : 0
}

// Runs newest first as the API returns them, sorted explicitly on created_at
// (run id breaks ties) so the rule does not depend on the caller's order.
export function selectVerdictRun(runs) {
  const candidates = (Array.isArray(runs) ? runs : []).filter((run) => isVerdictConclusion(run?.conclusion))
  if (candidates.length === 0) return null
  candidates.sort((a, b) => createdTime(b) - createdTime(a) || (Number(b.id) || 0) - (Number(a.id) || 0))
  return candidates[0]
}

// The snapshot fields for the CI block. success passes the gates; every other
// verdict conclusion fails them; no verdict run keeps the fields unknown.
export function ciFromRuns(runs) {
  const run = selectVerdictRun(runs)
  if (!run) {
    return { conclusion: 'unknown', runConclusion: null, runId: null, branch: 'main', at: null }
  }
  return {
    conclusion: run.conclusion === 'success' ? 'success' : 'failure',
    runConclusion: run.conclusion,
    runId: run.id ?? null,
    branch: run.head_branch ?? 'main',
    at: run.created_at ?? null,
  }
}

export function gateStateFromConclusion(conclusion) {
  if (conclusion === 'success') return 'pass'
  if (conclusion === 'failure') return 'fail'
  return 'unknown'
}
