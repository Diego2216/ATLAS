# ATLAS NEXT — rodada 04
Base 72ec20e. Refinamento visual de cinco módulos, sem alterações do motor.
- Strategy Lab: matriz 10×10 a partir da janela observada recente, distribuição e referência uniforme de 10%, resumo da pesquisa Paper, estados indisponíveis.
- DEMO Control: revisão informativa dos parâmetros existentes e valor virtual total solicitado, motivos do bloqueio do motor original e estilo da autorização existente. Nenhuma autorização ou compra automatizada pelo adaptador.
- Performance: gráfico acumulado e drawdown em USD, resultados e WIN/LOSS/empates do recorte dos até 50 contratos exibidos. Não confundir com livro local, histórico total, saldo ou previsão.
- Risk Center: três medidores circulares (contratos diários, perdas brutas diárias, drawdown local). Dados indisponíveis quando desconectado ou em REAL; limites originais.
- System Health: estados das cinco conexões e composição em três colunas em desktop, preservando auditoria e qualidade.
- Correção da idade dos snapshots quando não há novos eventos; ajuste da precisão de exibição dos arcos.
## Validação
14/14 verificações diretas em DOM simulado, reutilizando os módulos originais AtlasMultiMarket e AtlasDemoLedger: navegação, matriz 100 células/4 transições de fixture de 5 dígitos, supressão de dados antigos, revisão, histórico de fixture (2 WIN, 1 LOSS, 1 empate, 50% dos 4 contratos, -0,82 USD, drawdown 1 USD), risco 100/42/20%, offline/REAL indeterminado, alternância clássica, controle original intacto, igualdade do markup original após remover duas inclusões, referências de IDs e ausência de novas chamadas de rede/ordens no adaptador. Valores citados são fixtures de teste, não dados da conta.
## Pendências
170 testes previstos na suíte Node, não executada nesta revisão. Layout, responsividade, acessibilidade, fluidez e fluxos devem ser verificados em navegador real. Settings, motion e acabamento final ainda precisam de refinamento. Nenhum deploy ou alteração de credenciais.
