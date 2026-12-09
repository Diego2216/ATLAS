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
| DEMO | Não validado integralmente | Dois testes offline de identificação e URL REAL | Navegador e conexão somente leitura, nenhuma ordem |
| Financeiro | Saldo anteriormente confirmado | Cálculos, fuso, isolamento de armazenamento e divergências testados offline | Comparação com extrato real autorizado; cobertura não verificada |
| Proteções | Não validado integralmente | Auditoria de prontidão, limpeza de senha e sessão, parada local em mock | Navegador, autenticação HTTP e cofre integrado |
| Estabilidade | Não validado integralmente | Gate consistente, regressões de feed e recuperação de sessão | Node integral, CI e navegador |
Não promover a candidata enquanto os portões de regressão e publicação não forem atendidos. Não realizar transações, inclusive DEMO; sem credenciais nos relatórios. Referências de 75%/50% anteriores são estimativas por setor, não um resultado novo.

## Indicadores de acompanhamento — ciclo 3
Manter estimativas anteriores (75% desenvolvimento e 50% validação inicial de setores em ambiente real/anterior), sem misturar com validação offline. Avanço verificável adicional: 15/30 rodadas do plano executadas (50%, não tarefas concluídas); 9 novos casos Paper aprovados e 15 regressões, 24/24 nesta rodada. Não elevar setor inteiro a 100% só por testes de funções. Informar estes percentuais em cada relatório; atualizar somente com evidência correspondente.

## Ciclo 4
20/30 rodadas executadas (66,7%). Desenvolvimento estimado 75%; validação inicial estimada 50% (referência anterior). 17/17 verificações deste ciclo, sem homologação integrada. Comparação de registros locais e referências sintéticas não confirma saldo externo ou cobertura.

## Ciclo 5
25/30 rodadas executadas (83,3%). 75% desenvolvimento estimado e 50% validação inicial estimada, referências históricas. 25 verificações offline aprovadas; não implica validação completa. O progresso em rodadas não equivale a tarefas homologadas.

## Ciclo 6 — revisão de entrega
30/30 rodadas executadas (100% do roteiro, não 100% de desenvolvimento). 75% desenvolvimento estimado e 50% validação inicial histórica. 19 verificações isoladas aprovadas. Painel exclusivo e CSS preparados, mas CI integral e navegador impedem publicação; consultar BETA_FUNCTIONAL_RELEASE.md. Não declarar pronta.

## Ciclo 7
Suíte real parcial SQLite 3/3 em Node 22.16.0; correção de retenção verificada. CI indisponível, navegação local bloqueada, suíte integral pendente. Não alterar as estimativas históricas 75%/50%. Roteiro inicial 30/30. As rodadas 31–35 foram abordadas, com pendências explícitas.

## Ciclo 8
HTTP local 4/4 (módulo e testes com hashes Git conferidos, terminal/cliente sintéticos); WebCrypto 3/3 sobre extrato conferido do cofre 060; SQLite 3/3 repetidos. Não representa autenticação, passkey ou terminal reais; CI e regressão integral pendentes. Estimativas históricas 75%/50% mantidas. 40 rodadas abordadas, roteiro inicial 30/30.

## Ciclo 9
26/26 verificações isoladas aprovadas; relatórios não aceitam datas ou totais inconsistentes, arquivos locais rejeitam metadados inválidos. CI ainda sem etapas e regressão integral/navegador pendentes. 45 rodadas abordadas; plano inicial 30/30; referências 75%/50% mantidas.

## Ciclo 10
2/2 novos testes Node SQLite, verificação estática de referências de interface e empacotamento. 50 rodadas abordadas; 30/30 planejamento inicial; 75%/50% referências históricas. 3/8 portões de entrega atendidos. Próximos avanços dependem de novas evidências de CI, suíte integral e navegador.

## Ciclo 11
Regressão Node 26/26 com seis casos novos, módulo completo do cofre testado e cliente de sessão com mocks. Painel distingue 55 rodadas abordadas e 30/30 roteiro inicial. 75%/50% históricos mantidos; 3/8 portões. Sem homologação de navegador ou integração real.

