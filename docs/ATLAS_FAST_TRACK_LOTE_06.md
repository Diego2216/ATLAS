# ATLAS FAST TRACK — lote 06: processo Core em ambiente local
11/12/2026. Branch atlas/interface-next. Lote 05 confirmado por comparação GitHub: quatro commits desde 46875ffe6eee84b256a629053942da846863edd6, incluindo documentação e testes SQLite. Escopo técnico congelado; sem deploy, contratação, ordens, credenciais financeiras, coleta externa ou retomada.

## Entrega
96b57891bac7058b6632006aa4ef447b44c483b5: core/tests/core-paused-smoke.test.mjs. Dois casos de processo filho real, em configuração preview e não preview, com dados temporários, chave fictícia de leitura, guarda que encerra o processo diante de tentativa de conexão de saída via net.Socket.connect, WebSocket ou fetch, HTTP loopback e encerramento SIGTERM. A guarda é instrumentação de teste, não isolamento de rede completo em nível de SO.

## Evidência executada
Node v22.16.0. Clone indisponível por DNS; reconstrução local em /tmp/atlas-fast06, conferência dos 12 módulos carregados com seus hashes Git blob remotos:
- core/login.mjs 8224b7db0c7314937e14d2638598baf2a05c32d1
- core/mobile-history.mjs ed5c1dea1b53ca9beb1ce5927325eb90687bd97a
- core/mobile-recovery.mjs cd6ad1a729012009b02af7102eac7f8bd0e67c1f
- core/mobile-status.mjs d8492d2ddb4384587b01b905ad7bbb9ba898827d
- core/public-collector-control-file.mjs eb16fec0abb128e44377c38c925a56392cb5ae45
- core/public-collector-control.mjs 218488b6a5b7961648a418f78dda2ce543acf29c
- core/readiness.mjs 3bc880046b5b0d5a56f3bf177f52a9fedcbff077
- core/server.mjs df62576a94bc447120faecee8b1b2d446eae5595
- core/store.mjs f6afd14680947c325c180d1c6fc73cc1c93850eb
- core/technical-service-state.mjs eede099db3f041931fdee5385dccdedabb2b625c
- src/deriv-config.js 76652cc090332f54e39402114454e90654f6270c
- src/public-feed.js 06a8bd379c6a7ba888f65d07e9e06f0e65a0bbd1
Suíte publicada e relida com hash idêntico ao executado: 29b4f4ea16b5e34e4ede8a913287f53a1ae01966.
Comando: node --experimental-sqlite --test core/tests/core-paused-smoke.test.mjs. 2/2 aprovados, 0 falhas, 0 ignorados, 0 cancelados; duração total 11,06 segundos. Ambos os processos responderam /healthz, mantiveram operationalReady=false, coleta pausada e execução desabilitada; recusaram acesso sem chave e mutação, suspenderam /admin/status, passaram um ciclo real de manutenção, não acionaram a guarda de saída, terminaram com código 0 e registraram sessão encerrada e zero ticks no SQLite real.
Reexecução adicional do lote 05: node --experimental-sqlite --test core/tests/store-private-backup.test.mjs em /tmp/atlas-fast05, 9/9 aprovados, zero falhas/cancelamentos/ignorados; três blobs conferidos com documentação do lote 05. São regressões repetidas, não nove novos testes.

## Limitações e decisão de homologação
Teste real do processo do Core, sem configuração de login de interface; módulo login carregado, mas createLogin retorna null. Não testa navegador, PWA, sessões autenticadas via cookie no processo completo, TLS, Docker ou Render. As suítes HTTP específicas do Mobile seguem como evidências anteriores, não reexecutadas neste lote. Não houve medição contínua de 24h ou 7 dias. A guarda de rede não é sandbox universal. O servidor continua stop-only, sem autorização de retomada.
42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 pendentes de validação integral, 8 não iniciadas. Avanço de homologação parcial da rodada 041; nenhuma rodada integralmente encerrada adicional. Próximo foco: integração autenticada do Core, revisão do artefato de release e testes reais de navegador. Produção preservada; nenhuma habilitação financeira.
