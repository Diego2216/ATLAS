# ATLAS FAST TRACK — lote 11: regressão HTTP e guarda do pacote
11/12/2026. Base b5823b102b0435c706ae3b7cf3ed1b1651fec849 confirmada idêntica na branch atlas/interface-next. Escopo técnico consultivo, sem deploy ou acesso financeiro.

## Entrega
40ba89b26446174a97c649c6728ebbf0805efe54: core/tests/candidate-package.test.mjs. Dois testes estáticos de regressão verificam a lista exata dos 18 arquivos Core e dois scripts src nas instruções COPY, usuário node, criação privada de /data, comando de inicialização e ausência de ENTRYPOINT. Não é um parser Docker genérico nem uma inspeção da imagem construída.

## Evidência executada
Node v22.16.0 em /tmp/atlas-fast11. Cópia local de quatro módulos e dois testes do lote 10, todos com hashes conferidos antes da cópia. Reconstruídos os dois testes anteriores e Dockerfile a partir do GitHub, hashes locais idênticos:
- mobile-query-http.test.mjs 805688a31e1f991adab4f2f4839e8f3a31443e80
- mobile-query-security.test.mjs e2a5feb019c2a8c3224e7aeccfbc709db264c400
- Dockerfile fec5716ec827e0d5f99c51590c3b7cfc6c6659b9
- novo candidate-package.test.mjs 93d1fd9c46ada2d2d5cd4d0ca2efe2671154b834, conferido após publicação.
Comando node --test core/tests/*.test.mjs na cópia local parcial: primeira execução 13/13; execução final 15/15, 0 falhas, cancelamentos ou ignorados, 846,630037 ms. São 13 casos repetidos e dois novos checks estáticos, em cinco arquivos de teste, não a suíte integral do repositório. HTTP real local e scrypt com fixtures, incluindo expiração de sessão por relógio injetado, rejeição de métodos e parâmetros, origem, cookie duplicado, rotação, logout e bloqueio das rotas legadas. Callbacks de parada e saúde são fixtures. Sem conexão externa.

## Limites
Não foram reexecutados o processo completo do Core, SQLite, controlador persistente, assets reais, navegador ou build Docker nesta rodada. Não houve deploy, mudança de configuração de produção nem retomada. Mantida classificação histórica de 42/50 rodadas trabalhadas (84%), 22/50 integralmente encerradas (44%), 20 pendentes e 8 não iniciadas; sem nova rodada homologada por falta de evidência integral. Próximo passo: validar o processo completo com o conjunto reduzido de arquivos, sem os três placeholders legados, e formalizar pacote candidato e critérios de promoção.
