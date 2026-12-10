# ATLAS Resilient — rodada 018: watchdog independente
10/12/2026. Branch atlas/interface-next. RC10 publicado e candidato congelado preservados. Sem deploy, execução de ordens, credenciais, contratação ou sondagem real nesta rodada.

## Implementação
- core/autonomous-watchdog.mjs (011ddcf9f1f8d863e30ff8a15bbbd793eea2a00d): observador independente do runtime, sem imports de módulos de negociação. Sondagem GET exclusiva do healthz público já existente, URL fixa, sem autorização, sem redirecionamento e timeout de 90s. Classifica REACHABLE, DEGRADED, UNAVAILABLE ou UNVERIFIED; exige identidade atlas-core, execution disabled, healthy boolean e timestamp de origem válido, não futuro e com até 120s. Não repassa mensagens de erro brutas. Resultado limitado ao escopo PUBLIC_CORE_ONLY.
- Watchdog em memória: estado inicial UNKNOWN; duas observações consecutivas REACHABLE para confirmação; três UNAVAILABLE/UNVERIFIED consecutivas abrem incidente; DEGRADED separado de falha de comunicação, não limpa incidente aberto. Sem sinal válido por mais de 180s após a última observação: SIGNAL_LOST, interrompe sequência de confirmação. Rejeita observações repetidas, fora de ordem, antigas, futuras, escopo incorreto e status/motivo inválidos. Relógio regressivo bloqueia a instância. Nenhum estado autoriza execução. Os limites são escolhas iniciais de engenharia, configuráveis no módulo.
- scripts/autonomous-watchdog.mjs (bb281d4cc4c3255651e9a8c6af088d5bc9d272c3): comando explícito --once ou --watch, sem iniciar ao executar sem argumento. Modo watch faz sondagem a cada 120s, evita sobreposição, emite snapshot a cada 15s e após sondagem; encerra em SIGINT/SIGTERM. Uma única sondagem não basta para confirmar recuperação; --once serve a diagnóstico, não monitoramento contínuo. Nenhum reparo automático ou ação sobre conta.
- core/tests/autonomous-watchdog.test.mjs (6fe38c49850a6bbcf38f6072ddbac74ba48908c4).

## Evidência real
Node v22.16.0, node --test /tmp/atlas-r018/core/tests/autonomous-watchdog.test.mjs: 8/8 aprovados, 0 falhas, 0 cancelamentos, 0 ignorados. Testes de relógio controlado e fetch simulado: confirmação inicial, abertura/fechamento de incidente, degradação, perda de sinal, rejeição de observações inválidas/repetidas, regressão temporal, classificação HTTP/JSON e sanitização de erros. Verificação adicional node --check do script CLI aprovada e execução sem argumento retornou código 2 com instrução de uso, sem acessar rede. Não foi executado --watch nem --once contra o serviço.
3/3 hashes Git blob SHA-1 obtidos com git hash-object local e conferidos com fetch remoto da revisão bb281d4cc4c3255651e9a8c6af088d5bc9d272c3:
- core/autonomous-watchdog.mjs 39dbe4e7e34fa951cfbfb319d8b39ecdf03b85a8
- core/tests/autonomous-watchdog.test.mjs d17abf59771b7610fa165251fb1706eeacbd4164
- scripts/autonomous-watchdog.mjs 2f38e251e3cb8a5486fc8bb72ab9a71413db506f

## Limitações
O código é executável em processo separado, mas não foi provisionado, iniciado continuamente, agendado ou ligado ao painel/alertas. Sondagem observa somente Core preview público existente, não o Autonomous runtime independente, cuja interface de saúde ainda precisa ser implementada. Incidente é classificação de observações falhas/não verificadas, não prova de causa ou falha física de host. Duas sondagens distintas não comprovam atualização independente do timestamp de origem; resposta é validada por recência. Estado e contadores são voláteis; histórico durável, supervisão externa, notificação, teste de timeout real e homologação em rede/24h pendentes. O código não comprova disponibilidade, sessão DEMO, saldo, exclusividade ou recuperação financeira. UptimeRobot existente não alterado. Sem alteração no Render, Actions ou RC10.

## Status
18/50 rodadas trabalhadas (36% por contagem), 12/50 encerradas no escopo técnico/documental (001,006–011,013–014,016–018 =24%). 002–005,012,015 aguardam validações. Resilient: 3/15 (20%). Próxima 019: autodiagnóstico, distinguindo evidência de hipótese, com recomendações de recuperação sem efeito externo. Nenhum gasto adicional.
