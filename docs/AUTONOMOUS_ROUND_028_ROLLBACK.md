# ATLAS Resilient — rodada 028: avaliação de reversão segura de versão
10/12/2026. Branch atlas/interface-next. Nenhuma reversão, implantação, ordem, conexão de negociação ou contratação. RC10 publicado não alterado.

## Entrega
- core/autonomous-rollback.mjs (88dbb33deeadd706b3bd0805b42304d19d32241e): avaliação consultiva somente leitura. Verifica integridade SQLite, presença das três tabelas esperadas, estrutura registrada em sqlite_schema e hash SHA-256 lógico das linhas ordenadas por chave das tabelas controls, demo_journal e public_ticks, em transação de leitura de cada banco. Assim distingue conteúdo diferente mesmo quando contagens coincidem. Revalida a cópia de contingência 023 e compara os hashes de conteúdo e estrutura com o banco principal. Exige cópia recente (5 minutos por padrão), observação recente de encerramento do processo público gerenciado (5 segundos), ausência de filho/reinício pendente, pausa preservada, ausência de emergência e pendências, revisão de software candidata distinta e declaração de hash de esquema compatível. Motivos fixos em português, sem dados privados no relatório. Mesmo candidato à revisão manual mantém canRollback:false, canResume:false, automaticRollback:false, compatibilidade não homologada e exclusividade distribuída não comprovada.
- core/tests/autonomous-rollback.test.mjs (da92284f49ccbd09dbed6795b55c271a41c17db1).

## Evidência executada
Node v22.16.0, SQLite real em diretórios temporários. Comando node --experimental-sqlite --test core/tests/*.test.mjs em /tmp/atlas-r028 contendo cinco suítes. Resultado 42/42, zero falhas, cancelados ou ignorados: 8 novos testes de reversão, 8 de transferência, 9 de contingência, 9 de armazenamento e 8 de reconciliação. Testes novos cobrem candidato sem autorização, divergência de tick com contagem idêntica, esquema incompatível, observação de processo ativo/retry/antiga, emergência e pendências, corrupção, diretório idêntico ou ausente, cópia expirada/revisão inválida e divergência no conteúdo de liquidação. Revisões e observações do processo são fixtures; nenhum binário de versão anterior foi executado.
11/11 hashes Git blob SHA-1 locais conferidos contra árvore remota da revisão da92284f49ccbd09dbed6795b55c271a41c17db1:
- core/autonomous-rollback.mjs a57b9c87a8170aecc41fc1b6a1252d0a0e18ef2f
- core/tests/autonomous-rollback.test.mjs c0ab43e1e982cb154da1a928c51c163904dd1cec
- core/autonomous-failover.mjs 2653d091532d6b4a95342f137c39dfbe8d9cf0a8
- core/tests/autonomous-failover.test.mjs 4ea3ec55775c62e755ee328ebb205724de9c5897
- core/autonomous-contingency.mjs 19ce6228bc92c1051d9111507d4ac5b0812d3983
- core/autonomous-reconciliation.mjs d0e820d941de72f88b4909aa35cab111784ec3bf
- core/autonomous-storage.mjs b8ef4b8f9c1266b73b0ce088f0e870d0db846ea5
- core/store.mjs cd5c67789f04e8642282dc1d2000bf87940197b8
- core/tests/autonomous-contingency.test.mjs f9c1f2fb50681237bccc31d2b962e152571788ff
- core/tests/autonomous-reconciliation.test.mjs 28ce080826b15cbe1d8024cf69aea08d5662e263
- core/tests/autonomous-storage.test.mjs b8ed9afac5ba0e8d8631dd8f5bbb6975d66ad226

## Limitações e decisões
Hash lógico e de esquema não provam compatibilidade executável de versão anterior, autenticidade da origem, nem correspondência de bancos além do instante de cada leitura. Declaração de revisão/esquema não autenticada pelo módulo. Observação STOPPED não prova exclusividade distribuída ou ausência de escritores externos. Pressupõe arquivos privados confiáveis, sem alterações concorrentes; leituras separadas não são snapshot atômico entre bancos. Comparação restrita a autonomous.sqlite e estrutura registrada, não inclui outros bancos, pragmas de versão, configurações, segredos, lock, fila ou receptor. SQLite pode utilizar sidecars para leitura de WAL do principal; nenhum comando de alteração de registros é emitido. Avaliação síncrona percorre todas as linhas, custo/tempo em bases grandes não medido. Não implementa troca de versão, migração, restauração, execução de código candidato ou deploy; RC10 não foi declarado compatível. Não é suíte integral. Próxima etapa deve incluir backup abrangente, restauração em área isolada e testes de falha. Interface pt-BR preservada.

## Estado
28/50 rodadas trabalhadas (56% por contagem), 21/50 encerradas no escopo técnico/documental (42%): 001,006–011,013–014,016–018,020–028. 002–005,012,015,019 aguardam validação. Resilient 13/15 trabalhadas (86,7%), 12/15 encerradas. Próxima 029: backup e recuperação de desastre, verificar conjunto de bancos e restauração isolada, sem substituir produção. Nenhum gasto adicional contratado.
