# ATLAS — checkpoint de construção 0.3.0
## Entregue no código
- V0.1 preservada; terminal esmeralda, oito áreas iniciais.
- V0.2: adaptador WebSocket público Deriv, catálogo, subscrição de sete mercados, rejeição de entradas inválidas, watchdog, separação de séries; Cross-Market, Differ, auditoria, arquivo local, exportação.
- V0.3: replay JSON independente com recálculo, duplicidades, divergências, validação de esquema e limite de arquivo; coortes fixas por dígito anterior; cabeçalho separado por fonte; descarte de série após reconexão e lacuna; cancelamento por mudança de contexto; preferências visuais locais.
## Estado
Construído, não homologado. Nenhum teste foi executado nesta fase. Feed público não foi conectado em navegador real. Não há conta, depósito, compra, execução externa, score preditivo, Copy Trade, Gale ou promessa de vantagem.
## Próxima fase
1. Conferir layout e navegação no navegador, teclado e responsividade.
2. Testar WebSocket, catálogo, precisão, símbolos disponíveis, interrupção, reconexão, separação de séries e cancelamentos.
3. Testar funções estatísticas, replay malformado, duplicidades e divergências.
4. Testar arquivo local, CSV, JSON, limites, emergência, dados ausentes.
5. Homologar pesquisa independente; definir hipóteses antes de implementar novos indicadores, sem reproduzir fórmulas proprietárias desconhecidas.
