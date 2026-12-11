# ATLAS FAST TRACK — lote 25: inventário das suítes e diagnóstico do CI
11/12/2026. Revisão inventariada: bf9eb00f6c0d6a9e7ec364bbc7fcfe84b450403b, confirmada idêntica à branch atlas/interface-next antes do trabalho. Sem deploy, mudança em produção, contratação, retomada de coleta ou acesso financeiro.

## Resultado verificável
Localizado o workflow ativo 446214897, `.github/workflows/multimarket.yml`, blob bfd1fbc8e2867611b0d6509c5c4abd9c562f3c12. Disparos push/pull_request, permissões contents:read, Ubuntu, Node 22, comando npm test. O package.json já inspecionado especifica node --experimental-sqlite --test tests/*.test.mjs core/tests/*.test.mjs. Não é uma suíte exclusivamente candidata.
Run 48851640691, job 150218359806, conclusão failure; run iniciado 18:50:08 UTC, atualizado 18:50:12 UTC. Etapas vazias, log 404 BlobNotFound e nenhum artefato na consulta do lote 24. A duração de quatro segundos não comprova erro de runner, faturamento ou teste. Nenhuma alteração no workflow ou rerun manual.
Inventário dos dois diretórios diretamente via Contents API da revisão fixada: 57 arquivos core/tests e 38 tests, total 95. A lista abaixo separa 21 arquivos presentes na regressão conjunta registrada no lote 23 (85 casos), uma suíte efetivamente reexecutada no lote 25 (12 casos) e 73 arquivos a revisar quanto a escopo e evidência, não necessariamente não testados historicamente. Não executar indiscriminadamente suítes legadas de operação financeira ou automação. Não excluir/desativar testes para ocultar falhas.

## Execução local desta sessão
Node v22.16.0, /tmp/atlas-fast25. A cópia temporária anterior não estava disponível. Reconstituídos core/mobile-recovery.mjs (cd6ad1a729012009b02af7102eac7f8bd0e67c1f) e core/tests/mobile-recovery.test.mjs (1824b5f55f011df30c63cc12388c5d04d8586bb3), hashes locais idênticos aos remotos.
node --test core/tests/mobile-recovery.test.mjs: 12/12 aprovados, zero falhas, cancelamentos, ignorados ou todo, 138.123781 ms. Diagnóstico exclusivamente consultivo com fixtures; emergência, persistência, observação de parada, estado do Core, durabilidade, relógio e exclusão de campos privados. Sem conexão externa. Não é execução integral do Core ou regressão conjunta com os 85 casos históricos. Docker/Podman ausentes do PATH.
Render, conforme consultas lote 24: serviço existente main, deploy automático desligado, Free, sem disco persistente, última revisão publicada 944335207f2261957ec98bd974c9746698f5206f. Não houve nova alteração ou implantação neste lote.

## Inventário
| Arquivo | Git blob | Evidência |
|---|---|---|
| core/tests/admin.test.mjs | 34596aa26345270cd6a0f28fa089a41e6f016ae1 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-collector.test.mjs | 3898c4ed9d68293cc9fe01f1c6440ad2e23d1c16 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-contingency.test.mjs | f9c1f2fb50681237bccc31d2b962e152571788ff | Revisão de escopo/evidência pendente |
| core/tests/autonomous-demo-rehearsal.test.mjs | 7657d390ba4c7875aa604de2e1e8485f7b9be4a1 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-diagnostic.test.mjs | d7dcd00a78d23c87092ba35bbe91cf1aa21a6fd3 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-engine.test.mjs | 20c94ff23af146aac5b0b42f29c3222d4f77664e | Revisão de escopo/evidência pendente |
| core/tests/autonomous-failover.test.mjs | 4ea3ec55775c62e755ee328ebb205724de9c5897 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-feed-recovery.test.mjs | 1aede27bdfdfceeb2728d677a9a7840f2873b5df | Revisão de escopo/evidência pendente |
| core/tests/autonomous-feed.test.mjs | 9d337f89fcaec7ecfc6fb4796d3bc087e1f9aefd | Revisão de escopo/evidência pendente |
| core/tests/autonomous-guardian.test.mjs | d655e2825c32a5181e6bbcc1476cfe106f34cffb | Revisão de escopo/evidência pendente |
| core/tests/autonomous-inbox.test.mjs | 5822113138332be3568d1d539d428e5e1f14524e | Revisão de escopo/evidência pendente |
| core/tests/autonomous-monitor.test.mjs | 29434b5e794a698f23fb2037def213e691f05823 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-outbox.test.mjs | 0050e1b3a707abaf34839bf2685e22b8414d571d | Revisão de escopo/evidência pendente |
| core/tests/autonomous-process-recovery.test.mjs | 6a57bd856323d42885f88b82b0480e5728e42ef3 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-public-worker.test.mjs | 0b9ea8f50da539580ddf906042e262a0f0de27b9 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-reconciliation.test.mjs | 28ce080826b15cbe1d8024cf69aea08d5662e263 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-reconnection.test.mjs | 3f589b2098c9cd8c2cb41b5bde995a1521936a36 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-rollback.test.mjs | c0ab43e1e982cb154da1a928c51c163904dd1cec | Revisão de escopo/evidência pendente |
| core/tests/autonomous-runtime.test.mjs | f2d87e270355eb1d9caca886f57d7ea8f6d364ee | Revisão de escopo/evidência pendente |
| core/tests/autonomous-session.test.mjs | e6825da5162d911b58c6c923e73cd146dd55e4c0 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-state.test.mjs | 0ff318cb59955c9730ab8a58af87af304bf570ad | Revisão de escopo/evidência pendente |
| core/tests/autonomous-storage.test.mjs | b8ed9afac5ba0e8d8631dd8f5bbb6975d66ad226 | Revisão de escopo/evidência pendente |
| core/tests/autonomous-watchdog.test.mjs | d17abf59771b7610fa165251fb1706eeacbd4164 | Revisão de escopo/evidência pendente |
| core/tests/beta-readiness-store.test.mjs | f3d128e41d71c52f494500c564cf7cc84472a0f7 | Revisão de escopo/evidência pendente |
| core/tests/candidate-auth-limits.test.mjs | ae7d80f67094ee66d5a1381cc6eeea61d905a77c | Regressão registrada lotes 19–23 |
| core/tests/candidate-entry-http.test.mjs | 8eb4d326af9d1fafab317a82d5f388e3c82e6d39 | Revisão de escopo/evidência pendente |
| core/tests/candidate-entry.test.mjs | fe43d21993ebfb16d52f94ce6aa6694203592687 | Regressão registrada lotes 19–23 |
| core/tests/candidate-gates.test.mjs | 3c2b819550b6e0492f7e20c91579b167e655a461 | Regressão registrada lotes 19–23 |
| core/tests/candidate-local-tls.test.mjs | 6bcc7e21edc45599117c6e80ded92dcd7263b07b | Regressão registrada lotes 19–23 |
| core/tests/candidate-manifest.test.mjs | a6f3992597b4669e6d3980348ddbe3f5836e6789 | Regressão registrada lotes 19–23 |
| core/tests/candidate-mobile-observation.test.mjs | a30c982523105c780fc1bae94c4a7cc06f34f37d | Regressão registrada lotes 19–23 |
| core/tests/candidate-package.test.mjs | 93d1fd9c46ada2d2d5cd4d0ca2efe2671154b834 | Regressão registrada lotes 19–23 |
| core/tests/candidate-recovery-regression.test.mjs | 736d6066aa0a3ba7ea661c273ac067f00234890d | Regressão registrada lotes 19–23 |
| core/tests/candidate-release-binding.test.mjs | a718160971fb90c5c9b257e817dd520057dcea9a | Regressão registrada lotes 19–23 |
| core/tests/candidate-stage.test.mjs | ab020d083f45fa89a06285cf7d3cc1f5a80b9d0f | Regressão registrada lotes 19–23 |
| core/tests/core-authenticated-smoke.test.mjs | 793cc50833827dc612532a2d861860b8a0f2528f | Regressão registrada lotes 19–23 |
| core/tests/core-candidate-quarantine.test.mjs | e33dfb89c93c7f9e98fb5a73d8ce9cd7112609e2 | Regressão registrada lotes 19–23 |
| core/tests/core-paused-smoke.test.mjs | 29b4f4ea16b5e34e4ede8a913287f53a1ae01966 | Regressão registrada lotes 19–23 |
| core/tests/mobile-alerts.test.mjs | 5d847957f94342bca8b4790b266da4739b581e7a | Revisão de escopo/evidência pendente |
| core/tests/mobile-assets-http.test.mjs | 2f929d3d5bc081b3c9a134d41b0ce6ee62c2a7a7 | Regressão registrada lotes 19–23 |
| core/tests/mobile-coverage.test.mjs | c4d8d1fd99c95aa2db7f5b5ddfd318a037605c85 | Revisão de escopo/evidência pendente |
| core/tests/mobile-history.test.mjs | 43c8f3363a94df5993dfcac17fa8463440780d8c | Revisão de escopo/evidência pendente |
| core/tests/mobile-notices.test.mjs | 3c4ad310f2ee68e8736fe9d72f14cfef42e6616d | Revisão de escopo/evidência pendente |
| core/tests/mobile-query-catalog.test.mjs | 23410accd2fdc690fa7e3d641de36e01c3a8fd18 | Revisão de escopo/evidência pendente |
| core/tests/mobile-query-http.test.mjs | 805688a31e1f991adab4f2f4839e8f3a31443e80 | Regressão registrada lotes 19–23 |
| core/tests/mobile-query-security.test.mjs | e2a5feb019c2a8c3224e7aeccfbc709db264c400 | Regressão registrada lotes 19–23 |
| core/tests/mobile-recovery.test.mjs | 1824b5f55f011df30c63cc12388c5d04d8586bb3 | Executado lote 25 |
| core/tests/mobile-session-lifecycle.test.mjs | 9eab45c1522264b55176e09487e19a41c61a829a | Regressão registrada lotes 19–23 |
| core/tests/mobile-status.test.mjs | 1b5e2bb821d3812928961c3a7da2c7a51f5c4ae5 | Revisão de escopo/evidência pendente |
| core/tests/mobile-stop-integration.test.mjs | 4d611696369189a0c7e938c145ad3a521666bd4b | Regressão registrada lotes 19–23 |
| core/tests/public-collector-control.test.mjs | 14eb3f1ecdac992c2251b9b75fdf8b0be02e0ad1 | Regressão registrada lotes 19–23 |
| core/tests/public-disaster-recovery.test.mjs | b53cdccf34364352c8babf4659d1a62a6967161e | Revisão de escopo/evidência pendente |
| core/tests/store-private-backup.test.mjs | f3cda7caacce32c250c32b5c928860f0771f1041 | Regressão registrada lotes 19–23 |
| core/tests/store-retention-mixed.test.mjs | 60a974e1fb45bd0b5b828e6fc4d0891e7da14b45 | Revisão de escopo/evidência pendente |
| core/tests/store-retention.test.mjs | 10c686e2bb101e284b334228d9e7d18b8b679040 | Revisão de escopo/evidência pendente |
| core/tests/store.test.mjs | 13a01a71795c918eefe4bb019765fe6e23a2ba3d | Revisão de escopo/evidência pendente |
| core/tests/technical-service-state.test.mjs | 7cd725cbfb1f114bc1e446435932dae93fd5fc3d | Regressão registrada lotes 19–23 |
| tests/beta-account052.test.mjs | 6df5424131f6a4596dee050c5911fbbb93c0a25e | Revisão de escopo/evidência pendente |
| tests/beta-audit061.test.mjs | 16804970907ca7cbd29b88e0ed0b0d745040bf2a | Revisão de escopo/evidência pendente |
| tests/beta-audit062.test.mjs | 1747f3817a904c1a0c66ad14fae9f4fbb0e92c28 | Revisão de escopo/evidência pendente |
| tests/beta-core058.test.mjs | ab1ef4f73ba2a01d1c223c356e3099521cb3b7f9 | Revisão de escopo/evidência pendente |
| tests/beta-demo.test.mjs | 4de7fd2c8638aace6edcd64984d018ddb80336c2 | Revisão de escopo/evidência pendente |
| tests/beta-demo04.test.mjs | 8c7a165b89c569e52ee062e93afea7174194f141 | Revisão de escopo/evidência pendente |
| tests/beta-functional-financial-review.test.mjs | 8b991b7c88af906ce7802d0fbfcf1c0368c395af | Revisão de escopo/evidência pendente |
| tests/beta-functional-history-labels.test.mjs | c30f5ba82b13448eb4a057167407c29c67d33b0f | Revisão de escopo/evidência pendente |
| tests/beta-functional-packaging.test.mjs | 5ad6464a7a3e53503723b7c411d7bdae6566a99a | Revisão de escopo/evidência pendente |
| tests/beta-functional-paper-integrity.test.mjs | e784ffeb153a195a4e4cae3365e9fdd7a85a654f | Revisão de escopo/evidência pendente |
| tests/beta-functional-progress.test.mjs | eac12e10879c49b96a1600ede9aa0152fefb495f | Revisão de escopo/evidência pendente |
| tests/beta-functional-readiness.test.mjs | 2a3b6fac05ff1883448363f0453d2c26ee4fec7c | Revisão de escopo/evidência pendente |
| tests/beta-functional-report-integrity.test.mjs | 2e798a1af4ab54f6a069317ce7c74e3d958d506b | Revisão de escopo/evidência pendente |
| tests/beta-functional-session.test.mjs | 315386ec260a2bb55b3d4808bf821fa917444ef9 | Revisão de escopo/evidência pendente |
| tests/beta-functional-vault.test.mjs | 449778c75372fa2e364376b138633b6516b617c8 | Revisão de escopo/evidência pendente |
| tests/beta-intelligence057.test.mjs | 510a58dfbae21bbdec7ef791b2c1677159b96640 | Revisão de escopo/evidência pendente |
| tests/beta-login060.test.mjs | a8c637d4192206fd3325d51172b5a6addfcdd3d4 | Revisão de escopo/evidência pendente |
| tests/beta-readiness-integrity.test.mjs | 12ab1e8fb555df7a2971e2ea3adfa4df307077b1 | Revisão de escopo/evidência pendente |
| tests/beta-research.test.mjs | 83972a9f79a63b2d2d51f672075af98350b76fd3 | Revisão de escopo/evidência pendente |
| tests/beta-run05.test.mjs | 4728d19d0485b5afdf2eea2431dcc7d684cc177a | Revisão de escopo/evidência pendente |
| tests/beta-validator.test.mjs | 621eeda1b26fa522840542b88794014243d4efdb | Revisão de escopo/evidência pendente |
| tests/beta-vault053.test.mjs | 345589bbe82a9eaf0bfc360cd697e43ba1f0076b | Revisão de escopo/evidência pendente |
| tests/beta-vault054.test.mjs | 54486646fe88ae373163bfbc33a5df09e2466de6 | Revisão de escopo/evidência pendente |
| tests/core-health-freshness.test.mjs | a35d0f0002c491915a8eaaadedcf467141a0b33b | Revisão de escopo/evidência pendente |
| tests/demo-gate-feedback.test.mjs | 7cc77c4a68611b363c143ef85802a3be5bc4bcf1 | Revisão de escopo/evidência pendente |
| tests/demo-laboratory-profile.test.mjs | b057120a3195c605e9eeb156dcdba904fd06a33e | Revisão de escopo/evidência pendente |
| tests/demo-ledger.test.mjs | 8bc4ebfa58dfdeb75d1f30f2b76322c4a0a28425 | Revisão de escopo/evidência pendente |
| tests/demo-preflight-004.test.mjs | c8aab4bc3a9b421709c998d0936bfe842ce636c4 | Revisão de escopo/evidência pendente |
| tests/feed-resilience.test.mjs | e3d4391626745fc3ff636cb8ed4afba0b87a937d | Revisão de escopo/evidência pendente |
| tests/feed-watchdog.test.mjs | ab9d764189afe1e66b7acae1313b8d3620e6621f | Revisão de escopo/evidência pendente |
| tests/interface-next.test.mjs | dfedacc6780b8c44ff9801f80c5f7095b6199017 | Revisão de escopo/evidência pendente |
| tests/ledger-readonly-integrity.test.mjs | c3242df7c0e028d8e7e0584ab80f642961d6cf6d | Revisão de escopo/evidência pendente |
| tests/ledger-storage.test.mjs | df7e1efec9832f0eccbaad57048e365e47b23753 | Revisão de escopo/evidência pendente |
| tests/login-session063.test.mjs | 14fe31cd70e54989ecea98ca9d1bc135c70e063d | Revisão de escopo/evidência pendente |
| tests/multi-market.test.mjs | 6b7124a8661c8edd339c6b5a12cc7bd9eb8e8fe6 | Revisão de escopo/evidência pendente |
| tests/operational.test.mjs | f8f71f71508549e0d32a47e9b0080fca0b469682 | Revisão de escopo/evidência pendente |
| tests/progress.test.mjs | f6287acc10934680c6371e86ca239aa01dc3288e | Revisão de escopo/evidência pendente |
| tests/validator-connection-feedback.test.mjs | f261cdd2d5579d70ae149a1617f45f759f295dfe | Revisão de escopo/evidência pendente |

## Próximos passos
Revisar as suítes adicionais por dependências e conteúdo; recuperar e executar apenas as técnicas compatíveis com o escopo atual. Não confundir inventário de nomes com auditoria de código. Para CI, acessar a página da execução e verificar mensagem do runner/conta quando disponível; sem diagnóstico confirmado não alterar workflow nem repetir execução manual. Para homologação de infraestrutura, Docker e navegador em ambiente autorizado e decisão explícita sobre persistência; manter produção intocada. Permanecem 3/12 marcas de aprovação, 42/50 rodadas trabalhadas e 22/50 encerradas. Nenhum novo requisito integral aprovado.
