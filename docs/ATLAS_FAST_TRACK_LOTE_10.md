# ATLAS FAST TRACK — lote 10: quarentena do terminal legado na candidata
11/12/2026. Branch atlas/interface-next. Base 93be9cb248c6562a880ed2070b10dd695de8c245 confirmada idêntica no início. Nenhum deploy solicitado ou executado nesta rodada.

## Entregas
- 433151b9239233b610a01c4ba50cccf4917f0027: política candidate-entry.mjs. GET / e /login redirecionam a /mobile/; outros métodos nesses caminhos recebem 405. /terminal, /terminal/*, /login-client.js, /src e /src/* recebem 410 quando o handler de login está configurado. Consultas técnicas e autenticação continuam delegadas ao handler existente.
- 4ddbebaf1071fa879cfa9cf910a49248ee766e3d: oito testes unitários.
- 4852c783e38642fa6af1a1df955a1a4d6c311833: login.mjs integra a política antes da autenticação, retira leitura dos arquivos do terminal e a entrega genérica de scripts legados. A interface técnica Mobile passa a ser a entrada da candidata; o terminal antigo fica preservado no repositório, não acessível por estas rotas.
- 097e7618ddeb94f045fb3c51b740b727fc55762e: Dockerfile limita a cópia de src aos dois imports diretos do servidor, remove login.html, login-client.js e terminal.html do pacote e inclui candidate-entry.mjs. Mantém usuário node e diretório /data privado. Build não executado.
- 020aeb627d69d26cf98f1619a995ca5e729ef008: teste de integração do handler HTTP com autenticação real de fixture.

## Evidência local efetivamente executada
Node v22.16.0, /tmp/atlas-fast10. Quatro módulos reconstruídos a partir do GitHub e hashes conferidos:
candidate-entry.mjs 2155bcf95497e744d3f93ed251705149b9a6ecae; login.mjs 3fb3deb51d036e96f03a89c446366302b64cd6ef; mobile-status.mjs d8492d2ddb4384587b01b905ad7bbb9ba898827d; mobile-history.mjs ed5c1dea1b53ca9beb1ce5927325eb90687bd97a.
Testes publicados com hashes iguais aos locais: candidate-entry.test.mjs fe43d21993ebfb16d52f94ce6aa6694203592687; candidate-entry-http.test.mjs 8eb4d326af9d1fafab317a82d5f388e3c82e6d39.
Comando node --test core/tests/candidate-entry*.test.mjs: 9/9 aprovados, zero falhas, cancelamentos e ignorados, 536,833305 ms. Inclui oito testes unitários e um teste HTTP real de loopback com scrypt, cookie, logout, redirecionamentos, bloqueio de seis caminhos legados antes e após autenticação, acesso somente consultivo. Arquivo mobile.html e arquivo legado de teste são fixtures temporárias; não foi iniciado o processo completo do Core nem o SQLite neste lote. A primeira execução unitária 8/8 foi repetida na suíte final e não é somada novamente. Sintaxe de login.mjs conferida com node --check.

## Decisões e limites
Mudança deliberada da entrada da candidata para a interface técnica Mobile, preservando o terminal histórico no Git. Não é homologação visual ou do artefato Docker. Com login não configurado, createLogin continua retornando null; o código geral do servidor não oferece a interface nesses casos. Não há migração de dados, execução financeira, credenciais de conta ou retomada de coleta. A página de progresso conserva sua política anterior. Pendentes: suíte integral do Core após a mudança, build/inspeção do Docker, navegador em ambiente autorizado, TLS, revisão de volume e observações 24h/7d. Nenhuma publicação executada por esta rodada; o estado do serviço publicado não foi consultado.
42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 trabalhadas pendentes, 8 não iniciadas, preservando a classificação anterior. Próximo lote: regressões integradas e critérios de encerramento com evidência individual.
