# ATLAS FAST TRACK — lote 28: regressão da revisão corrigida
11/12/2026 (Brasília). Base 25258be50da65d8c68cc358f350b87f4398992a8 confirmada idêntica. Branch atlas/interface-next. Nenhuma publicação, mudança de produção, retomada de coleta ou acesso financeiro.

## Evidência desta execução
Node v22.16.0. A cópia temporária anterior não estava disponível. Reconstrução parcial em /tmp/atlas-fast28 com os bytes do módulo mobile-status.mjs corrigido, cinco suítes Mobile, dois scripts de controle de aprovação, manifesto, registro de critérios e duas suítes de aprovação. Os 12 hashes Git blob locais coincidem com os registros remotos. Verificação adicional via Contents API da revisão-base: 21/21 identificadores do manifesto coincidem; inventário atualizado de 58 arquivos core/tests e 38 tests, total 96.

Execução inicial das cinco suítes Mobile: 52/52 aprovados. Execução final conjunta node --test core/tests/*.test.mjs: 61/61 aprovados em sete arquivos, zero falhas, cancelamentos, ignorados ou todo, duração 220.270075 ms. São regressões reexecutadas, não testes novos. Não somar os 52 da execução inicial.

| Suíte | Casos aprovados | Git blob |
|---|---:|---|
| mobile-status.test.mjs | 11 | 5fedafc88f08904f6b02716ad4003af733b82eb1 |
| mobile-freshness-consistency.test.mjs | 6 | fd0dff72608f4ff20e62a40662dbad829719668a |
| mobile-coverage.test.mjs | 12 | c4d8d1fd99c95aa2db7f5b5ddfd318a037605c85 |
| mobile-alerts.test.mjs | 13 | 5d847957f94342bca8b4790b266da4739b581e7a |
| mobile-notices.test.mjs | 10 | 3c4ad310f2ee68e8736fe9d72f14cfef42e6616d |
| candidate-gates.test.mjs | 5 | 5a827b3703f200b297e3e8c20b205cc05d8dcf43 |
| candidate-release-binding.test.mjs | 4 | a718160971fb90c5c9b257e817dd520057dcea9a |

Módulo corrigido: 61263e7e183732408f8be0dee3b9736b4611e9a2. Manifesto: e8422a479cd1569cb67bdb2de50aa6b90436a4a5. Registro: 482f1716a70860569f0dc441364a221eae3ef27b. Scripts verify-candidate.mjs: 9665d8609737c919009714ba99b071cc397d646f; check-candidate-gates.mjs: 09d3692a1a9ffe9171b673fe20a058516dd626d0.

CLI node scripts/check-candidate-gates.mjs: código 1 esperado, localMatched=1, localTotal=21, localVerified=false, reviewPrerequisitesMet=false, automaticPromotion=false, 1/12 marcas verificadas. Não houve smoke do processo Core nem validação do pacote completo. Não se confundem os 21/21 identificadores consultados no GitHub com os bytes efetivamente presentes no container.

## Próxima ação
O bloqueio é o checkout integral disponível para execução: cópias temporárias de sessões anteriores não são persistentes. Em ambiente autorizado com checkout completo e Node 22, executar node scripts/verify-candidate.mjs e node scripts/smoke-candidate.mjs, seguidos dos testes técnicos previamente revisados. Não executar indiscriminadamente npm test sobre suítes legadas. Docker/Podman indisponíveis no ambiente local. Sem novo diagnóstico da falha do CI. Nenhuma alteração em runtime, manifesto ou marcas de aprovação. Mantidos 42/50 rodadas trabalhadas, 22/50 encerradas historicamente e 1/12 critérios da nova revisão. Não declarar homologação integral com base nesta regressão parcial.
