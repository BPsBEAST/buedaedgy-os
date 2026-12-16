# buedaedgy. — Blueprint do ecossistema
**Versão:** 0.4 · brainstorming em curso · 16/12/2026
**Retoma rápida** — Começar pela secção 17. Prevalece sobre propostas anteriores em conflito. Ainda em pré-produção.
**Marca:** buedaedgy. / buedaedgy. ORIGINALS  
**Nome técnico da plataforma:** BE-OS (`buedaedgy-os`)

## 1. Objetivo
Criar uma única plataforma web de jogos e apps pessoais com qualidade de produto, identidade comum e desenvolvimento independente por módulo. Substituir progressivamente o antigo EDGY Game Hub, sem destruir o trabalho anterior. Ter uma única entrada para encontrar e lançar jogos, convidar amigos e acompanhar progresso quando aplicável. Nenhuma sessão de desenvolvimento depende do histórico do chat.

Princípios:
- Um jogo ou app = um repositório, um ciclo de desenvolvimento e possibilidade de deploy independente.
- O OS é a plataforma, navegação e catálogo de jogos e apps; não contém a lógica interna dos módulos.
- Documentação pequena, versionada em Git e atualizada com evidência real.
- Jogos abrem e funcionam de forma independente em desenvolvimento.
- Mobile e desktop de primeira classe, performance antes de ornamentação.
- Novas funcionalidades ou mini-jogos fora do âmbito acordado necessitam de decisão do Pinto.
- Não copiar assets, personagens, mapas, interfaces, textos ou jogos comerciais específicos; criar marcas, regras adicionais, arte, níveis e experiências próprias.

## 2. Repositórios
GitHub identificado: BPsBEAST. Nomes abaixo são planeados, não criados nesta sessão.

| Repositório planeado | Responsabilidade |
|---|---|
| buedaedgy-os | Hub, catálogo, perfil, navegação, design system, documentação e contratos iniciais |
| buedaedgy-<slug> | Jogo autónomo, regras, arte, áudio, interface, testes e eventual servidor dedicado |
| buedaedgy-sdk (opcional, fase posterior) | Contratos e cliente partilhado, quando houver pelo menos dois jogos integrados |
| buedaedgy-ui (opcional, fase posterior) | Componentes e tokens partilhados, quando a extração compensar |
| buedaedgy-services (opcional, fase posterior) | Serviços de identidade, salas, progresso, presença e dados, quando a complexidade o justificar |

Não criar repositórios auxiliares prematuramente. Começar com módulos internos no OS e extrair packages versionados quando estabilizarem. Os jogos não devem importar o código-fonte do OS diretamente nem precisar de clonar todos os outros jogos.

### Projetos existentes confirmados por listagem GitHub
- BPsBEAST/edgy-game-hub (master): fonte de migração do hub.
- BPsBEAST/EDGY-Alibi (main): fonte de migração Alibi.
- BPsBEAST/EDGY-Underground (main): fonte de migração Underground.
- BPsBEAST/EDGY-Prison (main): fonte de migração Prison.
- BPsBEAST/edgy-gym-logger (main) e BPsBEAST/edgy-betting (main): apps pessoais a auditar e melhorar antes de integrar.
- BPsBEAST/EDGY-Nations (main), BPsBEAST/EDGY-X1 (main): potenciais títulos futuros, não incluídos automaticamente no catálogo inicial.
A existência dos repositórios está confirmada; maturidade, build, funcionalidades e deploy não foram auditados neste brainstorming. Preservar originais, auditar e migrar por PRs pequenos. Não renomear ou apagar os originais sem autorização.

