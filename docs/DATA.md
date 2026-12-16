# Dados e uploads • proposta
Separar identidade, amigos, membros de party, partidas, resultados, conquistas e progresso por jogo. Cada módulo usa identificadores estáveis. Validar ações por utilizador. Manter as apps pessoais separadas. Não registar movimentos dos carros na base de dados.
- Distribuir capas, modelos, áudio e builds como recursos estáticos versionados.
- Redimensionar fotos, avaliar WebP/AVIF, validar na receção, usar armazenamento de objetos e guardar referência, proprietário, tamanho e permissões na base de dados. Rever SECURITY.md antes de publicar.
- Definir quotas por pessoa, limpeza de órfãos, política de retenção, cópias de segurança, exportação e restauro. Medir espaço e tráfego com amostras reais.
- Comparar opções gratuitas de dados, armazenamento e CDN antes da escolha. Candidatos históricos incluem Supabase, Cloudflare R2 e Pages. Nenhuma quota confirmada.
