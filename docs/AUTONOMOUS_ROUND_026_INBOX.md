# ATLAS Resilient — rodada 026: sincronização sem duplicidade
10/12/2026. Branch atlas/interface-next. Sem deploy, contratação, rede externa, ordens ou alteração do RC10.

## Entrega
- core/autonomous-inbox.mjs (08bf31edc5f9b7728ffc935a3e15050c0406d988): receptor privado inbox.sqlite com WAL, synchronous FULL, busy_timeout 5s, BEGIN IMMEDIATE e chave primária UUID. Valida os seis códigos operacionais permitidos na fila 025, campos do envelope, token, horário e SHA-256 recalculado. Rejeita comando de compra, campos adicionais, horário de observação futuro e conteúdo incompatível com ID existente. Uma retransmissão idêntica não cria nova linha e devolve confirmação associada ao token da tentativa recebida, somente após COMMIT. Limite padrão 10 mil registros, sem descarte; duplicatas válidas são reconhecidas mesmo com receptor cheio. A função synchronizeLocalOnce reserva um registro, entrega ao receptor local e confirma no emissor, sem rede ou ação financeira. Mensagens de apresentação em português.
- core/tests/autonomous-inbox.test.mjs (965c17579593fa83c70e0cb7b1d7adb1bce5b776).

## Evidência executada
Node v22.16.0; comando node --experimental-sqlite --test core/tests/*.test.mjs em /tmp/atlas-r026 contendo duas suítes (outbox e inbox). 16/16 aprovados, 0 falhas, 0 cancelados, 0 ignorados. Sete novos testes e nove regressões da fila. SQLite real em diretórios temporários separados. Cenário principal: primeira entrega gravada, confirmação não repassada ao emissor, fechamento e reabertura do receptor, retransmissão com token novo, contagem de uma única linha, confirmação local concluída. Demais casos: sincronização direta, duplicata em segunda conexão, hash adulterado/conflito, rejeição de comandos/campos/futuro/token inválido, capacidade e falha de receptor sem confirmação prematura.
4/4 blobs conferidos por git hash-object local e fetch da revisão 965c17579593fa83c70e0cb7b1d7adb1bce5b776:
- core/autonomous-inbox.mjs cab70c4c7bb65c16a9613eedd8c595bc9f36ca97
- core/tests/autonomous-inbox.test.mjs 5822113138332be3568d1d539d428e5e1f14524e
- core/autonomous-outbox.mjs 9a0fb74d902c451cd43d30a37b860206cd82cfca
- core/tests/autonomous-outbox.test.mjs 0050e1b3a707abaf34839bf2685e22b8414d571d

## Limitações e decisões
Deduplicação de registros por UUID em um banco receptor cooperante; não garante transporte exatamente uma vez, entrega entre servidores ou deduplicação de efeitos externos. SHA-256 verifica consistência e não autentica emissor. Token correlaciona tentativa e confirmação, não é credencial de rede. Adaptador local pressupõe componentes confiáveis; autenticação de transporte, isolamento por origem, TLS, autorização, proteção contra replay externo, sincronização de relógios, retenção, alarmes e capacidade real ainda pendentes. O receptor exige relógio atual positivo e observação não futura; não possui marcador persistente de regressão temporal próprio. Códigos permitidos duplicados no módulo, precisam permanecer compatíveis com o emissor. Não há integração com coletor/painel, nem backup dos bancos inbox/outbox, nem rede, testes de concorrência simultânea entre processos ou queda abrupta. Não inclui diário financeiro, ticks, ordens, comandos ou credenciais. Regra de interface em português preservada. Não é suíte integral.

## Estado
26/50 rodadas trabalhadas (52% por contagem); 19/50 encerradas no escopo técnico/documental (38%): 001,006–011,013–014,016–018,020–026. 002–005,012,015,019 aguardam validação. Resilient: 11/15 trabalhadas (73,3%), 10/15 encerradas. Próxima 027: failover, preparar avaliação de elegibilidade da infraestrutura secundária, sem promoção automática ou autorização financeira. Nenhum gasto adicional.
