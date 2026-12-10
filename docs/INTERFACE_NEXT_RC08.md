# RC08 — rede interativa do login
Base publicada RC07 aea5fc0. Referências GoBurn: public/assets/terrain.js desenha malha no resize; site.css anima a malha por tide. O comportamento de atração pelo mouse é uma extensão solicitada pelo operador, não uma função encontrada no GoBurn atual.
- Retirados os segmentos e nós SVG fixos; mantidas as ondas decorativas.
- Canvas com até 76 nós em deslocamento contínuo, conexões por proximidade e atração suave dos nós pelo cursor, com ligações diretas ao cursor e brilho local.
- Renderização decorativa local, sem leitura dos campos, armazenamento ou requisições. DPR limitado a 1,5. Pausa em aba oculta, login concluído e pagehide; versão estática com movimento reduzido.
- Formulário original idêntico; login-client.js original preservado como prefixo exato; IIFE isolada acrescentada ao arquivo já servido pelo CSP vigente.
- 15/15 verificações comportamentais em Canvas/DOM simulados: movimento, ligação inicial, acompanhamento do cursor, saída, redução de movimento, retomada, aba oculta, login/logout, pagehide, DPR, camada de fundo, ausência de acesso a credenciais e preservação de autenticação/formulário.
- Novo teste estático acrescentado. Suíte Node integral e inspeção real do efeito ainda pendentes. Nenhum deploy nesta revisão. Publicar apenas o commit específico no Render após validação.
