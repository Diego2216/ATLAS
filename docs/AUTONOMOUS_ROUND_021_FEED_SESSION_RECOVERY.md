# ATLAS Resilient — rodada 021: recuperação de feed e sessão
10/12/2026. Branch atlas/interface-next. RC10 publicado e candidato congelado não alterados por esta rodada. Sem rede externa de negociação, autenticação oficial, ordem, deploy ou contratação.

## Entrega
- core/autonomous-feed-recovery.mjs (0f729480ca4647431bf2234299af0ccf014d01e4): avaliação interna baseada em observações do coletor e da política de sessão. Exige sete mercados distintos da geração atual, ao menos dois ticks aceitos por mercado, último tick fresco (até 5s considerando idade da projeção), schemas/escopo válidos e feed live. A confirmação é adicional à prontidão pública original; não habilita execução, não prova continuidade de todos os ticks nem vantagem estatística. Primeira observação, mudança de geração ou janela não confirmada invalidam vínculo/consentimento interno quando existente. Geração regressiva, relógio regressivo ou falha de dependência bloqueiam o avaliador. execution disabled e canResume false em todos os resultados.
- core/autonomous-runtime.mjs (f647a6d5d97b65ae9b526ab3cf68625a0132d205): integra recovery ao snapshot do runtime público; desconecta sessão interna em início explícito bem-sucedido, parada, encerramento e falha de snapshot. Não expõe credenciais, não cria autorização, não remove pausa/emergência nem pendências.
- core/tests/autonomous-feed-recovery.test.mjs (2876aebe3cd57cd22d600a4af750d2234b4fa41a), oito casos novos.
- core/tests/autonomous-runtime.test.mjs (484f0b313a9660a6dd192a116134439d14470228), mais um caso integrado.

## Evidência executada
Node v22.16.0, SQLite real em diretórios temporários, WebSocket e scheduler simulados, sem rede. Comando node --experimental-sqlite --test core/tests/*.test.mjs em /tmp/atlas-r021 contendo exclusivamente as oito suítes abaixo; 66/66 aprovados, 0 falhas, 0 cancelados, 0 ignorados. 9 novos testes e 57 regressões. O caso integrado inicia com sete ticks insuficientes para janela, confirma com 14, encerra/reinicia coleta, exige novos 14 da geração atual, preserva 28 ticks no SQLite e mantém pausa, ausência de consentimento e bloqueio. Outros casos invalidam consentimento após troca de geração, ausência/atraso de dados, mercado duplicado, regressão temporal e de geração. Não é suite integral de todo o projeto.
22/22 hashes Git blob SHA-1 locais conferidos contra árvore remota 484f0b313a9660a6dd192a116134439d14470228:
- d10bc28c11492b721ce958ab7b86206aef2266dd core/autonomous-collector.mjs
- 67a7bd4c328061e80cfc44268cf1990c7423783f core/autonomous-engine.mjs
- 3b1798a456fcf8cae7d4e3a1108c9ad271873fb2 core/autonomous-feed-recovery.mjs
- 287f50ed601425da01fc3f6d296678d9d6e7c2da core/autonomous-feed.mjs
- 0f05f7861afd1bb3aa265b2cfa125fd7f4db6fe8 core/autonomous-guardian.mjs
- d0e820d941de72f88b4909aa35cab111784ec3bf core/autonomous-reconciliation.mjs
- 2412417b798f4cef4a8193e15b530aaf9eb3c491 core/autonomous-runtime.mjs
- 5864d7057948d6bbf4ec0b179b632279ffc5add0 core/autonomous-session.mjs
- b8ef4b8f9c1266b73b0ce088f0e870d0db846ea5 core/autonomous-storage.mjs
- 3bc880046b5b0d5a56f3bf177f52a9fedcbff077 core/readiness.mjs
- cd5c67789f04e8642282dc1d2000bf87940197b8 core/store.mjs
- 3898c4ed9d68293cc9fe01f1c6440ad2e23d1c16 core/tests/autonomous-collector.test.mjs
- 1aede27bdfdfceeb2728d677a9a7840f2873b5df core/tests/autonomous-feed-recovery.test.mjs
- d655e2825c32a5181e6bbcc1476cfe106f34cffb core/tests/autonomous-guardian.test.mjs
- 28ce080826b15cbe1d8024cf69aea08d5662e263 core/tests/autonomous-reconciliation.test.mjs
- 3f589b2098c9cd8c2cb41b5bde995a1521936a36 core/tests/autonomous-reconnection.test.mjs
- f2d87e270355eb1d9caca886f57d7ea8f6d364ee core/tests/autonomous-runtime.test.mjs
- e6825da5162d911b58c6c923e73cd146dd55e4c0 core/tests/autonomous-session.test.mjs
- b8ed9afac5ba0e8d8631dd8f5bbb6975d66ad226 core/tests/autonomous-storage.test.mjs
- 76652cc090332f54e39402114454e90654f6270c src/deriv-config.js
- 06a8bd379c6a7ba888f65d07e9e06f0e65a0bbd1 src/public-feed.js
- f0d9c7a510104fabb4c1f4eafcaceda422816bde package.json

## Limitações
Janela de dois ticks por mercado e recência de cinco segundos são critérios técnicos iniciais, não estratégia, evidência de continuidade nem garantia de recuperação financeira. Avaliação orientada a snapshots, não revogação instantânea em tempo real entre observações. Runtime não expõe vínculo de conta ou autorização; casos de consentimento são fixtures da política interna. Nenhuma renovação de token privado ou validação de conta Deriv. Não implementa retomada, nem reconciliação oficial, nem comunicação em tempo real com painel. Teste integrado reinicia manualmente conexão pública simulada; recuperação em rede real, processo permanente, testes abrangentes de outras suítes e homologação ainda pendentes. Não fecha rodada 015 integral apenas por esta regressão.

## Estado
21/50 trabalhadas (42% por contagem); 14/50 encerradas no escopo técnico/documental (28%): 001,006–011,013–014,016–018,020–021. 002–005,012,015,019 aguardam validação. Resilient: 6/15 trabalhadas (40%), 5/15 encerradas. Próxima 022: recuperação de processos, supervisão de ciclo de vida e limites de reinício, sem ação na infraestrutura publicada ou execução financeira. Nenhum gasto adicional contratado.
