# ATLAS V1.0 — backlog congelado (120 tarefas)

Escopo técnico DEMO, sem transações financeiras durante desenvolvimento. Simulações locais e mocks somente. Estados: `V` = evidência inicial de validação, ainda sujeito à regressão; `P` = implementação parcial ou não homologada; `A` = a fazer. Somente V conta como validado nesta matriz, não como homologação final. Atualizar evidência por tarefa, SHA, resultado de teste e data. Proibido ampliar escopo, habilitar REAL, contratar serviços pagos ou expor segredos. Render Free não garante persistência ou 24/7.

## 1. Autenticação e segurança

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 001 | Aprimorar login privado | V | Login privado utilizado em 09/12; capturas do operador e checkpoint 0.6.0. |
| 002 | Validar expiração de sessão | P | Teste offline de expiração aprovado; retorno à aba em navegador pendente. |
| 003 | Automatizar desbloqueio do cofre | V | Operador confirmou recuperação local após F5 em 09/12. |
| 004 | Eliminar pop-ups desnecessários | P | Revisar código existente e comprovar critérios de aceitação. |
| 005 | Validar reconexão Deriv | V | DERIV ON após novo login; operador confirmou. |
| 006 | Validar reconexão GitHub | V | GITHUB ON após F5; Issues privadas #6–#8. |
| 007 | Implementar alertas de credenciais expiradas | P | Revisar código existente e comprovar critérios de aceitação. |
| 008 | Proteger rotas privadas | P | Teste offline de acesso anônimo negado aprovado; navegador pendente. |
| 009 | Revisar permissões | P | Revisar código existente e comprovar critérios de aceitação. |
| 010 | Validar encerramento seguro da sessão | P | Revogação, renovação e origem de logout testadas localmente; navegador pendente. |

## 2. Infraestrutura

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 011 | Consolidar ATLAS Core | P | Prontidão exige feed live e sete mercados válidos; quatro testes Node aprovados, integração pendente. |
| 012 | Validar comunicação frontend/backend | V | Core 7/7 e 1036 ticks na consulta do operador. |
| 013 | Monitorar disponibilidade | P | Indicadores Core/diagnóstico corrigidos para downgrade de leitura em reconexão; três casos JS aprovados. |
| 014 | Monitorar consumo de recursos | P | Telemetria privada de RAM, uptime e SQLite preparada; funções testadas em JS isolado, integração Node pendente. |
| 015 | Otimizar armazenamento | P | Contadores incrementais em branch de estabilização; 4 testes locais aprovados; deploy/regressão pendentes. |
| 016 | Implementar política de retenção | P | Limpeza atualiza resumo e último tick; teste offline aprovado; regressão pendente. |
| 017 | Preparar backup automático | P | Backup sintético SQLite testado localmente; agendamento e persistência reais pendentes. |
| 018 | Preparar restauração | P | Verificador de manifesto e leitura de cópia testados em Node; restauração de volume real pendente. |
| 019 | Preparar rollback de versões | P | Revisar código existente e comprovar critérios de aceitação. |
| 020 | Documentar limites do Render Free | P | Revisar código existente e comprovar critérios de aceitação. |

## 3. Feed de mercados

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 021 | Validar Volatility 100 | P | Revisar código existente e comprovar critérios de aceitação. |
| 022 | Validar Volatility 75 | P | Revisar código existente e comprovar critérios de aceitação. |
| 023 | Validar Volatility 50 | P | Revisar código existente e comprovar critérios de aceitação. |
| 024 | Validar Volatility 25 | P | Revisar código existente e comprovar critérios de aceitação. |
| 025 | Validar Volatility 10 | P | Revisar código existente e comprovar critérios de aceitação. |
| 026 | Validar Bear Market | P | Revisar código existente e comprovar critérios de aceitação. |
| 027 | Validar Bull Market | P | Revisar código existente e comprovar critérios de aceitação. |
| 028 | Detectar ticks duplicados | P | Revisar código existente e comprovar critérios de aceitação. |
| 029 | Detectar lacunas | P | Paper rejeita lacunas e atrasos internamente; integração real pendente. |
| 030 | Validar reconexão e integridade | P | Watchdog por mercado, catálogo completo e seis testes simulados aprovados; integração real pendente. |

## 4. ATLAS Intelligence

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 031 | Analisar frequência dos dígitos | P | Contagem descritiva de dígitos e amostra vazia verificadas. |
| 032 | Analisar distribuição estatística | P | Revisar código existente e comprovar critérios de aceitação. |
| 033 | Analisar sequências históricas | P | Sequências não atravessam sessões, gerações ou lacunas; validação descritiva offline. |
| 034 | Medir desvios da referência teórica | P | Revisar código existente e comprovar critérios de aceitação. |
| 035 | Calcular intervalos de confiança | P | IC nominal identificado; independência não comprovada; sem conclusões em amostras incompletas. |
| 036 | Avaliar independência das amostras | P | Auditoria de sobreposição de identidades observadas implementada; independência estatística não demonstrada. |
| 037 | Identificar vieses de seleção | P | Revisar código existente e comprovar critérios de aceitação. |
| 038 | Validar hipóteses prospectivas | P | Revisar código existente e comprovar critérios de aceitação. |
| 039 | Comparar resultados fora da amostra | P | Partição cronológica e qualidade de identidades implementadas; avaliação fora da amostra ainda não estabelecida. |
| 040 | Documentar evidências e limitações | P | Hipóteses e limites de evidência explicitados no relatório. |

