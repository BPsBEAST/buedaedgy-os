# Catálogo de jogos planeados
Usar os nomes escolhidos pelo Pinto. Os identificadores técnicos mantêm-se estáveis.

| Jogo | Slug de repositório | Modo previsto | Estado e destino atual |
|---|---|---|---|
| Cartas Contra Tugas | cartas-contra-tugas | party online, 3+ | planeado |
| EDGY Alibi | alibi | co-op local, 2 | legado a auditar |
| EDGY Underground | underground | condução 3D, solo/online | legado a auditar |
| Xadrez | chess | 1v1, local/online | planeado |
| Damas | checkers | 1v1, local/online | planeado |
| Poker | poker | mesas online, fichas virtuais sem dinheiro real | planeado |
| Wordle | daily-word | puzzle de palavras, solo | [buedaedgy-wordle](https://github.com/BPsBEAST/buedaedgy-wordle), main, v0.2.0 em desenvolvimento; motor c1f3d55; integrada: nenhuma; [STATUS.md](https://github.com/BPsBEAST/buedaedgy-wordle/blob/main/STATUS.md); próximo: validação UI e dicionário |
| Contexto | semantica | proximidade semântica, solo | planeado |
| Barricade | barricade | tabuleiro competitivo | regras a definir |
| Crossy Road | crossing | arcade de travessia, solo | planeado |
| Jetpack Joyride | boost | arcade de voo/obstáculos, solo | planeado |
| Sueca | sueca | 4 jogadores em duplas | planeado |
| Impostor | impostor | party de dedução por palavras, local/online | [buedaedgy-imposter](https://github.com/BPsBEAST/buedaedgy-imposter) · main · v0.2.0 local e online implementados; motor/HTTP testados em três sessões; browser e login pendentes; não integrado · revisão eed3cab · [STATUS](https://github.com/BPsBEAST/buedaedgy-imposter/blob/main/STATUS.md) |
| UNO | vira | descarte de cartas com regras e design próprios | planeado |
| Sketch | sketch | desenhar/adivinhar, online | planeado |
| Stop | stop | categorias e palavras, local/online | planeado |
| Quiz | quiz | solo/party online | planeado |
| Bilhar | billiards | física 2D/3D, local/online | planeado |
| Batalha Naval | naval-battle | 1v1, local/online | planeado |
| EDGY Prison | prison | fuga e simulação, solo inicialmente | legado a auditar |
| Exploding Kittens | exploding-kittens | cartas, 2–5 jogadores | planeado |
| Código Secreto | codigo-secreto | palavras e pistas por equipas | planeado |

Nenhum jogo integrado. Uma linha sem link de destino indica que ainda não foi confirmado um repo novo. Os legados listados abaixo são referências separadas. Quando o destino for confirmado, manter na última coluna o link real, a branch, o estado, a versão integrada ou «nenhuma» e o link para STATUS.md. Detalhes de implementação ficam no jogo.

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
Para legados, verificar branch, build, dados e assets antes de migrar. Para planeados, aprovar regras e modo mínimo. Nenhuma versão nova integrada. Prefixos de destino provisórios. Quando existir repo, acrescentar caminho real, revisão verificada, versão integrada e próxima tarefa à linha correspondente.

## Ordem sugerida por dificuldade
Estimativa para os modos do catálogo, considerando regras, conteúdo, sincronização e testes em telemóvel. Rever após auditar os legados e definir as regras de Barricade. Wordle escolhido como primeiro jogo.

| Ordem | Dificuldade | Jogos do mais fácil ao mais difícil |
|---|---|---|
| 1–4 | Baixa | Wordle, Impostor, Quiz, Cartas Contra Tugas |
| 5–9 | Moderada | Batalha Naval, Damas, Código Secreto, Stop, Barricade |
| 10–14 | Intermédia | EDGY Alibi, UNO, Sueca, Jetpack Joyride, Crossy Road |
| 15–19 | Alta | Contexto, Sketch, Exploding Kittens, Xadrez, Poker |
| 20–22 | Muito alta | Bilhar, EDGY Prison, EDGY Underground |

Wordle permite validar o ciclo de jogo a solo. Impostor é o primeiro candidato para testar salas, convites e informação privada entre jogadores.
