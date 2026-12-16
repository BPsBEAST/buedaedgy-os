# Aceitação por jogo
- Especificação e escopo aprovados; regras verificadas; arte própria.
- Loop jogável completo, instruções mínimas, reinício/saída, loading/erro.
- Desktop e touch quando aplicável; testar viewport, overflow e acessibilidade.
- Multiplayer: salas e códigos, sincronização, validação, reconexão/saída e partidas concluídas, conforme modo.
- Build/lint/testes e smoke test; desempenho aceitável nos dispositivos definidos.
- Manifest válido, link do catálogo e regressar ao hub; versionamento do contrato.
- Documentação atualizada e limitações declaradas. Release exige deploy verificado, não apenas código local.

Proposta de integração contínua — verificar segredos e dependências, tipos e lint quando aplicável, testes, build e conteúdo publicado. Validar também os cenários em SECURITY.md. Ensaiar regresso à versão anterior e restauro dos dados em ambiente separado.
