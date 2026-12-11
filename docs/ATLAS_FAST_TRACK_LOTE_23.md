# ATLAS FAST TRACK — lote 23: vinculação dos critérios ao pacote revisado
11/12/2026. Branch atlas/interface-next. Base 194ce69b91a125548ddd6e2be1d6c2840fb3962a confirmada idêntica antes das alterações. Sem deploy, contratação, alteração de produção, acesso financeiro ou retomada de coleta.

## Entregas
- 6abf0a01e8e69e8e9bfa5b56c1d6d12f64e0118c: scripts/check-candidate-gates.mjs. Novo assessRelease vincula registro de evidências ao identificador Git blob do manifesto e ao sourceCommit; verifica também os bytes dos 21 arquivos locais. A CLI retorna falha quando os pré-requisitos de revisão não estão satisfeitos. Nunca autoriza promoção automática.
- b6a1bd0c48f5a146095c140c9634c55b04050543: core/candidate-gates.json, acrescenta manifestSourceCommit e manifestBlob, sem modificar marcas de aprovação.
- a7666fc4d81de7490d8c8068440745be4b44ef48: core/tests/candidate-release-binding.test.mjs. Quatro novos casos: pacote íntegro com todas as marcas fictícias, arquivo alterado com marcas completas, manifesto ou revisão divergente e evidência pendente mesmo com pacote íntegro.

## Evidência executada
Node v22.16.0 em /tmp/atlas-fast23. Copiados arquivos do lote 22, conferidos hashes dos componentes originais e atualizado o registro local para a evidência da revisão remota. Manifesto local: 21/21 arquivos coincidentes. Testes específicos node --test core/tests/candidate-gates.test.mjs core/tests/candidate-release-binding.test.mjs: 9/9 aprovados, zero falhas, duração 108,560845 ms. CLI node scripts/check-candidate-gates.mjs: exit 1 esperado, localVerified=true, localMatched=21, reviewPrerequisitesMet=false, automaticPromotion=false, 3/12 marcas verificadas e nove pendentes.
Regressão conjunta node --experimental-sqlite --test core/tests/*.test.mjs: 85/85 aprovados, zero falhas, cancelamentos, ignorados ou todo, 13060,722808 ms, 21 arquivos de teste. Quatro novos casos e 81 regressões; contabilizar apenas a execução final.
Hashes Git blob locais conferidos e iguais aos arquivos publicados: check-candidate-gates.mjs 09d3692a1a9ffe9171b673fe20a058516dd626d0; candidate-release-binding.test.mjs a718160971fb90c5c9b257e817dd520057dcea9a; candidate-gates.json 66ffc735b938ffbf63184ffa25fda021e7a03b71.

## Limites
Vínculo por hash é verificação de consistência, não assinatura/autenticação independente da evidência. Não impede adulteração conjunta dos arquivos de controle por agente com acesso de escrita. Não integra pipeline nem executa publicação. Nenhuma marca foi aprovada adicionalmente. Permanecem 3/12 critérios, 42/50 rodadas trabalhadas e 22/50 encerradas. Docker ausente, workspace Render não selecionado no último diagnóstico, navegador e TLS hospedado não homologados, CI histórico sem causa confirmada e observações prolongadas pendentes. Próximo lote: consolidar dependências reais e distinguir testes possíveis localmente dos requisitos que exigem infraestrutura autorizada; não ampliar funcionalidades.
