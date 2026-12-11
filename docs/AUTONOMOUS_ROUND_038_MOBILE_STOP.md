# ATLAS Mobile — rodada 038: pausa e emergência da coleta pública
10/12/2026. Branch atlas/interface-next. Sem deploy, contratação, conexão financeira ou envio de ordens.

## Entregas
- 6b716a440ea999538ea05f506ea8b2e43c0c2c8e: controle stop-only, estado inicial PAUSED, emergência não rebaixável por pausa, falha de persistência mantém bloqueio, revisão monotônica dentro do processo e confirmação independente de parada. Nenhuma API de retomada nesta versão.
- a97f2164831aa638c75295ba9ff225d7da043d79: marcador dedicado atlas-public-collector-stop.json, arquivo 0600, gravação temporária com rename e fsync, leitura restrita; estado ausente inicia pausado e inválido inicia emergência.
- 0616a00f08eb0d8902d0e3b788854cb83a0d1695: Core verifica trava na inicialização, reconexão e ingestão; stop cancela feed e verifica estado local do socket/retry.
- f6379272b40f984053671161eebf2387eea43b9f: POST /mobile/control após autenticação, origem exata, corpo JSON restrito, confirmação explícita e nova checagem de sessão após leitura do corpo. Resposta de sucesso exige parada local confirmada e persistência.
- 37cba1919e34a59ffe58951cf9e0a2edb14dd40a: Dockerfile inclui módulos.
- 394c145d59e28ab8ba630e5ee966c39ba5e79af1: controles Aurora Mobile exclusivos da coleta pública.
- 9a1d2e9986d6c73ef7f7160250517bb69f9b5ee2: confirmação humana antes de enviar comando, apresentação de estado retornado, limpeza em bloqueio de sessão, expiração dos indicadores de observação após comando.
- 168b49446bbae1544061749cd04de41f10d1303e: dez testes de regressão.

## Evidência executada
Node v22.16.0, node --test core/tests/public-collector-control.test.mjs em /tmp/atlas-r038: 10/10 aprovados, zero falhas, cancelados ou ignorados. Arquivos temporários reais para persistência e corrupção; callback stop simulado. Três hashes Git blob locais conferidos contra arquivos remotos:
- core/public-collector-control.mjs 218488b6a5b7961648a418f78dda2ce543acf29c
- core/public-collector-control-file.mjs eb16fec0abb128e44377c38c925a56392cb5ae45
- core/tests/public-collector-control.test.mjs 14eb3f1ecdac992c2251b9b75fdf8b0be02e0ad1
Oito arquivos de código/teste gravados e relidos com igualdade integral. 13/13 verificações estáticas de integração e sintaxe isolada do cliente aprovadas.

## Limites e decisões
Esta revisão inicia a coleta do Core pausada e não permite retomada, inclusive após reinício; é uma etapa intermediária, não candidata a deploy antes da homologação de recuperação. A versão publicada não foi alterada. A pausa abrange somente o coletor público deste processo Core; não comprova parada de coletores independentes no navegador ou em outras instâncias. Persistência depende do armazenamento local: Render Free pode perder marcador em reinício; ausência continua bloqueada, mas estado anterior de emergência pode não sobreviver. Não há exclusividade distribuída, autenticação do marcador, prova de desligamento remoto, auditoria histórica de comandos ou validação de recuperação. Nenhum teste HTTP real, socket real, navegador ou build Docker nesta rodada. Sem execução financeira; nenhum mecanismo de retomada de negociação. Rodada 039 deverá definir recuperação técnica explícita, sem reativar emergência automaticamente.

## Estado
38/50 rodadas trabalhadas (76% por contagem), 22/50 encerradas (44%), 16/50 trabalhadas pendentes de validação, 12/50 não iniciadas. Mobile 8/10 trabalhadas, 0 encerradas. Próxima 039: recuperação remota estritamente técnica, condicionada à segurança e revisão humana.
