# ATLAS FAST TRACK — lote 15: diagnóstico de CI e validações reproduzíveis
11/12/2026. Branch atlas/interface-next. Base c45b4036072068587fa0ec79e7326e50b6373387 confirmada idêntica no início. Sem deploy, acesso financeiro, retomada de coleta ou configuração de produção.

## Diagnóstico
Consulta somente leitura ao GitHub Actions:
- Run 48834702053 (lote 13), job 150158178532: failure.
- Run 48836472342 (lote 14), job 150164488861: failure.
- Ambos retornaram lista de etapas vazia e logs 404 BlobNotFound. O segundo também não apresentou artefatos.
- Não foi possível localizar o arquivo do workflow por seis caminhos usuais nem por pesquisa de commits com a palavra workflow. Não se conclui que ele inexista.
- Não há evidência suficiente para atribuir a falha a um teste, ao runner, à cobrança ou ao código. Nenhum rerun manual ou alteração em workflow. Não reduzir cobertura para obter aprovação artificial.

## Evidência local
Node v22.16.0; reunidos oito arquivos existentes dos lotes 13 e 14 em /tmp/atlas-fast15. Os oito hashes Git conferem com os registros originais. Comando node --test core/tests/*.test.mjs nessa cópia parcial: 10/10 aprovados (cinco casos de staging e cinco de controle de critérios), zero falhas, duração 370,647118 ms. Todos são regressões reexecutadas, nenhum teste novo. node scripts/smoke-candidate.mjs: exit 1, 0/21 arquivos de runtime disponíveis nessa cópia, bloqueado antes de iniciar o Core. node scripts/check-candidate-gates.mjs: exit 1, 1/12 critérios verificados, 11 pendentes, automaticPromotion=false. Docker/Podman indisponíveis; github.com não resolveu por consulta local. Sem homologação de runtime.

## Alteração
fc6f31f65158cd94f4dfa053eb2781dd4185f08a: atualiza evidência das pendências local_manifest e core_regression em core/candidate-gates.json, sem alterar suas marcas nem liberar promoção. Blob 82ae42f69e9e4647d770650d821313759e3b25ac.

## Desbloqueio necessário
Usar checkout completo e autorizado da branch candidata em ambiente com Node 22 e acesso local aos arquivos. Sem modificar a versão publicada, executar:
```sh
node scripts/verify-candidate.mjs
node scripts/smoke-candidate.mjs
node --test core/tests/candidate-gates.test.mjs core/tests/candidate-stage.test.mjs
```
Exigir manifesto 21/21 e resultado real das três suítes de smoke antes de registrar qualquer avanço de runtime. Inspecionar, no GitHub, a falha do job https://github.com/Diego2216/ATLAS/actions/runs/48836472342 e fornecer a mensagem de erro caso os logs sejam exibidos em ambiente autorizado. Não publicar, não reativar coleta, não executar módulos financeiros. Sem novas evidências de execução, repetir documentação não resolve o bloqueio.
Estado: 42/50 rodadas trabalhadas, 22/50 encerradas; mantido checkpoint. Nenhum novo caso homologado integralmente.
