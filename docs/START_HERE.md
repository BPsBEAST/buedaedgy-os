# Ponto de situação • 16/12/2026
Base inicial criada no projeto EDGY. Ler DATABASE.md para limites da primeira fase. OS em desenvolvimento por etapas. Jogos e apps nos repos próprios, integração só quando solicitada.

## Acordado
- Marca visível **buedaedgy.** por extenso. BE é abreviatura de conversa. Boot dos jogos com buedaedgy. ORIGINALS em preto e branco.
- Uma única app, um repo por jogo. Integrar apenas versões finais a pedido do Pinto. Sem prévias ou materiais de jogos em desenvolvimento, incluindo Underground. Privilegiar soluções gratuitas. Convidado e conta opcional.
- 20 jogos previstos. Primeiro jogo por escolher. Gym Logger e Betting ficam para mais tarde. Sem BE Labs.
- A2 + C2 + E1, Hybrid OS, Space Grotesk, Obsidian & Sapphire, Cinematic Blue, azul nos detalhes. Floating Glass Dock em mobile. Conquistas em destaque.
- Documentar segurança, uploads e desempenho desde a conceção. Selecionar animações conforme a utilidade.

## Agora
OS estático sem jogos. Menu desktop só com ícones quando recolhido, dock mobile, painéis e preferências locais. Em Convidado → Conta há registo e entrada por email. Sessão no separador. community.js usa a chave pública e a função be_dashboard. Migração database/community.sql aplicada no EDGY, não repetir. Preservar Gym Logger. Ler DATABASE.md.
Perfil com símbolo e nome separados do legado, pedidos por código desativados por defeito, atualização manual, XP e conquistas do OS. Instalação por HTTPS. Ao mudar ficheiros, atualizar versões de URLs e cache em sw.js. Cache apenas dos ficheiros estáticos.
Testes Chromium em seis larguras para navegação e preferências. Entrada e saída com respostas simuladas, abertura offline local. SQL testado com rollback, incluindo aceitação exclusiva pelo destinatário e bloqueio de anon. Próximo passo — validar em produção a confirmação por email e redirecionamento, duas sessões reais, instalação física e políticas legadas antes de divulgar. Sem dados de teste persistidos.