## Checkpoint operacional — 09/12/2026 (após rodada 60)
Evidência do operador na versão publicada 0.6.3 em outro computador: acesso, Deriv ON, feed público, Core 7/7 (483 ticks e zero descontinuidades na consulta anterior), GitHub Issue privada #10 confirmada por leitura (atualizada 19:17:23 BRT). JSON Paper conferido: 50 amostras, 34 WIN, 16 LOSS, 50/50 classificações corretas, 49 intervalos de epoch de 2s, zero epochs duplicados, coleta encerrada. JSON DEMO do operador: um contrato virtual, ciclo de cinco eventos, perda virtual USD 0,35, nenhuma ordem realizada pelo assistente. Indicadores, Paper e DEMO passam a ter evidência inicial; financeiro mantém confirmação parcial anterior, sem conciliação integral. Pela convenção já registrada (100 por setor com confirmação inicial, 50 nos demais), índice estimado 90% e validação inicial 80% (8/10); sete setores com confirmação funcional na sessão, financeiro parcial. Referência anterior 75%/50% preservada como histórico. Não é percentual de implementação medida nem homologação da candidata. Proteções e estabilidade permanecem parciais. Portões da candidata 3/8, roteiro 30/30, 60 rodadas abordadas. Pendências: CI, regressão integral, interface e integrações da candidata, autorização de deploy; histórico sem metadados completos e UX de limites. Sem nova execução financeira, deploy ou expansão de escopo.

## Checkpoint — regressão integral local aprovada (09/12/2026)
Operador executou `npm test` no Windows após atualizar tests/beta-login060.test.mjs conforme commit 4784bc7fc480f5c255800de27a8dcd69464e5857. Primeiro relatório: 158/159; falha na referência antiga do validador 060. Segundo relatório fornecido pelo operador: 159 testes, 159 aprovados, 0 falhas, 0 cancelados, 0 ignorados, 0 todo, duração 6653,146 ms. Comando: node --experimental-sqlite --test tests/*.test.mjs core/tests/*.test.mjs. Evidência declarada pelo operador, sem hash integral do checkout ou execução independente nesta etapa. Regressão integral local: atendida para a cópia testada. GitHub Actions permanece bloqueado por faturamento; não houve execução de CI verde. Alternativa de custo zero: regressão local documentada, sem remover controles de segurança. Dos 8 portões originais, 4 atendidos, 4 pendentes (CI, navegador, integrações da candidata somente leitura e autorização/configuração de deploy). Estimativas funcionais 90%/80% mantidas, distintas dos 100% de aprovação dos testes. Nenhuma operação financeira, deploy ou mudança funcional neste checkpoint; V1.0 permanece pausada.

## Ciclo 13 — checkpoint 09/12/2026 (rodadas 61–65)
Prioridade redirecionada para homologação local sem custo: commits 6f8f78b, 0422975 e 52df7b4 implementam origem local explícita, launcher loopback com senha temporária e dois testes de isolamento. Capturas do operador confirmam 161/161 testes, zero falhas/cancelados/ignorados/todo, 5862,6226 ms; servidor 127.0.0.1:8765 iniciado e terminal autenticado com interface do cofre aberta. Sem conferência independente de hash integral. DERIV/GITHUB/CORE OFF esperados pela política local sem conexões externas. Nenhuma credencial ou senha temporária registrada. Proteções passam a ter evidência inicial combinando bloqueio de configuração inválida observado na Beta publicada, login local e regressão da candidata; estabilidade ainda parcial. Convenção histórica: 95% índice estimado, 90% confirmação inicial (9/10), 100% regressão da cópia testada, 4/8 portões originais. Não equivale à conclusão de implementação ou homologação integrada. Restam navegação desktop/mobile, F5/logout, integração somente leitura da candidata e autorização/configuração de publicação; CI bloqueado por faturamento, alternativa local documentada. Pendências de histórico e UX de limites não corrigidas neste ciclo. Nenhuma ordem, deploy ou custo adicional. V1.0 pausada.

## Checkpoint — 09/12/2026, 19:51 BRT (após rodada 75)
Relatório local do operador: 164/164 testes aprovados, 37 arquivos de teste, zero falhas/cancelados/ignorados/todo, código de saída 0, duração 10439,6234 ms, Node v26.15.0 informado, inventário inalterado durante execução. Comparação do inventário com árvore Git da revisão 3cc005bad958045a018beda398868679429bcfe1: 112 entradas únicas, 7413 bytes da lista canônica, FNV-1a 64 coincidente 0bff8f925ef06b8d; inclui core/Dockerfile. Contagem anterior 111 excluía inadvertidamente Dockerfile por filtro incorreto. Comparação agregada de caminhos e hashes Git blob reportados, não execução independente nem atestado criptográfico do ambiente. Escopo: código/configuração/testes abrangidos pelo executor, não todos os arquivos do repo. Os três novos testes de histórico e interface foram aprovados. Não há CI verde: conta bloqueada por faturamento. Mantidos índices 95%/90% e 4/8 portões originais, regressão local 100%. Restam confirmação visual da revisão atual, inclusive mobile, sessão e integrações somente leitura da candidata, conciliação e autorização de publicação; checklist anterior não equivale à confirmação independente. Sem deploy, ordens ou custo adicional; V1 pausada.
