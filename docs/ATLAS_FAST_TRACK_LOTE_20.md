# ATLAS FAST TRACK — lote 20: regressões adicionais de segurança
11/12/2026. Branch atlas/interface-next. Base f8a2bbde2ccb8accb81fe483d521c87f62df9988 confirmada idêntica. Sem deploy, acesso financeiro, retomada de coleta ou alteração da configuração de produção.

## Evidência executada
Node v22.16.0, /tmp/atlas-fast20, cópia da versão local do lote 19. Manifesto: 21/21 arquivos coincidentes, verified=true, exit 0. Três suítes reconstruídas diretamente das leituras do GitHub, com hashes Git blob locais coincidentes:
- mobile-query-security.test.mjs e2a5feb019c2a8c3224e7aeccfbc709db264c400
- mobile-query-http.test.mjs 805688a31e1f991adab4f2f4839e8f3a31443e80
- mobile-stop-integration.test.mjs 4d611696369189a0c7e938c145ad3a521666bd4b
Execução selecionada: 5/5 aprovados, zero falhas, 1203,434506 ms.

## Entrega
2ff7cb1bdf1a48fcd3e58366e8e5fe2b09179a85: core/tests/candidate-auth-limits.test.mjs, blob ae7d80f67094ee66d5a1381cc6eeea61d905a77c, idêntico ao arquivo local. Dois novos testes HTTP em loopback, usando scrypt com credenciais de fixture e relógio injetado, verificam limitação e expiração das tentativas, rejeição de origem externa, ausência de cookie em login recusado, limite de sessões, unicidade de tokens, revogação da sessão mais antiga e expiração. Execução individual 2/2, zero falhas, 4069,949487 ms. Não é teste de ataque externo, auditoria integral ou navegação real.

## Regressão conjunta
Comando node --experimental-sqlite --test core/tests/*.test.mjs na cópia local: 72/72 aprovados, zero falhas, cancelamentos, ignorados ou todo, duração 12585,593373 ms, 17 arquivos de teste. São os 13 arquivos do lote 19, os três recuperados e o novo arquivo; 70 casos reexecutados e dois novos. Contabilizar apenas a execução final, não somar as intermediárias. Os testes utilizam dados artificiais, HTTP local, SQLite temporário; a coleta permanece pausada.
48290a4af09d94caa2c8e120ce04f8bdadd8c0cf: atualiza evidência core_regression no registro de critérios (blob 1beda373b0caa38a52fa25688d38ccf8a3bf3639); conferência semântica no GitHub. A cópia local do registro usada na suíte ainda era a revisão do lote 18, com as mesmas marcas 3/12; apenas texto de evidência foi alterado nos lotes 19–20.

## Limites
Não foi possível enumerar todas as suítes da branch. Mantidas 3/12 marcas de aprovação da candidata, 42/50 rodadas trabalhadas e 22/50 encerradas, sem reclassificação sem evidência individual. Docker ausente; falha histórica do CI ainda sem causa confirmada. Cookies conferidos por HTTP local, não TLS ou navegador real. Nenhum deploy. Próximo lote: ciclo de sessão Mobile com testes de estado cliente, mantendo pendente a homologação visual.
