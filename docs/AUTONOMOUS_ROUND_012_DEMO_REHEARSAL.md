# ATLAS Autonomous — rodada 012: ensaio offline do motor DEMO
10/12/2026. Fase 02/06, branch atlas/interface-next. RC10 publicado e candidato de homologação preservados. Escopo exclusivamente offline; nenhuma conexão de conta, credencial, envio de contrato, deploy ou contratação.

## Implementação
core/autonomous-demo-rehearsal.mjs (b4c8a598fcd4bf6ab0c6b385a63195a38c219d02; correção 627cb4b104d73d3f5b4232b39f9993034e5553dc): simulador interno, sem rede, bridge, carteira, saldo, cotação, ordens ou escrita em diário oficial. Leitores injetados para snapshots da política de sessão, coletor e controles; verificação de esquema, execução desabilitada, consentimento, expiração, controle de pausa/emergência, prontidão do feed e recência até 5s. Exige explicitSimulation:true, lote de 1–5 amostras artificiais, sem reinício automático. Detecta mudança de revisão de sessão/controle durante lote. Cada amostra é explicitamente fornecida ao simulador, classificada synthetic_fixture; não se trata de resultado de mercado ou vantagem estatística. officialContracts sempre 0. Falha de dependência ou regressão de relógio bloqueia a instância e preserva causa. A pausa real do storage permanece bloqueada: somente fixtures fornecem controles não pausados no teste.
core/tests/autonomous-demo-rehearsal.test.mjs (1d8f96f7ac3e893121b5ff0704e846387f2287ef; atualização e2cc748d52af946ff44813c81cea6487f4d11b60).

## Evidências desta rodada
9/9 casos aprovados na revisão final e2cc748d, executando a fonte efetivamente recuperada do GitHub em runtime JS isolado, com imports/exports e test/assert adaptados; não é execução da suíte Node. Casos: bloqueio padrão; consentimento explícito e limite; resultados sintéticos e cópia do snapshot; emergência; expiração e revogação; feed indisponível/desatualizado; revisão alterada; parada manual; falha de dependência/relógio com causa preservada. Não contabilizar a primeira execução novamente.
Blobs remotos consultados na revisão final:
- core/autonomous-demo-rehearsal.mjs ea5672e94037486d4b7687e9758992d60588f4c4
- core/autonomous-session.mjs 5864d7057948d6bbf4ec0b179b632279ffc5add0
- core/tests/autonomous-demo-rehearsal.test.mjs 7657d390ba4c7875aa604de2e1e8485f7b9be4a1
Teste usa política de sessão real em memória e fixtures do coletor/controles. Não houve validação integrada SQLite nesta rodada nem verificação de hashes locais. Teste Node pendente: node --test core/tests/autonomous-demo-rehearsal.test.mjs.

## Limitações
Não é motor DEMO da Deriv funcionando no servidor. Não há autenticação oficial, transporte privado, execução, cálculo de retorno, integração de storage, exclusividade distribuída, controle remoto ou processo permanente. Lote limitado a cinco resultados sintéticos para ensaio inicial; não altera os perfis do RC10. Histórico sintético em memória por lote, sem misturar ao diário. A decisão de reinício após parada é explícita; estado válido não autoriza operação financeira. Integração, reconciliação e proteções exigem desenvolvimento e homologação posterior.
## Status
12/50 rodadas trabalhadas (24% por contagem), 7/50 encerradas no escopo técnico/documental (001,006–011 =14%). 012 implementada e validada em runtime isolado, aguardando testes Node e integração; 002–005 seguem pendentes de homologação. Fase Autonomous: 7/10 trabalhadas, 6/10 encerradas no escopo técnico. Próxima rodada 013: reconciliação e preservação de pendências sem repetição de compras, exclusivamente em fixtures/offline. Nenhum gasto adicional.