## 5. Pesquisa Paper

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 041 | Validar OVER | P | Revisar código existente e comprovar critérios de aceitação. |
| 042 | Validar UNDER | P | Revisar código existente e comprovar critérios de aceitação. |
| 043 | Validar MATCH | P | Revisar código existente e comprovar critérios de aceitação. |
| 044 | Validar DIFFER | P | Revisar código existente e comprovar critérios de aceitação. |
| 045 | Consolidar amostras por mercado | P | Revisar código existente e comprovar critérios de aceitação. |
| 046 | Separar amostras manuais e automáticas | P | Revisar código existente e comprovar critérios de aceitação. |
| 047 | Validar classificação WIN/LOSS | P | Validação descritiva de classificação e exclusão manual testadas com fixtures. |
| 048 | Registrar contexto da pesquisa | P | Contextos e gerações inválidos rejeitados; teste offline. |
| 049 | Implementar comparação de protocolos | P | Revisão de metadados de protocolos implementada e testada; comparação de resultados e UI pendentes. |
| 050 | Consolidar histórico de simulações | P | Arquivo local valida identidade e limite; gravação restaurada após remoção. |

## 6. Motor operacional DEMO

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 051 | Revisar máquina de estados | P | Revisar código existente e comprovar critérios de aceitação. |
| 052 | Validar contratos permitidos | P | Validação de parâmetros existentes testada sem ordens. |
| 053 | Validar preço oficial | P | Revisar código existente e comprovar critérios de aceitação. |
| 054 | Validar confirmação de compra | P | Revisar código existente e comprovar critérios de aceitação. |
| 055 | Validar liquidação | P | Respostas simuladas de liquidação incompatível testadas; confirmação real pendente. |
| 056 | Impedir compras duplicadas | P | Revisar código existente e comprovar critérios de aceitação. |
| 057 | Tratar solicitações expiradas | P | Revisar código existente e comprovar critérios de aceitação. |
| 058 | Implementar parada segura | P | Revisar código existente e comprovar critérios de aceitação. |
| 059 | Simular falhas de comunicação | P | Fixtures de erros de liquidação e interrupção Paper; integração completa pendente. |
| 060 | Preparar arquitetura de execução supervisionada | P | Revisar código existente e comprovar critérios de aceitação. |

## 7. Gerenciamento de risco

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 061 | Validar limites por contrato | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 062 | Validar limite por sessão | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 063 | Validar limite diário | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 064 | Validar limite semanal | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 065 | Validar limite mensal | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 066 | Validar drawdown | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 067 | Bloquear exposição excessiva | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 068 | Bloquear operações simultâneas | P | Revisar código existente e comprovar critérios de aceitação. |
| 069 | Validar botão de emergência | P | Revisar código existente e comprovar critérios de aceitação. |
| 070 | Simular cenários críticos de perda | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |

## 8. Financeiro e reconciliação

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 071 | Validar consulta de saldo DEMO | V | Saldo DEMO exibido e validado pelo operador em 09/12. |
| 072 | Validar histórico oficial | P | Revisar código existente e comprovar critérios de aceitação. |
| 073 | Calcular resultado diário | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 074 | Calcular resultado semanal | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 075 | Calcular resultado mensal | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 076 | Calcular ROI | P | Revisar código existente e comprovar critérios de aceitação. |
| 077 | Calcular profit factor | P | Revisar código existente e comprovar critérios de aceitação. |
| 078 | Calcular drawdown | P | Testes offline de integridade/limites existentes aprovados em ledger-integrity.test.mjs; integração pendente. |
| 079 | Reconciliar contratos pendentes conhecidos | P | Idempotência do livro e rejeição de divergência testadas; reconciliação oficial pendente. |
| 080 | Separar resultados ATLAS de operações externas | P | Isolamento de contas DEMO testado localmente; histórico externo ainda não reconciliado. |

## 9. Auditoria automática

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 081 | Validar relatórios GitHub | V | Issues privadas #5–#8 recebidas. |
| 082 | Priorizar sessão atual | P | Revisar código existente e comprovar critérios de aceitação. |
| 083 | Sincronizar sessões anteriores | P | Revisar código existente e comprovar critérios de aceitação. |
| 084 | Registrar eventos de segurança | P | Revisar código existente e comprovar critérios de aceitação. |
| 085 | Registrar falhas de conexão | P | Revisar código existente e comprovar critérios de aceitação. |
| 086 | Registrar interrupções | P | Revisar código existente e comprovar critérios de aceitação. |
| 087 | Identificar divergências financeiras | P | Comparador somente leitura de contrato explícito e valores em centavos testado com fixtures; histórico oficial pendente. |
| 088 | Registrar métricas Core | P | Auditoria não sinaliza pronto em retry; teste isolado aprovado. |
| 089 | Proteger dados sensíveis | P | Destino privado e seis relatórios consultados, sem padrões pesquisados de segredos; auditoria abrangente pendente. |
| 090 | Consolidar relatórios técnicos | P | Seis relatórios privados consultados; sem diagnóstico atual da 0.6.3. |

