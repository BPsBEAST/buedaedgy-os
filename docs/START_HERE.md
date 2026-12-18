# buedaedgy. · Retomar em 1 minuto
18/12/2026 · PWA v18 · main · 2 jogos em desenvolvimento, 0 integrados. Consultar [GAMES.md](GAMES.md) e o estado local antes de continuar.

- [Wordle v0.2.0](https://github.com/BPsBEAST/buedaedgy-wordle/blob/main/STATUS.md) · Diário e livre. Referência visual aprovada. Falta validar a interface e ligar a conta do OS.
- [Impostor v0.2.0](https://github.com/BPsBEAST/buedaedgy-imposter/blob/main/STATUS.md) · Local e protótipo online com servidor em memória. Repo escrito buedaedgy-imposter. Validar o fluxo em browser, login, reconexão e infraestrutura antes da integração.
- Manter o menu vazio e integrar no OS apenas versões finais aprovadas.

## Onde trabalhar
| Pedido | Destino em BPsBEAST | Ler em seguida |
|---|---|---|
| Menu, navegação e interação comum | [buedaedgy-os-menu](https://github.com/BPsBEAST/buedaedgy-os-menu) · catálogo vazio | AGENTS.md e STATUS.md desse repo |
| Aplicação completa, backend, integração e publicação | [buedaedgy-os](https://github.com/BPsBEAST/buedaedgy-os) | [Fluxo](WORKFLOW.md) e ficheiros afetados |
| Jogo individual | Repo próprio confirmado em [GAMES](GAMES.md) | Apenas a entrada do jogo, AGENTS.md e STATUS.md locais |
| Primeiro jogo ou passagem para o OS | Repo do jogo e OS | [Contrato](GAME_CONTRACT.md) e [modelos](templates/) |

## Estado verificado
- Início, Biblioteca, Conquistas, perfil, conta opcional, amigos, notificações, salas por código ou convite, ranking e histórico. Convidado local. Salas com conta, até 12 pessoas durante 2 h. XP e ranking respeitam a partilha de estatísticas. Push opcional por dispositivo. Atualização PWA com aviso.
- Base partilhada v18. OS em 23c4612, menu em 3ed32da. Os 16 ficheiros comuns coincidem nessa base. A sincronização futura é manual. [Testes e limites](WORKFLOW.md).
- Supabase EDGY já configurado. Migrações até v16 aplicadas. Não repetir. Não alterar contas, histórico de treino ou dados legados para testar. [Segurança](SECURITY.md) e [dados](DATABASE.md).
- Verificar em dispositivos reais a instalação, push, email, recuperação, foto e convites entre contas. Validar o primeiro ciclo completo de jogo com resultados reais. [Pendências](ROADMAP.md).

## Decisões fixas
Marca buedaedgy. com ponto azul, PT-PT, Obsidian Sapphire e Cinematic Blue, Space Grotesk, barra recolhida só com ícones, dock flutuante em vidro, movimento reduzido. Boot de jogos previsto com buedaedgy. ORIGINALS. Privilegiar opções gratuitas. Apenas jogos finais aprovados. Gym Logger e Betting ficam para depois. Sem BE Labs.

Consultar [design](DESIGN_SYSTEM.md), [movimento](MOTION_SYSTEM.md), [desempenho](PERFORMANCE.md) ou [histórico v1–18](archive/OS-v01-v18.md) apenas quando necessário. Se o código divergir, verificar a revisão e registar a diferença.

## Referência visual obrigatória para novos jogos
Antes de implementar UI de qualquer jogo, ler [Padrão visual dos jogos](GAME_UI_STANDARD.md) e consultar o Wordle e CSS real do OS. O Pinto aprovou o padrão estético do Wordle, não a sua publicação.
