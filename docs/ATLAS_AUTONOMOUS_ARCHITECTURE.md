# ATLAS AUTONOMOUS — arquitetura-alvo e decisões de produto

Registro de planejamento aprovado em conversa em 10/12/2026 (horário de Brasília).
Base operacional: ATLAS NEXT Aurora RC10, commit 944335207f2261957ec98bd974c9746698f5206f, confirmado live no Render em 09/12/2026 às 23:52:39 BRT. Este documento é especificação, não declaração de funcionalidades implementadas nem autorização para ordens reais.

## 1. Definição e escopo
ATLAS — Synthetic Intelligence System: plataforma independente de análise estatística, pesquisa Paper, execução experimental DEMO, auditoria e gestão de disponibilidade para índices sintéticos da Deriv. Evolução Autonomous: motor 24/7 independente de computador, navegador e celular, controle remoto, recuperação e contingência. Preservar identidade Aurora, os oito módulos existentes e histórico.
Não presumir previsibilidade, lucro ou vantagem estatística. Validar hipóteses em dados independentes e pagamentos oficiais.

## 2. Baseline versus arquitetura futura
RC10: motor no navegador; perfil DEMO protegido por padrão; Laboratório opcional até 50 contratos/rodada, 10 ticks, sem teto diário ou de perda virtual, stake USD 0,35–1,00. Mantém saldo, integridade, exclusividade, reconciliação, emergência. 19 verificações simuladas passaram; homologação real em navegador e suíte integral pendentes. REAL exclusivamente consulta. Render Free e armazenamento efêmero não garantem 24/7.
Futuro: servidor de execução independente e persistente, painel/gerenciamento separado, armazenamento primário e contingência, watchdog externo e possibilidade de failover. Provedores, custos, RPO/RTO e topologia física ainda a definir. Não assumir redundância já contratada.

## 3. Módulos
| Módulo | Responsabilidade |
|---|---|
| Core | Infraestrutura e coleta 24/7 |
| Intelligence | Análise estatística |
| Strategy | Hipóteses e validação |
| Engine | Execução experimental exclusivamente DEMO nesta fase |
| Guardian | Autorização, segurança, integridade e limites |
| Storage | Persistência, backups, diário financeiro e outbox |
| Mobile | PWA instalável no iPhone, painel de saldo virtual, resultados, histórico e status |
| Notify | Push de WIN/LOSS, resultados, falhas, recuperação, pausa e alertas; preferências e resumos |
| Remote | Pausa, emergência, retomada autorizada, diagnóstico e reinicialização |
| Wallet | Consulta financeira; futuro acesso ao saque oficial, sujeito a elegibilidade e confirmação do titular |
| Recovery | Diagnóstico e reparo específico por serviço |
| Watchdog | Monitor externo independente do servidor principal |
| Contingency | Continuidade com dependências secundárias indisponíveis |
| Failover | Substituição de infraestrutura com garantia de motor único |
| Sync | Reenvio persistente e deduplicado dos registros |
| Rollback | Retorno a versão estável, preservando estados compatíveis |
| Disaster Recovery | Reconstrução a partir de backups testados |

## 4. Operacional 24/7
O motor DEMO conecta diretamente à Deriv em infraestrutura independente do painel Render/GitHub, com persistência durável. Autorização explícita e revogável para sessão experimental autônoma; escopo limitado à conta virtual autenticada. Não disparar ordens a partir de notificações ou diagnósticos. Uma posição por vez; confirmar resultado oficial, reconciliar antes de novas entradas após falhas. Sem martingale, depósitos automáticos ou recuperação financeira automática. O operador controla pausa e emergência pelo celular. Fechar app/navegador não deve parar o motor futuro.

## 5. Mobile, notificações e carteira
PWA iPhone como primeira opção; push com autorização do usuário, exemplos de ganho/perda distinguindo DEMO e REAL, mercado, horário, resultado líquido, falha e serviço afetado. Dados sensíveis minimizados. Tela principal: status, saldo, resultado, histórico, métricas, pausa/emergência. Confirmação do comando pelo servidor (não simular sucesso), estado não confirmado quando sem comunicação. Canal secundário para comandos/monitoramento quando painel principal cair; comandos autenticados, idempotentes e auditados.
Wallet: saldo DEMO não sacável. Futuro encaminhamento oficial de saque Deriv, sujeito a modalidade disponível na conta brasileira, KYC, titularidade, taxas/limites e confirmação do usuário. Não armazenar credenciais bancárias nem delegar saques ao motor. Não implementar transferência real nesta fase.

