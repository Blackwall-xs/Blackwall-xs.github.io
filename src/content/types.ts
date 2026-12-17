export type Lang = 'en' | 'pt'
export type TabId = 'simple' | 'advanced' | 'ranking'
export type TrackId = 'studies' | 'pocs' | 'core' | 'bench'
export type StageState = 'done' | 'active' | 'pending'
export type GateState = 'pass' | 'fail' | 'unknown'
export type RunState = 'success' | 'failure' | 'running' | 'unknown'
// Raw conclusion of the core CI run the snapshot was built from. Only a run
// that reached a verdict is recorded: cancelled, skipped and neutral runs are
// skipped by the selector, so none of those can appear here.
export type CiRunConclusion = 'success' | 'failure' | 'timed_out' | 'startup_failure'
export type TitleTestStageState = 'notStarted' | 'inProgress' | 'done'

export interface TabContent {
  title: string
  intro: string
  sections: Section[]
}

export interface Section {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
  code?: string
}

export interface Feature {
  meta: string
  title: string
  body: string
  tag: string
}

export interface FaqItem {
  question: string
  answer: string
}

export interface SiteData {
  documentTitle: string
  tabs: Record<TabId, TabContent>
  features: Feature[]
  faq: FaqItem[]
  ui: UiStrings
}

export interface UiStrings {
  languageName: string
  languageToggle: string
  skipTo: string
  contentEyebrow: string
  nav: {
    status: string
    simple: string
    advanced: string
    ranking: string
    faq: string
    features: string
    contribute: string
    discord: string
    github: string
    menu: string
    close: string
  }
  a11y: {
    primaryNav: string
    contentTabs: string
    discord: string
    github: string
    brandHome: string
    languageGroup: string
  }
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    lead: string
    privacyLabel: string
    privacy: string
    privacyLink: string
    license: string
    stageWord: string
    ofWord: string
    core: string
    statStages: string
    statTasks: string
    noBuild: string
    statGates: string
    statStack: string
    statStackValue: string
    scrollHint: string
    pipeline: {
      label: string
      hint: string
      steps: { what: string; note: string }[]
    }
  }
  features: {
    eyebrow: string
    title: string
    intro: string
  }
  faq: {
    eyebrow: string
    title: string
    intro: string
  }
  status: {
    title: string
    intro: string
    updated: string
    stageTitle: string
    stageNote: string
    gatesTitle: string
    gatesNote: string
    stageProgress: string
    tracksTitle: string
    tracksNote: string
    ciTitle: string
    ciSuccess: string
    ciFailure: string
    ciUnknown: string
    ciLastRun: string
    done: string
    active: string
    blocked: string
    queued: string
    ofTasks: string
    coverageTitle: string
    coverageNote: string
    coverageLabel: string
    coverageItems: string
    coverageExports: string
    coverageTests: string
    coverageOpcodes: string
    subsystemsBelow: string
    subsystemsAll: string
    stateLabels: Record<StageState, string>
    gateLabels: Record<GateState, string>
    runLabels: Record<RunState, string>
    stageNames: Record<string, string>
    gateNames: Record<string, { name: string; checks: string }>
    trackNames: Record<TrackId, string>
    snapshotNote: string
    titleTestingTitle: string
    titleTestingNote: string
    titleTestingNotRunning: string
    titleTestingStageLabels: Record<TitleTestStageState, string>
    titleTestingStages: string[]
    titleTestingEstimate: string
  }
  contribute: {
    eyebrow: string
    title: string
    intro: string
    ctaDiscord: string
    ctaGithub: string
    ctaStatus: string
    stepsTitle: string
    steps: { title: string; body: string }[]
    boardTitle: string
    boardRows: { label: string; value: string; href?: string }[]
    boardNote: string
    rulesTitle: string
    rules: string[]
  }
  footer: {
    backToTop: string
    discord: string
    tagline: string
    blurb: string
    siteRepo: string
  }
}

export interface TitleTestStage {
  done: boolean
}

// Stage names, the stage label and the estimate are UI strings (en.ts/pt.ts) so
// they render in the reader's language; status.json keeps only the title name,
// the generic stage state, the percentage and the per-stage done flags.
export interface TitleTestData {
  title: string
  stage: TitleTestStageState
  progress: number
  stages: TitleTestStage[]
}

export interface StatusData {
  updated: string
  stage: { current: number; total: number }
  stages: { id: number; state: StageState; percent: number }[]
  gates: { id: string; state: GateState }[]
  tracks: { id: TrackId; done: number; active: number; queued: number; blocked: number; total: number }[]
  totals: { done: number; active: number; queued: number; blocked: number; total: number }
  ci: {
    workflow: string
    conclusion: RunState
    runConclusion: CiRunConclusion | null
    runId: number | null
    branch: string
    at: string | null
  }
  titleTesting: TitleTestData
}

// Snapshot of the blackwall-core README status block, written by
// scripts/fetch-core-readme.mjs. Coverage counts shim and API items, not titles.
export interface CoreInfoData {
  updated: string
  source: string
  coverage: { percent: number; covered: number; total: number }
  exports: number
  tests: { passed: number; total: number }
  target: string
  opcodes: { covered: number; total: number } | null
  subsystems: { name: string; category: string; covered: number; total: number; percent: number }[]
  subsystemCount: number
}
