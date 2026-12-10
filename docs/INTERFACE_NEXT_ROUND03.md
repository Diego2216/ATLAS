# ATLAS NEXT — rodada 03 / fundação visual e Market Intelligence
Base da8488e. Referência: gravação do operador e protótipo original Aurora.
## Implementação
- Login Aurora por CSS inline complementar. Formulário, IDs, textos, login-client.js, CSP e servidor de autenticação não alterados.
- Cabeçalho 36px, três indicadores de conexão com largura mínima uniforme, navegação com indicador ativo e tipografia ampliada.
- Grade independente com sete mercados e qualidade, disponível antes de qualquer snapshot, com quatro colunas em desktop, duas em telas menores e uma em mobile.
- Histograma observado, sequência de dígitos (não gráfico de preço), entropia, qui-quadrado descritivo, maior repetição e idade do tick. Reutiliza a classificação de recência de AtlasMultiMarket. Sem dados inventados. Estados antigos não são apresentados como ticks atuais também no Command Center.
- Cards legados mantidos no modo clássico; motor e integrações permanecem.
## Evidências desta rodada
Comparação direta: o login original é idêntico após remover exclusivamente o novo bloco CSS. Sintaxe do adaptador compilada em JS. Smoke em DOM simulado com módulo AtlasMultiMarket original: 8/8 módulos; 8 cards antes de feed; 7 dígitos indisponíveis; R_100 recente mostra 3; amostra com idade 16s volta a indisponível, estado desatualizado; alternância clássico/NEXT; botão DEMO não acionado nem alterado. Dois testes estáticos adicionais escritos, ainda não executados pelo Node.
## Pendente
Regressão completa (169 testes esperados), teste de navegador real, revisão de acessibilidade e layout, homologação de login, melhora dos módulos Strategy Lab, Demo Control, Performance, Risk Center, System Health e Settings, motion e desempenho. Não houve deploy. O plano anterior enumerava 103 itens, apesar do rótulo de 100; usar 103 para a contabilização detalhada, sem contar tarefas como concluídas apenas pela presença de CSS.
