# ATLAS FAST TRACK 34 — ATLAS CI independente
12/12/2026. Base 988a69f1cbadd4442c9e22475caeb500f49333a5 confirmada idêntica. Branch atlas/interface-next. Prioridade alterada de estabilidade para executor independente conforme direção aprovada pelo usuário. Sem deploy, novos serviços, Cloudflare conectada, execução financeira ou retomada da coleta.

## Desenvolvimento e validação
Novo scripts/atlas-ci.mjs: dois modos fixos (recipe e candidate); manifesto da revisão corrigida fixado por blob; arquivos e suítes autorizados por hashes Git; rejeição de links simbólicos e arquivos ausentes/alterados; cópia privada temporária; execução Node 22 com ambiente mínimo, sem shell, limites de tempo e saída; relatório JSON com fases e códigos de saída; limpeza da cópia. Não é sandbox de SO, assinatura de código, mecanismo de logs detalhados ou substituição integral de CI. Não concede promoção. O modo candidate usa verificador e smoke existentes, e ainda não foi executado com pacote completo nesta revisão do executor.

Container anterior indisponível. Recuperados três arquivos exatos: core/Dockerfile fec5716ec827e0d5f99c51590c3b7cfc6c6659b9, core/candidate-manifest.json e8422a479cd1569cb67bdb2de50aa6b90436a4a5, core/tests/candidate-docker-static.test.mjs f1e87176282760db74c7e3e97704d6078fed1ad5. Todos confirmados com git hash-object. Node v22.16.0.
- node scripts/atlas-ci.mjs recipe: status passed, 3 arquivos conferidos, fase recipe exit 0.
- node scripts/atlas-ci.mjs candidate: status blocked, 2 arquivos conferidos, nenhuma fase executada, ausência de core/store.mjs. Resultado esperado para cópia incompleta.
- node --test core/tests/*.test.mjs (somente os dois arquivos locais): 13/13 aprovados, 0 falhas, 0 cancelamentos, 0 ignorados, 0 todo, duração 368.411224 ms. Sete casos novos do executor e seis casos Docker existentes. Contabilizar apenas os 13 casos do relatório conjunto; execuções internas da receita não adicionadas ao acumulado.

## Commits
0f1866287f098a1802ecb13e253c4515ea02a7e9: executor, blob a5129f14b4a07b3cee7512a36dd6eafe55ff6d07.
ed1b512acf4533e450600027dbe393b3848665a8: testes, blob a3d56cf5c2a7cf0ec1e15339d8087263574af7fd.
Ambos iguais aos arquivos locais executados. Runtime, manifesto e critérios de aprovação inalterados.

## Próxima etapa
Validar modo candidate em checkout integral verificado e preparar execução em infraestrutura de build autorizada, com relatório persistente e separação de segredos de publicação. Cloudflare não conectada; não presumir compatibilidade do runtime Node/Docker com Workers. Não desativar Actions antes de validar substituto; pushes podem disparar o workflow existente, consumo e cobrança não verificados. Manter 3/12 critérios aprovados, classificações históricas 42/50 trabalhadas e 22/50 encerradas. Não reexecutada regressão integral ou estabilidade de 24h/7d. Nenhum novo serviço contratado.
