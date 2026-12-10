# ATLAS Resilient — rodada 023: armazenamento de contingência
10/12/2026. Branch atlas/interface-next. RC10 e candidato congelado não alterados. Nenhuma conexão de conta, ordem, deploy, contratação ou alteração de infraestrutura.

## Entrega
- core/autonomous-contingency.mjs (56a75b948f608ff38939d121bc2b19c06b6d992c; reforço d48340e68713e41acfda7d0e045e922ef954211b): funções createContingencySnapshot e verifyContingencySnapshot. Cópia consistente em um ponto no tempo do autonomous.sqlite existente via SQLite VACUUM INTO, conexão de origem somente leitura, timeout 5s. Diretórios absolutos existentes e canônicos, sem sobreposição; destino privado (sem permissões de grupo/outros), subdiretório único, arquivos 0600, fsync dos arquivos/diretórios, manifesto gravado ao final. Fonte inexistente não cria banco vazio. Verificação de tamanho, SHA-256 em blocos, quick_check, presença das tabelas de interesse, contagens e controles persistentes (pausa/emergência/revisão); recusa arquivos auxiliares WAL/SHM/journal no snapshot consolidado, arquivos não regulares e manifesto incompleto/inconsistente. Em erro normal de criação remove apenas o subdiretório recém-criado. Não sobrescreve snapshots anteriores. Estado VERIFIED_COPY, execution disabled, canPromote false, canResume false.
- core/tests/autonomous-contingency.test.mjs (04438d29e9ef5572e52ae4a9ed0662f5dc55de5e; complemento 548c8048699c944cdfc325c6169299d805348364).

## Evidência efetivamente executada
Node v22.16.0, SQLite real em diretórios temporários. Comando node --experimental-sqlite --test core/tests/*.test.mjs em /tmp/atlas-r023 contendo apenas três suítes: 9 novos testes de contingency, 9 regressões de storage e 8 de reconciliation, 26/26 aprovados, 0 falhas, 0 cancelados, 0 ignorados. Ensaios confirmam cópia de ticks comprometidos no WAL, pendências, liquidações e emergência; cópias distintas sem sobrescrita; rejeição de adulteração do arquivo e divergência de manifesto; fonte ausente, diretórios sobrepostos/alias, destino não privado, relógio inválido, cópia incompleta, symlink e sidecars inesperados. Primeiras execuções de 8 e 25 casos não são somadas. Dados artificiais, sem contratos oficiais. 7/7 hashes Git blob SHA-1 locais obtidos por git hash-object e comparados com árvore remota 548c8048699c944cdfc325c6169299d805348364:
- core/autonomous-contingency.mjs 19ce6228bc92c1051d9111507d4ac5b0812d3983
- core/autonomous-reconciliation.mjs d0e820d941de72f88b4909aa35cab111784ec3bf
- core/autonomous-storage.mjs b8ef4b8f9c1266b73b0ce088f0e870d0db846ea5
- core/store.mjs cd5c67789f04e8642282dc1d2000bf87940197b8
- core/tests/autonomous-contingency.test.mjs f9c1f2fb50681237bccc31d2b962e152571788ff
- core/tests/autonomous-reconciliation.test.mjs 28ce080826b15cbe1d8024cf69aea08d5662e263
- core/tests/autonomous-storage.test.mjs b8ed9afac5ba0e8d8631dd8f5bbb6975d66ad226

## Limitações e decisões
Cópia em ponto no tempo é preparação de contingência, não réplica contínua, escrita alternativa, failover ou restauração. Não garante ausência de perda após o ponto de cópia. createdAt é início da tentativa, não instante comprovado da transação de snapshot. Não inclui guardian.sqlite, bancos legados, configurações ou outros componentes; não autoriza reconstrução integral do sistema. Diretórios distintos podem estar no mesmo disco/host; falhas independentes, disco cheio, queda abrupta e restauração ainda não testadas. fsync não é prova de durabilidade física sob falha de infraestrutura. SHA-256 e manifesto detectam corrupção/divergência, não autenticam origem contra atacante com acesso a ambos; pressupõe diretórios privados confiáveis, sem escritores concorrentes no snapshot. Não há agendamento, retenção de snapshots, cifragem externa, sincronização, promoção automática ou provisionamento. Não publicar cópias ou identificadores financeiros no GitHub. Não é suíte integral. Sem autorizações de execução.

## Estado
23/50 rodadas trabalhadas (46% por contagem); 16/50 encerradas no escopo técnico/documental (32%): 001,006–011,013–014,016–018,020–023. 002–005,012,015,019 aguardam validação. Resilient: 8/15 trabalhadas (53,3%), 7/15 encerradas. Próxima 024: independência do Render e GitHub, mapear dependências e preparar execução pública independente sem provisionar nem alterar serviço publicado. Nenhum gasto adicional.
