# ATLAS Autonomous — rodada 014: Guardian e exclusividade local
10/12/2026. Branch atlas/interface-next. RC10 publicado e candidato congelado preservados. Escopo de segurança offline, sem conexão privada, ordens, credenciais, deploy ou contratação.

## Entrega
- core/autonomous-guardian.mjs (6ae6df4b62ba9fe3109d7e35e0747ee4d8502a4b): assessSafety avalia projeções internas de controles, sessão, coletor e contagem de pendências. Bloqueia relógio inválido, pausa/emergência ou estados desconhecidos, sessão sem consentimento válido, feed sem prontidão ou com projeção fora de 5s, pendências ou contagem desconhecida. Mesmo REVIEW_READY mantém canExecute:false e execution:disabled. Não é autorização financeira, nem prova de autenticidade das projeções.
- openRehearsalLock: banco separado guardian.sqlite, WAL/FULL e restrição de linha única. Aquisição atômica via INSERT OR IGNORE; somente a instância que possui identificador aleatório interno pode liberar. Snapshot não expõe o identificador. Encerramento sem liberação preserva o bloqueio; sem TTL, tomada automática ou recuperação administrativa nesta rodada. Exclusividade limitada a conexões que utilizam o mesmo arquivo SQLite local; não equivale a fencing distribuído ou proteção no broker.
- core/tests/autonomous-guardian.test.mjs (4c4ec1980ffd1a6d80c1f4120cd21af850635c57).

## Evidência
Node v22.16.0, node --experimental-sqlite --test core/tests/autonomous-guardian.test.mjs: 8/8 aprovados, zero falhas, cancelamentos ou ignorados. SQLite real em diretórios temporários; casos de bloqueio padrão, pausa/emergência, expiração/recência/relógio, pendências, disputa entre duas conexões locais, liberação exclusiva, reabertura sem tomada e ocultação do identificador. Os dois arquivos reconstruídos localmente foram conferidos por Git blob SHA-1 contra fetch remoto da revisão 4c4ec1980ffd1a6d80c1f4120cd21af850635c57, 2/2 coincidentes:
- core/autonomous-guardian.mjs 0f05f7861afd1bb3aa265b2cfa125fd7f4db6fe8
- core/tests/autonomous-guardian.test.mjs d655e2825c32a5181e6bbcc1476cfe106f34cffb

## Limitações e decisões
Bloqueio local sem expiração é uma decisão conservadora do ensaio: pode exigir recuperação manual planejada depois de falha. Ainda não há procedimento autorizado de remoção de bloqueio órfão, prova de exclusividade entre processos em concorrência real ou hosts distintos, nem ligação atômica entre avaliação, diário e efeito externo. A avaliação não substitui política financeira completa, não verifica cobertura oficial de reconciliação, não autentica conta nem impede diretamente o motor legado do RC10. Não foram realizados testes de rede, falha abrupta de processo ou suíte integral. A integração de todos os módulos e validação de falhas continuam pendentes; REAL somente consulta.

## Estado
14/50 rodadas trabalhadas (28% por contagem); 9/50 encerradas no escopo técnico/documental (001,006–011,013–014 =18%); 002–005 e 012 aguardam validação. Fase Autonomous: 9/10 trabalhadas, 8/10 encerradas no escopo delimitado. Próxima 015: ensaio integrado e verificação de lacunas da autonomia, sem declarar homologação operacional 24/7. Nenhum gasto adicional.
