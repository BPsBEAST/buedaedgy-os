# Ponto de situação • 16/12/2026
Base inicial criada no projeto EDGY. Ler DATABASE.md para limites da primeira fase. OS em desenvolvimento por etapas. Jogos e apps nos repos próprios, integração só quando solicitada.

## Acordado
- Marca visível **buedaedgy.** por extenso. BE é abreviatura de conversa. Boot dos jogos com buedaedgy. ORIGINALS em preto e branco.
- Uma única app, um repo por jogo. Integrar apenas versões finais a pedido do Pinto. Sem prévias ou materiais de jogos em desenvolvimento, incluindo Underground. Privilegiar soluções gratuitas. Convidado e conta opcional.
- 22 jogos previstos. Primeiro jogo por escolher. Gym Logger e Betting ficam para mais tarde. Sem BE Labs.
- A2 + C2 + E1, Hybrid OS, Space Grotesk, Obsidian & Sapphire, Cinematic Blue, azul nos detalhes. Floating Glass Dock em mobile. Conquistas em destaque.
- Documentar segurança, uploads e desempenho desde a conceção. Selecionar animações conforme a utilidade.

## Agora
OS estático sem jogos. Menu desktop só com ícones quando recolhido, dock mobile, painéis e preferências locais. Em Convidado → Conta há registo e entrada por email. Sessão no separador. community.js usa a chave pública e a função be_dashboard. Migração database/community.sql aplicada no EDGY, não repetir. Preservar Gym Logger. Ler DATABASE.md.
Perfil com símbolo e nome separados do legado, pedidos por código desativados por defeito, atualização manual, XP e conquistas do OS. Instalação por HTTPS. Ao mudar ficheiros, atualizar versões de URLs e cache em sw.js. Cache apenas dos ficheiros estáticos.
Testes Chromium em seis larguras para navegação e preferências. Entrada e saída com respostas simuladas, abertura offline local. SQL testado com rollback, incluindo aceitação exclusiva pelo destinatário e bloqueio de anon. Próximo passo — validar em produção a confirmação por email e redirecionamento, duas sessões reais, instalação física e políticas legadas antes de divulgar. Sem dados de teste persistidos.

Atualização visual e PWA v2. Favicon ICO 16/32/48, Apple Touch 180 e Android maskable 512. Filtros de conquistas, mostrar palavra-passe, confirmações, animações com redução opcional. Corrigido recarregamento offline em rotas com fragmento. Executar python tests/os.py com Playwright e Chromium. Passou em seis larguras com Auth e amizades simuladas, incluindo cache dos ícones. Teste SQL separado com rollback passou para convites, aceitação, remoção e XP. Continuam pendentes email real e instalação física.

Menu fechado em desktop só com ícones, sem legendas em hover ou foco. Nomes acessíveis preservados. Cache v3. Perfis iniciais do OS repostos, Auth e dados Gym preservados. Acesso à função de painel com papel authenticated simulado para ambas as contas testado com rollback, sem testar palavras-passe reais. Não duplicar os campos partilhados do Gym no OS.

Cache v4. Pesquisa de amigos sem distinguir acentos, pedidos recebidos primeiro e contador, progresso das duas conquistas do OS, confetes e aviso de erro animado com movimento reduzido. be_profiles simplificado, ler DATABASE.md. Painel testado para ambas as contas com rollback. Testes locais de interface em seis larguras com Auth simulado, incluindo menu por rato e teclado, pesquisa e movimento reduzido. Ficheiros binários indisponíveis no ambiente deste teste. Revalidar cache offline e aspeto com os recursos completos no site publicado.

PWA v5. Cartões com inclinação dinâmica e reflexo azul só com rato, botão magnético, entrada ao aparecer no ecrã, medalha com brilho e resposta ao toque, foco e seleção no dock. Respeitar movimento reduzido do sistema e do OS. Testes locais de navegação em seis larguras e interações com rato e toque emulado passaram. Verificar no dispositivo físico com os recursos gráficos publicados.

PWA v6. Botões, ação da biblioteca e dock com pressão, retorno e onda azul por clique, tecla ou toque. Movimento reduzido mantém indicador estático. Testes locais de interface em seis larguras e animações com teclado e toque emulado passaram. Primeiro jogo continua por decidir, sem integração autorizada.

## 17/12/2026 · PWA v7
Sessão no separador por defeito, persistência opcional neste navegador com renovação. Recuperação por email com PKCE no mesmo navegador. Para publicação confirmar em Supabase Auth → URL Configuration o endereço HTTPS exato da app em Redirect URLs e testar o email real. Não mudar o Site URL global partilhado sem verificar outros clientes. Não guardar palavras-passe no OS. Catálogo local vazio em community.js. Ler GAME_CONTRACT.md antes da primeira integração. Testes locais de interface em seis larguras, toque, teclado, sessão persistente, renovação, recuperação, rejeição de reutilização e filtro do catálogo passaram com respostas simuladas. Continuam pendentes o ensaio de recuperação real, a segunda conta no OS e a validação de instalação e cache com recursos completos. Sem alterações na BD.

PWA v8. Ponto da marca em azul safira. Nomes originais no catálogo, com Exploding Kittens e Código Secreto planeados. Identificadores técnicos preservados. Sem jogos publicados.