## 3. Arquitetura técnica (proposta)
- Hub: React + TypeScript + Vite, Tailwind CSS, componentes acessíveis, Magic UI e Motion seletivamente. PWA se adequado após validação.
- Jogos de cartas, puzzle e tabuleiro: interface web/React e motor de regras separado da UI.
- Arcade 2D: Canvas ou Phaser conforme a necessidade.
- Jogos 3D: Three.js ou tecnologia que já exista no projeto e seja adequada; migrar apenas se houver benefício comprovado.
- Dados: um sistema de identidade, histórico, amigos e XP quando for necessário; não replicar contas por jogo.
- Multiplayer: serviço de salas/códigos e presença partilhável; partidas com estado autoritativo no servidor quando a integridade importa. Estratégia específica para cada tipo de jogo; não impor um motor de rede único a todos.
- Convidados: jogar com nome e código/link, sem registo obrigatório para experiências casuais; conta opcional inicialmente (aprovado). Conta para favoritos sincronizados, amigos, XP e rankings.
- Deploy: cada jogo tem pipeline, versão e URL próprios. O hub regista endereços autorizados e lança o jogo. A experiência visível será uma única app com rotas internas, e não uma lista de links externos. Módulos independentes são publicados como builds versionados carregados sob pedido. Avaliar técnica de integração e isolamento no protótipo; navegação autónoma permanece opção de desenvolvimento/teste, não a experiência final. Domínio e alojamento a decidir, privilegiando ferramentas gratuitas.
- Carregar catálogo e capas primeiro; código e assets do jogo apenas ao abrir o jogo. Jogos 3D não devem aumentar o bundle inicial do hub.
- Tokens de autenticação não circulam em query strings; usar fluxo seguro de sessão/tickets curtos, HTTPS e validação no servidor. Nunca versionar chaves. Não confiar em resultados/XP fornecidos pelo browser. Se embebido, validar origem e esquema de mensagens entre janelas.
- Evitar que um erro de jogo afete todo o OS; oferecer fallback e retorno ao menu.

### Contrato mínimo de integração — rascunho
`gameId`, versão do jogo, versão do protocolo, estado de disponibilidade, título, categoria, modos, número de jogadores, rotas/URL autorizada, capa original, capacidades de input e requisitos técnicos.
Eventos previstos: game-ready, session-started, session-ended, return-to-hub, error. Salas/partidas e pontuações têm identificadores. As APIs concretas serão definidas quando o primeiro jogo for integrado. Não inventar endpoints antes de implementar.

## 4. Catálogo inicial (20 jogos)
Os nomes abaixo são sugestões; referências comerciais indicam género, não pedidos de clonagem. Todos pendentes de implementação ou auditoria/migração.

| Jogo | Slug de repositório | Modo previsto | Estado inicial |
|---|---|---|---|
| Cartas Contra Tugas | cartas-contra-tugas | party online, 3+ | planeado |
| Alibi | alibi | co-op local, 2 | legado a auditar |
| Underground | underground | condução 3D, solo/online | legado a auditar |
| Xadrez | chess | 1v1, local/online | planeado |
| Damas | checkers | 1v1, local/online | planeado |
| Poker | poker | mesas online, fichas virtuais sem dinheiro real | planeado |
| Palavra do Dia | daily-word | puzzle de palavras, solo | planeado |
| Semântica | semantica | proximidade semântica, solo | planeado |
| Barricade | barricade | tabuleiro competitivo | regras a definir |
| Travessia | crossing | arcade de travessia, solo | planeado |
| Boost | boost | arcade de voo/obstáculos, solo | planeado |
| Sueca | sueca | 4 jogadores em duplas | planeado |
| Impostor | impostor | party de dedução por palavras, local/online | planeado |
| Vira | vira | descarte de cartas com regras e design próprios | planeado |
| Sketch | sketch | desenhar/adivinhar, online | planeado |
| Stop | stop | categorias e palavras, local/online | planeado |
| Quiz | quiz | solo/party online | planeado |
| Bilhar | billiards | física 2D/3D, local/online | planeado |
| Batalha Naval | naval-battle | 1v1, local/online | planeado |
| Prison | prison | fuga e simulação, solo inicialmente | legado a auditar |

Todos os repositórios de jogos usam prefixo `buedaedgy-`. Não marcar nenhum como pronto enquanto não existir teste/verificação. Para cada título, escolher nome comercial definitivo, regras, design e modos antes do desenvolvimento relevante. Wordle, Contexto, Crossy Road, Jetpack Joyride, UNO e Skribbl são referências de tipos de jogo; criar variações próprias com nomes/arte originais.

