import type { SiteData } from './types'

export const pt: SiteData = {
  documentTitle: 'Blackwall: runner de títulos Xbox Series X|S para Windows x64 (em desenvolvimento)',
  tabs: {
    simple: {
      title: 'O que é o Blackwall',
      intro:
        'O Blackwall é um runner nativo x64 de títulos do Xbox Series X|S no Windows x64, e não é um emulador: nada da consola é emulado. Pega no código x64 do próprio título, mapeia-o para a CPU do computador, substitui as bibliotecas da consola que o Windows não tem e traduz as chamadas gráficas para os equivalentes de PC. O primeiro título já é jogável em modo de compatibilidade (Blackwall Compatibility) através do Lilith, enquanto o núcleo nativo C++20 (blackwall-core) ainda trabalha para o primeiro frame.',
      sections: [
        {
          id: 'overview',
          heading: 'Como traduz',
          paragraphs: [
            'A consola já traz silício de classe PC: uma CPU x86-64, uma GPU RDNA2 e bibliotecas de sistema assentes em Windows. Emular esse hardware seria lento e inútil, por isso o Blackwall traduz.',
          ],
          bullets: [
            'CPU: o código x86-64 do título corre nativamente, mapeado para as threads do computador.',
            'Bibliotecas: as APIs só da consola são substituídas por implementações locais com o mesmo comportamento.',
            'Gráficos: as chamadas D3D12.X tornam-se D3D12 de PC, e os contentores de shaders RDNA2 tornam-se DXIL.',
          ],
        },
        {
          id: 'non-goals',
          heading: 'O que não faz',
          paragraphs: ['O âmbito é estreito de propósito.'],
          bullets: [
            'Não emula a CPU nem o hardware da consola.',
            'Não ajuda a encontrar nem a obter jogos: o runner recebe títulos já descompactados que o utilizador possui.',
            'Não inclui dados de jogo, chaves de retalho ou binários proprietários em nenhum repositório do projeto.',
          ],
        },
        {
          id: 'license',
          heading: 'Licença',
          paragraphs: [
            'O núcleo é GPL-3.0-or-later e foi escrito para o Blackwall. O código de terceiros é lido como referência, nunca copiado, por isso a posição de licenciamento está definida desde o primeiro commit.',
          ],
        },
      ],
    },
    advanced: {
      title: 'Como funciona por dentro',
      intro:
        'O núcleo é C++20 e GPL-3.0-or-later: carregador PE, mapeamento de endereços XMem, tradução de descritores, um caminho de shaders RDNA2 para DXIL e a camada de tradução de D3D12.X para D3D12 de PC.',
      sections: [
        {
          id: 'pipeline',
          heading: 'O percurso de um frame',
          paragraphs: [
            'Cada peça tem uma função e um custo medido, para que um frame lento possa ser atribuído a uma delas.',
          ],
          code: `title.exe (x64, GDK)\n  |\n  +-- Carregador PE ... mapeia secções, encaminha imports\n  +-- XMem ............ endereço do jogo -> endereço do host\n  +-- Camada D3D12.X .. device, filas, descritores\n  |     |\n  |     +-- Shaders RDNA2 --> DXIL\n  |     +-- D3D12 de PC ---> driver da GPU\n  |\n  +-- PresentX ........ entrega do frame`,
        },
        {
          id: 'architecture',
          heading: 'Etapas do trabalho',
          paragraphs: [],
          bullets: [
            'Etapa 1, estudos: comportamento do XCL, superfície D3D12.X e contentores de shaders RDNA2, cada um fechado com um nível de evidência.',
            'Etapa 2, provas de conceito: tradutor de shaders, mapeamento de endereços XMem, tradução de descritores e instrumentação de filas de comando, cada uma atrás do seu interruptor e da sua métrica.',
            'Etapa 3, núcleo: o runner em si, em C++20 com CMake, construído sobre a evidência da etapa 2.',
            'Etapa 4, fidelidade e alcance: mais títulos, tempo de frame, caches e arranque a quente, medidos por título.',
          ],
        },
        {
          id: 'method',
          heading: 'Como entram as alterações',
          paragraphs: [
            'Cada alteração entra por pull request com âmbito fechado, e as verificações do repositório correm em cada pull request e em cada push para a main: a G1 procura caminhos pessoais e extensões de binários ou dados de jogo proibidas, a G2 verifica que todas as ligações relativas de markdown resolvem para um ficheiro real, a G3 analisa cada script tools/*.py e a G4 confirma que os artefactos de estado gerados estão atuais e que todos os documentos citam os mesmos números.',
            'Outra linguagem além de C++ é permitida por componente, mas só com uma medição anexada à decisão.',
          ],
        },
      ],
    },
    ranking: {
      title: 'Ranking de contribuidores',
      intro:
        'O ranking mede impacto técnico no núcleo do runner, não o número de commits. Cada alteração integrada é pontuada pelo quanto do runner desbloqueia, e cada revisão vale meio ponto.',
      sections: [
        {
          id: 'how-it-works',
          heading: 'Como a pontuação é construída',
          paragraphs: [
            'As pontuações vêm do registo de revisão das alterações integradas. O impacto é a pontuação da alteração mais meio ponto por revisão substantiva, e a tabela é publicada nesta página quando o processo tiver dados suficientes para ser útil.',
          ],
          bullets: [
            'Conta o impacto revisto; o volume de alterações não conta.',
            'A pontuação é recalculada a partir de dados externos, nunca editada à mão.',
          ],
        },
        {
          id: 'current-state',
          heading: 'Estado atual',
          paragraphs: [
            'O projeto está na etapa do núcleo, por isso o ranking ainda não está publicado. Enquanto o núcleo nativo não chegar a um frame, o painel de estado acima é o retrato honesto de onde o trabalho está.',
          ],
        },
      ],
    },
  },
  features: [
    {
      meta: 'Núcleo · Carregador',
      title: 'Carregador PE',
      body: 'Lê o executável do título, mapeia as secções onde a imagem as espera e encaminha cada símbolo importado para uma implementação local com o mesmo contrato.',
      tag: 'imagem x64',
    },
    {
      meta: 'Núcleo · Memória',
      title: 'Mapeamento de endereços XMem',
      body: 'Traduz endereços do jogo em endereços do computador com uma tabela de páginas que mantém reservas e páginas de guarda visíveis para o título, e liga o registo de páginas físicas da consola ao xgameruntime e ao d3d12_xs. Coberto pela suíte de testes.',
      tag: 'no runner',
    },
    {
      meta: 'Núcleo · Gráficos',
      title: 'D3D12.X para D3D12 de PC',
      body: 'A criação de dispositivo, fila e descritores é traduzida chamada a chamada, por isso o driver recebe trabalho D3D12 comum, sem objetos que só existem na consola.',
      tag: 'contrato de descritores',
    },
    {
      meta: 'Núcleo · Shaders',
      title: 'RDNA2 para DXIL',
      body: 'Os contentores de shaders são descodificados, reescritos e entregues ao compilador do computador. Todos os opcodes GFX10 que o tracker conta levantam para DXIL e validam no dxil.dll. O contrato do contentor é a referência fixa, para que uma falha seja reproduzível.',
      tag: 'contrato do contentor',
    },
    {
      meta: 'Núcleo · Frame',
      title: 'Entrega em PresentX',
      body: 'Apresenta o frame terminado na swap chain do computador, com tempos registados por camada, para que um frame lento seja atribuído ao carregador, à memória ou à GPU. Nenhum título chega ainda a este ponto no núcleo nativo; o modo de compatibilidade usa o seu próprio caminho D3D12.',
      tag: 'tempo de frame',
    },
    {
      meta: 'Em cada pull request',
      title: 'Verificações do repositório',
      body: 'Quatro verificações correm em cada pull request e em cada push para a main: G1 higiene, G2 documentação, G3 scripts e G4 artefactos de estado. Uma alteração que falhe uma verificação não chega à main.',
      tag: 'G1 · G2 · G3 · G4',
    },
  ],
  faq: [
    {
      question: 'O Blackwall é um emulador?',
      answer:
        'Não. O código do título é x86-64, o mesmo conjunto de instruções da CPU do computador, por isso corre nativamente. O Blackwall traduz: bibliotecas da consola tornam-se bibliotecas locais e chamadas gráficas da consola tornam-se chamadas gráficas de PC.',
    },
    {
      question: 'Já corre jogos?',
      answer:
        'Sim, em modo de compatibilidade. O GTA VI é jogável através do Blackwall Compatibility (bwcompat.exe) iniciado com o Lilith, com a tua própria cópia obtida legalmente. O núcleo nativo C++20 (blackwall-core) ainda está na etapa 3 e ainda não atingiu o primeiro frame.',
    },
    {
      question: 'Posso descarregar hoje?',
      answer:
        'Nenhuma build de runner ou motor é disponibilizada neste site. O código-fonte do Blackwall Core, do Blackwall Compatibility e do launcher Lilith está nos repositórios públicos Blackwall-xs no GitHub, e correr um título exige a tua própria cópia obtida legalmente.',
    },
    {
      question: 'Em que ponto está o projeto no geral?',
      answer:
        'A fundação, os estudos e as quatro provas de conceito estão fechados, o núcleo está em curso e a fidelidade e alcance ainda não começou. As verificações G1 a G4 correm em cada pull request e em cada push para a main.',
    },
    {
      question: 'Qual é a licença?',
      answer:
        'O código do núcleo, as ferramentas e este site são GPL-3.0-or-later. O núcleo foi escrito para o Blackwall; o código de terceiros é lido como referência, nunca copiado, por isso a posição de licenciamento está definida desde o primeiro commit.',
    },
    {
      question: 'Ficheiros de jogos ou chaves fazem parte do projeto?',
      answer:
        'Nunca. Não há chaves de retalho, binários proprietários da Microsoft ou da Xbox, nem dados de jogos comerciais em repositório algum. O runner trabalha sobre títulos já descompactados que o utilizador possui.',
    },
    {
      question: 'Até que ponto estes números estão atualizados?',
      answer:
        'Vêm de retratos guardados no repositório, e as datas dos retratos estão impressas na secção de estado. Dois comandos atualizam-nos: npm run status para as issues de tarefas e o CI, npm run core-info para a cobertura do runner. As builds publicadas correm os dois antes de publicar. A página nunca chama a API do GitHub enquanto alguém a lê.',
    },
    {
      question: 'O projeto é open source? Como contribuo?',
      answer:
        'Sim. O núcleo do runner e o plano são públicos no GitHub em Blackwall-xs/blackwall-core, sob GPL-3.0-or-later. Escolhe uma tarefa nas issues abertas, abre uma issue ou comenta a que já descreve o trabalho, e envia um pull request; o Discord serve para coordenação, não para acesso.'
    },
  ],
  ui: {
    languageName: 'Português',
    languageToggle: 'English',
    skipTo: 'Saltar para o estado do projeto',
    contentEyebrow: 'O projeto',
    nav: {
      status: 'Estado',
      simple: 'Simples',
      advanced: 'Avançado',
      ranking: 'Ranking',
      faq: 'Perguntas',
      features: 'Runner',
      contribute: 'Contribuir',
      discord: 'Discord',
      github: 'GitHub',
      menu: 'Menu',
      close: 'Fechar',
    },
    a11y: {
      primaryNav: 'Navegação principal',
      contentTabs: 'Vistas de conteúdo',
      discord: 'Entrar no Discord do Blackwall',
      github: 'Blackwall no GitHub',
      brandHome: 'Blackwall, voltar ao topo',
      languageGroup: 'Idioma',
    },
    hero: {
      eyebrow: 'Runner experimental de títulos · Windows x64',
      title: 'Títulos do Xbox Series X|S,',
      titleAccent: 'feitos para correr nativamente no Windows x64.',
      lead:
        'O Blackwall mapeia o código x64 do próprio título para a CPU do computador, substitui as bibliotecas da consola que o Windows não tem e traduz D3D12.X para D3D12 de PC e shaders RDNA2 para DXIL. Sem emulação do hardware da consola. O primeiro título é jogável em modo de compatibilidade (Blackwall Compatibility); o núcleo nativo (blackwall-core) ainda trabalha para o primeiro frame.',
      privacyLabel: 'Repositórios públicos',
      privacy:
        'Desenvolvido em aberto no GitHub, sob a organização Blackwall-xs: este site é a janela pública de estado, e pull requests são bem-vindos.',
      privacyLink: 'Como contribuir',
      license: 'GPL-3.0-or-later',
      stageWord: 'Etapa',
      ofWord: 'de',
      core: 'Núcleo em C++20',
      statStages: 'Etapa',
      statTasks: 'tarefas concluídas',
      noBuild: 'Sem build para descarregar neste site: o código está em Blackwall-xs.',
      statGates: 'Verificações a passar',
      statStack: 'Stack do núcleo',
      statStackValue: 'C++20 · D3D12 · DXIL',
      scrollHint: 'Estado atual',
      pipeline: {
        label: 'Pipeline',
        hint: 'x64 · GDK',
        steps: [
          { what: 'title.exe', note: 'x64, GDK' },
          { what: 'Carregador PE', note: 'secções, importações' },
          { what: 'D3D12.X → D3D12', note: 'dispositivo, filas' },
          { what: 'RDNA2 → DXIL', note: 'shaders' },
          { what: 'GPU do host', note: 'frame apresentado' },
        ],
      },
    },
    features: {
      eyebrow: 'Dentro do runner',
      title: 'Cinco camadas e as verificações',
      intro:
        'Cada camada tem uma responsabilidade e um custo medido, e é isso que torna um frame lento atribuível em vez de misterioso.',
    },
    faq: {
      eyebrow: 'Respostas diretas',
      title: 'As perguntas que se fazem primeiro',
      intro: 'As respostas curtas, sem panos quentes.',
    },
    status: {
      title: 'Estado do projeto',
      intro:
        'As etapas e as verificações do repositório vêm do plano público em Blackwall-xs/blackwall-core; o progresso das tarefas conta as issues de tarefas nesse repositório e a última execução de CI; os números de cobertura vêm do README do runner.',
      updated: 'Retrato atualizado a',
      stageTitle: 'Etapas',
      stageNote:
        'A etapa 2 fechou com as quatro provas de conceito concluídas; o trabalho está agora na etapa 3, o núcleo.',
      gatesTitle: 'Verificações',
      gatesNote:
        'Correm em Blackwall-xs/blackwall-core em cada pull request e em cada push para a main, não neste site.',
      stageProgress: 'progresso',
      tracksTitle: 'Progresso das tarefas',
      tracksNote:
        'Fechada é concluída, a etiqueta «in-progress» é ativa, a etiqueta «blocked» é bloqueada, e as restantes estão em fila. As tarefas do plano e as tarefas do núcleo do runner contam em conjunto.',
      ciTitle: 'Integração contínua',
      ciSuccess: 'A passar',
      ciFailure: 'A falhar',
      ciUnknown: 'Sem resultado',
      ciLastRun: 'Última execução',
      done: 'concluídas',
      active: 'ativas',
      blocked: 'bloqueadas',
      queued: 'em fila',
      ofTasks: 'tarefas',
      coverageTitle: 'Cobertura do núcleo',
      coverageNote:
        'Itens de shim e de API implementados no núcleo do runner, lidos do bloco de estado do próprio README. Conta superfície de API, não títulos que correm.',
      coverageLabel: 'Cobertura',
      coverageItems: 'itens cobertos',
      coverageExports: 'Exportações',
      coverageTests: 'Testes',
      coverageOpcodes: 'Opcodes GFX10',
      subsystemsBelow: 'Subsistemas abaixo da cobertura total',
      subsystemsAll: 'Subsistemas',
      stateLabels: { done: 'Concluída', active: 'Em curso', pending: 'Não iniciada' },
      gateLabels: { pass: 'A passar', fail: 'A falhar', unknown: 'Desconhecido' },
      runLabels: { success: 'A passar', failure: 'A falhar', running: 'A correr', unknown: 'Desconhecido' },
      stageNames: {
        '0': 'Fundação',
        '1': 'Estudos',
        '2': 'Provas de conceito',
        '3': 'Núcleo',
        '4': 'Fidelidade e alcance',
      },
      gateNames: {
        G1: { name: 'Higiene', checks: 'Sem caminhos pessoais nem binários proibidos nos ficheiros versionados' },
        G2: { name: 'Documentação', checks: 'Todas as ligações relativas de markdown resolvem para um ficheiro real' },
        G3: { name: 'Scripts', checks: 'Cada script tools/*.py analisa sem erros' },
        G4: { name: 'Artefactos de estado', checks: 'Os artefactos de estado gerados estão atuais e todos os documentos citam os mesmos números' },
      },
      trackNames: {
        studies: 'Estudos',
        pocs: 'Provas de conceito',
        core: 'Núcleo do runner',
        bench: 'Benchmark',
      },
      snapshotNote:
        'Um retrato versionado das issues públicas de tarefas em Blackwall-xs/blackwall-core: a página nunca chama a API do GitHub em execução, e os números são atualizados pelos scripts dos retratos.',
      titleTestingTitle: 'Testes de título',
      titleTestingNote:
        'Progresso pelos estágios de teste do primeiro título em modo de compatibilidade (Blackwall Compatibility). O núcleo nativo C++20 (blackwall-core) ainda trabalha para o primeiro frame.',
      titleTestingNotRunning: 'Exe não está a correr',
      titleTestingStageLabels: {
        notStarted: 'Ainda não iniciado',
        inProgress: 'Em progresso',
        done: 'Concluído',
      },
      titleTestingStages: [
        'Exe a correr',
        'Primeiro frame',
        'Menu principal',
        'No mundo',
        'Jogável (30fps estáveis)',
      ],
      titleTestingEstimate:
        'Jogável no Blackwall Compatibility (bwcompat.exe) através do Lilith. O núcleo nativo Blackwall Core (blackwall-core) ainda não atingiu o primeiro frame.',
    },
    contribute: {
      eyebrow: 'Contribuir',
      title: 'Desenvolvido em aberto.',
      intro:
        'O Blackwall é desenvolvido em repositórios públicos no GitHub, sob GPL-3.0-or-later. Escolhe uma tarefa nas issues abertas, combina o âmbito e envia um pull request.',
      ctaDiscord: 'Entrar no Discord',
      ctaGithub: 'GitHub',
      ctaStatus: 'Ver o estado',
      stepsTitle: 'Como contribuir',
      steps: [
        {
          title: 'Lê o plano',
          body: 'Começa por docs/plan/PLAN.md em Blackwall-xs/blackwall-core e pelas issues de tarefas abertas (github.com/Blackwall-xs/blackwall-core/issues): as tarefas e o seu estado são públicos.',
        },
        {
          title: 'Escolhe uma tarefa aberta',
          body: 'Combina o âmbito numa issue primeiro; cada tarefa tem um dono e entra por pull request com âmbito de tarefa.',
        },
        {
          title: 'Abre o pull request',
          body: 'Trabalha num branch, corre as verificações e pede revisão. Cada alteração tem uma segunda revisão antes de fazer merge.',
        },
      ],
      boardTitle: 'Fila de tarefas',
      boardRows: [
        { label: 'Issues de tarefas', value: 'blackwall-core/issues', href: 'https://github.com/Blackwall-xs/blackwall-core/issues' },
        { label: 'Plano', value: 'docs/plan/PLAN.md', href: 'https://github.com/Blackwall-xs/blackwall-core/blob/main/docs/plan/PLAN.md' },
        { label: 'Esta página', value: 'Retrato' },
        { label: 'Contribuição', value: 'Aberta a todos' },
      ],
      boardNote:
        'As issues de tarefas e o plano são públicos no GitHub; o painel de estado acima é gerado a partir do mesmo retrato das issues, para os números ficarem alinhados.',
      rulesTitle: 'Antes de começares',
      rules: [
        'Sem dados de jogo, chaves, capturas ou binários proprietários em repositório algum.',
        'O núcleo é clean-room; não copies código de outro runner.',
        'Cada alteração entra por pull request com âmbito de tarefa e uma segunda revisão.',
      ],
    },
    footer: {
      backToTop: 'Voltar ao topo',
      discord: 'Discord',
      tagline: 'Janela pública de estado',
      blurb: 'O Blackwall traduz o código x64 do próprio título para Windows x64 em vez de emular hardware de consola.',
      siteRepo: 'Repositório do site',
    },
  },
}
