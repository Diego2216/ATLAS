# ATLAS FAST TRACK — lote 14: preparação reproduzível da validação isolada
11/12/2026. Base f6a1b91338ee890c14fb3eecfe4406c85578beb2 confirmada idêntica no início da rodada. Branch atlas/interface-next. Sem deploy, retomada de coleta, acesso financeiro ou alteração de configuração de produção.

## Entregas
- a6aee362c64086b19d7065f903c9fe0b02121bd0: scripts/stage-candidate.mjs. Verifica manifesto, cria diretório temporário privado, copia apenas 21 caminhos explícitos, confere os bytes novamente e rejeita divergências. Nenhum arquivo legado ou segredo não listado é copiado. Diretório removido em falha; execução independente de staging bem-sucedida retorna o caminho temporário para inspeção manual.
- 782e9b01b32fe7d12dc17063ca013de096b48e7d: core/tests/candidate-stage.test.mjs.
- ee0d55ef0482e77220e24c871755edd69e1ab9d5: scripts/smoke-candidate.mjs. Em checkout completo autorizado, prepara a cópia reduzida, valida hashes fixos de três suítes históricas de smoke do Core, executa somente essas suítes em processo local com ambiente restrito e timeout e remove a cópia temporária ao final. Os testes possuem fixtures de autenticação, SQLite temporário e tripwire de saída de rede do processo filho; não é sandbox de rede no sistema operacional. Não executa deploy.

## Evidência executada
Node v22.16.0 em /tmp/atlas-fast14. Verificador e manifesto originais reconstruídos com hashes Git coincidentes (9665d8609737c919009714ba99b071cc397d646f e 6edde4a6b54e356712e4a756f3e4806995911916). Arquivos novos publicados com hashes idênticos aos locais: 0a69beaafcd21efe762cc9fe48c1a2c5bcbddd72, ab020d083f45fa89a06285cf7d3cc1f5a80b9d0f e d0e21dd948ccef2e5e9e27df07afc8699c26126b.
Comando node --test core/tests/candidate-stage.test.mjs: 5/5 aprovados, zero falhas, cancelamentos, ignorados, duração 234,97144 ms. Testes com arquivos fictícios verificaram cópia exata, exclusão de arquivos alheios, permissões, diretórios novos, rejeição de arquivo alterado/ausente/symlink e alteração do escopo do manifesto. O staging não é proteção contra todas as condições de corrida de um checkout hostil; requer checkout confiável.
node --check scripts/smoke-candidate.mjs: sintaxe aprovada. Execução real do smoke na cópia parcial: recusou corretamente antes de iniciar subprocesso, Source verification failed: 0/21, exit 1. Não havia os 21 arquivos de runtime/Dockerfile nesta sessão; não se trata de ausência no GitHub. Não foram executadas as três suítes de runtime nem homologado o pacote real nesta rodada.

## Bloqueio adicional de CI
Consulta somente leitura ao GitHub Actions do commit-base retornou run 48834702053, ATLAS Multi-Market tests, conclusão failure, job test 150158178532. A recuperação do log retornou 404 BlobNotFound. Causa não confirmada. Nenhum rerun disparado manualmente ou alteração no workflow. Não confundir este resultado de CI com os cinco testes locais aprovados.

## Próximo passo
Em checkout completo autorizado da candidata, executar node scripts/verify-candidate.mjs e node scripts/smoke-candidate.mjs. Investigar evidência da falha de CI em ambiente com logs acessíveis antes de encerrar regressão integral; não ignorar ou desativar testes para obter aprovação. DNS de github.com não resolveu no container e Docker não está no PATH. Estado de promoção permanece 1/12 critérios registrados, 11 pendentes. Classificação histórica não reclassificada: 42/50 rodadas trabalhadas e 22/50 encerradas. Não houve publicação.
