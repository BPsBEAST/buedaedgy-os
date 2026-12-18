# Integração proposta
`gameId`, versão do jogo, versão do protocolo, estado de disponibilidade, título, categoria, modos, número de jogadores, rotas/URL autorizada, capa original, capacidades de input e requisitos técnicos.
Eventos previstos: game-ready, session-started, session-ended, return-to-hub, error. Salas/partidas e pontuações têm identificadores. As APIs concretas serão definidas quando o primeiro jogo for integrado. Não inventar endpoints antes de implementar.

## Publicação
- Antes de uma release, gerar build/package versionado e manifesto com gameId, versão, compatibilidade do protocolo, rotas/entrypoint, assets e requisitos online. Testes (regras, UI desktop/mobile, modos, gestão de erro, back/exit, integração achievements e sessão conforme aplicável).
- Integrar no BE-OS apenas quando a versão atingir critérios de qualidade aceites; o OS incorpora o artefacto versionado (por exemplo modules/<gameId>/<versão>/index.html), regista no catálogo e publica a app única. Em módulos web, pode incluir os bundles e assets produzidos pelo repo; não é necessário alojamento frontend separado por jogo. Servidores multiplayer mantêm runtime próprio quando necessário.
- Nunca editar à mão o código gerado/importado no OS: futuras alterações vão ao repo original; gerar novo release, atualizar referência, testar e publicar. Rollback para versão anterior. Se um jogo precisa de trabalhar contra o OS antes de estar pronto, usar integração de desenvolvimento/local e não mostrar o jogo como lançado no catálogo.
- Se houver necessidade explícita de copiar código fonte em vez de build/package, fazer snapshot versionado automatizado (ex. subtree ou vendor), com origem/commit e sem duplicar manutenção. Decidir com protótipo técnico e validar bundles, rotas, estilos, assets, isolamento, segurança e requisitos de plataforma.
- Uma PWA/experiência visível, releases independentes por jogo, catálogo de produção apenas com jogos validados. O OS tem o sistema comum e não precisa ler código de todos os jogos para desenvolver um módulo.
- Nenhuma app extra, repo ou release criado nesta ronda.

## Catálogo local v7
A lista releases de community.js fica vazia até aprovação explícita. Para integrar um pacote final, confirmar o index.html em modules/<gameId>/<versão>/ com recursos relativos e registar gameId em minúsculas com hífen, title, version numérica X.Y.Z, status "final" e approved true. Um registo ativo por jogo. A biblioteca deriva o caminho local sem aceitar URLs externas. Incluir no jogo o regresso a ../../../#biblioteca. Testar entrada e regresso no mesmo separador. Não transportar credenciais no URL. A lista controla a apresentação, não substitui autorização no servidor. Verificar publicação no Supabase para progresso e conquistas. Apenas builds de confiança podem partilhar a origem e o armazenamento da sessão. Ver estado da v19 abaixo.

## Salas e presença · v16 (histórico, substituído na v19)
Para uma versão aprovada no array releases com suporte a salas, definir rooms: true e publicar o mesmo slug em be_games com released=true. Incluir ../../../game-session.js no módulo. O script atualiza a presença quando visível, respeita show_online e requer uma sessão válida. await window.buedaedgyRoom() lê a sala da conta se o jogo selecionado corresponder ao slug. A sala agrupa amigos, não valida jogadas nem substitui o servidor do jogo. Confirmar limite de participantes e papéis específicos na integração. A sessão do módulo não renova o token automaticamente.
O servidor de confiança do jogo grava be_internal.matches(player,game,match_id,result) após validar a partida, com UUID único por partida e texto até 80 caracteres. Não conceder escrita ao cliente. Usar be_progress e be_unlocks para XP e conquistas. Raridade calculada por jogadores com progresso, mínimo 10, taxa até 10%. Histórico limitado aos 30 resultados mais recentes.

## PWA v19
Aprovação do Pinto em 18/12/2026. Versões 1.0.0 dos pacotes do OS, construídas das fontes v0.2.0. Clonar as revisões abaixo para pastas wordle e imposter, respetivamente, sob uma pasta de trabalho externa. Executar na raiz do OS `node tools/build-games.cjs /caminho/para/pasta`. Rever alterações e incrementar versões em futuras integrações.
- BPsBEAST/buedaedgy-wordle · 66139aaa425c5bf9ef906fd90aec56968aa24137
- BPsBEAST/buedaedgy-imposter · 4be28d152d60bf9ee052aa755a9a7fc5832ed63e

O OS mantém a sessão e a renovação. As rotas #biblioteca/daily-word e #biblioteca/impostor abrem um iframe da mesma origem apenas para os pacotes da lista aprovada. Não admitir HTML de terceiros. O game-session.js liga o cabeçalho, conta e regresso. A mudança de utilizador recarrega o módulo. O modo convidado não recebe histórico de conta. Não enviar credenciais para servidores de jogo. Ao atualizar o menu preservar a integração, CSP, cache e testes do OS.

O diário do Wordle valida data de Lisboa, tentativas e resposta no servidor, uma entrada diária por conta. Dicionário e ordem das respostas devem acompanhar qualquer atualização no servidor. O modo livre e o Impostor local não enviam resultados. Nenhuma recompensa XP nova. Sem sincronização de estatísticas pessoais do Wordle entre dispositivos.

