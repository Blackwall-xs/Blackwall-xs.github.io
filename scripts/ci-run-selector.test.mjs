// Unit tests for the core CI run selection rule and the snapshot guard.
//
//   npm run test:selector
//
// No network, no build: plain fixtures shaped like the GitHub workflow runs
// endpoint. Runs in the Pages workflow on every event, including deploy builds.
import test from 'node:test'
import assert from 'node:assert/strict'
import { ciFromRuns, selectVerdictRun, VERDICT_CONCLUSIONS } from './ci-run-selector.mjs'
import { statusSnapshotProblems } from './snapshot-guards.mjs'

const run = (id, conclusion, createdAt, extra = {}) => ({
  id,
  status: 'completed',
  conclusion,
  head_branch: 'main',
  created_at: createdAt,
  ...extra,
})

const gatesFrom = (conclusion) => {
  const state = conclusion === 'success' ? 'pass' : conclusion === 'failure' ? 'fail' : 'unknown'
  return ['G1', 'G2', 'G3', 'G4'].map((id) => ({ id, state }))
}

const snapshot = (overrides = {}) => ({
  ci: {
    workflow: 'CI',
    conclusion: 'success',
    runConclusion: 'success',
    runId: 49966598843,
    branch: 'main',
    at: '2026-12-17T03:19:06Z',
  },
  gates: gatesFrom('success'),
  ...overrides,
})

test('cancelled superseded run above a success: picks the success', () => {
  const runs = [
    run(49966008129, 'cancelled', '2026-12-17T03:14:59Z'),
    run(49962599717, 'success', '2026-12-17T02:50:18Z'),
  ]
  assert.equal(selectVerdictRun(runs)?.id, 49962599717)
  const ci = ciFromRuns(runs)
  assert.equal(ci.conclusion, 'success')
  assert.equal(ci.runConclusion, 'success')
  assert.equal(ci.runId, 49962599717)
  assert.equal(ci.at, '2026-12-17T02:50:18Z')
})

test('newest success above an older cancelled run: picks the success', () => {
  const runs = [
    run(49966598843, 'success', '2026-12-17T03:19:06Z'),
    run(49966008129, 'cancelled', '2026-12-17T03:14:59Z'),
  ]
  assert.equal(selectVerdictRun(runs)?.id, 49966598843)
  assert.equal(ciFromRuns(runs).conclusion, 'success')
})

test('cancelled run above an older failure still picks the failure', () => {
  const runs = [
    run(30, 'cancelled', '2026-12-17T04:00:00Z'),
    run(20, 'failure', '2026-12-17T03:00:00Z'),
  ]
  const ci = ciFromRuns(runs)
  assert.equal(ci.conclusion, 'failure')
  assert.equal(ci.runConclusion, 'failure')
  assert.equal(ci.runId, 20)
})

test('all runs cancelled, skipped or neutral: unknown, no verdict recorded', () => {
  const runs = [
    run(4, 'cancelled', '2026-12-17T04:00:00Z'),
    run(3, 'skipped', '2026-12-17T03:00:00Z'),
    run(2, 'neutral', '2026-12-17T02:00:00Z'),
    run(1, 'cancelled', '2026-12-17T01:00:00Z'),
  ]
  assert.equal(selectVerdictRun(runs), null)
  assert.deepEqual(ciFromRuns(runs), {
    conclusion: 'unknown',
    runConclusion: null,
    runId: null,
    branch: 'main',
    at: null,
  })
  assert.deepEqual(ciFromRuns([]), {
    conclusion: 'unknown',
    runConclusion: null,
    runId: null,
    branch: 'main',
    at: null,
  })
  assert.equal(ciFromRuns(undefined).conclusion, 'unknown')
})

test('failure is a verdict and fails the gates', () => {
  const ci = ciFromRuns([run(10, 'failure', '2026-12-17T04:00:00Z')])
  assert.equal(ci.conclusion, 'failure')
  assert.equal(ci.runConclusion, 'failure')
  assert.deepEqual(gatesFrom(ci.conclusion)[0], { id: 'G1', state: 'fail' })
})

