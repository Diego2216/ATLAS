# ATLAS — Adequação inicial dos caminhos de execução

10/12/2026. Branch atlas/interface-next. Escopo conforme ATLAS_MARKET_COMPLIANCE.md. Nenhuma habilitação REAL, conexão de negociação, ordem, credencial ou alteração de produção. Não é aprovação formal da OpenAI ou parecer jurídico.

## Achados
- Core (core/server.mjs, core/autonomous-runtime.mjs e core/autonomous-engine.mjs) declara execução desabilitada, com processamento público/consultivo. Leitura estática, não prova ausência de outros caminhos.
- O navegador mantinha piloto legado com envio de proposal/buy DEMO e interface vinculada a contratos de dígitos. Mantinha também amostragem Paper e protocolos de contratos. Essas funções não devem ser utilizadas para preparar ou facilitar apostas reais.
- O código de autenticação legado menciona escopo trade inclusive para consultas. Não solicitar novas credenciais de negociação; revisar permissões mínimas e desativar consulta autenticada caso acesso estritamente consultivo não seja possível.

## Alterações verificadas por leitura do GitHub
- 0939c71895b76fc28c22af206171985eaf7609d8: src/beta-run056.js, início e gate bloqueados incondicionalmente; histórico preservado.
- e46cab090b4e0ec361f98e447dcc3e785b8bec7f: src/beta-demo055.js, bridge aceita exclusivamente consulta de contrato existente em sessão DEMO validada, com dois campos de entrada e payload reconstruído. Recusa proposal, buy, campos adicionais e identificadores inválidos. REAL não recebe ordens.
- 090d150e98d466d22979532677e072f0fa362eab: core/terminal.html, suspende amostragem de contratos manual e automática e atualiza textos do painel.
- cb6f515f4f903e8728f277fba6ff241ea273b027: src/beta-intelligence057.js, impede novos protocolos de contratos; não apaga histórico.

## Evidências desta revisão
Quatro arquivos relidos após os commits com igualdade integral do conteúdo. Oito verificações estáticas das barreiras e oito casos funcionais da função isReadOnlyLookup extraída do arquivo remoto: consulta válida aceita; compra, proposta, campo buy adicional, ID zero, ID string, null e campo subscribe adicional recusados. Três arquivos JS compilados sintaticamente em runtime JavaScript isolado, sem execução de seus scripts completos. Não é teste de navegador, rede, Node CI, segurança integral ou homologação de produção. As suítes legadas que esperavam compras DEMO podem precisar de revisão para o novo escopo.

## Próximas ações
Auditar rotas e builds restantes, inclusive código legado dormente, permissões, exibição de métricas específicas de contratos e dados diagnósticos. Remover caminhos de execução incompatíveis remanescentes, sem criar substitutos para apostas. Preservar distribuição descritiva de dados públicos, monitoramento, registros de auditoria e pesquisa educacional independente. Nenhuma modalidade REAL aprovada. Rodada 029 deve restringir backup/restauração ao escopo legítimo de dados e configuração técnica, sem reativação de mecanismos transacionais. Ambiente publicado ainda não recebeu as alterações; não declarar proteção em produção. Progresso das 50 rodadas permanece 28 trabalhadas e 21 encerradas até nova entrega documentada.
