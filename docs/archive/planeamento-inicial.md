# Planeamento anterior à separação dos repositórios

Documento histórico. Consultar START_HERE.md para o estado atual.

# Decisões por ordem de dependência
| Fase | Questão para fechar | Resultado esperado |
|---|---|---|
| 1 · Acesso | Quem entra sem convite? Um convidado cria salas? O que passa para a conta? | Aprovar matriz de permissões e privacidade |
| 2 · Primeira versão | Que páginas ficam disponíveis, em que idioma e com que jogo? | Lista curta de funcionalidades e percurso completo |
| 3 · Experiência | Como entrar, jogar, voltar e recuperar uma sessão? | Aprovar mockups desktop e mobile, estados vazios, erros e reconexão |
| 4 · Multiplayer e progresso | Party persistente, anfitrião, resultados válidos e XP | Regras mínimas de sessão e recompensas |
| 5 · Viabilidade | Quantos jogadores simultâneos, orçamento e volume de imagens? | Comparar quotas gratuitas, decidir alojamento e dados, validar contrato e nomes dos repos |
| 6 · Arranque | O que demonstra que o primeiro jogo funciona no OS? | Aprovar plano de testes e autorizar implementação |

Proposta de primeira versão — Início, biblioteca, página do jogo, convidado, sala por código se aplicável, boot, partida, resultado e regresso. Testar uma conquista. Decidir se o registo entra nesta versão.

Depois do primeiro percurso podem esperar as temporadas, molduras, recompensas avançadas, chat privado e integrações das apps. Definir regras e arte dos restantes jogos apenas quando chegar a vez de cada um.


# Ordem de trabalho
Primeiro o OS da buedaedgy. Rever a navegação antes de acrescentar funcionalidades. Não alterar o Supabase nem iniciar um jogo sem pedido. Cada módulo é desenvolvido e testado no seu próprio repositório, com integração posterior de uma versão estável no OS.

## Estimativa para uma primeira versão jogável
Ordem sugerida, não aprovada. Considera complexidade de regras, conteúdo, sincronização, física e 3D. A avaliação pode mudar após auditoria dos projetos antigos.

1. Impostor — passar um telemóvel entre jogadores.
2. Wordle — dicionário e validação local.
3. Quiz — perguntas e pontuação a solo.
4. Stop — categorias e temporizador local.
5. Cartas Contra Tugas — sala, cartas e votação.
6. Damas — capturas e promoção.
7. Batalha Naval — estado oculto entre dois jogadores.
8. Exploding Kittens — gestão do baralho e turnos.
9. Código Secreto — equipas e informação privada.
10. UNO — turnos e efeitos de cartas.
11. Barricade — movimento e bloqueios, regras por definir.
12. EDGY Alibi — validar um caso do legado e adaptar a interface.
13. Crossy Road — colisões e geração de percursos.
14. Jetpack Joyride — controlo contínuo e obstáculos.
15. Sueca — equipas e vazas sincronizadas.
16. Xadrez — regras especiais e finais de partida.
17. Contexto — dados de proximidade em português.
18. Sketch — desenho em tempo real e validação de respostas.
19. Poker — mãos ocultas e potes paralelos, fichas virtuais.
20. Bilhar — física e sincronização.
21. EDGY Prison — simulação 3D e personagens.
22. EDGY Underground — mundo 3D, veículos e multiplayer.

Apps já existentes, para mais tarde, por provável esforço de integração
1. Betting — validar fontes e adaptar o painel informativo.
2. Gym Logger — preservar identidade, privacidade e histórico na migração.
