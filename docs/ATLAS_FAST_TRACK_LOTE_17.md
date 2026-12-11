# ATLAS FAST TRACK — lote 17: execução real do backend candidato
11/12/2026. Base 837c311c868dd31525cec1bf2c4d0199c0ac858b confirmada idêntica. Branch atlas/interface-next. Sem deploy, alteração em produção, acesso financeiro ou retomada de coleta.

## Evidências executadas
Node v22.16.0 em /tmp/atlas-fast17. Reconstituídos diretamente das leituras do GitHub 13 módulos do runtime e Dockerfile, aproveitando três módulos do lote 16. Todos os 14 arquivos coincidiram com o manifesto fixado; comando node scripts/verify-candidate.mjs retornou 14/21 e verified=false, com sete arquivos ausentes da cópia local: mobile-client.js, mobile-icon.svg, mobile-manifest.webmanifest, mobile-sw.js, mobile.html, progress.html e progress.js. Nenhum placeholder legado ou visual foi criado. Todos os imports do backend real foram recuperados.

Duas suítes históricas reconstruídas e verificadas por git hash-object:
- core-paused-smoke.test.mjs 29b4f4ea16b5e34e4ede8a913287f53a1ae01966
- core-authenticated-smoke.test.mjs 793cc50833827dc612532a2d861860b8a0f2528f

Comando node --experimental-sqlite --test core/tests/core-*-smoke.test.mjs: 3/3 aprovados, 0 falhas, 11485,508412 ms. Processo real com armazenamento SQLite temporário, modos preview/configurado, inicialização pausada, intervalo real de manutenção, autenticação de fixture, emergência persistente entre reinícios, revogação da sessão e desligamento limpo. Zero ticks armazenados.

## Novo teste
e92258c304b66559b81b40fdc21ac75487905743: core/tests/core-candidate-quarantine.test.mjs; blob local e remoto idênticos e33dfb89c93c7f9e98fb5a73d8ce9cd7112609e2.
Comando node --experimental-sqlite --test core/tests/core-candidate-quarantine.test.mjs: 1/1 aprovado, 0 falhas, 950,687262 ms. Processo real, redirecionamento de / e /login a /mobile/, 36 requisições de bloqueio de seis caminhos legados por dois métodos e três condições de autenticação, três recusas administrativas, separação da chave técnica e sessão, coleta pausada, execução desabilitada, zero ticks e zero sessões SQLite abertas após SIGTERM. Não houve acionamento da guarda de saída nos quatro testes; guarda de processo não constitui sandbox de rede do SO.

7a48c809be819ea1f5c22e5c926b0b4281ac8c45: atualizado core/candidate-gates.json (blob 13918798bb169cd125f303e4b76190a2af16c27b). Releitura confirma conteúdo semântico das três evidências atualizadas; marcas de promoção não alteradas.

## Limites e próximo passo
4/4 testes reais aprovados (três regressões, um novo). Não equivale a validar o pacote inteiro: faltam sete assets, teste HTTP dos assets, suíte integral e build/inspeção Docker. TLS, navegador, volume real, estabilidade 24h/7d e revisão integral permanecem pendentes. Causa da falha histórica de CI continua não confirmada. Preservados 1/12 critérios de promoção registrados, 42/50 rodadas trabalhadas e 22/50 encerradas. Próximo lote: recuperar os sete assets, verificar 21/21 bytes e executar smoke-candidate.mjs no conjunto reduzido, sem deploy.