## 10. Interface definitiva

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 091 | Consolidar menu Operação | P | Revisar código existente e comprovar critérios de aceitação. |
| 092 | Consolidar menu Analítico | P | Revisar código existente e comprovar critérios de aceitação. |
| 093 | Otimizar cabeçalho | P | Revisar código existente e comprovar critérios de aceitação. |
| 094 | Padronizar indicadores | P | Revisar código existente e comprovar critérios de aceitação. |
| 095 | Melhorar experiência de login | P | Revisar código existente e comprovar critérios de aceitação. |
| 096 | Organizar informações financeiras | P | Revisar código existente e comprovar critérios de aceitação. |
| 097 | Melhorar apresentação estatística | P | Revisar código existente e comprovar critérios de aceitação. |
| 098 | Otimizar desempenho visual | P | Cache de consolidação e supressão de reconstrução DOM quando dados não mudam; benchmark/navegador pendentes. |
| 099 | Validar responsividade | P | Ajustes CSS responsivos e teste estático; navegador/zoom ainda não validados. |
| 100 | Padronizar mensagens de erro | P | Revisar código existente e comprovar critérios de aceitação. |

## 11. Testes automatizados

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 101 | Diagnosticar falhas GitHub Actions | P | Run 48376241920, job 148561624101, steps nulos e log 404 BlobNotFound; causa não comprovada. |
| 102 | Corrigir pipeline de testes | P | CI continua falhando; inclusão de Core no npm test ainda sem execução verde. |
| 103 | Validar funções estatísticas | P | 14 regressões de protocolos/qualidade e 3 novos casos cronológicos em JavaScript isolado aprovados. |
| 104 | Validar cálculos financeiros | P | 18 testes de lotes anteriores repetidos, cinco novos de armazenamento aprovados; integração pendente. |
| 105 | Validar integridade dos dados | P | Amostras não numéricas e início ambíguo excluídos da avaliação; teste offline. |
| 106 | Simular respostas da Deriv | P | Fixtures de contas, histórico e liquidação testadas em JS isolado; transporte WebSocket integral pendente. |
| 107 | Simular interrupções de rede | P | tests/feed-watchdog.test.mjs: seis casos locais aprovados; regressão completa pendente. |
| 108 | Simular falhas de autenticação | P | Cinco testes HTTP locais adicionais aprovados, fonte login.mjs com hash conferido. |
| 109 | Testar proteções operacionais | P | Proteções Paper e validações DEMO testadas isoladamente; máquina de estados integral pendente. |
| 110 | Preparar testes de regressão | P | Quatro casos Node locais adicionais e três verificações JS aprovados; suíte integral pendente. |

## 12. Entrega V1.0

| ID | Tarefa | Estado | Evidência / próxima verificação |
|---|---|---|---|
| 111 | Consolidar documentação técnica | P | Revisar código existente e comprovar critérios de aceitação. |
| 112 | Documentar arquitetura | P | Revisar código existente e comprovar critérios de aceitação. |
| 113 | Documentar configuração | P | Revisar código existente e comprovar critérios de aceitação. |
| 114 | Documentar regras de segurança | P | Revisar código existente e comprovar critérios de aceitação. |
| 115 | Revisar dependências | P | Inventário estático em docs/V1_DEPENDENCIES.md; lockfile e auditoria de versões resolvidas pendentes. |
| 116 | Preparar versão candidata | P | Candidata bloqueada; revisão de prontidão em docs/V1_CYCLE_34_38.md. |
| 117 | Preparar critérios de aceitação | P | Critérios de aceitação em docs/V1_ACCEPTANCE.md preparados; execução pendente. |
| 118 | Preparar roteiro de homologação | P | Roteiro de publicação e homologação preparado; execução pendente. |
| 119 | Documentar recuperação de falhas | P | Procedimento de recuperação documentado; teste de rollback pendente. |
| 120 | Registrar limitações e requisitos para eventual avaliação REAL | P | Revisar código existente e comprovar critérios de aceitação. |

## Critérios de entrega
- Regressões offline, integridade e segurança verificadas; CI demonstravelmente aprovado ou bloqueio registrado.
- Nenhuma credencial em logs, código ou relatórios.
- Sem transações nesta fase, REAL bloqueada; homologação manual DEMO separada.
- Armazenamento descartável explicitamente identificado e limites de infraestrutura documentados.
- Versão candidata e roteiro de aceitação entregues, sem afirmar rentabilidade.
