# Trabalho entre repositórios
O menu é a origem da interface comum. O OS é a aplicação distribuída, com o catálogo, os módulos finais, serviços e regras de integração. Cada jogo tem a sua origem independente. Não existe cópia automática entre repositórios.

## Começar um chat
- Menu — «Lê AGENTS.md e STATUS.md em BPsBEAST/buedaedgy-os-menu. Continua a partir da próxima ação e mantém o catálogo vazio.»
- Jogo — «Lê AGENTS.md e docs/START_HERE.md em BPsBEAST/buedaedgy-os. Procura [jogo] em docs/GAMES.md. Confirma o destino, lê o estado local e trabalha no repo do jogo. Não integres ainda.»
- Integração — «No buedaedgy-os consulta o contrato, confirma a versão aprovada de [jogo] e os testes antes de integrar. Regista a origem e a reversão.»

## Ficheiros da interface
- index.html contém a estrutura, navegação e CSP. Alterar o script inline implica atualizar o hash CSP. os.css contém estados, layouts e animações.
- community.js trata sessão, dados, catálogo, salas e eventos. A lista releases no menu permanece vazia. No OS, preservar as entradas finais já aprovadas.
- sw.js e app.webmanifest controlam cache, atualização e instalação. Ao mudar CSS/JS alinhar versões em index.html e sw.js e incrementar a versão da cache no destino. Referências relativas ao diretório. Preservar recursos de jogos quando existirem.
- Recursos comuns — controller.webp, fonts/, ícones PNG e favicon.ico. game-session.js, módulos, base de dados e funções Supabase ficam no OS.
- Para testar sem misturar caches, servir o OS com `python -m http.server 8000 --bind 127.0.0.1` e o menu na porta 8100. Não existe isolamento de dados no servidor por mudar de porta. Não publicar um segundo site automaticamente. Em subpastas na mesma origem, cookies e localStorage podem ser partilhados.

## Passar alterações do menu para o OS
1. Ler os dois estados, confirmar as revisões e alterações por integrar. Base inicial — [OS 23c4612](https://github.com/BPsBEAST/buedaedgy-os/commit/23c4612098c41b6664c405f5b7e5a08dbdfc4ef8) e [menu 3ed32da](https://github.com/BPsBEAST/buedaedgy-os-menu/commit/3ed32dae75f0ede86269865398ac01b7a5e86c25).
2. Rever o diff desde o último menu integrado. Aplicar só as alterações comuns num ramo de integração do OS. Nunca substituir o projeto inteiro. Preservar catálogo, módulos, game-session.js, documentação, versões e serviços. Se houver conflito, comparar com a base comum.
3. Testar nos dois destinos. Confirmar que no menu não há módulos nem jogos e que no OS continuam disponíveis todos os jogos aprovados. Registar o par de revisões, testes e desvios. Para reverter, desfazer a alteração de integração e avançar a cache.
4. Correção urgente feita no OS que também seja comum deve voltar ao menu sem entradas do catálogo. Registar se ficar pendente.

## Criar e entregar um jogo
1. Consultar GAMES.md, confirmar o repo e verificar se existe legado. Não sobrescrever um projeto antigo. Num repo novo adaptar os modelos AGENTS.md, STATUS.md e GAME_SPEC.md de docs/templates/. Documentar arranque e testes no README.
2. Definir regras, condição de fim, controlos, modos, número de jogadores, reconexão, autoridade dos resultados e recursos autorizados. Desenvolver e testar no repo individual. Sem cartões no OS durante o desenvolvimento.
3. Seguir GAME_CONTRACT.md. Só após aprovação explícita integrar o artefacto final versionado em modules/<slug>/<versão>/index.html. Ligar releases e, se aplicável, os serviços do jogo. Não confiar em XP enviado pelo cliente. Sincronizar registo central e STATUS.md. Guardar a revisão anterior para reversão.
4. Verificar no OS entrada, boot, partida, resultado único, histórico, conquistas, regresso e reabertura. Testar perda de ligação e dois dispositivos para multiplayer. Corrigir na origem e importar nova versão.

## Testes locais
Python com Playwright e Chromium, da raiz. Definir CHROMIUM se necessário. Correr separadamente `python tests/os.py`, `python tests/profile.py`, `python tests/social.py` e `python tests/party.py`. Verificar também teclado, toque, pouco espaço, animações reduzidas e estados de sessão. Os testes usam serviços simulados. A validação real não deve apagar nem alterar dados legados.

**Verificação de 17/12/2026** — Os 16 ficheiros comuns foram comparados por SHA Git. Os quatro comandos passaram na cópia do menu 3ed32da em Chromium local. Não foi feita validação física nem nova publicação. O registo histórico de testes do OS está no arquivo.
