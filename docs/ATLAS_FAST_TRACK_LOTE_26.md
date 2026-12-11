# ATLAS FAST TRACK — lote 26: projeções técnicas Mobile
11/12/2026. Branch atlas/interface-next. Base b28d2d2cad30b5e9e76695b7eea497c1f6d425a8 confirmada idêntica antes do trabalho. Sem deploy, alteração de produção, acesso financeiro ou retomada de coleta.

## Evidência local
Node v22.16.0, /tmp/atlas-fast26. Copiados os dois arquivos da sessão anterior e reconstruídos sete arquivos adicionais a partir das leituras do GitHub. Todos os nove blobs locais conferidos com git hash-object:
| Arquivo | Git blob | Casos |
|---|---|---:|
| core/mobile-recovery.mjs | cd6ad1a729012009b02af7102eac7f8bd0e67c1f | — |
| core/mobile-history.mjs | ed5c1dea1b53ca9beb1ce5927325eb90687bd97a | — |
| core/mobile-status.mjs | d8492d2ddb4384587b01b905ad7bbb9ba898827d | — |
| core/tests/mobile-recovery.test.mjs | 1824b5f55f011df30c63cc12388c5d04d8586bb3 | 12 |
| core/tests/mobile-history.test.mjs | 43c8f3363a94df5993dfcac17fa8463440780d8c | 9 |
| core/tests/mobile-status.test.mjs | 1b5e2bb821d3812928961c3a7da2c7a51f5c4ae5 | 11 |
| core/tests/mobile-coverage.test.mjs | c4d8d1fd99c95aa2db7f5b5ddfd318a037605c85 | 12 |
| core/tests/mobile-alerts.test.mjs | 5d847957f94342bca8b4790b266da4739b581e7a | 13 |
| core/tests/mobile-notices.test.mjs | 3c4ad310f2ee68e8736fe9d72f14cfef42e6616d | 10 |

Execução final node --test core/tests/*.test.mjs: 67/67 aprovados, zero falhas, cancelamentos, ignorados ou todo, 182.996826 ms. Seis suítes existentes, 55 casos de cinco arquivos adicionais em relação ao lote 25 e 12 casos repetidos da recuperação. Não somar as execuções intermediárias 21/21 e 44/44. Testes unitários com fixtures, sem rede ou dados reais. Não houve execução do Core completo, Docker, navegador ou regressão combinada com os 85 casos do lote 23 nesta sessão.

## Inconsistência identificada
O cálculo freshMarkets em projectMobileHealth usa apenas a propriedade quality e não depende da validação de cobertura nem da saúde. Reprodução executada separadamente em Node com os bytes exatos do módulo e dados artificiais:
- Registro sintético A repetido duas vezes, healthy=true: health=OBSERVADA, freshMarkets=2, coverage.totalMarkets=null, alertas feed_unavailable e coverage_unverified.
- Um registro A, healthy=false: health=FALHA, freshMarkets=1, coverage.totalMarkets=null, alerta core_fault.
As suítes existentes passaram porque não exigem a coerência desse campo com cobertura e saúde. O caso não autoriza ações nem altera a trava; é defeito de apresentação/consistência da telemetria. Correção proposta: contagem somente a partir de cobertura validada e observação saudável; caso contrário null. Revisar o teste antigo de contagem que usa registros incompletos, acrescentar regressões específicas, atualizar manifesto e revalidar evidências afetadas quando o código de runtime mudar. Nenhuma alteração no módulo ou nos testes existentes neste lote.

## Consolidação
Inventário da revisão do lote 25: 95 arquivos de teste (57 Core, 38 gerais). Dos 22 com evidência recente anterior, somam-se cinco suítes adicionais: 27/95 possuem evidência recente registrada, 68 aguardam revisão de escopo/evidência. Isso não equivale a executar 95 arquivos nem a homologar 27 funcionalidades. Mantenham-se os critérios de aprovação 3/12 e as classificações históricas 42/50 trabalhadas, 22/50 encerradas. A identificação de defeito exige nova revisão antes de promoção. Próxima prioridade: correção da inconsistência de telemetria e revalidação do pacote em revisão nova; manter coleta e execução desabilitadas. Docker e causa do CI ainda pendentes.
