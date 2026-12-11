# ATLAS FAST TRACK — lote 19: regressão conjunta dos módulos técnicos
11/12/2026. Branch atlas/interface-next. Base f3ecbfefc236d7592afb0be2dbaf06099066db2c confirmada idêntica antes da alteração. Sem deploy, acesso financeiro, retomada de coleta ou alteração de configuração de produção.

## Execução
Node v22.16.0, /tmp/atlas-fast19. Cópia local do lote 18 preservada, reunidos testes dos lotes 14 e 16 e reconstruídos quatro arquivos diretamente do GitHub. Verificador do manifesto: 21/21 arquivos coincidentes, verified=true. A primeira execução conjunta de nove arquivos passou 39/39. Execução ampliada de 13 arquivos, comando node --experimental-sqlite --test core/tests/*.test.mjs: 65/65 aprovados, 0 falhas, cancelamentos, ignorados ou todo, duração 11630,584953 ms. Contabilizar somente os 65 casos da execução final, todos regressões.

## Inventário dos arquivos testados e hashes Git blob conferidos localmente
- candidate-entry.test.mjs fe43d21993ebfb16d52f94ce6aa6694203592687
- candidate-gates.test.mjs 3c2b819550b6e0492f7e20c91579b167e655a461
- candidate-manifest.test.mjs a6f3992597b4669e6d3980348ddbe3f5836e6789
- candidate-package.test.mjs 93d1fd9c46ada2d2d5cd4d0ca2efe2671154b834
- candidate-recovery-regression.test.mjs 736d6066aa0a3ba7ea661c273ac067f00234890d
- candidate-stage.test.mjs ab020d083f45fa89a06285cf7d3cc1f5a80b9d0f
- core-authenticated-smoke.test.mjs 793cc50833827dc612532a2d861860b8a0f2528f
- core-candidate-quarantine.test.mjs e33dfb89c93c7f9e98fb5a73d8ce9cd7112609e2
- core-paused-smoke.test.mjs 29b4f4ea16b5e34e4ede8a913287f53a1ae01966
- mobile-assets-http.test.mjs 2f929d3d5bc081b3c9a134d41b0ce6ee62c2a7a7
- public-collector-control.test.mjs 14eb3f1ecdac992c2251b9b75fdf8b0be02e0ad1
- store-private-backup.test.mjs f3cda7caacce32c250c32b5c928860f0771f1041
- technical-service-state.test.mjs 7cd725cbfb1f114bc1e446435932dae93fd5fc3d

Cobertura selecionada: inicialização real pausada, sessão técnica, quarentena de legado, persistência de emergência, SQLite, backup/restauração isolados, integridade do pacote, estados técnicos, distribuição Mobile e inspeção estática do Dockerfile. Os processos usam fixtures e armazenamento temporário; as guardas de saída são instrumentação, não sandbox de rede do SO.

## Registro
cb26aabba13024742c39ad1453020401105d56e1: atualização da evidência core_regression em core/candidate-gates.json, blob d9864c791db0d2a515518791be7200330ad151d2, conferência semântica após publicação. Nenhuma marca de aprovação alterada.

## Limites e próximo passo
O conjunto selecionado não é inventário completo das suítes da branch. A consulta ao conector não revelou ferramenta de listagem de diretórios/árvore de leitura para enumerar todas as suítes. Não se declara regressão integral encerrada. Permanecem pendentes nove critérios de promoção, incluindo regressão integral, CI histórico sem causa confirmada, build e imagem Docker (Docker ausente no PATH), navegador, TLS, volume existente, observações 24h/7d e revisão integral. Classificação histórica permanece 42/50 trabalhadas e 22/50 encerradas. Próxima prioridade: recuperar as suítes técnicas adicionais identificáveis, incluindo segurança e ciclo de sessão Mobile, e validar sem ampliar escopo. Nenhuma publicação executada.
