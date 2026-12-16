# Apps adiadas
Fonte: README.md dos repos BPsBEAST/edgy-gym-logger e BPsBEAST/edgy-betting, consultados a 16/12/2026. Não equivale a auditoria de código, teste de produção ou confirmação de dados atuais.

### Gym Logger — buedaedgy-gym-logger (planeado)
- Atual README descreve registo de treino, séries, pesos, repetições, descanso, modelos, histórico, PRs, medidas e feed opcional. HTML/CSS/JS modular, PWA, autenticação e RLS Supabase. Dados de treino e medidas privados por defeito.
- Propostas: diário de treino rápido, rotinas, gráfico de progresso, calendário, exercício/histórico, exportação, recuperação de treino interrompido, eventual offline/sincronização, feed opt-in. Não migrar ou expor dados sem autorização. Separar recordes e comunidade de saúde/medidas privadas.
- Antes de integração: auditar RLS/auth, fluxos, capacidade de exportar/importar, cache e CSS; preservar dados existentes. Não criar uma BD nova por impulso.

### Betting — buedaedgy-betting (planeado)
- Atual README descreve painel informativo de análise futebolística; frontend estático/PWA, JSON sincronizados por scripts/Actions, testes; não executa apostas nem acede a contas de casas. Há limitações de fontes gratuitas, dados desatualizados e ausência de confirmação de odds/contexto.
- Propostas: calendário, comparativo entre equipas, histórico de análise, transparência de modelos e fontes, estados de dados incompletos, última sincronização, desempenho de previsões e limites. Não automatizar apostas, pagamentos nem prometer lucro. Sem XP, ranking ou recompensas ligados a apostas.
- Antes de integração: auditar dados, testes, atribuição/licenças e quotas; manter vetos e proveniência; evitar que dados em falta pareçam atuais.