## 5. Design e experiência
Identidade de marca: referência fornecida por Pinto, fundo quase preto, logótipo minúsculo "buedaedgy." branco, assinatura ORIGINALS discreta e linha de carregamento minimalista. A assinatura pode funcionar como selo de produções próprias. Splash aprovada como boot dos jogos (não homepage): logótipo, ORIGINALS, barra de carregamento real e transição ao menu do jogo. Curta, sem atraso artificial e com reduced motion.
- Preto/carvão, branco, grelha editorial, hierarquia tipográfica forte, espaço e contraste. Acentos próprios em capas e nos universos dos jogos.
- Hub com destaques de um jogo, continuar a jogar, filtros/categorias, catálogo, favoritos (se útil) e atividade social. Menos texto e badges decorativos.
- Jogos preservam identidade individual; componentes comuns para lobby, configurações, convite, pausa, voltar ao hub, fim de partida, estados de erro e navegação.
- Magic UI com seleção criteriosa de componentes/efeitos. Motion para transições funcionais (entrada, foco, feedback, mudança de ecrã). Design motion principles: continuidade espacial, antecipação quando útil, hierarquia, easing natural, feedback rápido, duração proporcional, evitar movimento gratuito.
- Taste Skill: intenção expressa pelo Pinto; localizar e ler a versão exata antes de implementar UI. Não foi encontrada entre as skills disponíveis nesta sessão. Não alegar que está instalada ou aplicada.
- Acessibilidade: contraste, foco visível, teclado, nomes de controlos, reduced motion, sem depender de cor.
- Mobile: áreas de toque, safe areas, orientation específica ao jogo quando justificado, controlos touch sem scroll/zoom acidental; testar dispositivos pequenos.
- Sem assets de jogos terceiros; arte original e licenças de recursos documentadas.
- Performance: medir carregamento inicial, gameplay fluido, reduzir efeitos em dispositivos lentos, não impor animações do hub durante o jogo. Não usar todos os efeitos de Magic UI só porque existem.

## 6. Documentação que substitui a memória do chat
O Git é a fonte de verdade. Texto curto, factual e em português; contratos técnicos podem estar em inglês. Não criar um megaficheiro que tenha de ser lido por inteiro.
Estrutura sugerida no OS:

```
buedaedgy-os/
  AGENTS.md                  # protocolo obrigatório, curto
  README.md                  # como correr o OS
  docs/
    START_HERE.md            # contexto resumido, decisões atuais e instruções de entrada
    GAMES.md                 # índice curto: repo, estado, prioridade, próxima ação e commit
    ARCHITECTURE.md          # componentes, limites, deploy, integrações
    DESIGN_SYSTEM.md         # visual, Motion, Magic UI, princípios
    GAME_CONTRACT.md         # manifesto, sessões, salas, eventos, APIs
    ROADMAP.md               # objetivos e ordem acordada
    decisions/               # ADRs de decisões estruturais e respetivo racional
    games/                   # notas de integração por jogo, apenas quando necessárias
    templates/
      GAME_AGENTS.md
      GAME_STATUS.md
      GAME_SPEC.md
      GAME_MANIFEST.json
  src/
  tests/
```

Estrutura mínima em cada jogo:

```
buedaedgy-<slug>/
  AGENTS.md                  # remete para BE-OS; regras e comandos específicos
  README.md                  # setup, build, deploy
  STATUS.md                  # situação atual: handoff compacto, não diário gigante
  GAME_SPEC.md               # mecânicas, modos, UX, critérios de aceitação
  game.manifest.json         # contrato de integração, sem credenciais
  src/
  assets/
  tests/
```

### Ordem de leitura no início de um chat
1. Ler **BE-OS/AGENTS.md**, **docs/START_HERE.md** e a entrada do jogo em **docs/GAMES.md**.
2. Se jogo específico: abrir o repositório indicado, ler AGENTS.md e STATUS.md. Ler GAME_SPEC.md ou contratos relevantes apenas se necessário.
3. Verificar branch, commits recentes, git status, comandos relevantes e ficheiros diretamente relacionados com a tarefa.
4. Resumir em poucas linhas: estado comprovado, diferença entre docs e código, bloqueios, próxima ação. Não reler todo o código ou o histórico por defeito.
5. Se o repositório não estiver acessível, explicar o bloqueio e não inventar o estado. Se solicitado, inspecionar outros repositórios pelo índice; não presumir acesso automático em todos os chats.

### Conteúdo obrigatório de STATUS.md
- Última atualização (UTC ou timezone explícito) e branch.
- Commit de implementação verificado / PR e, quando existir, versão do deploy.
- Estado: planned | in-development | alpha | beta | released | paused.
- O que está implementado e comprovado.
- O que falta (priorizado), bugs conhecidos e bloqueios.
- Próxima tarefa concreta; ficheiros relevantes; testes executados com resultados e testes não executados.
- Decisões ainda pendentes; dependências/contratos relevantes.
- Se o último estado estiver desatualizado, corrigir após inspeção real.
Nota: um ficheiro não consegue conter o hash do próprio commit; referenciar a revisão de implementação/teste anterior ou PR.

