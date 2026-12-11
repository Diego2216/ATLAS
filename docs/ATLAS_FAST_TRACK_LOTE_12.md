# ATLAS FAST TRACK — lote 12: manifesto e verificação do pacote candidato
11/12/2026. Branch atlas/interface-next. Base 8f013084ed085e12e463f77fee171e95a0283a68 confirmada idêntica no início. Sem deploy, contratação, alteração de produção, acesso financeiro ou retomada de coleta.

## Entregas
- b67a6ff86421e1c8e1aa48bb7f838eea5ca0fd97: core/candidate-manifest.json, inventário fixado no commit-base, 20 arquivos de runtime e Dockerfile, hashes Git blob de todos os 21 caminhos consultados diretamente no GitHub.
- 65063545b4296db2b28b7c21d41b1307bf4b6967: scripts/verify-candidate.mjs, verificador local sem rede. Valida esquema, lista permitida e formato dos hashes, classifica arquivos coincidentes, ausentes, alterados, inseguros ou ilegíveis, e retorna código 1 se a verificação falhar.
- 03a4c0a04ccf2c4db076db22714d3f79c0763409: seis testes do verificador (hash conhecido, fixture completa, alteração/ausência, link simbólico, expansão/redução indevida da lista, estrutura do manifesto).

## Evidência executada
Node v22.16.0 em /tmp/atlas-fast12, cópia parcial do lote 11. Comando node --test core/tests/*.test.mjs: 21/21 aprovados, 0 falhas, cancelamentos, ignorados e todo; duração 959,648062 ms. Seis novos testes e 15 regressões, não a suíte integral do repositório. Os três arquivos novos foram testados localmente e publicados com hashes idênticos aos conferidos por git hash-object:
- core/candidate-manifest.json 6edde4a6b54e356712e4a756f3e4806995911916
- scripts/verify-candidate.mjs 9665d8609737c919009714ba99b071cc397d646f
- core/tests/candidate-manifest.test.mjs a6f3992597b4669e6d3980348ddbe3f5836e6789
Execução adicional node scripts/verify-candidate.mjs na cópia parcial real: 5/21 coincidentes, 16 ausentes, verified=false, exit=1. O bloqueio é esperado e confirma recusa da cópia incompleta; não corresponde a arquivos ausentes no GitHub. Os 21 hashes de origem foram consultados na revisão fixada. O verificador não é assinatura criptográfica, não prova integridade contra adulteração simultânea do manifesto e arquivos, nem garante isolamento de processos concorrentes. O SHA-1 é utilizado exclusivamente para compatibilidade com os identificadores Git existentes. O manifesto precisa ser atualizado e revisado intencionalmente quando os arquivos aprovados mudarem.

## Gate de promoção
Em checkout autorizado completo, executar node scripts/verify-candidate.mjs e exigir 21/21; executar node --experimental-sqlite --test core/tests/*.test.mjs e conferir também a suíte geral permitida. Depois validar build Docker e conteúdo real da imagem, inicialização sem arquivos legados, login técnico, bloqueios, SQLite e desligamento seguro em ambiente isolado. Exigir homologação visual, TLS e critérios de volume/retomada exclusivamente técnica conforme documentos anteriores. Sem publicação automática.
Não foi possível reconstruir integralmente o pacote local nesta rodada. Docker/Podman ausentes do PATH. Não houve build, processo completo do Core após a quarentena, teste visual, nem verificação de disponibilidade prolongada. Verificação dos hashes remotos não equivale à execução do pacote. Classificação mantida: 42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 pendentes, 8 não iniciadas. Próximo lote: auditoria final dos critérios e evidências, sem homologar requisitos não cumpridos.
