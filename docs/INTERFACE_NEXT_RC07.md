# ATLAS NEXT — RC07 / ajuste de homologação
Base RC06 0df4395. Candidato de código 978f8ff.
## Escopo
- Strategy Lab: seis áreas selecionáveis (Visão geral, Pesquisa Paper, Protocolo, Digit Monitor, Histórico e auditoria, Análise avançada), sem duplicar manipuladores de execução ou remover IDs. Visão geral conserva matriz, distribuição e resumo Paper; seletor de janela reflete controle existente.
- Market Intelligence: grade compacta de oito cards, área de observações separada e janela vinculada ao seletor existente.
- Login: referência real do GoBurn public/assets/terrain.js e site.css (malha ondulada), adaptada para SVG decorativo ciano com pontos de conexão e movimento reduzido. Nenhuma alteração de CSP, autenticação ou rede.
- Layout fluido sem zoom CSS nem redução artificial da escala. Legibilidade em 1920×1080 a 100% é objetivo a confirmar em navegador real; áreas secundárias podem rolar, sem cortar controles.
## Evidências
16/16 verificações de navegação e integridade em DOM simulado; 8/8 testes estáticos do NEXT em executor JavaScript equivalente, não Node completo. Terminal idêntico ao Beta live 3cc005b após remover inclusões NEXT; login idêntico após remover apenas os elementos decorativos e CSS adicionais; diff sem mudanças inesperadas no motor. Nenhuma nova chamada de rede ou ordem. Suíte integral estimada: 172 testes.
## Publicação
Serviço Render atlas-core-preview: plano Free, branch main, autoDeploy=no. Main aponta para d384e42, anterior ao Beta live. O conector de deploy só recebe serviceId e clearCache, não commit SHA; dispará-lo agora seria publicar revisão incorreta. Não alterar main nem disparar deploy de revisão errada. Após a regressão integral, selecionar Manual Deploy > Deploy a specific commit no painel Render e o SHA exato do candidato, se a interface permitir a branch NEXT. Manter backup e rollback 3cc005b. Verificar primeiro feed público, sem capital real. O preview local tem política que bloqueia conexões externas; erros WebSocket nele não demonstram falha do feed em produção.
## Pendências
Executar 172 testes no ZIP candidato; confirmar layout no navegador a 100%, acessibilidade de todas as áreas, motion e feed público; publicação ainda não efetuada.
