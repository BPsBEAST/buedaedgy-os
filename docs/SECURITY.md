# Segurança • proposta de validação
Consultar os resultados parciais no fim deste ficheiro. Em cada release registar aplicável, resultado, evidência, versão e pendências. Justificar exclusões. Um jogo local herda as proteções do OS quando usa serviços comuns.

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

## 17/12/2026 · OS v9
RLS ativa nas sete tabelas do OS. Sem escrita direta por authenticated. be_internal sem acesso do cliente. Políticas de leitura dos dados pessoais por conta permanente e leitura de jogos publicados por guest. Função be_dashboard com privilégios elevados, search_path vazio, validação do utilizador e concessão a authenticated. Não abrir a anon. Testados com rollback o isolamento dos perfis das duas contas e a rejeição de sessões anónimas. Verificar os privilégios novamente após cada migração.
CSP via meta limita scripts, rede, frames e formulários. Ao editar o script inline recalcular SHA-256 do texto exato entre as tags e atualizar a CSP. Configurar frame-ancestors e outros cabeçalhos no alojamento, não por meta. Apenas recursos públicos na cache. Reavaliar confiança em módulos da mesma origem.
Recuperação PKCE no mesmo navegador, 60 s de espera local, 10 minutos para definir a nova palavra-passe após a troca. O limite local não substitui os limites de Auth no servidor. Verificar URL de retorno HTTPS exata e entrega de email. Após alteração pede revogação global das sessões da identidade EDGY partilhada. Tokens de acesso já emitidos podem durar até expirar.
Pendentes no projeto partilhado — proteção contra palavras-passe comprometidas desligada, revisão de políticas legadas e funções SECURITY DEFINER, configuração SMTP e limites de Auth. As tabelas privadas sem política são intencionais. Os alertas sobre o backup não demonstram exposição, o papel authenticated não tem acesso ao esquema nem leitura direta das tabelas. Não alterar o Gym Logger sem revisão separada.

## Perfil e presença · v12
Novo bucket privado buedaedgy-avatars. Imagens WebP com limite de 65536 bytes, caminho único por utilizador. O cliente recorta e recodifica antes do envio. As políticas de Storage restringem escrita ao titular e leitura ao titular e amigos aceites. Os pedidos de leitura autenticados usam blob URLs temporários e ficam fora da cache da PWA. O bucket público legado não é usado. Não registar URLs privadas nem guardar ficheiros nas tabelas SQL.
be_presence tem RLS. Clientes sem escrita direta. be_pulse limita renovações por conta e requer adesão explícita e amizade aceite. Uma linha por conta, sem registo histórico de atividade. Só considerar online até active_until. A presença pode demorar até 90 s a expirar após saída. Desligar a opção atualiza o prazo imediatamente. A remoção da amizade corta novas leituras mas não apaga cópias previamente vistas. Testar com dois dispositivos e rede real antes de divulgar.

## Notificações e conta · v13
be_notices tem RLS por destinatário e bloqueia escritas diretas. A função de painel marca apenas as notificações do próprio até ao identificador indicado. Limite de 50 eventos por conta, incluindo sinais internos de atualização. Pedidos retirados e amizades removidas apagam os avisos associados. O canal de Realtime usa o identificador da conta autenticada e RLS. Estatísticas só são retornadas entre amigos aceites quando o titular ativa a partilha. Revalidar a sessão e a preferência no próximo acesso ao perfil.
Alterações de email e palavra-passe pedem autenticação recente com palavra-passe atual. Só a sessão verificada da mesma identidade pode ser usada pelo formulário. A troca de conta EDGY afeta as restantes apps que usam a mesma identidade. Os limites e garantias da API de Auth são definidos no Supabase, não por estes formulários. Confirmar entrega de emails, renovação de tokens, dispositivos reais e revogação em produção.