### Regras no fim de cada sessão
- Rever git diff. Fazer build/lint/testes disponíveis, incluindo fluxo visual/manual quando aplicável.
- Atualizar STATUS.md no jogo com mudanças reais, bugs e próxima ação. Não declarar testes que não correram.
- Atualizar docs/GAMES.md no OS quando mudar estado, prioridade, próximo passo material ou compatibilidade; o detalhe técnico permanece no jogo.
- Atualizar GAME_CONTRACT.md/DESIGN_SYSTEM.md/ADR apenas quando contrato/decisão efetivamente mudar.
- Se alterações abrangerem vários repositórios, separar reviews e registar versões compatíveis; quando não for possível sincronizar o OS, indicar bloqueio e referência à atualização pendente.
- Manter entradas pequenas; histórico extensivo fica nos commits, PRs e issues. Nunca guardar segredos, conversas privadas ou credenciais.
- Código, testes e documentação devem evoluir juntos. Não usar STATUS.md como prova única de implementação: comparar com o código/testes.
- Não transformar cada tentativa, mensagem ou bug temporário numa nova página. Arquivar apenas decisões valiosas.

### Exemplo de docs/GAMES.md (entrada)
```text
id: alibi
repo: BPsBEAST/buedaedgy-alibi (planeado)
legacy: BPsBEAST/EDGY-Alibi (existente)
estado: legacy-to-audit
next: identificar casos existentes, validar build e mapear integração
last_verified: repository-existence-only 2026-12-16
```

### Prompt de retoma
"Analisa o BE-OS e segue o AGENTS.md. Vamos continuar o [nome]. Lê apenas o contexto central e o STATUS.md do jogo, verifica a situação no código, diz-me a próxima tarefa e avança com o que te pedir. No fim, atualiza os documentos relevantes."

## 7. Roadmap proposto
**Fase 0 — Fundamentos:** aprovar arquitetura, marca, catálogo, naming e escolhas fundamentais; criar OS, documentação central, manifest e template de jogo; estabelecer Git e CI.
**Fase 1 — Prova de integração:** hub visual + um jogo pequeno (a escolher depois do brainstorming) para validar launcher, sala e mobile; Alibi em segundo lugar como teste de migração local/coop. Validar regressar ao hub e funcionamento independente.
**Fase 2 — Party:** Cartas Contra Tugas, Sketch, Stop, Quiz. Consolidar convites, salas, reconexão, expiração e regras comuns.
**Fase 3 — Clássicos e puzzles:** Xadrez, Damas, Sueca, Batalha Naval, Poker com fichas virtuais, Vira, Barricade, Palavra do Dia e Semântica. Partidas justas e validação de regras.
**Fase 4 — Arcade e 3D:** Travessia, Boost, Bilhar, Underground e Prison. Priorizar performance, migração gradual, controlos e estabilidade.
As fases são flexíveis e nenhum jogo deve ficar bloqueado por funcionalidades sociais opcionais. Não criar 20 repositórios vazios só por antecipação.

## 8. Critérios de pronto por jogo
- Especificação e escopo aprovados; regras verificadas; arte própria.
- Loop jogável completo, instruções mínimas, reinício/saída, loading/erro.
- Desktop e touch quando aplicável; testar viewport, overflow e acessibilidade.
- Multiplayer: salas e códigos, sincronização, validação, reconexão/saída e partidas concluídas, conforme modo.
- Build/lint/testes e smoke test; desempenho aceitável nos dispositivos definidos.
- Manifest válido, link do catálogo e regressar ao hub; versionamento do contrato.
- Documentação atualizada e limitações declaradas. Release exige deploy verificado, não apenas código local.

## 9. Decisões a resolver com Pinto antes de implementar
1. Convidado + conta opcional: aprovado. Dados privados das apps pessoais dependem de identidade segura ou armazenamento local claramente assinalado.
2. Hub web/PWA primeiro ou app nativa desde início? (Recomendação: web/PWA.)
3. Preferência aprovada por opções gratuitas. Backend/hosting, domínio e quotas concretos ainda a escolher.
4. Experiência numa única app aprovada; falta decidir técnica de integração e publicação por módulo.
5. Nomes de trabalho podem referenciar jogos originais; versões nossas devem ter arte e identidade próprias. Primeiro jogo será escolhido só depois do brainstorming.
6. Reaproveitar código legado versus reescrever módulos concretos após auditoria.
7. Fornecer fonte exata da Taste Skill se não estiver disponível no ambiente de implementação.

