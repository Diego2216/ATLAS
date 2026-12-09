# ATLAS Beta funcional — revisão de candidata
30 rodadas do planejamento inicial executadas; isso não implica conclusão de 30 tarefas ou homologação da Beta.
## Portões de publicação
- [x] Alterações versionadas em branch exclusiva; main e V1.0 preservadas.
- [x] Testes isolados de sessão, feed, armazenamento, pesquisa descritiva e auditoria.
- [x] Painel Beta com fonte própria e percentuais históricos explicitados.
- [x] Runner Node integral (incluindo testes HTTP, SQLite e criptografia) — relatório local do operador: 164/164, inventário conferido.
- [ ] CI verde — bloqueio de faturamento confirmado pela anotação do GitHub; alternativa de regressão local documentada.
- [ ] Homologação visual em desktop e telefone.
- [ ] Login/F5/logout/cofre, feeds públicos, consultas de saldo e histórico somente leitura na candidata.
- [ ] Confirmação de configuração e autorização de deploy.
## Roteiro seguro de homologação
Verificar primeiro o login, ausência de credenciais nos logs e sessão expirada; depois leitura dos sete mercados, indicação de feed antigo, consistência de contadores e histórico local. Usar dados sintéticos para cenários financeiros e de falha; não efetuar compras, vendas ou contratos, inclusive DEMO. Conferir comportamento de layout, navegação e recuperação de erro. Não promover branch sem regressão e autorização.
## Publicação
Versão anterior continua em https://atlas-core-preview.onrender.com/. /progresso atualmente aponta para V1.0; a mudança exclusiva da Beta está na candidata. Não houve deploy nem novos serviços. Falha DNS no ambiente local impediu clonar o repo mesmo com Node 22.16.0 disponível. Não atribuir conclusão ou validação integral.

## Revisão adicional — ciclo 7
- Node real SQLite: 3/3 aprovados, dois casos originais e um novo caso de retenção. Defeito reproduzido antes da correção. Não equivale a suíte integral.
- CI segue bloqueado: 48397428797 / 148637564811, steps=null, log 404. Workflow agora inclui testes Core; não há confirmação de execução verde.
- Navegador local bloqueou file:// por política administrativa. Não houve homologação visual ou integrada.
- Não publicar até regressão integral e homologação autorizada; nenhuma operação financeira.

## Revisão adicional — ciclo 8
- 10/10 casos Node 22.16.0: 4 HTTP, 3 criptográficos e 3 SQLite (regressão repetida). HTTP usa terminal/cliente sintéticos; criptografia usa extrato conferido, não módulo integral. Não são testes de produção.
- CI 48398136940 / 148640124135 failure, steps=null, 404 BlobNotFound. DNS ainda impede clone.
- Não publicar; pendentes suíte integral, CI e homologação real. Nenhuma operação financeira.

## Revisão adicional — ciclo 9
- 26 verificações JS isoladas aprovadas; seis novos casos de integridade de relatórios e armazenamento.
- CI 48398831774 / 148642584922 failure, steps=null, 404 BlobNotFound. Nenhuma nova evidência de homologação em navegador ou regressão Node integral.
- Não publicar até aprovação dos portões. Nenhuma operação financeira.

## Ciclo 10 — consolidação
3/8 portões atendidos, 5 pendentes. Dois novos testes reais SQLite aprovados, 36 referências de interface e arquivos Docker conferidos estaticamente. CI 48399885827 / 148646359645 failure, steps=null, log 404 BlobNotFound. Consultar BETA_FUNCTIONAL_HANDOFF.md para evidências e próximos passos. Publicação bloqueada.

## Ciclo 11 — regressão parcial em Node
26/26 casos aprovados em sessão, criptografia e progresso (6 novos). Módulo completo do cofre importado, sem DOM/passkey física. Código e testes alterados conferidos com hashes Git. CI 48404048661 / 148661327707 failure, steps=null, 404 BlobNotFound; causa não confirmada. Portões continuam 3/8, sem deploy.

## Checkpoint operacional — 09/12/2026 (após rodada 60)
Evidência do operador na versão publicada 0.6.3 em outro computador: acesso, Deriv ON, feed público, Core 7/7 (483 ticks e zero descontinuidades na consulta anterior), GitHub Issue privada #10 confirmada por leitura (atualizada 19:17:23 BRT). JSON Paper conferido: 50 amostras, 34 WIN, 16 LOSS, 50/50 classificações corretas, 49 intervalos de epoch de 2s, zero epochs duplicados, coleta encerrada. JSON DEMO do operador: um contrato virtual, ciclo de cinco eventos, perda virtual USD 0,35, nenhuma ordem realizada pelo assistente. Indicadores, Paper e DEMO passam a ter evidência inicial; financeiro mantém confirmação parcial anterior, sem conciliação integral. Pela convenção já registrada (100 por setor com confirmação inicial, 50 nos demais), índice estimado 90% e validação inicial 80% (8/10); sete setores com confirmação funcional na sessão, financeiro parcial. Referência anterior 75%/50% preservada como histórico. Não é percentual de implementação medida nem homologação da candidata. Proteções e estabilidade permanecem parciais. Portões da candidata 3/8, roteiro 30/30, 60 rodadas abordadas. Pendências: CI, regressão integral, interface e integrações da candidata, autorização de deploy; histórico sem metadados completos e UX de limites. Sem nova execução financeira, deploy ou expansão de escopo.

