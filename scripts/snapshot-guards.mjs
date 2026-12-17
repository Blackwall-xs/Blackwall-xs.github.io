// Shared invariants for the committed status snapshot.
//
// Imported by scripts/verify-build.mjs (pull request checks) and by
// scripts/verify-snapshots.mjs (every Pages workflow run, including the deploy
// refresh), so both paths apply the same rules. A snapshot that records a
// cancelled, skipped or neutral core CI run as its source, or whose gates do
// not follow its conclusion, is rejected here.
import { VERDICT_CONCLUSIONS, gateStateFromConclusion } from './ci-run-selector.mjs'

// Returns a list of problems; an empty list means the snapshot is consistent.
export function statusSnapshotProblems(statusData) {
  const problems = []
  const ci = statusData?.ci ?? {}
  const gates = Array.isArray(statusData?.gates) ? statusData.gates : []

  if (!('runConclusion' in ci)) {
    problems.push('snapshot does not record the raw run conclusion (ci.runConclusion)')
  }
  const conclusion = ci.conclusion
  const runConclusion = ci.runConclusion ?? null
  const validConclusions = ['success', 'failure', 'unknown']
  if (!validConclusions.includes(conclusion)) {
    problems.push(
      `ci.conclusion is ${JSON.stringify(conclusion)}, expected ${validConclusions.join(', ')}`,
    )
  }

  if (runConclusion !== null) {
    if (!VERDICT_CONCLUSIONS.includes(runConclusion)) {
      problems.push(
        `ci.runConclusion is ${JSON.stringify(runConclusion)}, not a verdict conclusion (${VERDICT_CONCLUSIONS.join(', ')})`,
      )
    } else {
      const expectedConclusion = runConclusion === 'success' ? 'success' : 'failure'
      if (conclusion !== expectedConclusion) {
        problems.push(`ci.conclusion ${conclusion} does not follow ci.runConclusion ${runConclusion}`)
      }
    }
    if (!Number.isInteger(ci.runId)) {
      problems.push('a verdict run conclusion carries no ci.runId')
    }
    if (!ci.at) {
      problems.push('a verdict run conclusion carries no run timestamp')
    }
  } else {
    if (conclusion !== 'unknown') {
      problems.push(`ci.conclusion ${conclusion} has no recorded run conclusion`)
    }
    if (ci.runId !== null && ci.runId !== undefined) {
      problems.push(`unknown conclusion keeps ci.runId ${ci.runId}`)
    }
    if (ci.at !== null && ci.at !== undefined) {
      problems.push(`unknown conclusion keeps a run timestamp (${ci.at})`)
    }
  }

  if (gates.length === 0) {
    problems.push('snapshot carries no gates')
  } else {
    const expectedState = gateStateFromConclusion(conclusion)
    const wrong = gates.filter((gate) => gate.state !== expectedState)
    if (wrong.length > 0) {
      problems.push(
        `gates ${wrong.map((gate) => `${gate.id}:${gate.state}`).join(' ')} do not follow ci.conclusion ${conclusion} (expected ${expectedState})`,
      )
    }
  }
  return problems
}