## 10. Decisões aprovadas na segunda ronda de brainstorming
- Não programar, criar novos repositórios ou migrar código até aprovação do produto, arquitetura, mockups e planeamento.
- Uma só aplicação visível, com navegação coesa; repositórios separados para todos os jogos e apps.
- Boot "buedaedgy. ORIGINALS" apresentado na abertura dos jogos, com carregamento real. Não é o ecrã inicial permanente do OS.
- Utilização como convidado e conta opcional.
- Priorizar opções gratuitas; não prometer custos zero em escala. Monitorizar limites de uso e evitar serviços externos desnecessários.
- Não incluir secção BE Labs.
- Integrar posteriormente Gym Logger e Betting após melhoria individual.
- Primeiro jogo ainda não escolhido. A lista de jogos mantém-se com as 20 referências originais; nomes públicos/originais dos nossos produtos ainda poderão ser afinados.

## 11. Arquitetura de experiência (proposta a aprovar)
- Rotas conceptuais: /, /games, /games/:slug, /apps, /apps/gym-logger, /apps/betting, /friends, /profile, /settings.
- Menu desktop: Início, Jogos, Apps, Amigos, Perfil; definições e notificações acessíveis no cabeçalho. Mobile: navegação inferior compacta, sem obstáculo durante jogo/treino.
- Início: um destaque editorial, continuar a jogar, favoritos/atividade recente e apps. Não mostrar estados falsos como "amigos online" nem dados privados a visitantes.
- Biblioteca: busca, filtros por tipo (party, clássico, puzzle, arcade, 3D); modos local, online, solo, número de jogadores e duração estimada se verificada.
- Página de jogo: capa própria, breve descrição, opções de modo e jogadores, entrar/criar sala ou jogar. Quando se abre o jogo, boot breve e área imersiva; regresso ao OS sem destruir a party.
- Party opcional: grupo persiste entre jogos compatíveis; convite partilhável, host, estado pronto, reconexão, expiração, sair/transferir host. Para jogos online autoritativos, partidas têm identidade própria; party não é a partida.
- Identidade: convidado escolhe nickname e sessão; conta opcional para sincronizar amigos, favoritos e progresso. Migração de progresso de convidado para conta só com confirmação. Dados de treino, medidas e análises pessoais separados de perfis gaming.
- Apps: módulos próprios dentro do catálogo, sem obrigar funcionalidades típicas de jogos (XP, lobby, ranking).
- Definições: idioma PT-PT/EN a discutir, som, movimento reduzido, input, gráficos, acessibilidade, privacidade, exportação e eliminação da própria conta/dados.
- Offline: jogos locais que o suportem e Gym Logger quando implementação offline segura estiver validada; multiplayer depende de ligação. Não prometer PWA integralmente offline.
- Foco: desenho visual premium, sem badges decorativos ou efeitos gratuitos, feedback imediato. Carregar somente recursos do módulo ativo, com erros isolados e possibilidade de rollback.

## 12. Apps adicionais: estado documentado dos legados
Fonte: README.md dos repos BPsBEAST/edgy-gym-logger e BPsBEAST/edgy-betting, consultados a 16/12/2026. Não equivale a auditoria de código, teste de produção ou confirmação de dados atuais.

### Gym Logger — buedaedgy-gym-logger (planeado)
- Atual README descreve registo de treino, séries, pesos, repetições, descanso, modelos, histórico, PRs, medidas e feed opcional. HTML/CSS/JS modular, PWA, autenticação e RLS Supabase. Dados de treino e medidas privados por defeito.
- Propostas: diário de treino rápido, rotinas, gráfico de progresso, calendário, exercício/histórico, exportação, recuperação de treino interrompido, eventual offline/sincronização, feed opt-in. Não migrar ou expor dados sem autorização. Separar recordes e comunidade de saúde/medidas privadas.
- Antes de integração: auditar RLS/auth, fluxos, capacidade de exportar/importar, cache e CSS; preservar dados existentes. Não criar uma BD nova por impulso.

### Betting — buedaedgy-betting (planeado)
- Atual README descreve painel informativo de análise futebolística; frontend estático/PWA, JSON sincronizados por scripts/Actions, testes; não executa apostas nem acede a contas de casas. Há limitações de fontes gratuitas, dados desatualizados e ausência de confirmação de odds/contexto.
- Propostas: calendário, comparativo entre equipas, histórico de análise, transparência de modelos e fontes, estados de dados incompletos, última sincronização, desempenho de previsões e limites. Não automatizar apostas, pagamentos nem prometer lucro. Sem XP, ranking ou recompensas ligados a apostas.
- Antes de integração: auditar dados, testes, atribuição/licenças e quotas; manter vetos e proveniência; evitar que dados em falta pareçam atuais.

