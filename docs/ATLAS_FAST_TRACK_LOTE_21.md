# ATLAS FAST TRACK — lote 21: ciclo de sessão e observação Mobile
11/12/2026. Branch atlas/interface-next. Base dac83a51b461b1867482ab63351ec129329dea18 confirmada idêntica no início. Sem deploy, alterações em produção, acesso financeiro ou retomada de coleta.

## Evidência real
Node v22.16.0 em /tmp/atlas-fast21, cópia local do lote 20. Manifesto 21/21, verified=true. mobile-client.js corresponde ao blob 448ad07ae12780c05252b6520e69ab429350b1e1. Recuperada a suíte mobile-session-lifecycle.test.mjs diretamente do GitHub e conferida por git hash-object: 9eab45c1522264b55176e09487e19a41c61a829a. Execução isolada 4/4, zero falhas, 216,555485 ms. Abrange logout falho, logout pendente, login explícito recusado e login explícito bem-sucedido.

## Entrega
dc566660df7a821e2784e5de3b4263da8fb292e7: core/tests/candidate-mobile-observation.test.mjs. Blob local e remoto coincidente a30c982523105c780fc1bae94c4a7cc06f34f37d. Quatro testes novos: expiração de observação limpa métricas e desabilita controles; expiração de sessão oculta painel e limpa estado; resposta atrasada após ocultação da página não reabre painel; catálogo inválido impede consultas de dados. Execução isolada 4/4, zero falhas, 144,602775 ms. Os testes executam o JS real em VM Node com DOM, fetch e temporizadores simulados. Os callbacks de expiração são chamados pela fixture, não representam espera real ou navegação.
201d59cdad662750e6902f322ab147426c18807e: registro de evidências core_regression e browser_mobile atualizado em core/candidate-gates.json, blob b65adb3a1196378732b66afcbeab4c2917b4cff1. Releitura confirma conteúdo semântico. Nenhuma marca de promoção alterada.

## Regressão conjunta
Comando node --experimental-sqlite --test core/tests/*.test.mjs na cópia local com 19 arquivos de teste: 80/80 aprovados, zero falhas, cancelamentos, ignorados ou todo, 12607,164963 ms. Quatro novos casos, 76 regressões; contar apenas a execução final. O registro de critérios da cópia local conservava as três marcas anteriores; atualização textual posterior não altera o resultado esperado. Não constitui inventário integral de toda a branch.

## Limites
Sessão Mobile validada em simulação, não em navegador real; PWA, TLS, Docker, volume existente, disponibilidade 24h/7d e auditoria integral pendentes. CI histórico sem causa confirmada. Mantidas 3/12 marcas de promoção, 42/50 rodadas trabalhadas e 22/50 encerradas. Próxima prioridade: avaliar infraestrutura e requisitos de homologação executáveis sem publicação ou custo, mantendo a coleta pausada. Não ampliar escopo.
