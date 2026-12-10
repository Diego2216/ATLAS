# ATLAS Resilient — rodada 017: classificação global de estados
10/12/2026. Branch atlas/interface-next. RC10 publicado e candidato congelado preservados. Sem deploy, conexão externa, ordem, credencial ou contratação.

## Entrega
core/autonomous-state.mjs (0198b66ec281c80dbca8c0d402cead32bc3ee889): deriva estado global a partir de inspectRuntime e projeções internas de controles e contagem de pendências. Saída versionada atlas.resilient.state.v1, checkedAt, estado, motivo fixo, publicFeedReady, syncState, contingencyState, serviços, execution disabled e canExecute false.
Precedência adotada: falha essencial ou observação não confirmada -> INOPERAVEL; controles inválidos, emergência e pendência/contagem desconhecida -> BLOQUEADO; pausa explícita -> PAUSADO; storage/coletor não confirmados ou coleta parada -> INOPERAVEL; retry público observado -> RECUPERANDO; feed aguardando -> INOPERAVEL; feed público pronto -> BLOQUEADO (execução DEMO desabilitada). Falhas essenciais têm precedência de apresentação sobre pausa/emergência, sem alterar os controles persistidos. Não usa estado global como autorização, não emite comandos. Contingência e sincronização permanecem UNKNOWN; ATIVO, ATIVO EM CONTINGÊNCIA e DEGRADADO dependem de evidências e componentes futuros. Sem falso ATIVO mesmo que campos extras aleguem autorização.
core/tests/autonomous-state.test.mjs (f4600098849789f6763937d8132d3d1f80c86458).

## Evidência
Node v22.16.0, node --test core/tests/*.test.mjs em /tmp/atlas-r017 contendo exclusivamente as duas suítes abaixo: 15/15 aprovados, 0 falhas, 0 cancelados, 0 ignorados. 8 novos testes de classificação e 7 regressões do monitor 016. Fixtures offline, sem rede, processo permanente ou SQLite. Os mesmos 15 casos foram previamente reproduzidos em runtime JS isolado e não são somados duas vezes. 4/4 hashes Git blob SHA-1 locais coincidem com os arquivos recuperados da revisão f4600098849789f6763937d8132d3d1f80c86458:
- core/autonomous-monitor.mjs fac7d808bc2907d11a8fd89830c72ad0b74db810
- core/autonomous-state.mjs b3c67b933a324d94c9ae883fd06cbb9826e4d345
- core/tests/autonomous-monitor.test.mjs 29434b5e794a698f23fb2037def213e691f05823
- core/tests/autonomous-state.test.mjs 0ff318cb59955c9730ab8a58af87af304bf570ad
Testes cobrem feed pronto sem autorização, pausa, precedência emergência/pendências, controles desconhecidos, recência inválida, falhas essenciais, recuperação observada e ausência de alegações de contingência/sincronização. Não é suíte integral.

## Limitações
Função isolada, sem integração em runtime, endpoint, painel ou histórico. Snapshot precisa vir de fonte interna confiável; classificação não comprova liveness, exclusividade, autenticação, durabilidade ou recuperação efetiva. O estado RECUPERANDO refere-se apenas a retry público informado; não indica reinício de motor ou retomada financeira. Estado global é projeção da versão public_only, não máquina de estados completa da arquitetura-alvo. Futuras etapas devem confirmar serviços secundários, fila, execução DEMO, autorização e recuperação antes de habilitar estados ainda não demonstráveis. Nenhum efeito sobre RC10.

## Estado
17/50 trabalhadas (34% por contagem); 11/50 encerradas no escopo técnico/documental (001,006–011,013–014,016–017 =22%). 002–005,012,015 aguardam validação. Resilient: 2/15 (13,3%). Próxima 018: watchdog independente, com observação somente leitura, limites de recência, sem recuperação financeira nem reinicialização automática nesta etapa. Nenhum gasto adicional.
