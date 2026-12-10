# ATLAS Resilient — rodada 027: avaliação de transferência para contingência
10/12/2026. Branch atlas/interface-next. Sem deploy, contratação, conexão privada, alteração do RC10 ou transferência de controle.

## Entrega
- core/autonomous-failover.mjs (24cd77c0d70e86089fd8fcf97dcd3a2a54358562): avaliação consultiva de uma cópia candidata à revisão manual, com observação recente de coletor público principal parado (até 5s), relatório de cópia verificada (idade padrão até 5min), correspondência de revisão dos controles, pausa preservada, ausência de emergência, nenhuma pendência e igualdade das contagens de ticks e liquidações. A falta de comunicação, falha, observação antiga ou contraditória, cópia inválida, divergência ou pendências bloqueiam a avaliação. inspectFailoverCandidate revalida o snapshot em disco através do verificador da rodada 023. Mensagens fixas em português do Brasil, sem caminhos privados ou erros brutos. Todos os resultados mantêm canPromote:false, canResume:false, automaticTransfer:false e execução financeira desabilitada. A exclusividade distribuída e continuidade dos registros permanecem não comprovadas, inclusive quando a cópia é candidata à revisão.
- core/tests/autonomous-failover.test.mjs (9287577e07b1848c4f769a8c64c99d6c62950cb3).

## Evidência executada
Node v22.16.0; node --experimental-sqlite --test core/tests/*.test.mjs em /tmp/atlas-r027, quatro suítes isoladas: 8 novos testes de failover, 9 de contingência, 9 de armazenamento e 8 de reconciliação. Resultado 34/34, zero falhas, cancelados ou ignorados. Casos novos verificam candidatura sem promoção, indisponibilidade sem prova de parada, observações antigas/futuras, validade da cópia, pausa/emergência/revisão, pendências/contagens, relógio/limites inválidos e cópia SQLite real revalidada após adulteração, preservando o banco original. Observações do principal são fixtures; SQLite em diretórios temporários reais. 9/9 hashes Git blob SHA-1 conferidos por git hash-object local contra árvore remota 9287577e07b1848c4f769a8c64c99d6c62950cb3:
- core/autonomous-failover.mjs 2653d091532d6b4a95342f137c39dfbe8d9cf0a8
- core/tests/autonomous-failover.test.mjs 4ea3ec55775c62e755ee328ebb205724de9c5897
- core/autonomous-contingency.mjs 19ce6228bc92c1051d9111507d4ac5b0812d3983
- core/autonomous-reconciliation.mjs d0e820d941de72f88b4909aa35cab111784ec3bf
- core/autonomous-storage.mjs b8ef4b8f9c1266b73b0ce088f0e870d0db846ea5
- core/store.mjs cd5c67789f04e8642282dc1d2000bf87940197b8
- core/tests/autonomous-contingency.test.mjs f9c1f2fb50681237bccc31d2b962e152571788ff
- core/tests/autonomous-reconciliation.test.mjs 28ce080826b15cbe1d8024cf69aea08d5662e263
- core/tests/autonomous-storage.test.mjs b8ed9afac5ba0e8d8631dd8f5bbb6975d66ad226

## Limitações e decisões
Critérios temporais são parâmetros técnicos iniciais, não garantia de perda zero. Uma observação STOPPED não prova término do processo nem perda da autoridade do servidor principal. A coincidência das contagens e controles não prova identidade de todos os registros nem cobertura oficial; createdAt da cópia registra início da tentativa. AssessFailover pressupõe projeções internas confiáveis; a função de inspeção revalida a cópia local, não autentica o principal ou a origem do manifesto. Não há fencing distribuído, replicação contínua, prova de independência física, recuperação de locks órfãos, substituição de bancos, transferência de controle, integração com painel, teste de falha real entre hosts ou autorização de retomada. Não é suíte integral. Nenhuma promoção pode ser executada por este módulo. Interface pt-BR preservada.

## Estado
27/50 rodadas trabalhadas (54% por contagem); 20/50 encerradas no escopo técnico/documental (40%): 001,006–011,013–014,016–018,020–027. 002–005,012,015,019 aguardam validação. Resilient: 12/15 trabalhadas (80%), 11/15 encerradas. Próxima 028: reversão de versão, verificar compatibilidade do armazenamento e preparar retorno controlado sem deploy ou perda de estados. Nenhum gasto adicional.
