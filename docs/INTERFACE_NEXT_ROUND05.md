# ATLAS NEXT — rodada 05 / acabamento visual
Base bc3ad87. Alterações restritas ao adaptador de apresentação e CSS.
- Settings dividido em três áreas, com tema, densidade, movimento, desempenho, menu e restauração Aurora. Controles originais reutilizados; preferências locais.
- Microanimações de valores: o valor correto é mostrado imediatamente, sem interpolação financeira fictícia. Redução de movimento e aba oculta respeitadas.
- Atualizações de SVG evitam escritas idênticas; tabela de qualidade só reconstrói com mudança na assinatura; reavaliação de recência local de 1s, sem novas requisições de rede.
- Tipografia, foco, superfícies, iluminação e densidade Full HD refinados. Sem alturas fixas que cortem controles.
## Evidências
20/20 verificações em DOM simulado: 8 módulos; dígito recente; animação e valor correto; movimento reduzido; expiração de recência sem novos ticks; matriz; revisão; performance; risco; densidade; modo eco; menu; restauração Aurora; aba oculta; REAL sem métricas DEMO; modo clássico; controle DEMO preservado; HTML original idêntico após remover duas inclusões; referências de IDs; ausência de novas chamadas de rede/ordens.
## Pendente: rodada 06
171 testes previstos na suíte Node, não executada nesta revisão. Conferir todos os testes, navegador real, resoluções 1920×1080 e mobile, contraste, teclado, login e cofre local, perfis de movimento e tempo de renderização. Não declarar FPS, fidelidade de 95%, ausência de rolagem ou homologação sem medições reais. Nenhum deploy. Backup e produção mantidos.
