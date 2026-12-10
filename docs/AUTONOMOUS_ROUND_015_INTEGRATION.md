# ATLAS Autonomous — rodada 015: integração inicial e regressão
10/12/2026. Branch atlas/interface-next. RC10 publicado e candidato atlas/rc10-homologation-candidate preservados. Nenhuma conta autenticada, ordem, credencial, conexão de rede, deploy, contratação ou alteração de infraestrutura.

## Entrega
- core/autonomous-feed.mjs (24a94df7f23727665a241a5b40d5a15db041dbe9): sink síncrono opcional recebe tick aceito; na integração, grava no SQLite antes de contabilizar a amostra. Falha do sink encerra conexão e bloqueia novo start na instância; não confundir falha de dados/storage com desconexão transitória. Default sem sink mantém comportamento isolado anterior.
- core/autonomous-collector.mjs (e913875cb374bea7eef0e9a164c517177a0f72a0): supervisor detecta fault da sessão, cancela timer e bloqueia novo start; rejeição explícita de start inicial falha fechada.
- core/autonomous-runtime.mjs (54509213ed648caa1b1b3a394c8a047c87a3b339): composição interna de feed/engine, supervisor, SQLite, sessão, Guardian e revisão de pendências. Métodos start/stop/snapshot/close; importação não conecta. Só inicia coleta pública mediante start explícito. Snapshot integrado mantém execution disabled, sessão não vinculada, controle pausado inicialmente e Guardian bloqueado. Diagnóstico de falha de leitura do snapshot para coleta; não é latch durável de incidente. Não expõe tokens, identificadores de conta nem comandos financeiros. Revisão de pendências limitada ao primeiro lote, sem prova de cobertura ou retomada.
- core/tests/autonomous-runtime.test.mjs (3927ebd18a6c2666ee50594ddf97e3c25cdffc14).

## Evidência executada
Node v22.16.0; SQLite real em diretórios temporários; WebSocket simulado, sem rede externa. Comando node --experimental-sqlite --test core/tests/*.test.mjs em diretório de trabalho isolado /tmp/atlas-r015 contendo apenas os seis arquivos de teste abaixo (não é checkout integral nem suite integral).
| Suite | Resultado |
|---|---:|
| autonomous-runtime | 5/5 |
| autonomous-collector | 9/9 |
| autonomous-guardian | 8/8 |
| autonomous-reconciliation | 8/8 |
| autonomous-session | 10/10 |
| autonomous-storage | 9/9 |
| Total | 49/49 |
Zero falhas, cancelamentos ou ignorados. Os cinco testes integrados confirmam inicialização bloqueada, sete ticks persistidos com Guardian bloqueado, histórico após reabertura sem consentimento/feed herdados, pendência/emergência preservadas, e conflito de tick persistido interrompendo transporte e impedindo retry. Os 44 casos restantes são regressões, não novos testes.
19/19 hashes Git blob SHA-1 locais confrontados com a árvore GitHub da revisão 3927ebd18a6c2666ee50594ddf97e3c25cdffc14, sem divergências:
```
0c5e7e2e82a1c858f1178c10d7994e2c199cfb09 core/autonomous-collector.mjs
67a7bd4c328061e80cfc44268cf1990c7423783f core/autonomous-engine.mjs
287f50ed601425da01fc3f6d296678d9d6e7c2da core/autonomous-feed.mjs
0f05f7861afd1bb3aa265b2cfa125fd7f4db6fe8 core/autonomous-guardian.mjs
d0e820d941de72f88b4909aa35cab111784ec3bf core/autonomous-reconciliation.mjs
b87006265c21292c0664f449e4d45ccbdc430fbb core/autonomous-runtime.mjs
5864d7057948d6bbf4ec0b179b632279ffc5add0 core/autonomous-session.mjs
b8ef4b8f9c1266b73b0ce088f0e870d0db846ea5 core/autonomous-storage.mjs
3bc880046b5b0d5a56f3bf177f52a9fedcbff077 core/readiness.mjs
cd5c67789f04e8642282dc1d2000bf87940197b8 core/store.mjs
3898c4ed9d68293cc9fe01f1c6440ad2e23d1c16 core/tests/autonomous-collector.test.mjs
d655e2825c32a5181e6bbcc1476cfe106f34cffb core/tests/autonomous-guardian.test.mjs
28ce080826b15cbe1d8024cf69aea08d5662e263 core/tests/autonomous-reconciliation.test.mjs
5cf14189df02f09a8a263edb8ffa92d10863f0b6 core/tests/autonomous-runtime.test.mjs
e6825da5162d911b58c6c923e73cd146dd55e4c0 core/tests/autonomous-session.test.mjs
b8ed9afac5ba0e8d8631dd8f5bbb6975d66ad226 core/tests/autonomous-storage.test.mjs
76652cc090332f54e39402114454e90654f6270c src/deriv-config.js
06a8bd379c6a7ba888f65d07e9e06f0e65a0bbd1 src/public-feed.js
f0d9c7a510104fabb4c1f4eafcaceda422816bde package.json
```

## Lacunas de homologação
O runtime é módulo de composição, não processo de produção instalado. Não instanciado em core/server.mjs, Dockerfile, Render ou host independente. Rehearsal 012 e lock local do Guardian não foram acoplados ao runtime público: não se deve confundir coleta pública com exclusividade de execução. Suítes específicas engine/feed/rehearsal não foram reexecutadas nesta rodada. Pendentes: autenticação oficial, sessão privada autorizada, motor DEMO real no servidor, exclusividade entre processos/hosts, recuperação de locks órfãos, reconciliação oficial, provisionamento e backup durável, validação concorrente, segurança de comandos e limites, integração do painel, execução completa Node, 24h e 7 dias. Controles persistentes não possuem liberação automática. Nenhuma transação oficial realizada; REAL somente consulta. Nenhuma promessa de disponibilidade.

## Status
15/50 rodadas trabalhadas (30% por contagem); 9/50 encerradas no escopo técnico/documental (001,006–011,013–014 =18%); 002–005,012,015 aguardam validações. Fase Autonomous: 10/10 trabalhadas, 8/10 encerradas no escopo delimitado; homologação operacional não concluída. Fase Resilient pode iniciar com trabalhos independentes, mantendo pendências explícitas. Próxima 016: monitoramento interno dos serviços e estados, somente leitura; aproveitar snapshot integrado, sem alterar RC10 publicado. Nenhum gasto adicional.
