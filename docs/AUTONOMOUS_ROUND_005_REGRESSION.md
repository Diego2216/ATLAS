# ATLAS Autonomous — rodada 005: regressão e candidato RC10
10/12/2026. Baseline live RC10 944335207f2261957ec98bd974c9746698f5206f preservada. Revisão de código verificada: 76d2b4ae7a89ed4f56b5f18a5f4315afa9338b0b, atlas/interface-next. A publicação permanece manual; REAL somente consulta.

## Consolidação
Comparação GitHub: candidato 13 commits à frente, zero atrás do RC10 live, 12 arquivos alterados/adicionados. Dois arquivos de runtime alterados (src/beta-core061.js e src/beta-run056.js); demais são documentação, script externo de heartbeat e três arquivos de teste. Dockerfile, configuração do serviço e terminal original não alterados desde RC10. Melhorias: feedback de gate, recência de resposta Core, pré-requisitos DEMO e consentimento pós-lock. Sem aumento de limites, habilitação REAL ou deploy.

## Regressão local, sem Actions
Node v22.16.0 com --experimental-sqlite. ZIP de baseline 3cc005bad958045a018beda398868679429bcfe1 recuperado do material fornecido anteriormente; NÃO tratado como candidato completo. Selecionados arquivos invariantes e reconstruídas exatamente duas fontes modificadas (beta-core061.js e demo-ledger.js) e um teste novo (core-health-freshness.test.mjs). Antes de contabilizar evidência, verificados 27 hashes Git blob SHA-1 contra a árvore remota do candidato 76d2b4a, todos coincidentes. As fontes e testes efetivamente exercitados correspondem à revisão auditada. Nenhuma conexão de negociação, ordem ou credencial usada.

| Grupo | Arquivos de teste | Resultado Node |
|---|---:|---:|
| Core SQLite, retenção, segurança administrativa; feed, readiness, multimercado, operacional | 10 | 52/52 |
| Recência Core, Core normalização legado, livro financeiro, integridade e storage | 5 | 15/15 |
| Total parcial | 15 | 67/67 |
Sem falhas, cancelamentos ou testes ignorados nesses dois grupos. Não é suíte integral: árvore do candidato contém 43 arquivos de testes; 28 não executados nesta rodada. Não somar checks simulados anteriores como testes Node. Nenhuma homologação visual/live ou 24h realizada.

Comandos executados:
```sh
node --experimental-sqlite --test core/tests/*.test.mjs tests/feed*.test.mjs tests/beta-readiness-integrity.test.mjs tests/multi-market.test.mjs tests/operational.test.mjs
node --experimental-sqlite --test tests/core-health-freshness.test.mjs tests/beta-core058.test.mjs tests/demo-ledger.test.mjs tests/ledger-readonly-integrity.test.mjs tests/ledger-storage.test.mjs
```

## GitHub Actions
Run 48548325739 (push, revisão 76d2b4a): completed/failure; job 149158299623, steps null, log retornou HTTP 404 BlobNotFound. Causa não confirmada; não afirmar bloqueio por cobrança sem evidência. Não reexecutado nem contratado plano. Workflow preservado; caminho de validação local independente já existe.

## Candidato e homologação pendente
Congelar a revisão acima como candidato de homologação separado, não como release aceita. Após baixar ZIP integral da revisão exata pelo usuário autenticado, extrair, usar Node 22 e executar:
```sh
node scripts/validate-local.mjs
```
Enviar validacao-atlas-final.txt; confrontar inventário de hashes com GitHub. Não é necessário pagar Actions. Para visual local: node scripts/preview-local.mjs (preview sem rede externa, não comprova Deriv). Não compartilhar senhas, PAT ou OTP. A seguir, após aprovação do candidato e publicação deliberada da SHA correta, validar visual 100% zoom, feed live, controles DEMO e reconciliação pelo operador. Evidências 24h e sete dias serão tratadas nas rodadas respectivas. Não disparar deploy genérico da branch main.

## Estado
5/50 trabalhadas (10% por contagem), 1/50 integralmente encerrada (2%); 002–005 dependem de homologação final. Auditoria, consolidação e regressão parcial realizadas, não declarar RC10 homologado. Próxima rodada 006: definição da infraestrutura permanente em DEMO; proposta de custos e topologia, sem contratação automática, sem expansão para índices próprios ou outras corretoras. Nenhuma mudança no Render nem movimentação financeira.