## 13. Mockups conceptuais (ronda 2)
- Mockup 1: desktop + mobile com home editorial, destaque Underground, continuar a jogar e as duas apps. Proposta de verde-menta (#98E3BE), ainda não aprovada. Base #080808, superfície #151515, contorno #292929 e texto #F5F5F5.
- Mockup 2: lobby Impostor, dashboard Gym Logger, painel informativo Betting. Dados, avatares, pessoas, gráficos e imagens são meramente ilustrativos, não estados reais, dados pessoais ou assets finais.
- Mockups mostram direções visuais; continuar a testar estrutura de biblioteca, perfil, party, jogo imersivo, mobile e acessibilidade antes de implementação.
- Separar decisões do visual gerado: textos, gráficos, imagens, elementos e layout não são especificação funcional automática.

## 14. Questões em aberto para próxima ronda
1. Ambiente: privado para Pinto e amigos convidados, ou contas acessíveis a qualquer pessoa? Define autenticação, controlo de acesso e infraestrutura.
2. Visual: preto/branco estrito, verde menta discreto ou acento configurável? Fontes, iconografia e densidade ainda por aprovar.
3. Identidade: perfis com avatar, nome/@ e amigos? XP/níveis/conquistas apenas nos jogos? Ranking por temporada ou geral?
4. Party persistente entre jogos; convites e transferência de host; chat textual (se necessário), sem canais globais obrigatórios.
5. Biblioteca e navegação: home personalizada por uso ou gaming-first? Língua PT-PT ou PT/EN selecionável?
6. Apps privadas: dados do Gym Logger e Betting na própria conta; acesso por convidado apenas local/demonstração/intenção a decidir.
7. Decidir modo técnico de deploy após validação de limites gratuitos, autenticação, redes de jogo e assets pesados. Não assumir que os serviços suportam todo o multiplayer sem custo.
8. Primeiro jogo só após fecho do brainstorming.
9. Confirmar fontes e instruções exatas de Taste Skill, design motion principles e bibliotecas antes de implementação.
10. Aprovar sequência de screens e critérios de aceitação com protótipos antes de escrever código.

## 15. Terceira ronda de brainstorming — gaming-first e publicação de módulos
Feedback do Pinto: mockups anteriores demasiado básicos, cores demasiado básicas, falta dar destaque aos achievements. Gym Logger e Betting ficam para mais tarde; já existem e serão melhorados individualmente antes da integração. Preferência expressa por desenvolver cada jogo num repo e integrar no OS quando estiver pronto, ex.: be-os e be-underground. Não iniciar implementação.

### Direção visual v2 (a aprovar)
- Home gaming-first mais expressiva e editorial: composição assimétrica, destaque cinematográfico, tipografia diferenciada por jogo, arte original, profundidade e movimento com propósito.
- Paleta exploratória: obsidian #09090F, graphite #171722, violet #8352FA, ember #FF633F e silver #E7E8F0. A substituir o conceito menta anterior se aprovada. Não alterar o boot monocromático.
- Top bar compacta com início/discover, biblioteca, achievements, amigos e perfil/XP; painel direito com progressão, conquistas recentes, amigos online e party no desktop. Mobile necessita de mockup próprio; não encoger a grelha desktop.
- Cada jogo tem artwork, identidade cromática e logótipo originais. A interface de navegação comum mantém consistência.
- Mockup 3 gerado nesta ronda: Underground em destaque, Alibi, Impostor, Sketch, área global de XP/conquistas, amigos e party. Valores, perfis, contagens, estados e arte são exemplos ilustrativos. A UI final deve remover texto decorativo redundante e não incentivar jogar a horas específicas.
- Priorizar biblioteca e achievements; apps pessoais não condicionam o layout inicial. Não misturar celebracões de jogos com apostas ou dados de treino.

### Achievements e progressão (proposta)
- Página global: total desbloqueado, progresso por jogo, raridade definida por critérios de design inicialmente (não números de utilizadores inventados), filtros bloqueados/desbloqueados, recentes e favoritos. Exibir data de desbloqueio e progresso para conquistas contáveis; manter segredos opcionais.
- Página por jogo: coleção de desafios, milestones, regras claras, totais e progressão verificável. Perfil: vitrine opcional de conquistas e XP global.
- Exemplos originais: Underground (primeira corrida, mestre da condução, explorar cidades), Alibi (primeiro caso, resolução sem pistas adicionais), Impostor (investigação bem sucedida, disfarce convincente), Sketch (primeiro desenho adivinhado).
- Cada repo de jogo define achievements estáveis e versionados com id único, gameId, title, description, categoria/raridade, objetivo, recompensa XP se aplicável e arte. O OS mantém catálogo global e registos por utilizador. Eventos de progresso têm idempotência e validação adequada; não confiar em um evento JS do cliente para ranking competitivo. Não prometer anti-cheat absoluto nem ranking validado para jogos offline.
- Não impor grind, contagens de tempo excessivo ou notificações intrusivas. Animação de desbloqueio breve, que não interrompe jogo; opção de desligar animações e som. Contas podem sincronizar; convidados guardam progresso local quando disponível e podem importar com confirmação.

### Repositórios e ciclo de release — proposta recomendada
- Convenção curta sugerida pelo Pinto: be-os, be-underground, be-alibi etc. Naming definitivo a confirmar; nesta revisão a estrutura original buedaedgy-* permanece como referência histórica.
- Código-fonte do jogo vive no seu próprio repo e é a fonte de verdade. Desenvolve, testa e corre independentemente, com AGENTS.md/STATUS.md e contrato do OS.
- Antes de uma release, gerar build/package versionado e manifesto com gameId, versão, compatibilidade do protocolo, rotas/entrypoint, assets e requisitos online. Testes (regras, UI desktop/mobile, modos, gestão de erro, back/exit, integração achievements e sessão conforme aplicável).
- Integrar no BE-OS apenas quando a versão atingir critérios de qualidade aceites; o OS incorpora o artefacto versionado (por exemplo modules/underground/release), regista no catálogo e publica a app única. Em módulos web, pode incluir os bundles e assets produzidos pelo repo; não é necessário alojamento frontend separado por jogo. Servidores multiplayer mantêm runtime próprio quando necessário.
- Nunca editar à mão o código gerado/importado no OS: futuras alterações vão ao repo original; gerar novo release, atualizar referência, testar e publicar. Rollback para versão anterior. Se um jogo precisa de trabalhar contra o OS antes de estar pronto, usar integração de desenvolvimento/local e não mostrar o jogo como lançado no catálogo.
- Se houver necessidade explícita de copiar código fonte em vez de build/package, fazer snapshot versionado automatizado (ex. subtree ou vendor), com origem/commit e sem duplicar manutenção. Decidir com protótipo técnico e validar bundles, rotas, estilos, assets, isolamento, segurança e requisitos de plataforma.
- Uma PWA/experiência visível, releases independentes por jogo, catálogo de produção apenas com jogos validados. O OS tem o sistema comum e não precisa ler código de todos os jogos para desenvolver um módulo.
- Nenhuma app extra, repo ou release criado nesta ronda.

## 16. Limites deste documento
Blueprint de brainstorming, não implementação. Os repositórios novos não foram criados, o conteúdo dos legados não foi auditado e nenhuma stack é uma decisão final sem aprovação. Os estados são planeados/legados a auditar. Os mockups são conceitos, não funcionalidades implementadas. O documento deve ser refinado e distribuído pelos ficheiros do BE-OS quando o repositório for criado.

## 17. Retoma rápida • v0.4

O Pinto escolheu a marca buedaedgy. por extenso. BE é abreviatura de conversa. Confirmar a grafia dos repositórios antes da criação. Uma app única, repositórios separados, jogo integrado por versão estável, convidado e conta opcional. Privilegiar opções gratuitas. Gym Logger e Betting ficam para mais tarde. Primeiro jogo por escolher.

**Design escolhido** — Referências A2 + C2 + E1, organização da biblioteca e social inspirados na Steam e na Xbox. Hybrid OS com cabeçalho, barra lateral compacta e painel social recolhível. Floating Glass Dock no telemóvel. Space Grotesk, Obsidian & Sapphire com Cinematic Blue, azul apenas nos pormenores. Boot monocromático buedaedgy. ORIGINALS. Achievements em destaque. Valores de XP, raridades e cores exatas continuam em estudo.

**Movimento opcional** — Priorizar feedback de sucesso, erro com mensagem, troca de estado ou ícone, notificações, checkbox e skeleton com revelação. Experimentar tilt 3D, pilha de cartões, botão magnético e grupos de avatares apenas com alternativa touch e teclado. Testar número animado, confetti, shimmer de texto ou orgânico e revelação de texto em conquistas. Avaliar gooey plus, dissolução ao limpar, menu animado, favoritos, hover de detalhes, scroll reveal e vidro na navegação conforme utilidade. Respeitar movimento reduzido e testar fluidez no telemóvel.

**Desempenho proposto** — Servir a estrutura estática em cache e carregar módulos a pedido. Carregar painel social à parte. Se falhar, manter jogos locais disponíveis. Agrupar escritas de estatísticas com deduplicação. Confirmar resultados e XP no servidor antes de os tornar definitivos. Comprimir JSON em trânsito quando compensar. Não armazenar imagens em JSON. Medir carga inicial, pedidos, espaço e fluidez antes de fixar limites.

### Segurança proposta para o futuro SECURITY.md

Estado de todos os pontos abaixo — por verificar. Em cada release registar aplicável, resultado, evidência, versão e pendências. Justificar exclusões. Um jogo local herda as proteções do OS quando usa serviços comuns.

| Ponto da imagem | Onde aplicar e como verificar |
|---|---|
| 01 Dependências sem uso | Em cada repo, confirmar utilização indireta antes de remover. Repetir build e testes. |
| 02 Segredos no Git | Rever histórico e alterações. Revogar e substituir credenciais expostas. |
| 03 Limites de pedidos | Limitar login, tentativas de códigos, convites, mensagens e uploads por operação. Testar utilizadores na mesma rede. |
| 04 Acessos | Negar por defeito. Testar convidado, proprietário, outro utilizador e administrador. |
| 05 Palavras-passe | Delegar num serviço de identidade com hashing apropriado. Nenhum jogo guarda passwords ou hashes. |
| 06 Chaves API | Segredos privilegiados exclusivos do servidor. Inspecionar ficheiros publicados e logs. |
| 07 Autenticação | Validar sessão, expiração e logout, incluindo ligações persistentes. |
| 08 Atualizações | Rever alertas e lockfiles. Testar versões corrigidas antes de distribuir. |
| 09 Formulários | Validar campos, tipos, tamanho e valores no servidor. Aplicar também a mensagens e JSON. |
| 10 XSS | Mostrar nomes e chat como texto. Codificar conforme o contexto. Sanitizar HTML apenas se necessário. |
| 11 Debug | Desligar em produção. Não devolver rastreios internos ao utilizador. |
| 12 Ambiente | Separar ambientes. Tratar variáveis incluídas no frontend como públicas. |
| 13 Ficheiros expostos | Publicar apenas os artefactos previstos. Excluir .env, backups, logs e dados privados. |
| 14 Administração | Verificar privilégios no servidor em cada operação. Testar recusa a uma conta normal. |
| 15 API | HTTPS, validação por operação e recurso, pedidos com limites e proteção CSRF quando aplicável. |
| 16 CORS | Restringir origens quando há comunicação entre origens. Verificar permissões independentemente de CORS. |
| 17 Cabeçalhos | Definir CSP compatível com jogos e workers, nosniff, política de referência e proteção contra incorporação indevida. Testar no alojamento final. |
| 18 Base de dados | Privilégio mínimo, consultas parametrizadas e políticas por proprietário. Verificar isolamento com duas contas. |

### Cenários de aceitação prioritários

- Ao reenviar o mesmo resultado após uma quebra de ligação, atribuir XP uma vez. Separar progresso local de classificações verificadas.
- Ao sair de uma sala, cessar acesso às mensagens. Validar origem, sessão, pertença e ação por mensagem em WebSockets. No Impostor entregar a cada jogador apenas a sua palavra até à revelação.
- Uma conta não consegue substituir o avatar de outra. Comprimir no dispositivo e validar no serviço de receção formato real, bytes, dimensões e quota. Usar armazenamento de objetos, nomes gerados e autorização temporária limitada ao destino. Manter apenas referência e metadados na BD. Remover metadados de localização. Apagar a versão antiga depois de confirmar a nova. Limpar temporários abandonados.
- Na troca de conta, limpar dados privados em cache. Um módulo no mesmo contexto JavaScript partilha permissões do OS. Rever a origem e a versão do código antes de integrar. Isolar módulos que não possam receber essa confiança.

Referências OWASP — [REST](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html), [uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [WebSockets](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html).

Próximo passo proposto — desenhar a matriz de permissões de convidados, jogadores, anfitriões e administradores antes da implementação.
