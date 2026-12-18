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
