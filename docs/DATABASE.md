# Primeira fase de dados • 16/12/2026
Projeto EDGY reutilizado. Coaching separado. O ficheiro database/schema.sql documenta a estrutura nova e o catálogo para uma base vazia. Não executar novamente sobre o projeto ativo. Não contém a limpeza nem dados de contas.

- be_profiles reutiliza identificadores Auth existentes. Leitura própria por conta permanente.
- be_games contém 20 propostas, todas por publicar. A leitura no cliente só mostra títulos lançados.
- be_progress, be_achievements e be_unlocks estão preparados para progresso e conquistas. Ainda falta definir atribuição no servidor e ligação da interface.
- RLS nas cinco tabelas. A aplicação cliente não escreve XP. Testar com sessões reais antes de lançamento.
- A primeira limpeza esvaziou os dados dos jogos antigos. A estrutura antiga permanece para compatibilidade. Evitar reativar os clientes antigos sem rever registos, funções e políticas.
- Gym Logger continua nas tabelas originais. A cópia privada gym_preserve_v1 é uma fotografia inicial das tabelas selecionadas no mesmo projeto. Não cobre Auth nem binários de Storage. Antes da transferência reconciliar novos treinos, testar restauro e definir retenção.
- Limpeza de Auth ainda pendente devido a um objeto no Storage. Preservar todos os proprietários de be_profiles. Remover o objeto residual pela API de Storage antes de eliminar a conta correspondente. Nunca apagar metadados do Storage por SQL.
- Rever alertas de segurança, permissões de convidados e política de criação de contas antes de abrir inscrições. Não publicar identidades, IDs de utilizador, treinos ou backups no Git.
