#!/usr/bin/env node
// Static snapshot guards. Reads the two committed snapshot files only: no
// build, no browser, no network. Runs on every Pages workflow event after the
// optional refresh step, so a deploy build applies the same snapshot rules as a
// pull request build.
//
//   npm run verify:snapshots
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { statusSnapshotProblems } from './snapshot-guards.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STATUS = join(ROOT, 'src', 'content', 'status.json')
const CORE_INFO = join(ROOT, 'src', 'content', 'core-info.json')

const failures = []
function check(name, condition, detail = '') {
  if (condition) {
    console.log(`  ok   ${name}`)
  } else {
    failures.push(`${name}${detail ? ` (${detail})` : ''}`)
    console.log(`  FAIL ${name}${detail ? ` (${detail})` : ''}`)
  }
}

console.log('snapshots')
const statusData = JSON.parse(readFileSync(STATUS, 'utf8'))
const problems = statusSnapshotProblems(statusData)
check(
  'status snapshot records a real CI run verdict and gates follow it',
  problems.length === 0,
  problems.join('; ') ||
    `${statusData.ci.conclusion} <- ${statusData.ci.runConclusion} (run ${statusData.ci.runId})`,
)

const coreInfo = JSON.parse(readFileSync(CORE_INFO, 'utf8'))
check(
  'coverage snapshot carries test, coverage and export figures',
  Number.isFinite(coreInfo.coverage?.percent) &&
    Number.isInteger(coreInfo.exports) &&
    Number.isInteger(coreInfo.tests?.passed) &&
    Number.isInteger(coreInfo.tests?.total) &&
    coreInfo.tests.total > 0 &&
    coreInfo.tests.passed >= 0 &&
    coreInfo.tests.passed <= coreInfo.tests.total,
  JSON.stringify({ coverage: coreInfo.coverage, exports: coreInfo.exports, tests: coreInfo.tests }),
)
check(
  'coverage snapshot lists subsystems within its subsystem count',
  Array.isArray(coreInfo.subsystems) &&
    coreInfo.subsystems.length > 0 &&
    Number.isInteger(coreInfo.subsystemCount) &&
    coreInfo.subsystems.length <= coreInfo.subsystemCount,
  `${coreInfo.subsystems?.length} listed of ${coreInfo.subsystemCount}`,
)

if (failures.length > 0) {
  console.error(`\nsnapshots: ${failures.length} check(s) failed`)
  process.exit(1)
}
console.log('\nsnapshots: all checks passed')
