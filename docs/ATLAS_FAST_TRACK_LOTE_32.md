# ATLAS FAST TRACK — lote 32: pré-requisitos e roteiro de homologação visual Mobile
12/12/2026. Base 75e9a17362c1272ccf58942ff6fc0e260d84dc7e confirmada idêntica. Branch atlas/interface-next. Runtime fixado em 78772d4881a6c01d6dd4af26e90322a1b26ce0f4. Sem deploy, alteração de produção, credenciais reais ou retomada de coleta.

## Evidência executada
A cópia integral anterior não estava presente no container desta sessão. Recuperados em /tmp/atlas-fast32/core os arquivos mobile.html (214acbd10a1bfcff7a83f1d14c3de96bd8591aba) e mobile-manifest.webmanifest (abe923adca7d57ada54c20d9ecfedc293a88c366), hashes locais confirmados via git hash-object.
Node v22.16.0. Comando node --test core/tests/mobile-visual-prerequisites.test.mjs: 7/7 aprovados, zero falhas, cancelamentos, ignorados ou todo, duração 150.661156 ms. Suite nova verifica declarações de idioma/viewport, áreas seguras e largura, altura mínima dos controles e foco, rótulos e autocomplete do login, regiões de status e listas, consistência do manifesto e contraste calculado de sete pares de cores declaradas (meta interna 4,5:1). São verificações estáticas de fonte, não medições de layout computado nem certificação de acessibilidade.
Chromium encontrado no PATH; não executado, respeitando o bloqueio de navegação anterior. Docker e Podman não encontrados no PATH. Não reexecutada a regressão conjunta de 92 casos do lote 31 nem a verificação local de 21/21 deste pacote nesta sessão.
ef20b98c1d729ac23e96ba5c30bec751a0b441c7: nova suíte, blob 882cf227016f7c8b126efcefa5d7a90b66d1e5ec, igual ao arquivo local.
ec0c95b5ce17784d029e1709cb663c1d9e4ddb88: evidência textual browser_mobile atualizada, blob a01876cc7f18127597df6a4e5e90324deb0189c5. Sem mudança de marcas ou runtime.

## Roteiro manual (todos os itens pendentes)
Pré-condição: candidata da revisão fixada disponível em ambiente autorizado e isolado, sem coleta, sem execução financeira, com base descartável e credenciais de teste. Não usar a versão main publicada como prova da candidata. Registrar revisão, dispositivo, versão do sistema e navegador, data/hora, largura CSS, resultado observado, evidência e defeitos. Não capturar senhas, cookies ou dados privados.

| ID | Cenário | Aceitação esperada | Estado |
|---|---|---|---|
| M01 | Safari iPhone em retrato e paisagem, larguras CSS 320, 375, 390, 430 quando disponíveis | Conteúdo sem rolagem horizontal inesperada, áreas seguras respeitadas, textos legíveis | Pendente |
| M02 | Zoom e texto ampliado | Sem perda de rótulos, botões acessíveis, rolagem vertical permitida | Pendente |
| M03 | Teclado e VoiceOver | Ordem de foco coerente, rótulos anunciados, mensagens de status compreensíveis | Pendente |
| M04 | Entrada sem sessão | Dashboard oculto, login visível após verificação, nenhum conteúdo privado exibido | Pendente |
| M05 | Login fictício válido e inválido | Erro legível sem revelar dados; sessão válida mostra painel técnico | Pendente |
| M06 | Atualização e expiração da observação | Após 15 segundos, métricas não confirmadas substituídas por travessões e comandos de parada desabilitados | Pendente |
| M07 | Alternar aplicativo, voltar e expirar sessão | Dados privados ocultados, nova verificação antes de mostrar painel | Pendente |
| M08 | Logout normal e falha de revogação simulada | Painel oculto, falha explicitamente informada; testar também recarga, sem presumir persistência da trava local | Pendente |
| M09 | Offline e reconexão | Nenhum fallback de dados privados em cache; nova consulta após retorno | Pendente |
| M10 | Adicionar à Tela de Início em iOS | Ícone, nome, abertura e escopo coerentes; verificar comportamento real sem prometer instalação | Pendente |
| M11 | Pausa/emergência somente na base descartável | Confirmação explícita, estado técnico verificável, nenhuma retomada disponível | Pendente |
| M12 | Sessão e HTTPS hospedados | Certificado válido, cookie Secure/HttpOnly/SameSite, logout revoga sessão; evidência redigida sem segredos | Pendente |

Não registrar aprovação sem execução real; capturas devem representar o código efetivo e não o mockup. Falhas devem gerar reprodução e nova revisão se exigirem alteração do runtime. Browser_mobile e tls_session continuam pendentes até evidência suficiente. Nenhuma promoção automática.

## Próxima prioridade
Lote 33: diagnosticar as condições de infraestrutura isolada, sem contratar serviços, modificar a versão publicada ou executar módulos legados. Mantidos 3/12 critérios da candidata e as classificações históricas 42/50 rodadas trabalhadas e 22/50 encerradas. A validação de 21/21 do lote 30 permanece registrada para a revisão inalterada, não foi repetida nesta sessão.
