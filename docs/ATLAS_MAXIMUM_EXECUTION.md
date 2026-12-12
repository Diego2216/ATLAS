# ATLAS — MAXIMUM EXECUTION / ZERO COST
12/12/2026. Metodologia de execução solicitada pelo usuário. Não é um modo de produto ChatGPT, nem agendamento automático.

## Regras
Trabalhar nos três pilares (estrutura, código e homologação), agrupando tarefas compatíveis por rodada. Priorizar eliminação de bloqueios e evidências novas em vez de repetição de testes ou crescimento artificial de métricas. Preservar main e a versão publicada. Não contratar recursos, alterar plano ou promover produção sem autorização. A coleta permanece pausada e execução financeira desabilitada. Não utilizar credenciais financeiras. Registrar resultado real, falhas e dependências, sem presumir continuidade entre sessões.

## Checkpoint de ativação
Branch atlas/interface-next idêntica a 387455584d1ee4c7d3a7375a18394d1867d2baf0 antes deste registro. Conferência somente leitura das listagens GitHub core, src, core/tests e scripts nessa revisão: 29/29 blobs requeridos pelo modo candidate de scripts/atlas-ci.mjs coincidem com o manifesto e pins (21 arquivos de runtime, 1 manifesto e 7 arquivos de scripts/testes). Manifesto e8422a479cd1569cb67bdb2de50aa6b90436a4a5. Executor a5129f14b4a07b3cee7512a36dd6eafe55ff6d07. A cópia integral local anterior não estava disponível; Node local v22.16.0, Docker/Podman ausentes no PATH. Esta conferência remota não é execução de testes nem aprovação do modo candidate.

## Fila prioritária e condições de saída
1. ATLAS CI integral: executar node scripts/atlas-ci.mjs candidate em checkout completo autorizado, Node 22, verificar relatório de 29 arquivos e três fases recipe/manifest/smoke. Salvar evidência sem segredos. Nenhuma aprovação automática.
2. Cloudflare Builds: conta e conexão GitHub autorizadas pelo titular, projeto isolado dedicado ao teste. Configurar NODE_VERSION=22 nas variáveis de build (o padrão atual é 24), raiz do repositório e comando de build node scripts/atlas-ci.mjs candidate. Antes de conectar, revisar instalação de dependências, escopo de token e todos os comandos de publicação. Não usar comandos de deploy padrão na produção; definir fluxo sem promoção e validar em ambiente descartável. Upload de versão não equivale a isolamento de bindings. Não habilitar triggers de produção nem executar o Core legado no Worker.
3. Portabilidade: avaliar dependências Node/SQLite/HTTP; criar adaptação Workers/D1 separada, exclusivamente técnica, com dados fictícios; sem substituir o runtime corrigido até homologação própria.
4. Evidência externa: comprovar build completo, logs e isolamento. Desativar workflow Actions somente após verificar dependências e obter aprovação para alteração. Commits podem acionar o workflow existente; consumo não verificado.
5. Homologação: segurança, interface real, HTTPS, recuperação, estabilidade e limites de plano. A disponibilidade sob demanda de Workers não comprova processo contínuo nem uptime 24h/7d.
6. Publicação: revisão humana e autorização explícita, rollback preparado.

Referências oficiais consultadas em 12/12/2026:
- https://developers.cloudflare.com/workers/ci-cd/builds/build-image/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/workers/ci-cd/builds/

## Estado
Cloudflare ainda não conectada; nenhum conector direto confirmado. Nenhuma alteração na hospedagem, nenhum novo teste neste checkpoint. Critérios de publicação permanecem 3/12; classificações históricas 42/50 rodadas trabalhadas e 22/50 encerradas. Não iniciar automação agendada sem solicitação específica.