## 6. Estados e gatilhos
- ATIVO: serviços essenciais íntegros, motor DEMO efetivamente autorizado e em execução.
- ATIVO EM CONTINGÊNCIA: motor íntegro e ativo, falha secundária, persistência durável disponível.
- SINCRONIZANDO: fila pendente em reenvio; status operacional indicado separadamente.
- RECUPERANDO: reparo e validação em andamento; novas entradas bloqueadas se dependência essencial afetada.
- PAUSADO: ordem manual, persistente entre reinícios.
- INOPERÁVEL: dependência essencial ausente; causa identificada ou explicitamente desconhecida.
- BLOQUEADO: emergência, autorização ausente, inconsistência crítica, risco financeiro ou duplicidade.
- DEGRADADO: serviço secundário indisponível; não confundir com motor desligado.
Exibir serviço, causa verificada (ou hipótese rotulada), horário, última confirmação, tentativas, fila e ação correspondente. Botão Diagnosticar e recuperar/Reiniciar serviço; exemplo Render desconectado. Se todos os serviços essenciais voltarem e a autorização DEMO continuar válida, retornar automaticamente a ATIVO após reconciliação e validação de estabilidade. Nunca limpar pausa manual, emergência ou bloqueio financeiro por reset. REAL não recebe retomada automática.

## 7. Contingência e sincronização
Render/GitHub/notificações/painel indisponíveis: motor DEMO independente continua se Deriv, autenticação, feed, exclusividade e armazenamento seguro estiverem disponíveis. Banco principal indisponível: alternar para persistência secundária verificada. Internet principal: conexão reserva, quando disponível. Falha do motor: failover condicionado a provar que o anterior perdeu a autoridade de execução.
Persistir antes de transmitir: diário de intenções e resultados, identificador único, mercado, parâmetros, stake, cotação, liquidação, hora, status de envio e falhas. Outbox durável, confirmação de recebimento, reenvio com backoff, deduplicação e auditoria; não reenviar compras cegamente. Preservar contratos pendentes e reconciliar com fonte oficial. GitHub apenas diagnósticos sanitizados, sem PAT, OTP, IDs sensíveis ou dados pessoais; detalhes financeiros completos no armazenamento privado autorizado.
Garantir exclusividade distribuída (lease/fencing ou mecanismo equivalente validado); em dúvida sobre posse do motor, parar. Se não houver armazenamento íntegro disponível, parar novas entradas. Limitar fila, alertar capacidade e não descartar dados financeiros.

## 8. Matriz de recuperação
| Falha | Resposta proposta |
|---|---|
| WebSocket Deriv, feed congelado | Reconexão, reassinatura e nova janela íntegra |
| Sessão expirada | Renovar somente se permitido e autorizado |
| Render, GitHub, notificações | Contingência, recuperação específica, sincronização posterior |
| Banco indisponível | Alternar persistência, checar integridade |
| Processo travado, memória alta | Watchdog reinicia processo; recuperar estado |
| Servidor indisponível | Failover com exclusividade comprovada |
| Disco cheio | Rotacionar apenas logs descartáveis, alternar storage ou parar |
| Rede principal indisponível | Usar rede secundária se houver |
| API rate limit | Backoff e respeitar limites |
| Compra/liquidação incerta | Consultar Deriv; não repetir compra sem confirmação |
| Dados inválidos | Isolar amostras inválidas, reconstruir janela |
| Versão defeituosa | Rollback seguro para versão estável |
| Perda de infraestrutura | Restaurar backups testados |
Diagnóstico automático, tentativas limitadas por ciclo e intervalos progressivos, monitoramento independente, alerta ao celular e confirmação de recuperação. Não afirmar causa quando não comprovada. Disponibilidade alvo 99,99% como meta de engenharia, não garantia; dependência Deriv limita disponibilidade ponta a ponta.