PWA v9. Segurança e recuperação revistas em 17/12. Consultar docs/SECURITY.md. Migração harden_os_private_tables_and_account_policies aplicada, não repetir. Testes SQL com rollback e Chromium com respostas simuladas passaram. Não foi enviado email real. Validar URL de retorno e entrega, proteção contra palavras-passe comprometidas e avisos legados no painel Supabase.

PWA v10. Preferências com dimensões iguais nos três separadores e scroll interno. Painel de atividade com transição em desktop, respeitando movimento reduzido. Chromium local, sete dimensões para a janela e três larguras para a transição, testes de navegação e conta simulada passaram. Revalidar em dispositivo físico com fonte e imagem de produção.

PWA v11. Destaque e recentes acompanham as duas barras com largura animada, elevação e reflexo azul. Testadas larguras intermédias e finais em Chromium local a 768, 1100, 1440 e 1905 px, controlos ocultos a 390 px e movimento reduzido. Validar visualmente com recursos publicados.

## 17/12/2026 · PWA v12
Perfil individual em Preferências, com foto WebP privada, XP, conquistas, amigos e número de jogos publicados com progresso. Foto quadrada até 384 px e 64 KiB, substituída ou removida em Guardar. Presença opcional para amizades aceites via Realtime, sincronização de 45 s e expiração de 90 s. Migração database/profile.sql aplicada em EDGY. Não repetir. Ver SECURITY.md.
Testes de interface locais com Auth simulado em seis larguras. tests/profile.py cobre foto, remoção, estatísticas e eventos simulados em 320/390/1440. Testes no Supabase com rollback para isolamento e presença. Falta validar Storage e WebSocket de ponta a ponta com duas contas e instalação física. Continuam pendentes email real e alertas do projeto partilhado. Sem jogos integrados. Para o primeiro jogo consultar GAMES.md e GAME_CONTRACT.md. Integrar só após aprovação da versão final.

## 17/12/2026 · PWA v13
Botão decorativo b. na imagem do comando, alinhado com o comando em desktop e mobile. Sino e notificações de amizade e primeira personalização, Realtime também para pedidos sem amizades existentes. Nível 1 a partir de 0 XP, +1 por 100 XP, regra de interface ajustável. Perfil de amigo com partilha de estatísticas opcional. Email, palavra-passe e terminar todas as sessões em Conta. Som e vibração locais opcionais, desligados por defeito.
database/social.sql aplicada a seguir a profile.sql. Não repetir. Ver SECURITY.md. Chromium local com recursos reais e serviços simulados passou em tests/os.py, tests/social.py e tests/profile.py, incluindo abertura offline. SQL com rollback para isolamento de notificações e estatísticas entre duas contas. Faltam entrega de email, Realtime e Storage entre dispositivos reais e instalação física. Sem jogos publicados. Consultar GAMES.md e GAME_CONTRACT.md antes do primeiro jogo.

PWA v14 · Título sem recorte ao atualizar, fonte pré-carregada, marca b. acetinada sem botão circular no comando. Preferências com separadores de tamanho estável, símbolos em grelha, interruptores por grupo e Guardar alterações fixo no perfil. Passaram tests/os.py, tests/social.py e tests/profile.py em Chromium local com serviços simulados. Próximo passo: confirmar atualização da cache e aspeto em telemóvel real. Mantêm-se as pendências anteriores.

PWA v15 · Perfil no dock móvel e no cabeçalho, controlos com touch-action manipulation e campos de 16 px. Central com contador, cartões e ações. Passaram os testes os, social (toque simulado) e profile em Chromium local. Bloqueio e zoom originais não reproduzidos. Confirmar no Safari/iPhone e na PWA instalada, depois validar convites e notificações entre dispositivos reais.

## 17/12/2026 · PWA v16
Biblioteca com pesquisa (/), ranking XP conforme privacidade, histórico e salas de conta (12 lugares, 2 h, código de 10 caracteres, convites pelo perfil). Perfil com quatro fundos e push opcional por dispositivo. Atualização detetada em segundo plano, botão para aplicar. Catálogo vazio. Ver GAME_CONTRACT.md antes do primeiro jogo.
Migrações aplicadas no EDGY, função be-notify ativa com bilhete de uso único, chaves geradas no servidor. Não repetir a migração. Testes Chromium locais os, profile, social, party, troca de service worker e testes SQL com rollback e contas temporárias passaram. Pendente entrega push e Realtime entre dispositivos reais, instalação física, verificação de email e integração de resultados com primeiro jogo final. Próximo passo testar convite na PWA instalada com dois utilizadores. Para produção prever limpeza de subscrições expiradas.

PWA v17 · Biblioteca alinhada com Conquistas. Pesquisa compacta e separadores Jogos, Ranking e Histórico, cartões animados e filtros independentes. Catálogo vazio. Chromium local com serviços simulados passou em tests/os.py e testes de salas ampliados para os três separadores a 320, 390 e 1440 px. Mantêm-se os testes em dispositivos reais e a integração do primeiro jogo final como próximos passos.

PWA v18 · Perfil, Notificações e Salas usam o mesmo botão de fechar SVG de 44 px. Dimensões, ícone, hover e fecho verificados em Chromium a 320, 390 e 1440 px. Ordem proposta dos 22 jogos em GAMES.md. Próximo passo escolher o primeiro jogo e confirmar o modo inicial. Sem jogos integrados. Validação física pendente.
