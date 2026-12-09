# ATLAS Beta funcional — checkpoint
Meta de planejamento: 10/12/2026 às 02h BRT, sem garantia. V1.0 preservada na branch atlas/v1-stabilization e automação pausada. Base Beta: dd54e1fef3f664d24972d10534184c84038e56ac. Trabalhar em atlas/beta-functional. Sem ordens inclusive DEMO, sem contratação ou exposição de credenciais, sem publicação da candidata até testes e autorização aplicáveis.
## Indicadores
Estimativa anterior de 75%/50% era convenção de dez setores (cinco com alguma confirmação inicial), não conclusão integral. Registrar evidência específica; não elevar notas automaticamente por alterações offline. Ainda não há matriz de aceitação completa da Beta.
## Ciclo inicial — 09/12/2026
1. Base publicada e CI revisados: runs 48384014594, 48383883343 e 48380151246 falharam, causa não comprovada.
2. Reaproveitado watchdog da estabilização: catálogo integral, primeiro tick de todos os mercados, detecção de mercado isolado sem atualização, callbacks obsoletos e mensagens malformadas. Não altera motor DEMO.
3. Dois casos feed-resilience e seis feed-watchdog executados em runtime JS isolado com WebSocket, relógio e timers simulados. Primeira tentativa falhou por binding do harness AtlasDerivConfig; corrigido harness, 8/8 passaram, sem timers restantes. Não equivale ao runner Node nem integração real.
4. Prontidão Core/monitor exige revisão consistente servidor/frontend; não promover alteração isoladamente.
5. Próximo bloco: regressão Node quando disponível, integração Core somente leitura, login/reconexão, diagnóstico CI.
## Setores
Login, Deriv, GitHub, feed e saldo: confirmações anteriores parciais, não revalidadas na revisão atual. Feed: correção preparada e mocks aprovados. Indicadores, Paper, DEMO (fixtures), financeiro, proteções e estabilidade: integração pendente. Nenhum deploy; main e V1.0 preservadas.
