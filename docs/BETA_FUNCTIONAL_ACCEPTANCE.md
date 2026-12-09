# ATLAS Beta funcional — matriz de aceitação inicial
Escopo reduzido, sem prazo fixo, sem ampliação de funcionalidades. Validação inicial anterior significa evidência de um ponto do setor, não aceitação completa. Não recalcular percentuais como se testes isolados comprovassem setores inteiros.
| Setor | Evidência anterior | Evidência da candidata | Pendência |
|---|---|---|---|
| Login | Login e F5 confirmados anteriormente | Código publicado preservado | Sessão e navegador na candidata |
| Deriv | Reconexão anteriormente confirmada | Mocks de feed público | Conexão de leitura autenticada quando acessível |
| GitHub | Relatórios privados anteriores | Sanitização offline, 3 regressões | Sincronização real autorizada |
| Feed | Sete mercados em leitura anterior | Watchdog 8/8 mocks; gate Core | Atualização integrada dos sete mercados |
| Indicadores | Não validado integralmente | Normalizador de prontidão e contadores descritivos testados | Gráficos e atualização visual |
| Paper | Não validado integralmente | Validação inicial offline: início/fim, classificação, contadores, arquivo, integridade; 24 casos síncronos aprovados | Navegador, persistência real e regressão integrada |
| DEMO | Não validado integralmente | Sem alteração de execução | Fixtures offline existentes, nenhuma ordem |
| Financeiro | Saldo anteriormente confirmado | Sem alteração nesta rodada | Reconciliação somente leitura e cálculos |
| Proteções | Não validado integralmente | Auditoria de prontidão, dados incoerentes | Segurança de sessão e parada em mock |
| Estabilidade | Não validado integralmente | Gate consistente, 10 verificações JS | Node integral, CI e navegador |
Não promover a candidata enquanto os portões de regressão e publicação não forem atendidos. Não realizar transações, inclusive DEMO; sem credenciais nos relatórios. Referências de 75%/50% anteriores são estimativas por setor, não um resultado novo.

## Indicadores de acompanhamento — ciclo 3
Manter estimativas anteriores (75% desenvolvimento e 50% validação inicial de setores em ambiente real/anterior), sem misturar com validação offline. Avanço verificável adicional: 15/30 rodadas do plano executadas (50%, não tarefas concluídas); 9 novos casos Paper aprovados e 15 regressões, 24/24 nesta rodada. Não elevar setor inteiro a 100% só por testes de funções. Informar estes percentuais em cada relatório; atualizar somente com evidência correspondente.
