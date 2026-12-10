# ATLAS Autonomous — rodada 008: conexão pública independente
10/12/2026. Branch atlas/interface-next. RC10 live e branch de homologação preservados. Escopo público e somente leitura, sem autenticação privada, ordens ou provisionamento.
## Entrega
- core/autonomous-feed.mjs (7599b3e9a73cd8c3d67ef562a14b09187917b3a6): adaptador Node sem DOM que instancia AtlasPublicFeed existente, usa exclusivamente endpoint público da configuração atual, catálogo, assinaturas e ping. Expõe start/stop/snapshot/pauseResearch/resumeResearch; nenhum método de compra ou autorização. Estado de pesquisa projetado pelo autonomous-engine da rodada 007. Reutiliza backoff limitado, watchdog e invalidação de callbacks do transporte; após esgotamento de tentativas, início manual necessário nesta versão. Início repetido durante conexão ativa não cria outra sessão. Stop fecha conexão e cancela timers.
- Contadores em memória por geração, reset ao trocar conexão. Exige sete mercados com dados válidos atuais. Validação adicional de origem: idade máxima 5s e tolerância de futuro 2s; age calculada pelo maior atraso de origem ou chegada. Rejeita duplicidade, relógio regressivo e epoch inválido. Uma falha de socket invalida prontidão antiga; não reutiliza estado pronto da geração anterior. Lacunas observadas são contabilizadas, não comprovam completude do feed. Pausa de pesquisa em memória, não impede coleta e não é autorização operacional. Nenhuma persistência adicionada nesta rodada.
- core/tests/autonomous-feed.test.mjs (66ab6619238bcdec4e032fd0ad4ea23237863db6).
## Verificações
Node v22.16.0, comando node --test core/tests/autonomous-feed.test.mjs: 8/8 aprovados, sem falhas/ignorados, WebSocket substituído por fixture determinística, sem rede. Endpoint e mensagens públicas, sete mercados, duplicatas, timestamps futuros/antigos, expiração, falha/callback obsoleto, stop/restart, pausa e ausência de execução.
Verificação Git blob SHA-1 6/6 contra árvore remota 66ab6619238bcdec4e032fd0ad4ea23237863db6:
- core/autonomous-engine.mjs 67a7bd4c328061e80cfc44268cf1990c7423783f
- core/readiness.mjs 3bc880046b5b0d5a56f3bf177f52a9fedcbff077
- src/public-feed.js 06a8bd379c6a7ba888f65d07e9e06f0e65a0bbd1
- src/deriv-config.js 76652cc090332f54e39402114454e90654f6270c
- core/autonomous-feed.mjs bba5619314f5efc6bd20fac72f4ae5af3b34aa0b
- core/tests/autonomous-feed.test.mjs 9d337f89fcaec7ecfc6fb4796d3bc087e1f9aefd
Arquivos invariantes do ZIP anterior utilizados apenas após verificação individual de hash. Nenhuma suíte integral, teste real de rede ou funcionamento contínuo comprovado.
## Limitações
Adaptador implementado, ainda não instanciado por processo permanente ou integrado ao servidor publicado. Não é coleta persistente, sessão privada ou motor DEMO. A integração com Deriv pública em rede real e a retomada automática cronometrada após backoff ainda precisam de homologação; testes cobrem transição para retry e reinício explícito. A fase de retry não equivale a conexão restabelecida. O transporte legado pode aceitar internamente timestamp futuro antes que o adaptador o rejeite; estado permanece não pronto para mercado afetado até novo tick aceito ou reconexão. Não altera transporte legado nesta rodada. REAL somente consulta.
## Status
8/50 trabalhadas (16%), 4/50 encerradas quanto ao escopo técnico definido (001,006,007,008 =8%); 002–005 aguardam homologação. Homologação live da conexão Autonomous seguirá no piloto; não confundir encerramento do desenvolvimento do adaptador com aceite operacional. Nenhum gasto ou alteração de infraestrutura. Próxima rodada 009: autenticação e sessões, especificar identidade e autorização revogável para DEMO, sem coletar segredos no chat.
