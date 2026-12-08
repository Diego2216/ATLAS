# ATLAS 0.4.1 — Visual Experience
Stack proposta no estudo PROBEAR: HTML/CSS moderno, GSAP, SVG, Lightweight Charts, Apache ECharts, Lucide, Geist Sans/Mono. A implementação PROBEAR 0.5.1 havia optado por CSS/SVG/JS nativos; esta revisão ATLAS incorpora a stack proposta como camada opcional de apresentação.
- GSAP: transição curta somente na mudança de tela; respeita preferência de sistema e controle manual.
- ECharts: distribuição de dígitos e heatmap de transições; dados descritivos, sem previsão.
- Lightweight Charts: sequência ordinal de dígitos recebidos, eixo de tempo oculto e escala 0–9; não é cotação. Atribuição TradingView.
- Lucide: SVGs de navegação; Geist Sans/Mono: tipografia e números tabulares.
- CSS moderno, container queries, foco visível, layout compacto em desktop, rolagem interna e fallback nativo.
- Vite: build local opcional, sem CDN em runtime; assets gerados em dist. npm install; npm run build; npm run preview.
O HTML fonte continua funcional sem build (gráficos nativos). Não há alteração pretendida nas regras de amostragem, dados ou execução. Adaptador visual recebe cópia de dados já existentes por evento; não acessa credenciais ou serviços de rede. Nenhum teste, instalação npm ou build executado nesta rodada. Dependências e desempenho ainda precisam ser validados.
React/TypeScript, Rive, Lottie, Three.js/WebGPU, Storybook e ferramentas de testes permanecem fora desta entrega. 
