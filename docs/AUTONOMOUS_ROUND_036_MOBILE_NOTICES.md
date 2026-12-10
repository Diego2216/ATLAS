# ATLAS Mobile — rodada 036: notificações informativas
10/12/2026. Branch atlas/interface-next. Sem deploy, credencial financeira, ordem, contratação ou envio externo.

## Entregas
- 202c709d0c40ed8000af5c1525ac1203885f1f17: projeção de até três avisos informativos de código fixo, derivados exclusivamente de observação técnica válida: recebimento da observação, armazenamento temporário, cobertura de dados disponível. Observação inválida, antiga, futura, falha ou execução incompatível não gera confirmação positiva. Sem dados de conta ou conteúdo externo.
- 395f63df4b9a008e2118498d32bd035903d2995c: painel Aurora de notificações informativas em português, com indicação explícita de consulta pontual e ausência de entrega em segundo plano.
- 8536fc81d0b43be178bd056df237cb77ea099a33: cliente valida códigos fixos, timestamps, duplicatas e idade máxima de 15 segundos na renderização; limpa os avisos no bloqueio de sessão. Sem nova rota, polling ou persistência.
- c4239c009a1ab17a752e19cbbf155a4a4481c3b9: dez novos casos de regressão.

## Evidência executada
Quatro arquivos gravados e relidos com igualdade integral. 33/33 casos da projeção em runtime JavaScript isolado com adaptador test/assert: 10 novos de notificações, 11 de status e 12 de cobertura; sem runner Node. 7/7 verificações estáticas (IDs, limpeza, ordem de validação da sessão, textos fixos, duplicatas, idade e ausência de novas consultas/persistência/push). Sintaxe do cliente aprovada. Não foi executado o servidor completo, navegador, build Docker ou entrega push.

## Limites
Avisos exclusivamente dentro do aplicativo durante consulta; não há push, Telegram, envio de mensagens ou garantia de monitoramento contínuo. Avisos permanecem como registro da observação datada, não indicador de saúde em tempo real. Falhas técnicas serão tratadas na rodada 037. Homologação de sessão e dispositivo permanece pendente. Nenhuma mudança na versão publicada; execução financeira indisponível.

## Estado
36/50 rodadas trabalhadas (72% por contagem), 22/50 encerradas (44%), 14/50 trabalhadas pendentes de validação, 14/50 não iniciadas. Mobile 6/10 trabalhadas (60%), 0 encerradas. Próxima 037: alertas de falhas técnicas, sem sinais financeiros.
