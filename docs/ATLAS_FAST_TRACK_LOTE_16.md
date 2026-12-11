# ATLAS FAST TRACK — lote 16: regressão real de persistência e recuperação
11/12/2026. Base f859e2273a10396877ff46e948dc17dfc5c3ca2b confirmada idêntica na branch atlas/interface-next. Sem deploy, acesso financeiro, retomada de coleta ou alteração de produção.

## Reconstrução e evidência real
Node v22.16.0 em /tmp/atlas-fast16. Recuperados diretamente do GitHub quatro módulos e duas suítes existentes; os seis blobs foram conferidos localmente com git hash-object:
- core/public-collector-control.mjs 218488b6a5b7961648a418f78dda2ce543acf29c
- core/public-collector-control-file.mjs eb16fec0abb128e44377c38c925a56392cb5ae45
- core/store.mjs f6afd14680947c325c180d1c6fc73cc1c93850eb
- core/public-disaster-recovery.mjs 3fbcd8b07f4b0eb0f8f72d662033fd051de1d202
- core/tests/public-collector-control.test.mjs 14eb3f1ecdac992c2251b9b75fdf8b0be02e0ad1
- core/tests/store-private-backup.test.mjs f3cda7caacce32c250c32b5c928860f0771f1041

Primeira execução da suíte de controle: 10/10. Execução combinada com SQLite e backup: 19/19. Execução final node --experimental-sqlite --test core/tests/*.test.mjs na cópia parcial: 22/22, zero falhas, cancelamentos, ignorados ou todo, 391,53143 ms. Contabilizar somente os 22 casos da execução final (19 regressões, 3 novos), não somar as execuções intermediárias.

## Entrega
ed391c397ed14c9a2e2483723ec217855af81fdb: core/tests/candidate-recovery-regression.test.mjs, blob 736d6066aa0a3ba7ea661c273ac067f00234890d, idêntico ao arquivo local testado.
Três casos novos:
1. Dois processos Node locais distintos preservam o estado EMERGENCY e incrementam a revisão 1→2; solicitação pause não rebaixa emergência; canCollect e canResume permanecem false. Callback stop é fixture, não o processo inteiro do Core.
2. Alteração de um byte do backup SQLite é recusada tanto pela verificação quanto pelo ensaio de restauração; diretório de restauração permanece vazio e o banco fonte continua reabrindo.
3. Banco com tabela extra fora do esquema aprovado é recusado pelo backup, sem gerar cópia no destino.
Todos executados com diretórios temporários, SQLite real e dados artificiais; sem conexão à Deriv ou produção.

## Limites e próximo passo
Esta rodada recuperou três dos 21 arquivos da lista de distribuição (store e dois módulos do controle); o módulo de recuperação é ferramenta externa ao pacote, não um quarto arquivo do runtime. Não há checkout integral, execução do processo completo do Core, build Docker, teste visual/TLS, volume de produção ou observação prolongada. A falha histórica de CI permanece sem causa confirmada, nenhum rerun manual. A evidência de recuperação isolada não encerra o critério de migração/volume. Mantida a classificação histórica de 42/50 rodadas trabalhadas, 22/50 encerradas e 1/12 critérios de promoção registrados como verificados. Priorizar recuperação dos arquivos restantes e smoke do pacote completo; sem ampliar o escopo.
