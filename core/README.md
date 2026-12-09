# ATLAS Core 0.6 — preview de coleta independente

Primeiro componente do backend, **somente dados públicos**, sem autenticação Deriv, PAT, OTP, ordens ou execução REAL/DEMO no servidor. Reutiliza o feed existente, monitora os sete mercados independentemente da aba, armazena ticks em SQLite WAL e registra interrupções, duplicidades/atrasos e mudanças de geração. Após falhas de rede, retoma apenas a coleta pública, com pausa de 60 s depois das tentativas limitadas do feed. Erro de armazenamento interrompe a coleta.

## Implantação planejada
Node 22.13+ ou Docker, uma instância, volume persistente com backup, HTTPS via proxy confiável. Não usar disco efêmero. Não publicar o serviço sem controle de acesso. Configure ATLAS_DATA_DIR (caminho absoluto), ATLAS_CORE_READ_KEY (segredo aleatório, mínimo 32 caracteres) e PORT; opcional HOST e ATLAS_RETENTION_DAYS (1–90, padrão 7). Não gravar .env ou chaves no GitHub. Segredo de leitura não é PAT da Deriv.

```sh
docker build -f core/Dockerfile -t atlas-core:preview .
docker volume create atlas-data
# Fornecer ATLAS_CORE_READ_KEY no ambiente local antes do comando.
docker run --name atlas-core --restart unless-stopped -p 127.0.0.1:8080:8080 -v atlas-data:/data -e ATLAS_CORE_READ_KEY atlas-core:preview
```

GET /healthz é público e não expõe dados. GET /v1/status, /v1/events e /v1/markets/R_100?limit=300 exigem Authorization Bearer com o segredo de leitura. Não há rotas de escrita, execução ou credenciais da corretora. O frontend atual permanece independente e não foi conectado ao Core.

A retenção é por data de origem (ticks) ou registro (eventos). Backups precisam ser feitos de modo consistente com WAL (por exemplo, SQLite .backup com ferramenta administrativa, ou volume com serviço parado); restauração ainda deve ser homologada. Serviço gratuito Render pode suspender após inatividade e perde disco local; não satisfaz o requisito 24/7 persistente. Escolha e autorização de infraestrutura com armazenamento durável são pendências. Nenhum recurso pago criado. Testes e execução real do servidor adiados conforme pedido.

Referências: https://developers.deriv.com/docs/options/ws-public/ ; https://render.com/docs/free

Administração privada opcional e cofre de credenciais: ADMIN.md. Com a configuração administrativa, o serviço ganha rotas restritas de administração e integrações somente leitura/diagnóstico, nunca ordens.

Implantação e backup preparados: DEPLOYMENT.md.

## Render Free — preview descartável
Configuração ATLAS_EPHEMERAL_PREVIEW=1, ATLAS_DATA_DIR=/tmp/atlas-preview, ATLAS_RETENTION_DAYS=1. Sem administração ou credenciais Deriv/GitHub no servidor. Chave de leitura aleatória por processo se não configurada. /healthz mostra somente métricas agregadas de feed público; demais rotas continuam protegidas. Armazenamento descartável, não homologar persistência, operação contínua ou execução de contratos neste ambiente. Não usar monitoramento artificial para impedir suspensão. Plano gratuito sujeito a cotas compartilhadas; não contratar recursos pagos.

Render Free preview implantado; integração de monitor no frontend: ../docs/BETA_058.md.
