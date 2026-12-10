# ATLAS External Heartbeat — desenvolvimento/preview
10/12/2026. Escopo: início de monitoramento de disponibilidade, sem Actions, sem alteração de execução ou autorização DEMO/REAL.

## Evidência de infraestrutura
Render atlas-core-preview: plan free, uma instância, branch main, autoDeploy off, healthCheckPath vazio na consulta de hoje. O RC10 publicado permanece inalterado. Endpoint público GET https://atlas-core-preview.onrender.com/healthz já existe em core/server.mjs. Retorna 200 quando storage saudável, 503 em falha; campos service, healthy, checkedAt, ready (preview), execution disabled. Não representa motor operacional DEMO ativo. A tentativa de consulta web ao endpoint não foi concluída; resposta live não verificada.

## Ativação externa gratuita
Opção preferencial: UptimeRobot Free, monitor Keyword, URL acima, palavra atlas-core, requisito presença, intervalo 5 minutos, alertas de indisponibilidade/restabelecimento por email/app. Keyword usa GET, enquanto HTTP Free pode usar HEAD, que o endpoint rejeita. O monitor verifica alcance/resposta esperada, não autenticação Deriv nem liquidação de contratos. Exige conta e ativação pelo titular; ainda não configurado. Não publicar status page nem fornecer credenciais do ATLAS.
Alternativa própria: executar scripts/external-heartbeat.mjs em Node 18+ num host externo com cron, intervalo 5 minutos (uma única sondagem por execução):
```cron
*/5 * * * * /usr/bin/node /caminho/atlas/scripts/external-heartbeat.mjs
```
Configurar logs rotacionados no host e alertas via infraestrutura autorizada. Não executar as duas opções simultaneamente sem necessidade. Timeout de 90s, GET somente leitura, sem redirecionamento, classifica 200 com identidade/recência/healthy/ready; resultado não autoriza ordens. 8 cenários da função de classificação testados isoladamente com dados simulados; execução Node e monitor externo ainda não homologados.

## Limitações
Render documenta 15 min sem tráfego recebido para spin-down e recomenda sondagens externas de disponibilidade. Não gerar tráfego fictício, loops internos ou carga desnecessária. 288 requisições/dia nominais. 750 horas gratuitas mensais compartilhadas por workspace; 31 dias 24/7 consomem 744h de uma instância. Limites de banda, reinícios, armazenamento efêmero e tráfego originado pelo serviço continuam aplicáveis. Gratuito para desenvolvimento/preview, não garantia de alta disponibilidade ou produção. Verificar consumo do workspace e respeitar condições do provedor; sem contratação automática. Este monitor não substitui servidor operacional independente, persistência nem Watchdog completo.

Fontes: https://render.com/docs/free ; https://render.com/docs/uptime-best-practices ; https://uptimerobot.com/free-uptime-monitoring/ ; https://uptimerobot.com/knowledge-hub/monitoring/what-is-http-monitoring/
