# ATLAS FAST TRACK — lote 02: integração HTTP e segurança
11/12/2026. Branch atlas/interface-next. Escopo congelado, sem deploy, ordens, credenciais financeiras, contratação ou retomada operacional. Base inicial b39eeabb7f89668ce65465b66748f1307f7fafe7 confirmada idêntica no início.

## Entregas
- 0bb56a5a5a65e7ba48436fd49d1d0a873d4c3bf9: login.mjs aplica GET exclusivo e rejeição de parâmetros de consulta a /mobile/queries, /mobile/status e /mobile/history; rejeita parâmetros também no controle de pausa/emergência. A autenticação precede as verificações. Não adiciona rota financeira.
- 3340ce641346c8704233a32a43f045b53c77db4f: três testes HTTP reais de métodos, parâmetros, ausência de efeitos indevidos, falha de confirmação de parada, rotação e revogação de sessão.
- 8e6d54e455b78e9a44c1150a46966e92687734ea: teste HTTP real de emergência persistida, recriação do controlador, recusa de retomada e impossibilidade de rebaixar emergência via pausa.

## Validação efetivamente executada
Node v22.16.0. O git ls-remote continuou bloqueado por DNS. Em vez de simular o servidor, reconstruí um subconjunto de arquivos do GitHub em /tmp/atlas-fast02 e conferi os hashes Git blob de todos os nove módulos/testes utilizados:
- core/login.mjs 571002092aa0a0092ea43321c04fa077f2ea06e0
- core/mobile-history.mjs ed5c1dea1b53ca9beb1ce5927325eb90687bd97a
- core/mobile-status.mjs d8492d2ddb4384587b01b905ad7bbb9ba898827d
- core/public-collector-control.mjs 218488b6a5b7961648a418f78dda2ce543acf29c
- core/public-collector-control-file.mjs eb16fec0abb128e44377c38c925a56392cb5ae45
- core/tests/mobile-query-http.test.mjs 805688a31e1f991adab4f2f4839e8f3a31443e80
- core/tests/mobile-query-security.test.mjs e2a5feb019c2a8c3224e7aeccfbc709db264c400
- core/tests/mobile-stop-integration.test.mjs 4d611696369189a0c7e938c145ad3a521666bd4b
- core/tests/public-collector-control.test.mjs 14eb3f1ecdac992c2251b9b75fdf8b0be02e0ad1

Comando final: node --test core/tests/*.test.mjs, limitado às quatro suítes copiadas. 15/15 testes aprovados: cinco casos HTTP em três suítes (um original, três novos de segurança, um novo de persistência integrada) e dez casos da trava em uma suíte; zero falhas, cancelamentos e ignorados. A suíte HTTP original também passou antes da alteração, em Node real, com hashes conferidos. Não somar reexecuções como novos testes únicos. HTTP loopback real, scrypt real com credenciais fictícias, arquivos temporários reais. Os arquivos login.html, login-client.js e terminal.html eram placeholders locais apenas para inicializar createLogin; nenhum teste de navegador ou destes arquivos. As fontes de telemetria e callback de parada de socket são fixtures; não houve conexão à Deriv nem teste do Core completo.

## Limites e estado
Avanço específico nas validações das rodadas 033, 038, 040 e 041, sem declarar encerramento integral. 41/50 trabalhadas (82%), 22/50 encerradas (44%), 19 pendentes de validação, 9 não iniciadas. Não contar a rodada 044 como iniciada apenas pelo reforço localizado de rotas. Próximo lote: integrar restante dos módulos em ambiente isolado, auditar artefatos legados e revisar as pendências de homologação de navegador, Docker, Core e segurança. Persistência foi verificada em diretório temporário local, não no Render. A execução financeira e retomada operacional continuam bloqueadas; produção preservada. Não há evidência de 24h ou 7 dias de disponibilidade contínua. FAST TRACK mantém escopo congelado e não altera agendamentos.
