# ATLAS FAST TRACK — lote 04: prontidão técnica do Core
11/12/2026. Branch atlas/interface-next. Base 4c5c12160f9ea8c79a22f8a2663cf306cec359ac confirmada idêntica no início. Escopo técnico e consultivo; sem deploy, contratação, conexão externa de negociação, credenciais financeiras, ordens ou retomada.

## Entregas
- 21c5515c19bf0aeeb0ce95253c06121da4f07b0a: core/technical-service-state.mjs distingue serviço respondendo, falha, encerramento e estado não confirmado de coleta pausada, emergência e parada não confirmada. operationalReady sempre falso na candidata stop-only. Nenhum campo financeiro, identificador ou segredo propagado.
- d98fb20805014f58643b9b4cb7ad41583ede2c7d: core/server.mjs inclui essa projeção em publicHealth; readiness do feed em preview exige operationalReady. HTTP 200 em /healthz continua significando resposta técnica, não coleta ativa.
- 2998a84b2f0ad20732afdd373035d9cfaad7d783: Dockerfile inclui o módulo.
- 532754d591018b25e63e3bc00f61fc486daef308: dez testes de regressão.

## Validações executadas
Node v22.16.0; reconstrução dos dois arquivos em /tmp/atlas-fast04, hashes Git blob conferidos: core/technical-service-state.mjs eede099db3f041931fdee5385dccdedabb2b625c e core/tests/technical-service-state.test.mjs 7cd725cbfb1f114bc1e446435932dae93fd5fc3d. Comando node --test core/tests/technical-service-state.test.mjs: 10/10 aprovados, zero falhas/cancelamentos/ignorados.
16/16 verificações de integração simulada (8 preview, 8 configuração não preview) usando fonte remota de server.mjs, technicalServiceState, createCollectorStopControl e feedReady em runtime JavaScript isolado, com imports removidos, dependências injetadas e HTTP, armazenamento, feed, criptografia e temporizadores simulados. Casos: health responde sem declarar prontidão; readiness preview; admin legado bloqueado; chave exigida; snapshot autorizado sem prontidão; mutação recusada; sem conexão na inicialização e tick do temporizador; sem ingestão. Inclusão no Dockerfile conferida por inspeção. Quatro arquivos gravados e relidos com igualdade integral.
Não se trata de execução do Core completo, HTTP real, SQLite ou rede real nesta rodada. DNS local ainda impede clone GitHub; Docker não encontrado no ambiente. Nenhuma observação contínua realizada.

## Critérios para a próxima homologação
- Core completo com arquivos reais, SQLite temporário e ambiente sem rede externa; confirmar inicialização, /healthz, autenticação, encerramento e ausência de conexões/ingestão indevidas.
- Testar interface e sessão no navegador; revisar acesso a páginas legadas e CSP.
- Build Docker isolado e verificação de dependências do artefato; nenhuma publicação automática.
- Medir disponibilidade em ambiente autorizado durante janelas reais de 24h e 7 dias. Separar disponibilidade do servidor de prontidão da coleta; intervalos sem evidência são desconhecidos e não contam como uptime.
- Manter critérios de emergência e revisão humana; não reativar coleta ou integração financeira nesta candidata.

## Estado
42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 pendentes, 8 não iniciadas. Avanço nas rodadas 041 e 044 já iniciadas, não encerradas. Critérios documentados para 042/043 não contam como início de ensaio de duração real. Nenhuma alteração de produção; sem retomada operacional ou habilitação financeira. Próximo lote: fechar pendências com execução integrada e evidências verificáveis, não ampliar escopo.
