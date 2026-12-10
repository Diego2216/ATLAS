# ATLAS Mobile — rodada 035: histórico técnico
10/12/2026. Branch atlas/interface-next. Sem publicação, contratação, ordens ou conexão de conta financeira.

## Entregas
- 718386ade27468188a22a856130cd24b87397426: projeção de histórico técnico, no máximo 50 registros, tipos permitidos feed_state, tick_rejected e discontinuity. Ordenação decrescente, timestamps válidos, textos fixos, exclusão de detalhes brutos, identificadores, símbolos de mercado e campos financeiros.
- 7c62cfa7f23c2ca83a2cf9fb63fb9a675066c423: GET /mobile/history protegido pela sessão existente; falha da fonte retorna indisponibilidade, sem detalhes internos.
- 201657ff957ce5a9f3a7442af45a1685724e72cb: leitura de até 50 eventos existentes do Core; bloqueio quando fault ativo.
- dfee46f66973845ac0041e89b99b412ecff6a6d8: inclusão do módulo no Dockerfile.
- 636a497f1512e805b44096a7c9c79c39ad9d4dbe: painel Aurora com histórico e indicação de limites.
- 5e6aa2edeba7a9b2d2df69446eb178aed1d8de19: cliente valida o envelope, usa textos fixos e limpa histórico no bloqueio de sessão. 401/403 na consulta impedem exibição do painel. Sem cache persistente.
- e34a35c02f76ae69eeebf88fe0cd78293845516b: nove casos de regressão.

## Validação executada
Sete arquivos relidos com igualdade integral após os commits. 9/9 casos da projeção aprovados em runtime JavaScript isolado, com adaptador test/assert, sem runner Node. Casos: ordenação, privacidade, tipos desconhecidos, timestamps inválidos/futuros, indisponível versus vazio, limite, relógio inválido, 50 registros sem mutação e execução desabilitada. 9/9 verificações estáticas de integração: sessão, exclusão do mapa público, limite, Dockerfile, IDs, limpeza, autorização, textos fixos e ausência de storage persistente. Sintaxe do cliente aprovada.

## Limites
Últimos 50 registros brutos da base retida, depois filtrados, não representam toda a história, disponibilidade contínua ou ausência de falhas; evento desconhecido é descartado. Não há detalhe operacional de estados de conexão, apenas categoria técnica. Não foram executados testes HTTP integrados, Node runner, build Docker nem validação visual no navegador nesta rodada. A homologação continua pendente. Nenhuma mudança na versão publicada.

## Estado
35/50 rodadas trabalhadas (70% por contagem), 22/50 encerradas (44%), 13/50 trabalhadas pendentes de validação, 15/50 não iniciadas. Mobile 5/10 trabalhadas, 0/10 encerradas. Próxima 036: notificações de informações técnicas permitidas, sem sinais ou recomendações financeiras.