test('timed_out is a verdict and fails the gates', () => {
  const ci = ciFromRuns([run(11, 'timed_out', '2026-12-17T04:00:00Z')])
  assert.equal(ci.conclusion, 'failure')
  assert.equal(ci.runConclusion, 'timed_out')
})

test('startup_failure is a verdict and fails the gates', () => {
  const ci = ciFromRuns([run(12, 'startup_failure', '2026-12-17T04:00:00Z')])
  assert.equal(ci.conclusion, 'failure')
  assert.equal(ci.runConclusion, 'startup_failure')
})

test('the verdict set is exactly success, failure, timed_out and startup_failure', () => {
  assert.deepEqual(VERDICT_CONCLUSIONS, ['success', 'failure', 'timed_out', 'startup_failure'])
  for (const conclusion of ['cancelled', 'skipped', 'neutral', 'stale', 'action_required']) {
    assert.equal(selectVerdictRun([run(1, conclusion, '2026-12-17T04:00:00Z')]), null, conclusion)
  }
})

test('selection sorts by creation time even when the list is not newest first', () => {
  const runs = [
    run(5, 'success', '2026-12-17T01:00:00Z'),
    run(6, 'timed_out', '2026-12-17T05:00:00Z'),
  ]
  assert.equal(selectVerdictRun(runs)?.id, 6)
  assert.equal(ciFromRuns(runs).runConclusion, 'timed_out')
})

test('snapshot guard accepts a success snapshot whose gates pass', () => {
  assert.deepEqual(statusSnapshotProblems(snapshot()), [])
})

test('snapshot guard accepts a failure snapshot whose gates fail', () => {
  const data = snapshot({
    ci: {
      workflow: 'CI',
      conclusion: 'failure',
      runConclusion: 'timed_out',
      runId: 12,
      branch: 'main',
      at: '2026-12-17T04:00:00Z',
    },
    gates: gatesFrom('failure'),
  })
  assert.deepEqual(statusSnapshotProblems(data), [])
})

test('snapshot guard accepts unknown only when no verdict run was recorded', () => {
  const data = snapshot({
    ci: {
      workflow: 'CI',
      conclusion: 'unknown',
      runConclusion: null,
      runId: null,
      branch: 'main',
      at: null,
    },
    gates: gatesFrom('unknown'),
  })
  assert.deepEqual(statusSnapshotProblems(data), [])
})

test('snapshot guard rejects a cancelled, skipped or neutral run conclusion', () => {
  for (const conclusion of ['cancelled', 'skipped', 'neutral']) {
    const data = snapshot({
      ci: {
        workflow: 'CI',
        conclusion: 'failure',
        runConclusion: conclusion,
        runId: 49966008129,
        branch: 'main',
        at: '2026-12-17T03:14:59Z',
      },
      gates: gatesFrom('failure'),
    })
    const problems = statusSnapshotProblems(data)
    assert.ok(
      problems.some((problem) => /not a verdict conclusion/.test(problem)),
      `${conclusion}: ${problems.join('; ')}`,
    )
  }
})

test('snapshot guard rejects a snapshot with no recorded run conclusion', () => {
  const data = snapshot()
  delete data.ci.runConclusion
  const problems = statusSnapshotProblems(data)
  assert.ok(problems.some((problem) => /does not record the raw run conclusion/.test(problem)), problems.join('; '))
})

test('snapshot guard rejects gates that do not follow the conclusion', () => {
  const data = snapshot({ gates: gatesFrom('failure') })
  const problems = statusSnapshotProblems(data)
  assert.ok(problems.some((problem) => /do not follow ci\.conclusion success/.test(problem)), problems.join('; '))
})

test('snapshot guard rejects an unknown conclusion that keeps a run timestamp', () => {
  const data = snapshot({
    ci: {
      workflow: 'CI',
      conclusion: 'unknown',
      runConclusion: null,
      runId: null,
      branch: 'main',
      at: '2026-12-17T03:19:06Z',
    },
    gates: gatesFrom('unknown'),
  })
  const problems = statusSnapshotProblems(data)
  assert.ok(problems.some((problem) => /unknown conclusion keeps a run timestamp/.test(problem)), problems.join('; '))
})
