# ATLAS Resilient — rodada 020: reconexão progressiva
10/12/2026. Branch atlas/interface-next. Sem deploy, conexão real, ordens ou contratação.

## Entrega
- core/autonomous-collector.mjs: commits 099e60f55dc22bc26ea5fc55ccafbb9ad381c5af e 8c4a7507b2c5b84128b6f502520bc2c22ab9d35a. Mantém o transporte como responsável pelas reconexões curtas existentes; supervisor só abre novo ciclo em idle. Backoff padrão 60,120,240,480,900 segundos, limitado a 900s. Reseta ciclos somente após 180s de prontidão observada na mesma geração, sem lacunas de observação maiores que duas vezes o intervalo de supervisão. Prontidão pública imediata continua separada da janela de estabilidade. Callback de supervisor anterior invalidado por epoch. Falha latched, rejeição de restart e parada manual não geram novas tentativas. Não altera src/public-feed.js, sessão privada, controles financeiros ou RC10.
- core/tests/autonomous-reconnection.test.mjs: af12ccb8d3d31920e4a36b80d485140958886f56.

## Evidência executada
Node v22.16.0, node --test core/tests/*.test.mjs em /tmp/atlas-r020, exclusivamente duas suítes: 8 novos testes de reconexão e 9 regressões de collector, total 17/17, 0 falhas, 0 cancelados, 0 ignorados. Sessão, clock e scheduler injetados; import default do feed substituído por stub que lança erro se usado. Não é teste integrado de WebSocket. Três arquivos reconstruídos localmente confirmados com git hash-object e fetch da revisão af12ccb8d3d31920e4a36b80d485140958886f56:
- core/autonomous-collector.mjs d10bc28c11492b721ce958ab7b86206aef2266dd
- core/tests/autonomous-collector.test.mjs 3898c4ed9d68293cc9fe01f1c6440ad2e23d1c16
- core/tests/autonomous-reconnection.test.mjs 3f589b2098c9cd8c2cb41b5bde995a1521936a36

## Limites
A estabilidade é inferida de observações periódicas, não prova de continuidade absoluta. Sem ensaio de rede real, integração de transporte, exclusividade entre processos ou operação permanente. Backoff e contadores em memória, sem jitter ou persistência. Nenhum reinício financeiro, renovação privada ou autorização de retomada. Parâmetros iniciais de engenharia escolhidos nesta rodada. Regressão integrada de runtime permanece pendente.

## Estado
20/50 rodadas trabalhadas (40%); 13/50 encerradas no escopo técnico/documental (26%): 001,006–011,013–014,016–018,020. 002–005,012,015,019 aguardam validações. Resilient 5/15 trabalhadas, 4/15 encerradas. Próxima 021: recuperação de feed e sessão, invalidação de consentimento e confirmação de nova geração, somente offline e pública, sem conectar conta.
