# ATLAS Resilient — rodada 016: monitoramento interno dos serviços
10/12/2026. Branch atlas/interface-next. RC10 publicado e candidato de homologação preservados. Sem deploy, conexão externa, ordens, credenciais ou contratação.

## Entrega
core/autonomous-monitor.mjs (ee762c884c11ddfeb8aed5209e66b1320d4eca40): projeção somente leitura do snapshot interno criado na rodada 015, com seis componentes (runtime, collector, storage, session, guardian, reconciliation). Distingue OBSERVED, READY, WAITING, STOPPED, BLOCKED, FAULT e UNKNOWN. Exige esquema public_only/execution disabled, timestamp de coletor positivo, sem futuro, recência padrão 5s (configurável de 1 a 60000ms). Informação ausente, antiga ou contraditória não é tratada como saúde. Storage OBSERVED significa leitura de contagens, não teste de escrita, durabilidade ou integridade completa. Collector READY representa prontidão pública na observação, não autorização financeira. Session OBSERVED significa consentimento interno atual, não autenticação oficial. Reconciliação continua WAITING quando cobertura oficial não comprovada, inclusive sem pendências. Saída limitada a estados e motivos fixos; não inclui segredos, identificadores ou mensagens de falha brutas. execution disabled em todas as saídas.
core/tests/autonomous-monitor.test.mjs (f773a102edcac76141281cfd7f6799abbea38727).

## Evidências verificadas
Node v22.16.0, comando node --test core/tests/autonomous-monitor.test.mjs, 7/7 aprovados, zero falhas, cancelamentos ou ignorados. Fixtures determinísticas de snapshots internos; sem rede, SQLite ou processo permanente. Casos: prontidão sem autorização, observações antigas/futuras/malformadas, distinção parada/falha/espera, falha de runtime sem saúde presumida de storage, contagens inválidas e revisão incompatível, consentimento expirado/antigo, pendências e minimização de dados. Dois arquivos locais reconstruídos e conferidos por git hash-object contra a revisão remota f773a102edcac76141281cfd7f6799abbea38727, 2/2 coincidentes:
- core/autonomous-monitor.mjs fac7d808bc2907d11a8fd89830c72ad0b74db810
- core/tests/autonomous-monitor.test.mjs 29434b5e794a698f23fb2037def213e691f05823

## Limitações
Monitor é função de classificação, ainda não agendado, integrado ao runtime, endpoint, painel, histórico ou watchdog externo. Usa timestamp do coletor como referência do snapshot, não assinatura independente nem prova de liveness. Não consulta Render, GitHub, UptimeRobot ou Deriv privada; nenhuma observação live nesta rodada. Não executa reparo, retomada nem ordens. Estados globais serão definidos na rodada 017; watchdog externo 018. Nenhuma mudança na infraestrutura existente.

## Estado
16/50 rodadas trabalhadas (32% por contagem); 10/50 encerradas no escopo delimitado (001,006–011,013–014,016 =20%). 002–005,012,015 seguem pendentes de homologação/validação. Resilient: 1/15 rodada trabalhada e encerrada no escopo técnico. Próxima 017: gerenciamento de estados globais, mantendo saúde, prontidão pública e autorização financeira separadas. Nenhum gasto adicional contratado.
