# Primeira fase de dados • 16/12/2026
Projeto EDGY reutilizado. Coaching separado. O ficheiro database/schema.sql documenta a estrutura nova e o catálogo para uma base vazia. Não executar novamente sobre o projeto ativo. Não contém a limpeza nem dados de contas.

- be_profiles reutiliza identificadores Auth existentes. Leitura própria por conta permanente.
- be_games contém 22 propostas, todas por publicar. A leitura no cliente só mostra títulos lançados.
- be_progress, be_achievements e be_unlocks estão preparados para progresso e conquistas. Ainda falta definir atribuição no servidor e ligação da interface.
- RLS nas cinco tabelas. A aplicação cliente não escreve XP. Testar com sessões reais antes de lançamento.
- A primeira limpeza esvaziou os dados dos jogos antigos. A estrutura antiga permanece para compatibilidade. Evitar reativar os clientes antigos sem rever registos, funções e políticas.
- Gym Logger continua nas tabelas originais. A cópia privada gym_preserve_v1 é uma fotografia inicial das tabelas selecionadas no mesmo projeto. Não cobre Auth nem binários de Storage. Antes da transferência reconciliar novos treinos, testar restauro e definir retenção.
- Limpeza de Auth ainda pendente devido a um objeto no Storage. Preservar todos os proprietários de be_profiles. Remover o objeto residual pela API de Storage antes de eliminar a conta correspondente. Nunca apagar metadados do Storage por SQL.
- Rever alertas de segurança, permissões de convidados e política de criação de contas antes de abrir inscrições. Não publicar identidades, IDs de utilizador, treinos ou backups no Git.

## Atualização do OS
database/community.sql já aplicada. A função be_dashboard aceita apenas contas permanentes autenticadas e cria o perfil no primeiro acesso. Nome social e símbolo privados em be_internal.members, apresentados também aos participantes em pedidos e amizades. be_internal.links regista pedidos e amizades. Desligar receção bloqueia novos pedidos. O código de convite não dá acesso à conta.
Proposta implementada de XP do OS calculado no servidor uma única vez por marco, 25 por guardar perfil e 50 pela primeira amizade. Somam-se XP e conquistas de jogos publicados. Sem escrita de resultados pelo cliente. Atribuição por jogo ainda por implementar quando houver uma versão final aprovada.
Auth continua partilhada com o legado, incluindo o trigger de criação de profiles. Não foram alteradas as definições globais de inscrições, emails ou redirecionamentos. O mínimo de 12 caracteres é uma validação da interface de registo. Rever as políticas existentes antes de abrir o acesso a terceiros.

## Simplificação aplicada
be_profiles contém apenas user_id e created_at. Removidos username derivado do UUID, display_name e avatar_path vazios. be_dashboard cria a referência apenas com user_id. Nome e símbolo do OS continuam em be_internal.members. Não executar novamente os esquemas de referência sobre a base ativa.