## 9. Paradas inevitáveis ou deliberadas
Indisponibilidade total da Deriv ou de todas as redes, descontinuação de API sem alternativa, bloqueio da conta, revogação de credencial, impedimento regulatório, perda simultânea de infraestrutura e backups, comprometimento de segurança, falta de exclusividade comprovada, saldo insuficiente, limite atingido, estratégia invalidada, pausa manual, emergência ou autorização suspensa. Não contornar essas condições. Notificar causa, preservar dados e aguardar condições seguras ou intervenção. Recuperação não equivale a autorização.

## 10. Homologação e capital experimental
Proposta de marcos: estabilidade DEMO 24h, resistência 7 dias, 10 mil amostras de pesquisa, validação financeira com cotação/settlement oficial e teste independente sem reajuste de estratégia. Medir lucro líquido, ROI, drawdown, sequência de perdas, qualidade dos dados, continuidade, latência, perdas de registros e falhas de recuperação. A quantidade de amostras não comprova vantagem por si só.
Usuário expressou intenção futura de avaliar capital REAL experimental de USD 25 separado da reserva, aceitando perda integral. Isto não é autorização de execução real, nem compromisso de ativação. USD 0,35 equivale a 1,4% de USD 25. Avaliação posterior separada, sem depósitos automáticos, sem martingale, sem bypass de limites, sujeita a evidências e nova autorização. Nesta etapa REAL permanece somente leitura.

## 11. Ordem de desenvolvimento proposta
1. Preservar baseline RC10, homologar navegador e regressão integral.
2. Especificar infraestrutura persistente, custos e segregação DEMO/REAL.
3. Projetar storage, diário, exclusividade, estados e comandos autenticados.
4. Motor DEMO 24/7 e testes controlados de integridade.
5. Recovery, Watchdog, contingência, Sync e failover; validar falhas provocadas.
6. Mobile, Notify e Remote; testar pausa/emergência, perda de comunicação e confirmação.
7. Rollback, backup e Disaster Recovery, testar restauração.
8. Homologação de estabilidade, pesquisa e avaliação financeira independente.
9. Wallet somente consulta e encaminhamento oficial, após verificar elegibilidade; nenhuma habilitação REAL nesta fase.
Sequência proposta para discussão, não cronograma de entrega, não contratação de serviços.

## 12. Critérios de aceite essenciais
- DEMO continua quando painel/GitHub caem, se dependências essenciais permanecerem válidas.
- Nenhuma ordem duplicada nem perda silenciosa de registro sob falhas simuladas; reconciliar incertezas.
- Recuperação de serviço comprovada antes de status ATIVO; indicadores não fictícios.
- Pausa manual/emergência persistem após restart/failover; nenhuma retomada indevida.
- Mobile confirma ações e informa ausência de comunicação; notificação não revela segredo.
- Backup e rollback restaurados em ensaio; fila sincronizada sem duplicidades.
- REAL read-only e saldo virtual não sacável; nenhuma autorização financeira inferida.
- Resultados e limitações documentados; não alegar disponibilidade ou vantagem antes de medir.

## 13. Regra obrigatória de interface — português do Brasil (pt-BR)
Diretriz expressa do responsável pelo projeto em 10/12/2026: **todo o front-end deve estar em português do Brasil**. Aplicável ao painel web, versão móvel/PWA, telas de login, navegação, títulos, rótulos, botões, filtros, tabelas, gráficos, mensagens de validação, erros, estados, confirmações, notificações, acessibilidade (aria-label/title/alt) e textos de ajuda, inclusive estados vazios e telas de contingência. Marca ATLAS e nomes oficiais de mercados/serviços podem ser preservados; explicar termos técnicos ao usuário em português. Usar “Ganho”, “Perda”, “Empate”, “Reconciliação”, “Armazenamento”, “Monitoramento” e “Não confirmado”, evitando WIN/LOSS/EVEN, READY, UNKNOWN e códigos de backend na apresentação. Datas, horas, valores e separadores numéricos formatados em pt-BR; moeda do contrato identificada como USD quando aplicável, sem converter saldo virtual. Identificadores internos e schemas podem permanecer estáveis em inglês; projetar rótulos traduzidos e fallback seguro, nunca renderizar código bruto desconhecido. Validar textos estáticos e dinâmicos e estados de erro em todos os oito módulos e na PWA antes de homologar nova interface. Não declarar RC10 já integralmente traduzido sem auditoria visual/funcional; publicação segue condicionada à homologação. Aplicação inicial na saída de estado do coletor público da rodada 024, que não equivale a alteração do front-end publicado.
