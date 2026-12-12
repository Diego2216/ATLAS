# ATLAS MAXIMUM EXECUTION 35 — prova técnica Cloudflare e pré-requisitos CI
12/12/2026. Base 0bd31581ae148b652886dd95173ed08036e9b4bb confirmada idêntica antes das alterações. Branch atlas/interface-next. Preservados main, Render e manifesto do runtime. Sem deploy, contratação, execução financeira ou retomada de coleta.

## Estrutura
Cópia parcial /tmp/atlas-ci34 disponível e preservada; trabalho em /tmp/atlas-max35. Node v22.16.0. Wrangler, Docker e Podman não encontrados no PATH. O comando node scripts/atlas-ci.mjs candidate retornou bloqueado, duas verificações de arquivos, zero fases, por ausência de core/store.mjs. A conferência remota de 29/29 arquivos no checkpoint MAXIMUM EXECUTION anterior permanece histórica; não é execução integral. Não há conexão Cloudflare homologada.
Inspeção de fonte: core/server.mjs usa node:http e estado de processo; core/store.mjs usa node:sqlite DatabaseSync, arquivos privados, WAL e transações locais; core/login.mjs usa scrypt, sessões em Map e origem Render fixa. A migração de Core, persistência e autenticação para Workers/D1 requer adaptação e testes próprios; não copiar Dockerfile, segredos ou banco real para Workers.

## Código
Criada pasta cloudflare separada, sem alterar os 21 arquivos do runtime.
- cloudflare/worker.mjs: prova técnica com Fetch API, GET e HEAD /healthz; escopo explicitamente technical-probe, Core e armazenamento não integrados, execução desabilitada e operationalReady=false. Métodos não autorizados, consultas e rotas privadas/legadas recusados; respostas no-store; sem acesso a bindings, tarefas agendadas, ordens ou coleta.
- cloudflare/wrangler.jsonc: nome isolado atlas-technical-probe, compatibilidade fixada em 2025-04-01, workers_dev e preview_urls false, sem rotas, bancos, bindings ou triggers. Configuração ainda não validada pelo Wrangler nem aplicada.
- cloudflare/tests/worker.test.mjs: nove casos de teste utilizando Request/Response de Node e chamada direta ao handler, não execução em workerd ou rede Cloudflare.

## Homologação
Comando node --test cloudflare/tests/worker.test.mjs core/tests/*.test.mjs: 22/22 aprovados, 0 falhas, cancelamentos, ignorados ou todo; duração 439.407097 ms. Nove testes novos da prova técnica e treze regressões locais do lote 34. Os comandos não executam suíte integral do ATLAS, nem o modo candidate integral. Nenhum critério de publicação alterado.
Commits confirmados e blobs iguais aos arquivos locais:
- 515db7a5c27727c415b54652cfa158479be41972 — worker, 7cf9cbe5e4bd2e6c8381342c15bfbf56887b5930.
- ab3e15b52096134a546322481e6f7e130a599b53 — config, 8d00c6a6d14e31bd1424b23de65d7fdf4e0db200.
- af782cbdf92b95f21be283140c563cdc6ac5fe79 — testes, e455a443200816c21500b6258bbf9727dc0a3abe.

## Próximo desbloqueio
Usar checkout integral autorizado em Node 22 para node scripts/atlas-ci.mjs candidate, seguido de node --test cloudflare/tests/worker.test.mjs. Somente após revisão da instalação e dos comandos de publicação, testar o Wrangler em ambiente descartável, sem ativação pública. Workers Builds normalmente executa comando de deploy depois do build; não ligar o repositório a um Worker de produção. Upload de versões não significa isolamento de bindings. Confirmar configuração e versão do Wrangler, conta, permissões e limites gratuitos antes de conectar. A configuração preparada não é uma integração ativada.
Referências oficiais consultadas: https://developers.cloudflare.com/workers/runtime-apis/handlers/fetch/ ; https://developers.cloudflare.com/workers/ci-cd/builds/configuration/ ; https://developers.cloudflare.com/workers/ci-cd/builds/ ; https://developers.cloudflare.com/workers/wrangler/bundling/
Próximo lote: preparar persistência técnica descartável e desbloquear a execução integral em ambiente de build autorizado. Nenhum custo adicional contratado; commits podem acionar Actions existente, consumo não verificado. Mantidos 3/12 critérios de publicação e classificações históricas 42/50 trabalhadas e 22/50 encerradas. A disponibilidade 24/7 não está comprovada.
