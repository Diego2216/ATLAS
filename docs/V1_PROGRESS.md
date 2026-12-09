# ATLAS V1.0 — checkpoint de desenvolvimento (09/12/2026)
Escopo de referência: 120 requisitos, dois menus, Operação e Analítico. Status é de código, não homologação.

| Área | Avanço nesta etapa | Restante |
|---|---|---|
| Login | Beta 0.5.5: cofre unificado em uma tela, indicadores independentes | Desbloqueio real no navegador, recuperação/rotação e homologação |
| Financeiro/risco | Beta 0.5.6: livro local idempotente, limites de perda bruta, consulta de pendência conhecida | Reconciliação independente, migração de dados e controle durável centralizado |
| Inteligência | Beta 0.5.7: consolidação por contexto, integridade, Wilson e protocolo prospectivo | Coleta extensa, validação independente, hipótese preditiva comprovada se houver |
| Infraestrutura | Core preview: coletor público, SQLite WAL, API de leitura, administração privada e cofre AES-GCM | Hospedagem, integração frontend e servidor, controle de sessões completo e segurança |
| Diagnóstico | Core preview: sincronização de métricas públicas ao destino privado autorizado | Implantação, validação da sincronização, alertas e auditoria |
| Implantação | Compose, healthcheck, configuração exemplo, backup e instruções | Servidor persistente, segredos, restauração e operação 24/7 homologadas |
| Execução DEMO | Piloto de navegador permanece; limites locais adicionados | Homologação sequencial, falhas, reconciliação, backend de execução e risco centralizado |
| REAL | Consulta apenas no frontend, sem execução | Bloqueada por critérios técnicos, estatísticos e avaliação regulatória |
| Testes | Casos adicionais escritos | Executar e corrigir todos os testes na homologação final |

Não contabilizar itens parcialmente desenvolvidos como completos. Não interpretar lucro de um contrato DEMO como vantagem estatística. Nenhuma credencial real ou segredo incluído nos commits. Não existe operação autônoma 24/7 homologada nesta revisão.

## Checkpoint Beta 0.6.0 / 0.6.1
Login, cofre local, reconexão Deriv/GitHub, consulta Core e recebimento de relatórios confirmados pelo operador e Issues privadas #6/#7. Nova auditoria e consulta inicial única em 0.6.1; homologação dessa versão pendente. Core gratuito descartável, CI falhando, sem execução no servidor.

## Checkpoint 0.6.2
Backlog congelado em docs/V1_BACKLOG.md; validações iniciais registradas individualmente. CI run 48349249473, job 148464871490: failure, sem steps; logs 404 BlobNotFound. Versão 0.6.1 confirmada live; 0.6.2 reforça whitelist de auditoria e exportação, testes escritos. Não executou contratos.

## Checkpoint 0.6.3
Segurança de sessão, fallback POST e testes offline de autenticação. Backlog 002, 008, 010, 108 atualizado; sem marcar validação antes da execução. CI 48351973265 continua failure; nenhum contrato executado.

## Lote de estabilização — 09/12/2026
Branch atlas/v1-stabilization: resumo SQLite atualizado a cada gravação confirmada, reconstituição na abertura e após retenção. Corrige estado de mercado vazio após limpeza. Testes locais Node 22.16.0: 4/4 aprovados. Não houve alteração de schema nem transações financeiras. Publicação agrupada, sem novo build Render nesta rodada. CI geral ainda falha antes dos steps, sem causa confirmada. Meta de planejamento V1.0 DEMO: 21/12/2026, condicionada à homologação.

## Lote feed — 09/12/2026
Watchdog individual por mercado (20s, limite preexistente), catálogo completo, primeiro tick de todos antes de live, descarte de respostas inválidas e reconexão limitada. Testes WebSocket simulado Node 22.16.0: 6/6 aprovados, hashes locais conferidos com blobs Git. Teste real e regressão integral pendentes. Sem publicação nesta rodada, sem transações e sem aumento de custos. Backlog 030 e 107 atualizado.

## Lote integridade financeira — 09/12/2026
Livro DEMO: rejeita duplicatas também em stats, datas futuras e exposição acima do teto existente de 100 centavos. Sem alteração de limites de perdas, sem ordens, sem ampliação da execução. Oito testes locais Node 22.16.0 aprovados (aritmética, fuso BRT, limites, dados inválidos). Hashes verificados antes de atualizar a branch. Total cumulativo dos três lotes: 18 testes locais adicionais aprovados. Homologação integrada e CI permanecem pendentes; resultados são de dados sintéticos, não de transações. Não resolve divergência de relógio/horário oficial de liquidação; revisão futura necessária. Sem deploy nesta rodada.

