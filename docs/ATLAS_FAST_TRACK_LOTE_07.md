# ATLAS FAST TRACK — lote 07: integração autenticada do Core
11/12/2026. Branch atlas/interface-next. Base 33767120aa39280613794069686fddd0b6305c36 confirmada idêntica no início. Sem deploy, contratação, alteração em produção, ordens financeiras ou retomada da coleta.

## Entrega
6676dbbc62780bbb7928d472198c64a88914c2fc: core/tests/core-authenticated-smoke.test.mjs adiciona teste real de processo filho Core com login scrypt de fixture, HTTP loopback, autorização por cookie, separação da chave de leitura, consulta técnica, origem rejeitada, logout, dois ciclos de inicialização/encerramento, emergência persistida e tentativa de rebaixamento/retomada recusada. Usa guarda de saída por net.Socket.connect, WebSocket e fetch. Nenhuma conexão com serviço externo é necessária.

## Evidência observada nesta execução
Node v22.16.0, diretório temporário /tmp/atlas-fast07. Reutilização dos 12 módulos reais reconstruídos no lote 06; todos os hashes Git blob conferidos e correspondentes à documentação do lote 06. Teste novo local hash 793cc50833827dc612532a2d861860b8a0f2528f, confirmado idêntico após publicação no GitHub. Teste anterior core-paused-smoke.test.mjs hash 29b4f4ea16b5e34e4ede8a913287f53a1ae01966.
Primeira execução: node --experimental-sqlite --test core/tests/core-authenticated-smoke.test.mjs: 1/1 aprovado, 0 falhas, duração 933,697904 ms.
Execução agrupada final: node --experimental-sqlite --test core/tests/core-paused-smoke.test.mjs core/tests/core-authenticated-smoke.test.mjs: 3/3 aprovados, 0 falhas, cancelamentos, ignorados ou todo; duração 11008,019461 ms. Um caso novo integrado e duas regressões repetidas. Confirmados por assertivas: login, isolamento da chave, cookie Secure/HttpOnly/SameSite, catálogo somente leitura, estado técnico, histórico, recusa de retomada, persistência de emergência, logout, rejeição de cookie revogado após reinício, impossibilidade de rebaixar emergência, duas sessões SQLite encerradas e zero ticks. O cabeçalho Origin de fixture reproduz a origem esperada pelo servidor; as requisições foram exclusivamente locais. Guarda não acionada.

## Limitações
Três arquivos estáticos de inicialização (login.html, login-client.js, terminal.html) foram substituídos por placeholders apenas na cópia temporária de teste, não no repositório. Não se testou renderização, navegador, TLS, cookies reais de navegador, PWA, Docker ou armazenamento Render. A guarda é instrumentação e não sandbox universal de rede. A versão de Node sinaliza SQLite experimental. Nenhuma avaliação de disponibilidade prolongada de 24h ou 7 dias realizada. Não há autorização de retomada operacional, e nenhum mercado financeiro foi liberado.

## Critérios de release
Evidência local de integração HTTP autenticada do Core obtida. Antes de promover a candidata, verificar arquivos estáticos reais no navegador, CSP e sessão, artefato Docker em ambiente apto, migração segura das permissões de volumes existentes, auditoria do código legado e observação prolongada em ambiente autorizado. Não confundir disponibilidade técnica com disponibilidade de coleta. Sem deploy automático.

## Estado
42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 pendentes de validação integral, 8 não iniciadas. Rodada 041 avançou substancialmente com teste real autenticado, ainda sem homologação completa do navegador/artefato. Rodada 044 permanece aberta. Próximo lote: testar interface real no navegador e revisar o artefato de distribuição, sem ampliar escopo. Produção preservada.
