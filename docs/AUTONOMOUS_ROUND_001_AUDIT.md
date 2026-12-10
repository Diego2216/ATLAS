# ATLAS Autonomous — rodada 001: auditoria de baseline
10/12/2026. Fronteira 01 de 06 (homologação RC10). Escopo desta rodada: inventário, arquitetura, infraestrutura, segurança e caminho de validação independente de Actions. Nenhuma modificação no operacional, deploy ou ordens.

## Evidências
- Base da auditoria: 3ec64f569d07c68b0e3dcce603097a16864a18e7, branch atlas/interface-next; árvore completa, 190 entradas, 180 arquivos, 40 arquivos de testes Node (5 Core, 35 interface/regras). Contagem de arquivos não equivale a quantidade de testes executados.
- Render API: serviço atlas-core-preview, Free, Oregon, 1 instância Docker, não suspenso na consulta, branch configurada main, autoDeploy off, healthCheckPath vazio. Último deploy live dep-dcd17os9v7es738jcteg, SHA 944335207f2261957ec98bd974c9746698f5206f, concluído 09/12 às 23:52:39 BRT. Status live não implica feed ou motor operacional íntegro.
- UptimeRobot: evidências de tela do operador mostram monitor ATLAS WATCHDOG ativo, GET/HEAD específico não confirmado, URL /healthz, intervalo 5 minutos, 100% observado em 11m32s, 323ms, zero incidentes exibidos, alerta e-mail recebido. Não comprova 24h, método HTTP ou uptime do processo. Não contratar plano.
- package.json: Node 22 com SQLite experimental no Docker e CI, npm test, script local de regressão. Workflow dispara push/PR; pode falhar por cota; não é requisito para edição ou teste local. Sem alteração de workflow nesta rodada.
- Arquivos inspecionados: package.json, core/Dockerfile, core/compose.yaml, core/DEPLOYMENT.md, core/server.mjs, core/readiness.mjs, core/login.mjs, scripts/validate-local.mjs, .github/workflows/multimarket.yml, src/deriv-config.js, src/beta-run056.js, src/beta-demo055.js, src/demo-ledger.js. Verificação estática de trechos, não auditoria de segurança integral.

## Inventário verificado
- OK — Inventário completo
- OK — Suite local presente
- OK — Dockerfile presente
- OK — Compose presente
- OK — Testes do laboratório presentes
- OK — Testes da interface presentes
- OK — Heartbeat externo presente
- OK — Especificação Autonomous presente
8/8 verificações de presença/inventário aprovadas. Não são testes funcionais. Suíte Node integral RC10 ainda não executada nesta rodada.

## Achados e encaminhamentos
| ID | Achado confirmado | Prioridade | Encaminhamento |
|---|---|---|---|
| A01 | Motor DEMO beta-run056.js depende de document, aba visível e autorização; Core retorna execution disabled | Alta | 007–015: separar motor, manter REAL somente leitura |
| A02 | Diário pendente e ledger DEMO usam localStorage | Alta | 011–014: persistência durável e reconciliação; 023–026: contingência |
| A03 | Render Free, uma instância, preview efêmero; sem redundância comprovada | Alta | 006, 023–029: planejar recursos, sem contratação automática |
| A04 | /healthz sinaliza falha de storage por HTTP 503, mas feed não pronto pode retornar HTTP 200 com ready false | Alta | 003, 016–019: diferenciar alcance, readiness e autorização |
| A05 | Docker Compose já prevê volume, healthcheck e restart; não comprova provisionamento no Render | Média | 006/011: revisar implantação persistente |
| A06 | Branch configurada main diverge da revisão publicada NEXT; autoDeploy off | Alta | 005: proteger baseline; não disparar deploy genérico |
| A07 | Sessão DEMO usa URL wss exclusivamente /demo com OTP; seleção DOT; REAL consulta separada | Preservar | 004/009/014: testes de segregação; não habilitar REAL |
| A08 | Login usa cookie Secure, HttpOnly, SameSite Strict, limite de tentativas; sessões em memória | Média | 044: auditoria abrangente; 009/033: sessão e autorização remota |
| A09 | Gate DEMO pode mostrar mensagem anterior quando why vazio (expressão why||message) | Média | 002/004: reproduzir no navegador e corrigir se confirmado |
| A10 | CI depende de Actions em push/PR; validação local existente com inventário SHA1 | Média | 005: homologar alternativa local, sem depender de créditos |
| A11 | Monitor externo ativo inicialmente, duração inferior a 15 minutos na captura | Média | 003/042: comprovar estabilidade observada, sem promessa de 24/7 grátis |
| A12 | Healthcheck Render configurado vazio; Compose possui healthcheck local | Média | 006/016: avaliar configuração separadamente, sem alterar produção agora |
| A13 | Retenção de coleta padrão 7 dias; backup preparado, restauração ainda não homologada | Alta | 011/029/045: dimensionar e testar preservação |
| A14 | Core readiness exige 7 mercados fresh, fase live e idade <=5s; ausência de feed não significa queda do painel | Preservar | 003/017: distinguir estados |
| A15 | Nenhuma integração Mobile, failover ou motor server DEMO comprovada pela baseline | Alta | Rodadas futuras; não apresentar protótipos como implementados |

## Escopo congelado — 50 rodadas
01–05 RC10: auditoria, interface, feed, DEMO, regressão/congelamento.
06–15 Autonomous: infraestrutura, separação, conexão, sessões, coleta, banco, motor DEMO, reconciliação, exclusividade/risco, homologação.
16–30 Resilient: monitoramento, status, watchdog, diagnóstico, reconexão, feed/sessões, processos, storage secundário, independência painel/GitHub, outbox, deduplicação, failover, rollback, backup/DR, falhas provocadas.
31–40 Mobile: Aurora, PWA, autenticação, saldo, histórico, push resultados, push falhas, pausa/emergência, recuperação remota, wallet consulta/encaminhamento oficial sujeito a elegibilidade.
41–46 Homologação: integração, 24h, 7 dias, segurança, contingência, auditoria.
47–50 Financeiro: 10 mil amostras, rentabilidade, teste independente, parecer sobre capital experimental. Não autorização REAL.
Descartados: índices próprios, corretora privada, multi-provider nesta fase, captação de clientes e comercialização. Sem expansão de escopo. Actions opcional; priorizar validação local, nenhuma compra sem aprovação.

## Aceite da rodada
Auditoria documental e inventário concluídos; 001/50 rodada registrada (2% por contagem, não esforço nem validação global). Validação funcional da solução permanece não mensurada nesta rodada. Nenhum teste de navegador, contrato oficial, execução Node integral ou teste de disponibilidade 24h foi efetuado. Não afirmar porcentagem de validação inventada.
Próxima rodada 002: validar interface RC10 em 100% zoom, 1920x1080, menus, Strategy subviews, Market detail, login Aurora e feedback de gates; evidência em navegador necessária. Manter deploy live intacto até revisão aprovada.
