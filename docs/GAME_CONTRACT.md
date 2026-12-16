# Integração proposta
`gameId`, versão do jogo, versão do protocolo, estado de disponibilidade, título, categoria, modos, número de jogadores, rotas/URL autorizada, capa original, capacidades de input e requisitos técnicos.
Eventos previstos: game-ready, session-started, session-ended, return-to-hub, error. Salas/partidas e pontuações têm identificadores. As APIs concretas serão definidas quando o primeiro jogo for integrado. Não inventar endpoints antes de implementar.

## Publicação
- Antes de uma release, gerar build/package versionado e manifesto com gameId, versão, compatibilidade do protocolo, rotas/entrypoint, assets e requisitos online. Testes (regras, UI desktop/mobile, modos, gestão de erro, back/exit, integração achievements e sessão conforme aplicável).
- Integrar no BE-OS apenas quando a versão atingir critérios de qualidade aceites; o OS incorpora o artefacto versionado (por exemplo modules/underground/release), regista no catálogo e publica a app única. Em módulos web, pode incluir os bundles e assets produzidos pelo repo; não é necessário alojamento frontend separado por jogo. Servidores multiplayer mantêm runtime próprio quando necessário.
- Nunca editar à mão o código gerado/importado no OS: futuras alterações vão ao repo original; gerar novo release, atualizar referência, testar e publicar. Rollback para versão anterior. Se um jogo precisa de trabalhar contra o OS antes de estar pronto, usar integração de desenvolvimento/local e não mostrar o jogo como lançado no catálogo.
- Se houver necessidade explícita de copiar código fonte em vez de build/package, fazer snapshot versionado automatizado (ex. subtree ou vendor), com origem/commit e sem duplicar manutenção. Decidir com protótipo técnico e validar bundles, rotas, estilos, assets, isolamento, segurança e requisitos de plataforma.
- Uma PWA/experiência visível, releases independentes por jogo, catálogo de produção apenas com jogos validados. O OS tem o sistema comum e não precisa ler código de todos os jogos para desenvolver um módulo.
- Nenhuma app extra, repo ou release criado nesta ronda.