## Checkpoint — regressão integral local aprovada (09/12/2026)
Operador executou `npm test` no Windows após atualizar tests/beta-login060.test.mjs conforme commit 4784bc7fc480f5c255800de27a8dcd69464e5857. Primeiro relatório: 158/159; falha na referência antiga do validador 060. Segundo relatório fornecido pelo operador: 159 testes, 159 aprovados, 0 falhas, 0 cancelados, 0 ignorados, 0 todo, duração 6653,146 ms. Comando: node --experimental-sqlite --test tests/*.test.mjs core/tests/*.test.mjs. Evidência declarada pelo operador, sem hash integral do checkout ou execução independente nesta etapa. Regressão integral local: atendida para a cópia testada. GitHub Actions permanece bloqueado por faturamento; não houve execução de CI verde. Alternativa de custo zero: regressão local documentada, sem remover controles de segurança. Dos 8 portões originais, 4 atendidos, 4 pendentes (CI, navegador, integrações da candidata somente leitura e autorização/configuração de deploy). Estimativas funcionais 90%/80% mantidas, distintas dos 100% de aprovação dos testes. Nenhuma operação financeira, deploy ou mudança funcional neste checkpoint; V1.0 permanece pausada.

## Ciclo 13 — checkpoint 09/12/2026 (rodadas 61–65)
Prioridade redirecionada para homologação local sem custo: commits 6f8f78b, 0422975 e 52df7b4 implementam origem local explícita, launcher loopback com senha temporária e dois testes de isolamento. Capturas do operador confirmam 161/161 testes, zero falhas/cancelados/ignorados/todo, 5862,6226 ms; servidor 127.0.0.1:8765 iniciado e terminal autenticado com interface do cofre aberta. Sem conferência independente de hash integral. DERIV/GITHUB/CORE OFF esperados pela política local sem conexões externas. Nenhuma credencial ou senha temporária registrada. Proteções passam a ter evidência inicial combinando bloqueio de configuração inválida observado na Beta publicada, login local e regressão da candidata; estabilidade ainda parcial. Convenção histórica: 95% índice estimado, 90% confirmação inicial (9/10), 100% regressão da cópia testada, 4/8 portões originais. Não equivale à conclusão de implementação ou homologação integrada. Restam navegação desktop/mobile, F5/logout, integração somente leitura da candidata e autorização/configuração de publicação; CI bloqueado por faturamento, alternativa local documentada. Pendências de histórico e UX de limites não corrigidas neste ciclo. Nenhuma ordem, deploy ou custo adicional. V1.0 pausada.

## Checkpoint — 09/12/2026, 19:51 BRT (após rodada 75)
Relatório local do operador: 164/164 testes aprovados, 37 arquivos de teste, zero falhas/cancelados/ignorados/todo, código de saída 0, duração 10439,6234 ms, Node v26.15.0 informado, inventário inalterado durante execução. Comparação do inventário com árvore Git da revisão 3cc005bad958045a018beda398868679429bcfe1: 112 entradas únicas, 7413 bytes da lista canônica, FNV-1a 64 coincidente 0bff8f925ef06b8d; inclui core/Dockerfile. Contagem anterior 111 excluía inadvertidamente Dockerfile por filtro incorreto. Comparação agregada de caminhos e hashes Git blob reportados, não execução independente nem atestado criptográfico do ambiente. Escopo: código/configuração/testes abrangidos pelo executor, não todos os arquivos do repo. Os três novos testes de histórico e interface foram aprovados. Não há CI verde: conta bloqueada por faturamento. Mantidos índices 95%/90% e 4/8 portões originais, regressão local 100%. Restam confirmação visual da revisão atual, inclusive mobile, sessão e integrações somente leitura da candidata, conciliação e autorização de publicação; checklist anterior não equivale à confirmação independente. Sem deploy, ordens ou custo adicional; V1 pausada.

## Auditoria pré-publicação — após checkpoint de 164 testes
Render consultado diretamente: serviço atlas-core-preview (srv-dccmu1h42hec73dv9lpg), plano Free, uma instância, Docker, branch main, autoDeploy por commit, deploy ativo dep-dccrvgcs728c73a178bg, revisão d384e42fb6d5894c8b594ce3c0c5fa3fc4548a63. Preservar essa revisão como referência de reversão. Candidata testada: 3cc005bad958045a018beda398868679429bcfe1. Comparação das árvores Git completas: 22 caminhos alterados, 24 adicionados, nenhum removido. Variáveis esperadas de preview e login constam no serviço por nome; valores não consultados. Dockerfile usa node:22-bookworm-slim, enquanto relatório local informou Node v26.15.0; compatibilidade integral no runtime de publicação ainda requer confirmação. Nenhum deploy, alteração de branch, variável, serviço ou plano realizado. Portões originais 4/8; homologação visual e integrada e autorização permanecem pendentes. Antes da promoção: confirmar runtime Node 22, plano Free e configuração de login; controlar revisão exata e evitar auto-deploy não intencional; somente após autorização, homologar em modo de consulta, com possibilidade de reversão à revisão ativa anterior. Não realizar ordens, inclusive DEMO. Render Free possui armazenamento efêmero; exportar dados locais relevantes antes de intervenções. V1.0 pausada.