## Ciclo de cinco frentes — 09/12/2026
Regressão parcial 18/18 repetida; 5/5 novos testes HTTP locais de autenticação e 5/5 novos testes de armazenamento financeiro. Total de 28 testes distintos aprovados neste conjunto, não suíte integral. Fontes login e ledger conferidas com SHA Git; fixtures sintéticas, sem transações. Auditoria de seis relatórios e destino privado: padrões de segredo pesquisados não encontrados; versão mais recente observada 0.6.1. Critérios de aceitação e publicação econômica em docs/V1_ACCEPTANCE.md. Meta de planejamento atual 14/12/2026, condicionada a evidências. Sem deploy ou mudanças de produção; CI geral e homologação pendentes.

## Ciclo 09–13 — 09/12/2026
13 verificações síncronas aprovadas em runtime JavaScript isolado sobre fontes da branch e alterações propostas (sem DOM, HTTP, WebSocket ou credenciais). Testes Node equivalentes registrados em tests/offline-integrity-rounds.test.mjs, ainda não executados em Node nesta rodada. Paper: validação de geração, relógio e lacunas; arquivo valida identidade, limite e gravação; consolidação rejeita baseline não numérico e início ambíguo; tela limpa resultados obsoletos em falha. Motor DEMO e livro: apenas testes de funções existentes, sem alteração de execução, limites ou envio de ordens. 13 novos casos isolados não equivalem a homologação ou CI integral. Sem deploy, nenhum custo adicional contratado. Meta 14/12 permanece condicionada à homologação.

## Ciclo 14–18 — 09/12/2026
8 novas verificações síncronas e 13 regressões anteriores aprovadas em runtime JavaScript isolado (21/21). Frequências descritivas, sequências restritas a segmentos contínuos, rótulo de IC nominal e supressão de comparações incompletas ou com problemas de integridade; não constitui previsão ou recomendação de negociação. Telemetria privada preparada em /v1/status: RSS, heap, uptime e tamanho de SQLite/WAL/SHM, sem alterar /healthz público. Testado normalizador, integração Node/Render não executada. Audit Core rejeita inconsistências, sem segredo. Render retornou zero amostras disponíveis de CPU/memória na consulta; isso não significa uso zero. Seis relatórios privados consultados; último #9 versão 0.6.1, atualizado 16:54:12Z, sem padrões pesquisados de credenciais; sem confirmação de diagnóstico da versão 0.6.3. Testes Node equivalentes escritos, suíte integral/CI pendentes. Sem deploy e sem ordens. Meta 14/12 continua estimativa condicionada.

## Ciclo 19–23 — 09/12/2026
6 verificações síncronas JS sobre metadados de protocolos e cache; 5 testes reais Node 22.16.0 sobre verificação de backup SQLite sintético. Total 11 novos casos, sem afirmar teste integrado ou restauração real. Protocolo: valida identidade/cronologia, revisão de metadados sem ranking ou inferência de independência; sem comparação preditiva. Cache evita recalcular/reconstruir lista quando entrada serializada permanece idêntica; benchmark pendente. Inventário de dependências e inclusão dos testes Core no npm test/CI, sem lockfile ou auditoria de versões resolvidas. GitHub Actions continua sem homologação; sem deploy ou ordens. Meta 14/12 condicionada à suíte integral e homologação.

## Ciclo 24–28 — 09/12/2026
8 verificações JS isoladas aprovadas (incluindo presença estática de CSS); nenhum teste visual ou execução integral Node neste lote. Auditoria de identidades de amostras, comparador financeiro somente leitura com contractId explícito e fixtures de respostas existentes. Ajustes CSS para telas estreitas. Candidata ainda bloqueada, checklist em docs/V1_CANDIDATE.md. Cinco runs CI recentes concluídos com falha. Não executar ordens, não promover ou contratar. Comparação fora da amostra, independência estatística, histórico oficial e homologação continuam pendentes.

## Ciclo 29–33 — 09/12/2026
70 casos síncronos aprovados em runtime JavaScript isolado: 67 existentes e 3 novos, sem execução Node integral. Relatório docs/V1_REGRESSION_29_33.md explicita adaptação de imports/asserts e cobertura. Tarefa 039 iniciada com auditoria temporal somente leitura; comparação de desempenho fora da amostra não demonstrada. CI run 48376241920 falhou sem steps, log 404; download local por Git bloqueado por DNS. Main preservada, candidata bloqueada, nenhum deploy ou ordem, nenhuma contratação. Meta 14/12 permanece condicionada.

## Ciclo 34–38 — 09/12/2026
Corrigida prontidão durante reconexão (Core, monitor e auditoria). 4 testes Node 22.16.0 e 3 verificações JS isoladas aprovados. Roteiro visual revisto, não executado em navegador. CI e suíte integral pendentes; publicação bloqueada. Evidências em docs/V1_CYCLE_34_38.md. Sem deploy, ordens ou contratação.
