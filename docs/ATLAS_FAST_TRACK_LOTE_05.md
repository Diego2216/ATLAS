# ATLAS FAST TRACK — lote 05: integração SQLite e proteção do armazenamento
11/12/2026. Branch atlas/interface-next. Base 46875ffe6eee84b256a629053942da846863edd6 confirmada idêntica. Escopo técnico consultivo congelado, sem deploy, contratação, ordens, credenciais financeiras ou retomada.

## Entregas
- 24bea563bf03e4dbc745070bfd9a473ac20f074c: core/store.mjs exige diretório absoluto privado, sem alias simbólico no caminho resolvido; arquivo SQLite e sidecars existentes regulares, privados e sem hard links; cria banco novo exclusivamente com modo 0600 e O_NOFOLLOW. Recusa condições incompatíveis em vez de alterar permissões de bases existentes.
- 2dfa55784ba1fb4d8f685c7a50cb9ceb1fcf540d: Dockerfile prepara /data com modo 0700 e remove admin.mjs, setup.mjs e backup.mjs legados da imagem candidata (não remove arquivos do repositório nem dados). A primeira leitura após commit retornou versão anterior; nova leitura confirmou a alteração, blob 648540c7f45a14d05e21fb2dd84929c1ef9531b9. Docker não executado.
- 7a3b03686aae95401257111ff44a20b7f6ce0f68: nove testes Node/SQLite de permissões, reabertura, arquivos existentes, links simbólicos, hard links, sidecar inseguro e compatibilidade entre openStore, backupPublicData e rehearsePublicRestore.

## Evidência efetivamente executada
Container Node v22.16.0, /tmp/atlas-fast05. Clone continua indisponível por DNS. Reconstrução local de dois módulos remotos, seguida de conferência Git blob e execução da suíte local posteriormente publicada com hash idêntico:
- core/store.mjs f6afd14680947c325c180d1c6fc73cc1c93850eb
- core/public-disaster-recovery.mjs 3fbcd8b07f4b0eb0f8f72d662033fd051de1d202
- core/tests/store-private-backup.test.mjs f3cda7caacce32c250c32b5c928860f0771f1041
Comando node --experimental-sqlite --test core/tests/store-private-backup.test.mjs: 9/9 aprovados, 0 falhas, 0 cancelamentos, 0 ignorados. SQLite real e diretórios temporários. Teste integrado criou a base com o esquema real do Core, gravou somente uma sessão e um evento técnico fictícios, fez backup e restauração isolada, conferiu contagens e preservação do banco original. Nenhuma conexão externa, coleta de cotações ou ordem.

## Limites e decisões
A proteção depende de ambiente local confiável e não garante isolamento contra processos concorrentes maliciosos, exclusividade distribuída ou proteção de dados em repouso por criptografia. Volumes existentes que tenham permissões incompatíveis poderão impedir a inicialização; migração exige revisão explícita de propriedade/permissões e backup prévio, não chmod automático sobre produção. Dockerfile foi apenas inspecionado, não houve build. O backup revisado permanece módulo de ensaio fora da imagem executável, sem restauração automática. A suíte completa do Core, navegador, observações de 24h/7d e auditoria integral de segurança seguem pendentes. Não declarar homologação do armazenamento real do Render.

## Estado
42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 pendentes, 8 não iniciadas. Evidência complementar das rodadas 029, 030, 041 e 044, sem encerrar novas rodadas. Próximo lote: preparar e executar smoke test do servidor completo com SQLite temporário, autenticação de fixture e rede externa bloqueada; validar navegador e critérios de release. Produção preservada, execução financeira e retomada da coleta bloqueadas.
