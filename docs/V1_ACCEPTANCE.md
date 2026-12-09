# ATLAS V1.0 DEMO — critérios de aceitação e publicação
Meta de planejamento: 14/12/2026, não garantia. Escopo congelado de 120 tarefas. Rodadas agrupadas em cinco frentes quando possível; publicação apenas por lote validado. Não executar transações durante desenvolvimento/testes. REAL não habilitada.
## Portões de qualidade
1. Registrar SHA da branch de desenvolvimento e SHA estável publicado. Conferir divergências antes de atualizar main; não usar force-push.
2. Executar Node 22.13+ com `node --test tests/*.test.mjs` em ambiente isolado, sem credenciais reais, com WebSocket/HTTP simulados. Registrar contagem, falhas e arquivos testados. Testes parciais não equivalem à suíte completa.
3. Login: acesso anônimo negado em terminal e assets privados; cookie seguro; revogação, expiração e bloqueio após retorno à aba; verificar interface em navegador autenticado pelo operador. Nunca colocar senha ou PAT em URL/log/código.
4. Feed: sete mercados, catálogo, ticks recentes, duplicatas, lacunas e reinicialização. Falhas individuais devem ser identificadas; dados parciais não representam prontidão.
5. SQLite: resumos consistentes após gravação, reabertura e retenção; documentar perda potencial no Render Free. Backup/restauração em volume temporário de teste, sem dados do operador.
6. Financeiro DEMO: cálculo em centavos, contas isoladas, idempotência, falha de escrita, período BRT e dados inválidos. Separar livro local de histórico oficial; nenhuma ordem enviada pelos testes. Horário oficial de liquidação e integração pendentes.
7. Auditoria: repo privado autorizado, whitelist, nenhum segredo; testar payloads sintéticos e verificar relatórios recentes. Consulta de padrões não é auditoria de segurança exaustiva.
8. Interface: verificar navegação, mensagens de falha, estado do Core e encerramento seguro; sem afirmar prontidão ou continuidade 24/7.
## Publicação econômica
- Conferir cotas mensais disponíveis de builds, tráfego e horas no painel Render; são compartilhadas. Se saldo não verificável, manter alterações na branch até aprovação de publicação.
- Consolidar os commits; confirmar testes e não publicar se falhas críticas ou regressão não resolvida. Evitar criar novos serviços, usar keepalive artificial ou contratar planos.
- Após publicação autorizada, verificar SHA live, login, healthz, indicadores e relatórios privados sem enviar ordens. Não confundir serviço online com feed íntegro.
## Recuperação
- Registrar SHA estável anterior e identificador de deploy; se regressão, bloquear uso do terminal e avaliar retorno à revisão estável via deploy aprovado ou revert de commit em main, sem sobrescrever outras alterações. Não prometer recuperação de dados efêmeros.
- Se houver risco de exposição de credencial, interromper sincronização e orientar rotação no provedor e cofre.
- O roteiro é preparado; não constitui homologação, garantia de rentabilidade ou infraestrutura permanente.
## Evidências desta rodada — 09/12/2026
- Regressão local dos três lotes anteriores: 18/18 (SQLite 4, feed 6, financeiro 8).
- HTTP local, servidor login.mjs com hash idêntico ao GitHub, arquivos HTML/JS sintéticos: 5/5 login-isolation.
- Armazenamento em memória simulado, demo-ledger.js com hash idêntico ao GitHub: 5/5 ledger-storage.
- Diagnósticos: destino privado confirmado e 6 relatórios JSON recentes consultados; não identificados os padrões pesquisados de PAT e chaves sensíveis. Não comprova ausência universal de dados sensíveis nem a versão atual: último relatório observado 0.6.1.
- 28 testes locais aprovados nesta rodada, dos quais 10 novos. CI geral, suíte integral, integração real e homologação pendentes. Nenhum novo deploy.