O Impostor integrado usa be_party e be_impostor no Supabase, sem o servidor Node local. Salas privadas com código de 10 caracteres, 3–12 contas com nomes distintos, duração de 2 horas. Se o grupo mudar reinicia a ronda, se o anfitrião sair termina a sala. Reabrir Online recupera o estado da sala ativa. Para convites pelo OS selecionar Impostor e Jogar na sala. Não repetir a migração supabase/be-v19.sql já aplicada. Reversão de interface por revisão anterior e cache nova, sem eliminar dados.
Testes da raiz em Chromium com Playwright — os, party, profile, social e games em tests/*.py com serviços simulados. tests/games.sql em transação revertida valida os fluxos SQL. Verificar adicionalmente contas e push reais em dispositivos distintos.

## PWA v20
Cartas Contra Tugas 1.0.0, origem f537824ba65c439aaeb3cd483ec2f67d5f81e252. Preservar assets e interface do jogo; o pacote usa os recursos comuns e game-session.js. O bridge cardsRoom usa be_party e be_cards; a migração supabase/be-v20.sql já aplicada contém os baralhos e motor autoritativo. Salas de 3–10 jogadores, juiz rotativo, seleção de packs pelo anfitrião, respostas anónimas e primeira pessoa com 5 pontos. Alterações à composição da sala reiniciam a ronda. Mudança de jogo limpa a ronda de cartas. Estado privado no servidor; sem escrita direta de resultados. Modo local sem resultados de conta. Teste SQL em rollback e browser com mocks. Pendente partida em dispositivos físicos. Próximo jogo Batalha Naval; Quiz retirado.

## PWA v21
Aprovação do Pinto: oito novos módulos, inicialmente apenas modo local. Revisões de origem abaixo. O OS mantém conta e navegação comuns, fontes/ícones locais, e não anuncia salas nem pontuação autenticada para jogos sem backend. Os botões Online ficam desativados e identificados explicitamente. Não implementar partidas online com estado confiado ao cliente. Cartas Contra Tugas 1.0.1 corrige o tamanho do checkbox e serializa a alteração de packs (incluindo reposição se o pedido falhar). Não há alteração no Supabase. O dock móvel tem três destinos, a conta mantém-se no cabeçalho. Banner de atualização responsivo com estado ocupado e confirmação em partida. 

- checkers: BPsBEAST/buedaedgy-damas @ d40c67ca19822cd59b64f6b96c9d829ac7bf21db
- codigo-secreto: BPsBEAST/buedaedgy-codigosecreto @ 5063515150bf5431bee0b1627fbfb8f39e654b55
- stop: BPsBEAST/buedaedgy-stop @ 53a0e202a571af53de323a7402bddb3273a8418c
- barricade: BPsBEAST/buedaedgy-barricade @ b3675cf408be53485c077081a4b4149d6fac3e11
- vira: BPsBEAST/buedaedgy-uno @ 79430f333deafe0db754648b67dcbebdda4d6dd8
- sueca: BPsBEAST/buedaedgy-sueca @ 930e8c55057c4054f14862ef1226bea368bf57c1
- chess: BPsBEAST/buedaedgy-chess @ 2f0d432709069bfe72a44d2c0a643ec4f744125c
- sketch: BPsBEAST/buedaedgy-sketch @ a166a5d604f61f3232e8910c4d454281ae79d493

Testes: sintaxe JS, referências de assets e testes dos motores indicados. Chromium indisponível neste ambiente (binário em falta); teste visual e de interação tests/releases21.py preparado para execução futura. Não confundir publicação dos modos locais com multiplayer pronto.


## PWA v22 · multiplayer
Damas, Código Secreto, Stop, Barricade, UNO, Sueca, Xadrez e Sketch v1.0.1. As fontes aprovadas da v21 continuam preservadas; os novos adaptadores de jogo e motores ficam no OS para não duplicar o backend. A conta existente e be_party gerem criação, entrada, convites e saída. Capacidade de 2 (Damas, Xadrez, Barricade), 4 (Sueca), 2–4 (UNO), 2–8 (Stop e Sketch), 4–12 (Código Secreto). Stop: três rondas de 60 s com validação conjunta pelo anfitrião. Barricade: cinco minutos por lado. Sueca: mãos e pontuação por equipas. 
Backend Supabase Edge be-online-games, ver supabase/functions/be-online-games. JWT obrigatório e identidade confirmada em Auth; credenciais de serviço só no runtime. RPC be_game_worker restrita a service_role, lê sala da conta e grava estado com versão e roster comparados sob lock. RLS nos dados internos; impedir entradas em partidas e excesso de participantes. Saída/mudança de roster reinicia partida, mudança de jogo limpa estado, salas expiram conforme be_party. Estado projetado por jogador; mãos, baralhos e palavra secreta não saem do servidor. Histórico é registado pelo servidor sem XP novo. Polling apenas durante jogo online visível, 1,6–2,3 s; sem serviços adicionais. Migrações aplicadas na EDGY. Não repetir. 
Testes: tests/online22.mjs (8 motores, jogadas, privacidade, pontuação e partida Sueca), tests/online22.sql (CAS, autorização, capacidade e reset, rollback). Interface browser e teste real de dois dispositivos pendentes. Não afirmar teste end-to-end autenticado até confirmar. Game repo original mantém versão independente; OS contém ponte e ecrãs novos. Para corrigir motor, atualizar no backend e testar também a interface local correspondente.
