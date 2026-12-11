# ATLAS FAST TRACK — lote 09: auditoria do pacote e critérios de promoção
11/12/2026. Branch atlas/interface-next. Base 049eb1c190e74aa0442579da131a56c79000a40c confirmada idêntica. Escopo técnico consultivo congelado; sem deploy, alteração em produção, contratação, ordens ou retomada.

## Inspeção realizada diretamente no GitHub
- Dockerfile blob 648540c7f45a14d05e21fb2dd84929c1ef9531b9: imagem Node 22, USER node, /data criado com modo 0700, 20 arquivos core explicitamente copiados e COPY src/ integral. Os módulos admin.mjs, setup.mjs e backup.mjs não estão no COPY explícito.
- Os 20 arquivos core explicitamente listados foram localizados e lidos: store, readiness, technical-service-state, server, login, mobile-status, mobile-history, public-collector-control, public-collector-control-file, mobile-recovery, login.html, progress.html, progress.js, login-client.js, terminal.html, mobile.html, mobile-client.js, mobile-manifest.webmanifest, mobile-icon.svg, mobile-sw.js.
- Inspeção estática dos imports relativos dos 10 módulos .mjs: 11 referências, sendo 9 intra-Core e 2 em src/. Todas as referências diretas estão cobertas pelas instruções COPY. Os dois arquivos src referenciados foram lidos. Isso não verifica dependências dinâmicas ou transitivas de todos os scripts do navegador.
- Os cinco assets Mobile permanecem nos hashes do lote 08. Os três arquivos de inicialização antes representados por fixtures foram lidos diretamente do repositório: login.html e1344fde82d2963b03cbe02041c2e8099d91417a; login-client.js 3c1a704ce9815dcd2779a3be82e63d330dcb1506; terminal.html 70e891c2d472e2c6c8256294ae20de4ee0566ebd. Não foram executados neste lote.
- terminal.html contém 21 scripts externos ao documento via caminhos relativos src/ (incluindo módulos legados de DEMO e cofre). O empacotamento amplo de src/ e o acesso autenticado genérico a scripts exigem revisão individual antes de promoção. A ausência de módulos administrativos no COPY core não constitui prova de isolamento de todo o terminal.
- progress.js mantém referência a api.github.com; a página de progresso tem política própria. Não se declara toda a interface sem dependências externas.
- Node local v22.16.0 disponível; Docker/Podman não encontrados no PATH, cópias temporárias de lotes anteriores não disponíveis neste ambiente. Build não executado. Nenhuma regressão Node ou teste visual executado neste lote.

## Gate de release — NÃO APROVADO
| Critério | Estado |
|---|---|
| Existência dos 20 arquivos Core e dos 2 imports diretos em src | Verificado estáticamente |
| Execução como usuário não root e criação de /data privado | Declarado no Dockerfile; sem build |
| Testes SQLite e backup isolado | Evidência histórica lote 05 |
| Processo Core e HTTP autenticado | Evidência histórica lotes 06–07, com fixtures de inicialização |
| Entrega dos assets Mobile | Evidência histórica lote 08 |
| Isolamento completo do terminal legado | Pendente; impedir promoção |
| Build e inspeção da imagem resultante | Pendente |
| Navegador, cookies, PWA e TLS | Pendente |
| Permissões de volume existente e migração segura | Pendente |
| Observações 24h e 7 dias | Pendente |
| Auditoria integral de segurança e conformidade | Pendente |

## Decisão
Não alterar a imagem nem a produção neste lote: retirar scripts do terminal sem um inventário revisado poderia quebrar a interface e não demonstraria isolamento efetivo. Priorizar revisão das superfícies legadas e uma lista explícita de componentes técnicos permitidos na candidata. Não restaurar coleta, credenciais financeiras ou funcionalidades de execução. Não contornar restrições do navegador. Não tratar resultados estatísticos como sinais.
42/50 rodadas trabalhadas (84%), 22/50 encerradas (44%), 20 trabalhadas ainda pendentes, 8 não iniciadas; números herdados do checkpoint lote 08, sem reclassificação sem evidência individual. Lote 09 acrescenta auditoria estática, não homologação integral.
