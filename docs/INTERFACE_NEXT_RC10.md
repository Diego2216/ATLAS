# RC10 — laboratório DEMO opcional
Base RC09 0455f76. A pedido do operador, flexibilização exclusivamente virtual.
- Padrão protegido inalterado: 5 contratos por teste, 20/dia, 100 ticks e tetos originais de perdas/drawdown.
- Checkbox explícito Laboratório DEMO: até 50 contratos por teste, 10 ticks de preparação, sem tetos de perda virtual ou de contratos/dia. Stake mantida USD 0,35–1,00; saldo virtual e capacidade do livro continuam limitando.
- A seleção não persiste entre recargas, é limpa ao desconectar/emergência e não muda durante a execução. Requer nova autorização a cada rodada; não é ativação automática.
- Conta DOT DEMO USD autenticada, feed público recente, aba visível, exclusividade entre abas, ausência de Paper simultâneo, livro/journal íntegros, reconciliação, uma posição por vez, parada e emergência preservados. O bridge REAL permanece somente consulta, sem alteração. Não altera cooldown nem adiciona martingale.
- Feedback específico da preparação e bloqueios; revisão e Risk Center refletem o perfil; diagnósticos sanitizados aceitam até 50 contratos e registram o perfil. Nenhuma alteração do HTML original.
## Evidências
19/19 verificações em DOM simulado com regras e ledger reais, sem enviar solicitações: padrão, perdas, nova autorização, 50/51, stake, preparação, aba oculta, Paper, recência, emergência, conta CR rejeitada, saldo, reset, auditoria e sintaxe. Três testes Node escritos nesta revisão; suíte completa e testes DEMO oficiais em navegador ainda pendentes.
## Publicação
Candidato em atlas/interface-next, não publicado. Não iniciar contratos pela integração ChatGPT. Validar a seleção, gate e retorno ao protegido em navegador antes de aceitar a revisão.
