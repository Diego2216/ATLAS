# ATLAS NEXT — ciclo inicial de integração visual
Base documental aaa1b12, motor publicado 3cc005b. Backup integral do código publicado: atlas/backup-front-beta-20261209 (3cc005bad958045a018beda398868679429bcfe1). Não inclui dados de conta, armazenamento efêmero do Render ou cofre local. Produção permanece intacta; auto-deploy não reativado.
## Implementado nesta branch
- Camada CSS independente com cinco temas Aurora (padrão), Emerald, Quantum, Titanium e Nebula. Layout fluido, menu lateral, microtransições, reduced-motion.
- Adaptador de apresentação para oito áreas, atalhos 1–8 e integração à busca existente. Modo clássico acessível sem alterar armazenamento de credenciais. Guia original abre modo clássico.
- Central de comando com estados existentes, ring de conexão (não é garantia de prontidão operacional), dados observados, sete sequências de dígitos (não cotações), distribuição radial, motivo de bloqueio.
- Market Intelligence, Strategy Lab, Demo Control, Performance, Risk Center, System Health, Settings reutilizam controles originais. Curva financeira limitada às até 50 linhas efetivamente exibidas da consulta oficial em USD; livro local permanece separado. Sem projeção de ganho.
- Emergência, autorização explícita e controles originais permanecem. Nenhuma chamada de compra nova, alteração de limites, acesso a credenciais ou mudança do modo REAL. Nenhuma exclusão de legado.
## Evidências desta etapa
- Node v22.16.0, ZIP original 3cc005b, npm test: 164/164, 0 falhas (2,41 s). É a linha de base, NÃO é regressão executada do NEXT.
- Comparação direta dos conteúdos GitHub: removendo as duas inclusões CSS e JS, terminal é exatamente o original. 262 IDs originais preservados, referências estáticas do adaptador conferidas e sintaxe JS validada.
- Smoke em DOM simulado na ferramenta de execução JS: oito botões alteram a seleção e título; alternância clássico/NEXT; tema Aurora; controle DEMO não acionado. Não é teste de navegador, layout ou integração real.
- Dois testes de regressão estática adicionados, a executar no pacote NEXT. npm test previsto 166 casos, não afirmar aprovação até executar.
## Pendências antes de promover
- O material do Claude fornecido é PDF de auditoria e capturas, não o HTML/CSS/JS do protótipo. Implementação própria inspirada nos layouts, não cópia pixel a pixel.
- Executar suíte completa do NEXT e teste em navegador real, desktop 1920x1080/1366x768 e mobile. Verificar fluxos, paleta de comandos, temas, alternância, login/cofre, atualizações e bloqueios, sem ordens.
- Validar acessibilidade, contraste e desempenho, reduzir atualizações globais mediante testes; tokens do CSS novo não substituem todas as cores legadas. Refinar o visual das áreas internas, gráficos e leitura das proteções para fidelidade ao protótipo. Não declarar WCAG/60fps ou ausência de rolagem sem medidas.
- Rede do ambiente local não resolve raw.githubusercontent.com, impedindo copiar os assets candidatos diretamente para executar a regressão do pacote integral. CI ainda bloqueado por faturamento. Sem publicação automática; deploy manual específico somente após revisão. Reversão: 3cc005b.
