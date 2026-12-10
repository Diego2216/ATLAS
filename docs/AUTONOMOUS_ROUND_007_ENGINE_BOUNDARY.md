# ATLAS Autonomous — rodada 007: separação estrutural de motor e interface
10/12/2026. Fase 02/06. Base RC10 live e branch candidata congelada preservadas. Trabalho em atlas/interface-next. Nenhuma ordem, credencial, novo servidor, deploy ou gasto.
## Entrega de código
- core/autonomous-engine.mjs, commit f9b8d7e3e9047266a1a1f314bd25173ea96f0163: componente independente do DOM e da corretora, recebe projeção do coletor público e expõe snapshot versionado atlas.autonomous.research.v1. Usa feedReady existente. Sem imports de bridge, execução, armazenamento financeiro ou navegador; execution sempre disabled. Não é motor de compra nem processo de coleta.
- Contrato interno: observe(input), snapshot(), pause(), resumeResearch(). Estado WAITING_FEED, RESEARCH_READY ou PAUSED; reason, checkedAt, observedAt, feedReady e mercados sanitizados. Somente campos permitidos; nenhum token ou identificação de conta. Prontidão exige sete mercados e estado live, recência de observação e idade efetiva de cada mercado até 5s. Descarta timestamps futuros, antigos ou fora de ordem; rejeita estrutura inválida. A última leitura válida permanece até expirar em caso de rejeição de nova leitura inválida; não usar essa projeção como autorização financeira. Pausa de pesquisa em memória, não removida por atualização de feed; persistência e controle remoto serão etapas posteriores.
- core/tests/autonomous-engine.test.mjs, commit 7196b1c34950b288d75ac069f74eb87038395267.
## Evidência real
Node v22.16.0, node --test core/tests/autonomous-engine.test.mjs: 10/10 aprovados, 0 falhas, 0 ignorados. Testes determinísticos sem rede, DOM, credenciais, SQLite ou contratos: inicialização segura, prontidão, expiração de observação, envelhecimento por mercado, feed incompleto/recuperação/falha, rejeição de duplicatas e dados inválidos, ordem temporal, pausa, isolamento de dados e relógio regressivo.
Hashes Git blob SHA-1 comparados com árvore remota 7196b1c34950b288d75ac069f74eb87038395267: 3/3 coincidentes.
- core/autonomous-engine.mjs 67a7bd4c328061e80cfc44268cf1990c7423783f
- core/tests/autonomous-engine.test.mjs 20c94ff23af146aac5b0b42f29c3222d4f77664e
- core/readiness.mjs 3bc880046b5b0d5a56f3bf177f52a9fedcbff077
O último arquivo foi obtido do ZIP anterior e verificado por hash, não se assumiu que ZIP completo fosse atual. Suíte integral continua pendente.
## Limites e próxima etapa
Não alterado core/server.mjs, Dockerfile, terminal ou Render. O novo módulo ainda não é instanciado no servidor, não existe endpoint público/privado novo e não há controle remoto nem processamento Paper autônomo. O frontend RC10 ainda contém seu motor DEMO no navegador; esta é a primeira fronteira estrutural, não migração concluída do motor financeiro. A pausa do componente não persiste após reinício e não controla o motor legado. Integração da fonte pública e ciclo de conexão na rodada 008, sessões 009, coleta 010, persistência 011, execução DEMO somente nas rodadas seguintes após testes e autorização.
## Status
Escopo estrutural e testes da rodada 007 encerrados (3/50 integralmente encerradas: 001,006,007; 6% por contagem); 7/50 trabalhadas (14%); 002–005 aguardam homologação. Não implica 6% de validação global. Nenhuma intervenção necessária para seguir com desenvolvimento offline. Nenhuma contratação. REAL exclusivamente consulta.
