# ATLAS Mobile — rodada 037: alertas de falhas técnicas
10/12/2026. Branch atlas/interface-next. Sem deploy, credenciais, ordens, contratação ou envio externo.

## Entregas
- 52794d49031c3ac3bbd26b7c25347bc3b71a761a: projeção de alertas técnicos fixos. Falha do Core tem prioridade; ausência de observação válida é distinguida de falha comprovada. Classifica indisponibilidade e falta de confirmação do feed, cobertura não confirmada, atraso, dados desatualizados, fontes vazias e armazenamento não confirmado. Até cinco alertas por observação válida; nenhum conteúdo financeiro ou detalhe externo.
- ebbdcbc6be3713c0d00f9958f1c564fbbc8ce956: painel Aurora de alertas com textos em português, destaque visual de falha e aviso de que ausência de alertas não prova disponibilidade contínua.
- 30127ec3aa0b2242c9e1f3b11facf47ca7ae9e2c: valida lista, códigos, timestamps, duplicidade e atualidade. Temporizador local limpa indicadores de saúde e avisos após 15 segundos da observação; mantém histórico e horário da última consulta. Cancela temporizador ao bloquear a sessão ou iniciar atualização, com proteção por geração. Não cria chamadas de rede automáticas.
- 8a7d090f7217ff6ac1c53f6804ae0f22aa5a85bf: 13 casos adicionais de regressão.

## Validação executada
Quatro arquivos relidos com igualdade integral após os commits. 46/46 casos da projeção em runtime JavaScript isolado com adaptador test/assert, sem runner Node: 11 status, 12 cobertura, 10 notificações e 13 novos alertas. 8/8 verificações estáticas de integração: IDs, limpeza, textos fixos, duplicatas, atualidade, geração, temporizador local e ausência de rota adicional. Compilação sintática do cliente aprovada. Não foram executados temporizadores em navegador real, HTTP integrado, build Docker, ensaio de indisponibilidade de infraestrutura ou entrega push.

## Limitações
Alertas são da última observação consultada, não monitoramento contínuo nem notificações push. A janela de 15 segundos é uma decisão conservadora de apresentação; relógio divergente ou resposta lenta pode invalidar uma observação, exigindo atualização manual. Nenhuma nova chamada periódica para manter a hospedagem ativa. A falha total do servidor pode impedir entrega de qualquer alerta; o cliente já bloqueia o painel se a consulta falhar. A execução financeira segue indisponível. Homologação de dispositivo e integração pendentes; produção não alterada.

## Estado
37/50 rodadas trabalhadas (74% por contagem), 22/50 encerradas (44%), 15/50 trabalhadas pendentes de validação e 13/50 não iniciadas. Mobile 7/10 trabalhadas, 0 encerradas. Próxima 038: pausa e emergência estritamente técnicas da coleta pública, com autenticação e revisão de segurança, sem controles de negociação.
