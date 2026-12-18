# Catálogo de jogos planeados
Usar os nomes escolhidos pelo Pinto. Os identificadores técnicos mantêm-se estáveis.

| Jogo | Slug de repositório | Modo previsto | Estado e destino atual |
|---|---|---|---|
| Cartas Contra Tugas | cartas-contra-tugas | local/online, 3–10 | [buedaedgy-cartascontratugas](https://github.com/BPsBEAST/buedaedgy-cartascontratugas) · main · v0.3.0 integrada 1.0.1 no OS |
| EDGY Alibi | alibi | co-op local, 2 | legado a auditar |
| EDGY Underground | underground | condução 3D, solo/online | legado a auditar |
| Xadrez | chess | 1v1, local/online | [buedaedgy-chess](https://github.com/BPsBEAST/buedaedgy-chess) · main · 2f0d432 · 1.0.1 no OS (local e online; teste real pendente) |
| Damas | checkers | 1v1, local/online | [buedaedgy-damas](https://github.com/BPsBEAST/buedaedgy-damas) · main · d40c67c · 1.0.1 no OS (local e online; teste real pendente) |
| Poker | poker | mesas online, fichas virtuais sem dinheiro real | planeado |
| Wordle | daily-word | diário e livre | [Origem 66139aa](https://github.com/BPsBEAST/buedaedgy-wordle/blob/main/STATUS.md) · main · integrado 1.0.0 · confirmar diário em equipamento real |
| Contexto | semantica | proximidade semântica, solo | planeado |
| Barricade | barricade | tabuleiro competitivo | [buedaedgy-barricade](https://github.com/BPsBEAST/buedaedgy-barricade) · main · b3675cf · 1.0.1 no OS (local e online; teste real pendente) |
| Crossy Road | crossing | arcade de travessia, solo | planeado |
| Jetpack Joyride | boost | arcade de voo/obstáculos, solo | planeado |
| Sueca | sueca | 4 jogadores em duplas | [buedaedgy-sueca](https://github.com/BPsBEAST/buedaedgy-sueca) · main · 930e8c5 · 1.0.1 no OS (local e online; teste real pendente) |
| Impostor | impostor | local e online, 3–12 | [Origem 4be28d1](https://github.com/BPsBEAST/buedaedgy-imposter/blob/main/STATUS.md) · main · integrado 1.0.0 · confirmar sala entre dispositivos reais |
| UNO | vira | descarte de cartas com regras e design próprios | [buedaedgy-uno](https://github.com/BPsBEAST/buedaedgy-uno) · main · 79430f3 · 1.0.1 no OS (local e online; teste real pendente) |
| Sketch | sketch | desenhar/adivinhar, online | [buedaedgy-sketch](https://github.com/BPsBEAST/buedaedgy-sketch) · main · a166a5d · 1.0.1 no OS (local e online; teste real pendente) |
| Stop | stop | categorias e palavras, local/online | [buedaedgy-stop](https://github.com/BPsBEAST/buedaedgy-stop) · main · 53a0e20 · 1.0.1 no OS (local e online; teste real pendente) |
| Quiz | quiz | solo/party online | retirado do plano a pedido do Pinto |
| Bilhar | billiards | física 2D/3D, local/online | planeado |
| Batalha Naval | naval-battle | 1v1, local/online | planeado |
| EDGY Prison | prison | fuga e simulação, solo inicialmente | legado a auditar |
| Exploding Kittens | exploding-kittens | cartas, 2–5 jogadores | planeado |
| Código Secreto | codigo-secreto | palavras e pistas por equipas | [buedaedgy-codigosecreto](https://github.com/BPsBEAST/buedaedgy-codigosecreto) · main · 5063515 · 1.0.1 no OS (local e online; teste real pendente) |

11 jogos no OS v22: todos os jogos integrados exceto Wordle suportam salas online; teste entre dispositivos reais pendente. Quiz retirado. Uma linha sem link de destino indica que ainda não foi confirmado um repo novo. Os legados listados abaixo são referências separadas. Quando o destino for confirmado, manter na última coluna o link real, a branch, o estado, a versão integrada ou «nenhuma» e o link para STATUS.md. Detalhes de implementação ficam no jogo.

Os nomes previstos para novos repositórios de jogos usam o prefixo `buedaedgy-`. Não marcar nenhum como pronto enquanto não existir teste/verificação. Confirmar regras, arte e modos antes do desenvolvimento de cada jogo.

## Origens verificadas por listagem
- BPsBEAST/edgy-game-hub (master): fonte de migração do hub.
- BPsBEAST/EDGY-Alibi (main): fonte de migração Alibi.
- BPsBEAST/EDGY-Underground (main): fonte de migração Underground.
- BPsBEAST/EDGY-Prison (main): fonte de migração Prison.
- BPsBEAST/edgy-gym-logger (main) e BPsBEAST/edgy-betting (main): apps pessoais a auditar e melhorar antes de integrar.
- BPsBEAST/EDGY-Nations (main), BPsBEAST/EDGY-X1 (main): potenciais títulos futuros, não incluídos automaticamente no catálogo inicial.
A existência dos repositórios está confirmada; maturidade, build, funcionalidades e deploy não foram auditados neste brainstorming. Preservar originais, auditar e migrar por PRs pequenos. Não renomear ou apagar os originais sem autorização.

## Próxima ação por jogo
Para legados, verificar branch, build, dados e assets antes de migrar. Para planeados, aprovar regras e modo mínimo. Ver linha de estado de cada jogo. Prefixos de destino provisórios. Quando existir repo, acrescentar caminho real, revisão verificada, versão integrada e próxima tarefa à linha correspondente.

## Ordem sugerida por dificuldade
Estimativa para os modos do catálogo, considerando regras, conteúdo, sincronização e testes em telemóvel. Rever após auditar os legados e definir as regras de Barricade. Wordle escolhido como primeiro jogo.

| Ordem | Dificuldade | Jogos do mais fácil ao mais difícil |
|---|---|---|
| 1–11 | Integrados | Wordle, Impostor, Cartas Contra Tugas, Damas, Código Secreto, Stop, Barricade, UNO, Sueca, Xadrez, Sketch |
| 12 | Moderada | Batalha Naval |
| 13–15 | Intermédia | EDGY Alibi, Jetpack Joyride, Crossy Road |
| 16–18 | Alta | Contexto, Exploding Kittens, Poker |
| 19–21 | Muito alta | Bilhar, EDGY Prison, EDGY Underground |

Wordle permite validar o ciclo de jogo a solo. Impostor é o primeiro candidato para testar salas, convites e informação privada entre jogadores.

