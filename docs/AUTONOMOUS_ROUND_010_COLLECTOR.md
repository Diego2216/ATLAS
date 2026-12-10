# ATLAS Autonomous — rodada 010: supervisão da coleta contínua
10/12/2026. Fase 02/06, branch atlas/interface-next. RC10 live e candidato de homologação preservados. Sem credenciais, ordens, conexão privada, deploy, contratação ou alteração do serviço existente.

## Entrega
- core/autonomous-collector.mjs (9c14d96bd7e6cd246cd6427662acb7d5ab54a1b4): supervisor de processo para o adaptador público da rodada 008. Interface interna start/stop/snapshot. Por padrão, inspeção a cada 1s e nova tentativa de início após 60s em idle (transporte esgotou seu próprio orçamento de retry). Não interfere durante connecting/live/retry. Não inicia conexão ao importar módulo; chamada explícita start. Não cria segunda sessão ao repetir start no mesmo supervisor. Stop cancela timer e sessão, inclusive reinício pendente. Falha de sessão ou relógio regressivo encerra supervisor e bloqueia novo início nessa instância; não mascara a falha nem gera ordens. Estado versionado STOPPED, WAITING_FEED, COLLECTING (prontidão da projeção pública confirmada) ou FAULT; execution disabled; contagem de reinícios do supervisor, horário e próximo retry. Reutiliza sete mercados e regras de qualidade da rodada 008. Os intervalos são parâmetros internos propostos, não exigência da Deriv.
- core/tests/autonomous-collector.test.mjs (d0ad01044d2407080c1e64f6fd5521608f8cb337).
## Evidências
Node v22.16.0: node --test core/tests/autonomous-collector.test.mjs, 9/9 testes aprovados, 0 falhas, 0 cancelamentos, 0 ignorados. Sessão e agendador simulados, relógio controlado. Cenários: estado inicial seguro; início único; prontidão; não interromper backoff do transporte; novo ciclo após cooldown; cancelamento de recuperação; reinício explícito; falha de sessão; relógio regressivo. Sem rede real.
8/8 hashes Git blob SHA-1 verificados contra árvore remota d0ad01044d2407080c1e64f6fd5521608f8cb337. Arquivos reconstruídos localmente a partir de revisão/ZIP anterior somente para execução dos testes, com verificação individual:
- package.json f0d9c7a510104fabb4c1f4eafcaceda422816bde
- core/readiness.mjs 3bc880046b5b0d5a56f3bf177f52a9fedcbff077
- src/deriv-config.js 76652cc090332f54e39402114454e90654f6270c
- src/public-feed.js 06a8bd379c6a7ba888f65d07e9e06f0e65a0bbd1
- core/autonomous-engine.mjs 67a7bd4c328061e80cfc44268cf1990c7423783f
- core/autonomous-feed.mjs bba5619314f5efc6bd20fac72f4ae5af3b34aa0b
- core/autonomous-collector.mjs e37d5464bfb080571e6b8c7c78c9ecab842c16bd
- core/tests/autonomous-collector.test.mjs 3898c4ed9d68293cc9fe01f1c6440ad2e23d1c16
## Limitações
Supervisor é um componente em memória, ainda sem entrypoint de serviço independente, processo provisionado, integração com servidor publicado ou armazenamento durável de cada tick. Contadores reiniciam ao trocar geração; não são histórico completo. Unicidade somente por instância do supervisor, não entre processos/hosts. Reinício de coleta pública não é retomada de execução DEMO. Persistência, supervisão de processo externo e exclusividade distribuída são trabalhos posteriores. Testes não comprovam conexão real, recuperação em rede real, armazenamento ou 24h de disponibilidade. Nenhum gasto. 
## Estado
10/50 rodadas trabalhadas (20% por contagem); 6/50 encerradas no escopo técnico/documental (001,006–010 =12%); 002–005 aguardam homologação. Fase 02: 5/10 rodadas trabalhadas e encerradas no escopo de desenvolvimento. Próxima 011: projetar banco persistente, diário e retenção separada, implementar e testar SQLite offline; não provisionar nem autorizar operação financeira.
