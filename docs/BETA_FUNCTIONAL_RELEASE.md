# ATLAS Beta funcional — revisão de candidata
30 rodadas do planejamento inicial executadas; isso não implica conclusão de 30 tarefas ou homologação da Beta.
## Portões de publicação
- [x] Alterações versionadas em branch exclusiva; main e V1.0 preservadas.
- [x] Testes isolados de sessão, feed, armazenamento, pesquisa descritiva e auditoria.
- [x] Painel Beta com fonte própria e percentuais históricos explicitados.
- [ ] Runner Node integral (incluindo testes HTTP, SQLite e criptografia).
- [ ] CI verde. Runs 48391237467, 48390705473, 48389192152, 48388710364 falharam; causa não comprovada.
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
