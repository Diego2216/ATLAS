# ATLAS MAXIMUM EXECUTION 41 — recuperação verificável do Core
12/12/2026. Base 83a657fd30655ede8ac9b074ef7c0eeadbbbd6e8 confirmada idêntica. Cópia local /tmp/atlas-max41 derivada de /tmp/atlas-max40; Node v22.16.0. Sem deploy, contratação, alteração do Render, retomada de coleta ou execução financeira.

## Entregas e evidências
Recuperados três arquivos da candidata e dois scripts de validação, hashes Git locais iguais aos remotos:
- core/mobile-history.mjs ed5c1dea1b53ca9beb1ce5927325eb90687bd97a
- core/mobile-status.mjs 61263e7e183732408f8be0dee3b9736b4611e9a2
- core/public-collector-control.mjs 218488b6a5b7961648a418f78dda2ce543acf29c
- scripts/stage-candidate.mjs 0a69beaafcd21efe762cc9fe48c1a2c5bcbddd72
- scripts/smoke-candidate.mjs d0e21dd948ccef2e5e9e27df07afc8699c26126b

Recuperadas três suítes existentes: mobile-history.test.mjs 43c8f3363a94df5993dfcac17fa8463440780d8c (9), public-collector-control.test.mjs 14eb3f1ecdac992c2251b9b75fdf8b0be02e0ad1 (10), mobile-status.test.mjs 5fedafc88f08904f6b02716ad4003af733b82eb1 (11). Todos os hashes conferidos.
Comando real node --experimental-sqlite --test cloudflare/tests/*.test.mjs core/tests/*.test.mjs: exit 0, 129/129 aprovados, 0 falhas, cancelamentos, ignorados ou todo; duração 830.633362 ms. São 99 regressões e 30 casos existentes recuperados, não testes novos. Contabilizar somente o conjunto final.
Verificador node scripts/verify-candidate.mjs: 13/21 arquivos iguais ao manifesto, 8 ausentes, nenhum alterado. Avanço de 10/21 para 13/21. Build unificado node scripts/atlas-build-check.mjs: exit 1, blocked; Core parou na ausência de core/server.mjs, 5 arquivos conferidos e zero fases; Cloud passou 6/6 arquivos e 19/19 testes locais. cloudValidated=false, automaticPromotion=false. Logs locais /tmp/atlas-max41-{result.txt,inventory.json,build.json}.

## Próximo desbloqueio
Oito arquivos restantes: core/login.mjs, core/mobile-client.js, core/mobile.html, core/progress.html, core/progress.js, core/server.mjs, src/deriv-config.js, src/public-feed.js. Também recuperar as três suítes smoke fixadas (core-paused-smoke, core-authenticated-smoke, mobile-assets-http). Não usar a contagem de testes como percentual de conclusão. Runtime e manifesto remoto preservados. Nenhum código novo neste lote; apenas recuperação local, testes e registro. Cloudflare ainda não conectada, nenhuma homologação hospedada; não criar instâncias Render, não desativar Actions antes de comprovar substituto. Push documental pode acionar workflow existente, consumo não verificado. Mantidos 3/12 critérios de aprovação, 42/50 rodadas trabalhadas e 22/50 historicamente encerradas. Disponibilidade 24/7 não comprovada.
