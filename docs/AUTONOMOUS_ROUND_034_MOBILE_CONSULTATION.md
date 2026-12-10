# ATLAS Mobile — rodada 034: informações consultivas
10/12/2026. Branch atlas/interface-next. Sem deploy, ordem, credencial financeira ou conexão privada de negociação.

## Entregas
- 496be56b9a61b6de658012c47c9ca383423e626f: projeção de cobertura agregada da telemetria pública (mercados observados, atrasados, desatualizados, vazios, registros e descontinuidades); rejeita dados inválidos, duplicados, contraditórios, falha do serviço e soma insegura. Dados ausentes não são apresentados como zero. Estado de conta fixo indisponível até homologação de acesso exclusivamente consultivo; nenhum saldo ou segredo propagado.
- 5efaa35db34b98d9337e4d99962c90c1407a20ed: painel Aurora em pt-BR de cobertura e disponibilidade consultiva.
- 9edaf2ff578a219662a7b2e773bb146dc31e98fb: cliente valida números, limpa os novos campos ao bloquear sessão e revalida expiração/visibilidade antes de exibir resposta.
- 1d7407b306f032f979379c8eabb9ee863d19d563: 12 novos casos de regressão em core/tests/mobile-coverage.test.mjs.

## Validação efetivamente executada
Quatro arquivos gravados e relidos com igualdade de conteúdo. Em runtime JavaScript isolado, a função projectMobileHealth extraída da revisão remota foi avaliada com 12 casos novos e 11 casos anteriores (23/23 aprovados). Os arquivos de teste foram avaliados com adaptador simples de test/assert, sem executar o runner Node. Cinco verificações estáticas de integração (IDs HTML, ausência de persistência local, checagem de expiração, ausência de rota financeira adicional, formato numérico) aprovadas. Compilação sintática do cliente: aprovada. Não foi executada suíte Node, navegador, HTTP real ou build Docker nesta rodada.

## Limites
A fonte atual é publicHealth do Core, cuja configuração não preview pode omitir mercados; nesse caso a cobertura fica indisponível. Contagens refletem a janela de retenção do banco, não totais históricos permanentes nem resultados financeiros. A consulta de conta e o saldo seguem indisponíveis; nenhuma modalidade de negociação foi liberada. Homologação de sessão, renderização real e permissões de acesso pendentes. Nenhuma mudança no ambiente publicado.

## Estado
34/50 rodadas trabalhadas (68% por contagem), 22/50 encerradas (44%); rodada 034 trabalhada, homologação pendente. Mobile 4/10 trabalhadas, 0 encerradas. Próxima 035: histórico técnico consultivo e sanitizado, protegido por sessão, sem dados de apostas ou credenciais.
