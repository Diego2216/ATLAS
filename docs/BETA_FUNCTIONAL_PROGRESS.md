# ATLAS Beta funcional — checkpoint
Prazo fixo removido a pedido do operador; ciclos manuais de cinco rodadas a cada SEGUE. V1.0 preservada na branch atlas/v1-stabilization e automação pausada. Base Beta: dd54e1fef3f664d24972d10534184c84038e56ac. Trabalhar em atlas/beta-functional. Sem ordens inclusive DEMO, sem contratação ou exposição de credenciais, sem publicação da candidata até testes e autorização aplicáveis.
## Indicadores
Estimativa anterior de 75%/50% era convenção de dez setores (cinco com alguma confirmação inicial), não conclusão integral. Registrar evidência específica; não elevar notas automaticamente por alterações offline. A matriz inicial é mantida em docs/BETA_FUNCTIONAL_ACCEPTANCE.md; indicadores não equivalem a homologação.
## Ciclo inicial — 09/12/2026
1. Base publicada e CI revisados: runs 48384014594, 48383883343 e 48380151246 falharam, causa não comprovada.
2. Reaproveitado watchdog da estabilização: catálogo integral, primeiro tick de todos os mercados, detecção de mercado isolado sem atualização, callbacks obsoletos e mensagens malformadas. Não altera motor DEMO.
3. Dois casos feed-resilience e seis feed-watchdog executados em runtime JS isolado com WebSocket, relógio e timers simulados. Primeira tentativa falhou por binding do harness AtlasDerivConfig; corrigido harness, 8/8 passaram, sem timers restantes. Não equivale ao runner Node nem integração real.
4. Prontidão Core/monitor exige revisão consistente servidor/frontend; não promover alteração isoladamente.
5. Próximo bloco: regressão Node quando disponível, integração Core somente leitura, login/reconexão, diagnóstico CI.
## Setores
Login, Deriv, GitHub, feed e saldo: confirmações anteriores parciais, não revalidadas na revisão atual. Feed: correção preparada e mocks aprovados. Indicadores, Paper, DEMO (fixtures), financeiro, proteções e estabilidade: integração pendente. Nenhum deploy; main e V1.0 preservadas.

## Ciclo 2 — rodadas 06–10 — 09/12/2026
06: revisão do Core mostrou prontidão indevida em retry; reaproveitado helper de segurança de leitura, sem ampliar coleta ou execução. 07: gate usado em /healthz e /v1/status; Docker atualizado. 08: normalizador do monitor corrige resposta legada durante retry; compatibilidade testada. 09: auditoria rejeita métricas incoerentes e não declara pronta durante retry. 10: regressão parcial — seis novos casos, três regressões existentes e uma verificação estática de integração, 10/10 em JavaScript isolado; testes Node equivalentes preparados. CI run 48388009748 job 148603695934 failure/steps=null. Logs indisponíveis (404 BlobNotFound). Sem Node integral, navegador, integração real ou deploy. Estimativa anterior 75%/50% mantida como referência de dez setores, não medição integral. V1.0 e main preservadas; nenhum custo novo ou ordem.
