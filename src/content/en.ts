import type { SiteData } from './types'

export const en: SiteData = {
  documentTitle: 'Blackwall: Xbox Series X|S title runner for Windows x64 (in development)',
  tabs: {
    simple: {
      title: 'What Blackwall is',
      intro:
        'Blackwall is a native x64 title runner for Xbox Series X|S software on Windows x64, and it is not an emulator: nothing of the console is emulated. It takes a title\'s own x64 code, maps it onto the host CPU, replaces the console libraries Windows does not have and translates the graphics calls to their PC equivalents. The first title is now playable in compatibility mode (Blackwall Compatibility) launched through Lilith, while the native C++20 core (blackwall-core) is still working toward its first rendered frame.',
      sections: [
        {
          id: 'overview',
          heading: 'How it translates',
          paragraphs: [
            'The console already ships PC-class silicon: an x86-64 CPU, an RDNA2 GPU and Windows-based system libraries. Emulating that hardware would be slow and pointless, so Blackwall translates instead.',
          ],
          bullets: [
            'CPU: the title\'s x86-64 code runs natively, mapped onto the host threads.',
            'Libraries: console-only APIs are replaced by host implementations that behave the same way.',
            'Graphics: D3D12.X calls become PC D3D12, and RDNA2 shader containers become DXIL.',
          ],
        },
        {
          id: 'non-goals',
          heading: 'What it will not do',
          paragraphs: ['The scope is narrow by design.'],
          bullets: [
            'No emulation of console CPU or console hardware.',
            'No help finding or obtaining games: the runner takes unpacked titles the user already owns.',
            'No game data, retail keys or proprietary binaries in any repository of the project.',
          ],
        },
        {
          id: 'license',
          heading: 'Licence',
          paragraphs: [
            'The core is GPL-3.0-or-later and was written for Blackwall. Third-party code is read as reference, never copied, so the licence position is settled from the first commit.',
          ],
        },
      ],
    },
    advanced: {
      title: 'How it works inside',
      intro:
        'The core is C++20 and GPL-3.0-or-later: a PE loader, XMem address mapping, descriptor translation, an RDNA2 to DXIL shader path and the D3D12.X to PC D3D12 layer.',
      sections: [
        {
          id: 'pipeline',
          heading: 'The path of one frame',
          paragraphs: [
            'Each piece has one job and a measured cost, so a slow frame can be attributed to one of them.',
          ],
          code: `title.exe (x64, GDK)\n  |\n  +-- PE loader ....... map sections, route imports\n  +-- XMem ............ game address -> host address\n  +-- D3D12.X layer ... device, queues, descriptors\n  |     |\n  |     +-- RDNA2 shaders --> DXIL\n  |     +-- PC D3D12 ------> host GPU driver\n  |\n  +-- PresentX ........ frame hand-off`,
        },
        {
          id: 'architecture',
          heading: 'Stages of the work',
          paragraphs: [],
          bullets: [
            'Stage 1, studies: XCL behaviour, the D3D12.X surface, and RDNA2 shader containers, each closed with an evidence level.',
            'Stage 2, proofs of concept: shader translator, XMem address mapping, descriptor translation, command queue instrumentation, each behind its own switch and metric.',
            'Stage 3, core: the runner itself, in C++20 with CMake, built on the stage 2 evidence.',
            'Stage 4, fidelity and reach: more titles, frame time, caches and warm-up, measured per title.',
          ],
        },
        {
          id: 'method',
          heading: 'How changes land',
          paragraphs: [
            'Every change goes through a pull request with closed scope, and repository gates run on every pull request and every push to main: G1 checks for personal paths and forbidden binary or game-asset extensions, G2 checks that every relative markdown link resolves, G3 parses every tools/*.py script, and G4 checks that the generated status artifacts are fresh and every document quotes the same figures.',
            'A language other than C++ is allowed per component, but only with a measurement attached to the decision.',
          ],
        },
      ],
    },
    ranking: {
      title: 'Contributor ranking',
      intro:
        'The ranking scores technical impact on the runner core, not commit count. Each merged change is scored on how much of the runner it unblocks, and reviews weigh in at half a point each.',
      sections: [
        {
          id: 'how-it-works',
          heading: 'How the score is built',
          paragraphs: [
            'Scores come from the review record of merged changes. Impact is the change score plus half a point per substantive review, and the table is published on this page once the pipeline has enough data to be meaningful.',
          ],
          bullets: [
            'Reviewed impact counts; drive-by volume does not.',
            'The score is recomputed from external data, never edited by hand.',
          ],
        },
        {
          id: 'current-state',
          heading: 'Current state',
          paragraphs: [
            'The project is in its core stage, so the ranking is not published yet. Until the native core reaches a frame, the project status panel above is the honest picture of where the work stands.',
          ],
        },
      ],
    },
  },
  features: [
    {
      meta: 'Core · Loader',
      title: 'PE loader',
      body: 'Reads the title executable, maps its sections where the image expects them, and routes every imported symbol to a host implementation with the same contract.',
      tag: 'x64 image',
    },
    {
      meta: 'Core · Memory',
      title: 'XMem address mapping',
      body: 'Translates game addresses to host addresses with a page table that keeps reservations and guard pages visible to the title, and wires the console physical-page registry into xgameruntime and d3d12_xs. Covered by the test suite.',
      tag: 'in the runner',
    },
    {
      meta: 'Core · Graphics',
      title: 'D3D12.X to PC D3D12',
      body: 'Device, queue and descriptor creation are translated call by call, so the host driver receives an ordinary D3D12 workload with no console-only objects left in it.',
      tag: 'descriptor contract',
    },
    {
      meta: 'Core · Shaders',
      title: 'RDNA2 to DXIL',
      body: 'Shader containers are decoded, rewritten and handed to the host compiler. Every GFX10 opcode the tracker counts lifts to DXIL and validates through dxil.dll. The container contract is the fixed reference, so a failure is reproducible.',
      tag: 'container contract',
    },
    {
      meta: 'Core · Frame',
      title: 'PresentX hand-off',
      body: 'Presents the finished frame on the host swap chain with timing recorded per layer, so a slow frame is attributed to the loader, the memory layer or the GPU path. No title reaches this point on the native core yet; compatibility mode uses its own D3D12 path.',
      tag: 'frame time',
    },
    {
      meta: 'Every pull request',
      title: 'Repository gates',
      body: 'Four gates run on every pull request and every push to main: G1 hygiene, G2 docs, G3 scripts and G4 status artifacts. A change that fails a gate never reaches main.',
      tag: 'G1 · G2 · G3 · G4',
    },
  ],
  faq: [
    {
      question: 'Is Blackwall an emulator?',
      answer:
        'No. The title code is x86-64, the same instruction set the host CPU runs, so it executes natively. Blackwall translates instead: console libraries become host libraries, and console graphics calls become PC graphics calls.',
    },
    {
      question: 'Does it run games today?',
      answer:
        'Yes, in compatibility mode. The title is playable through Blackwall Compatibility (bwcompat.exe) launched with Lilith, using your own legally obtained copy. The native C++20 runner core (blackwall-core) is still in stage 3 and has not yet reached its first rendered frame.',
    },
    {
      question: 'Can I download it today?',
      answer:
        'No runner or engine build is offered from this site. Source code for Blackwall Core, Blackwall Compatibility and the Lilith launcher lives in the public Blackwall-xs GitHub repositories, and running a title requires your own legally obtained copy.',
    },
    {
      question: 'Where does the project stand overall?',
      answer:
        'Foundation, studies and the four proofs of concept are closed, the core is in progress, and fidelity and reach has not started. The gates G1 to G4 run on every pull request and every push to main.',
    },
    {
      question: 'What is the licence?',
      answer:
        'Core code, tooling and this site are GPL-3.0-or-later. The core was written for Blackwall; third-party code is read as reference, never copied, so the licence position is settled from the first commit.',
    },
    {
      question: 'Are game files or keys part of the project?',
      answer:
        'Never. No retail keys, no proprietary Microsoft or Xbox binaries and no commercial game data live in any repository. The runner works on unpacked titles the user already owns.',
    },
    {
      question: 'How current are the numbers on this page?',
      answer:
        'They come from committed snapshots, and the snapshot dates are printed in the status section. Two commands refresh them: npm run status for the task issues and CI, npm run core-info for the runner coverage. Deployed builds run both before they publish. The page never calls the GitHub API while a visitor is reading it.',
    },
    {
      question: 'Is the project open source? How do I contribute?',
      answer:
        'Yes. The runner core and the plan are public on GitHub at Blackwall-xs/blackwall-core, under GPL-3.0-or-later. Pick a task from the open issues, open an issue or comment on the one that already explains the work, and send a pull request; the Discord is for coordination, not for access.'
    },
  ],
  ui: {
    languageName: 'English',
    languageToggle: 'Português',
    skipTo: 'Skip to project status',
    contentEyebrow: 'The project',
    nav: {
      status: 'Status',
      simple: 'Simple',
      advanced: 'Advanced',
      ranking: 'Ranking',
      faq: 'FAQ',
      features: 'Runner',
      contribute: 'Contribute',
      discord: 'Discord',
      github: 'GitHub',
      menu: 'Menu',
      close: 'Close',
    },
    a11y: {
      primaryNav: 'Primary',
      contentTabs: 'Content views',
      discord: 'Join the Blackwall Discord',
      github: 'Blackwall on GitHub',
      brandHome: 'Blackwall, back to top',
      languageGroup: 'Language',
    },
    hero: {
      eyebrow: 'Experimental title runner · Windows x64',
      title: 'Xbox Series X|S titles,',
      titleAccent: 'built to run natively on Windows x64.',
      lead:
        'Blackwall maps a title\'s own x64 code onto the host CPU, replaces the console libraries Windows does not have, and translates D3D12.X to PC D3D12 and RDNA2 shaders to DXIL. No console hardware emulation. The first title is playable in compatibility mode (Blackwall Compatibility); the native core (blackwall-core) is still working toward its first rendered frame.',
      privacyLabel: 'Public repositories',
      privacy:
        'Developed in the open on GitHub under the Blackwall-xs organisation: this site is the public status window, and pull requests are welcome.',
      privacyLink: 'How to contribute',
      license: 'GPL-3.0-or-later',
      stageWord: 'Stage',
      ofWord: 'of',
      core: 'C++20 core',
      statStages: 'Stage',
      statTasks: 'tasks done',
      noBuild: 'No build to download from this site: source lives in Blackwall-xs.',
      statGates: 'Gates passing',
      statStack: 'Core stack',
      statStackValue: 'C++20 · D3D12 · DXIL',
      scrollHint: 'Current state',
      pipeline: {
        label: 'Pipeline',
        hint: 'x64 · GDK',
        steps: [
          { what: 'title.exe', note: 'x64, GDK' },
          { what: 'PE loader', note: 'sections, imports' },
          { what: 'D3D12.X → D3D12', note: 'device, queues' },
          { what: 'RDNA2 → DXIL', note: 'shaders' },
          { what: 'Host GPU', note: 'frame presented' },
        ],
      },
    },
    features: {
      eyebrow: 'Inside the runner',
      title: 'Five layers and the gates',
      intro:
        'Each layer has a single responsibility and a measured cost, which is what makes a slow frame attributable instead of mysterious.',
    },
    faq: {
      eyebrow: 'Straight answers',
      title: 'Questions people ask first',
      intro: 'The short answers, without the hedging.',
    },
    status: {
      title: 'Project status',
      intro:
        'Stages and repository gates come from the public plan in Blackwall-xs/blackwall-core; task progress counts the task issues in that repository and the last CI run; the coverage figures come from the runner README.',
      updated: 'Snapshot updated',
      stageTitle: 'Stages',
      stageNote:
        'Stage 2 closed with all four proofs of concept done; the work is now in stage 3, the core.',
      gatesTitle: 'Gates',
      gatesNote:
        'Run in Blackwall-xs/blackwall-core on every pull request and every push to main, not on this site.',
      stageProgress: 'progress',
      tracksTitle: 'Task progress',
      tracksNote:
        'Closed is done, an in-progress label is active, a blocked label is blocked, and the rest is queued. The plan tasks and the runner core tasks are counted together.',
      ciTitle: 'Continuous integration',
      ciSuccess: 'Passing',
      ciFailure: 'Failing',
      ciUnknown: 'Not reported yet',
      ciLastRun: 'Last run',
      done: 'done',
      active: 'active',
      blocked: 'blocked',
      queued: 'queued',
      ofTasks: 'tasks',
      coverageTitle: 'Core coverage',
      coverageNote:
        'Shim and API items implemented in the runner core, read from its own README status block. This counts API surface, not titles that run.',
      coverageLabel: 'Coverage',
      coverageItems: 'items covered',
      coverageExports: 'Exports',
      coverageTests: 'Tests',
      coverageOpcodes: 'GFX10 opcodes',
      subsystemsBelow: 'Subsystems below full coverage',
      subsystemsAll: 'Subsystems',
      stateLabels: { done: 'Done', active: 'In progress', pending: 'Not started' },
      gateLabels: { pass: 'Passing', fail: 'Failing', unknown: 'Unknown' },
      runLabels: { success: 'Passing', failure: 'Failing', running: 'Running', unknown: 'Unknown' },
      stageNames: {
        '0': 'Foundation',
        '1': 'Studies',
        '2': 'Proofs of concept',
        '3': 'Core',
        '4': 'Fidelity and reach',
      },
      gateNames: {
        G1: { name: 'Hygiene', checks: 'No personal paths or forbidden binary assets in tracked files' },
        G2: { name: 'Docs', checks: 'Every relative markdown link resolves to a real file' },
        G3: { name: 'Scripts', checks: 'Every tools/*.py script parses' },
        G4: { name: 'Status artifacts', checks: 'Generated status artifacts are fresh and every document quotes the same figures' },
      },
      trackNames: {
        studies: 'Studies',
        pocs: 'Proofs of concept',
        core: 'Core runner',
        bench: 'Benchmark',
      },
      snapshotNote:
        'A committed snapshot of the public task issues in Blackwall-xs/blackwall-core: the page never calls the GitHub API at runtime, and the numbers are refreshed by the snapshot scripts.',
      titleTestingTitle: 'Title testing',
      titleTestingNote:
        'Progress through the test stages of the first title in compatibility mode (Blackwall Compatibility). The native C++20 core (blackwall-core) is still working toward its first rendered frame.',
      titleTestingNotRunning: 'Executable not running',
      titleTestingStageLabels: {
        notStarted: 'Not started yet',
        inProgress: 'In progress',
        done: 'Done',
      },
      titleTestingStages: [
        'Executable running',
        'First frame',
        'Main menu',
        'In the world',
        'Playable (stable 30fps)',
      ],
      titleTestingEstimate:
        'Playable in Blackwall Compatibility (bwcompat.exe) via Lilith. Native Blackwall Core (blackwall-core) has not yet reached a rendered frame.',
    },
    contribute: {
      eyebrow: 'Contribute',
      title: 'Built in the open.',
      intro:
        'Blackwall is developed in public repositories on GitHub under GPL-3.0-or-later. Pick a task from the open issues, agree the scope, and send a pull request.',
      ctaDiscord: 'Join the Discord',
      ctaGithub: 'GitHub',
      ctaStatus: 'See the status',
      stepsTitle: 'How to contribute',
      steps: [
        {
          title: 'Read the plan',
          body: 'Start from docs/plan/PLAN.md in Blackwall-xs/blackwall-core and the open task issues (github.com/Blackwall-xs/blackwall-core/issues): the tasks and their state are public.',
        },
        {
          title: 'Pick an open task',
          body: 'Agree the scope in an issue first; one task has one owner and lands through a task-scoped pull request.',
        },
        {
          title: 'Open the pull request',
          body: 'Work in a branch, run the checks, and request a review. Every change gets a second reviewer before it merges.',
        },
      ],
      boardTitle: 'Task queue',
      boardRows: [
        { label: 'Task issues', value: 'blackwall-core/issues', href: 'https://github.com/Blackwall-xs/blackwall-core/issues' },
        { label: 'Plan', value: 'docs/plan/PLAN.md', href: 'https://github.com/Blackwall-xs/blackwall-core/blob/main/docs/plan/PLAN.md' },
        { label: 'This page', value: 'Snapshot' },
        { label: 'Contribution', value: 'Open to everyone' },
      ],
      boardNote:
        'The task issues and the plan are public on GitHub; the status panel above is generated from the same issue snapshot, so the numbers stay aligned.',
      rulesTitle: 'Before you start',
      rules: [
        'No game data, keys, captures or proprietary binaries in any repository.',
        'The core is clean-room; do not copy code from another runner.',
        'Every change lands through a task-scoped pull request with a second reviewer.',
      ],
    },
    footer: {
      backToTop: 'Back to top',
      discord: 'Discord',
      tagline: 'Public status window',
      blurb: 'Blackwall translates a title\'s own x64 code onto Windows x64 instead of emulating console hardware.',
      siteRepo: 'Site repository',
    },
  },
}
