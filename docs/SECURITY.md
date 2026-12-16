# Segurança • proposta de validação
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
