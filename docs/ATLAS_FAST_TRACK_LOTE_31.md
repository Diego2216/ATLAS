# ATLAS FAST TRACK — lote 31: sessão Mobile e service worker
12/12/2026. Base 017eddbccc83bd1dfcd2027f3d5191ee5ce5a025 confirmada idêntica. Branch atlas/interface-next. Nenhum deploy, alteração da produção, acesso financeiro ou retomada da coleta.

## Evidência executada
Node v22.16.0 em /tmp/atlas-fast31, cópia do lote 30. Manifesto local 21/21 coincidente, verified=true. Recuperadas três suítes do GitHub, conferidas com git hash-object:
- mobile-session-lifecycle.test.mjs, 9eab45c1522264b55176e09487e19a41c61a829a, quatro casos.
- mobile-query-catalog.test.mjs, 23410accd2fdc690fa7e3d641de36e01c3a8fd18, onze casos.
- candidate-mobile-observation.test.mjs, a30c982523105c780fc1bae94c4a7cc06f34f37d, quatro casos.
Execução focada: 19/19 aprovados.
Novo mobile-worker-network-only.test.mjs: quatro casos aprovados em VM Node, exercitando instalação, ativação, preservação da requisição, cache no-store, escopo de interceptação e falha offline sem fallback. O fetch é simulado; nenhuma solicitação externa ou operação financeira.
Regressão conjunta node --experimental-sqlite --test core/tests/*.test.mjs: 92/92 aprovados em 16 arquivos locais, zero falhas, cancelamentos, ignorados ou todo, duração 11156.437175 ms. Inclui 69 regressões do lote 30, 19 casos existentes recuperados e quatro novos casos. Contabilizar somente 92 verificações da execução final.

## Commits
be21e8427c280eff69347bcb8217840cc138dea7: nova suíte do worker, blob 90751fd98cf7da2741e7aec28b1bb07b5de723ea, igual ao arquivo local testado.
a6bcb90d0ea3b85ae2789d95d36af37cb444bf83: atualização de evidências no registro de critérios, blob 152ac551c64a18cd7d03bf7c4177a0fe6d721000. Nenhuma nova marca de aprovação. Runtime e manifesto inalterados.

## Limitações e próxima prioridade
Os testes de interface usam DOM, temporizadores, eventos e fetch simulados. Não comprovam renderização real, instalação iOS, comportamento do cache do navegador ou cookies em TLS público. O bloqueio de navegador anterior não foi contornado; não houve nova tentativa de navegação. Browser_mobile permanece pendente. Docker, CI, hospedagem, volume persistente, estabilidade e auditoria final ainda pendentes. Mantidos 3/12 critérios verificados e classificações históricas 42/50 rodadas trabalhadas, 22/50 encerradas. Próxima etapa: consolidar roteiro de homologação visual e infraestrutura autorizada, mantendo a produção preservada. Não confundir mockup com interface implementada.
