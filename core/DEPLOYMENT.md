# ATLAS Core — implantação preparada, não executada

## Pré-requisitos
- Servidor Linux com Docker/Compose e recursos suficientes para coleta dos sete mercados.
- Volume persistente, backup externo protegido e política de retenção.
- HTTPS em proxy confiável, firewall e administração restrita; a porta do Core fica vinculada somente a 127.0.0.1.
- Segredos gerados fora do GitHub. Use o procedimento de ADMIN.md.
- Sem execução financeira no Core; a Beta permanece responsável pelo piloto DEMO durante esta fase.

## Implantação (executar somente após autorização e homologação)
1. Obter o repositório na revisão aprovada.
2. Criar arquivo de configuração privado fora da árvore do projeto, com permissão 0600, usando core/env.example apenas como referência.
3. Iniciar: `docker compose --env-file /caminho/privado/atlas.env -f core/compose.yaml up -d --build`.
4. Configurar o proxy HTTPS para o endereço local 127.0.0.1:8080; usar controle de acesso e rate limit adicionais em /admin. Não publicar porta 8080.
5. Verificar /healthz e depois /v1/status com chave de leitura. O processo estar saudável não garante feed íntegro: conferir ready e qualidade de cada mercado.
6. Se a administração estiver habilitada, acessar /admin e autorizar as integrações de leitura e diagnóstico. Nunca inserir credenciais por comandos versionados.

## Backup e recuperação
O script core/backup.mjs prepara cópias consistentes individuais via SQLite VACUUM INTO, manifest SHA-256 e quick_check. Para coerência entre os dois bancos, parar o serviço antes do backup e usar a mesma revisão de software. Montar volume atlas-data e pasta externa privada de backup em um contêiner administrativo; garantir permissão de escrita para usuário node. Rodar `node --experimental-sqlite core/backup.mjs` com ATLAS_DATA_DIR e ATLAS_BACKUP_DIR definidos. Nunca guardar backups no site público. Guardar chave-mestra separadamente, cifrada em gerenciador de segredos.
Restauração: com serviço parado, verificar manifest, preservar cópia do volume atual, restaurar bancos ao volume protegido, preservar a chave-mestra correspondente, excluir sessões de administração expiradas/revogar sessões se houve incidente. Validar dados e reconexão antes da retomada. Procedimento não homologado.

## Bloqueadores
Nenhuma infraestrutura persistente foi contratada ou ativada. A versão estática existente não executa Node/SQLite; o plano gratuito Render tem suspensão e disco efêmero. A seleção do servidor persistente e provisionamento dos segredos exigem autorização. O Core não está integrado à interface operacional, não possui motor de execução DEMO no servidor e não permite REAL. Testes unitários, segurança, backup e recuperação foram preparados para a etapa final, ainda não realizados.

## Verificação offline de cópias (lote 19–23)
O módulo core/verify-backup.mjs exporta verifyBackup(dir): verifica manifesto, nomes permitidos, tamanho, SHA-256 em streaming, ausência de journal adjacente e quick_check somente leitura. Executar somente sobre cópia privada, isolada e sem alterações concorrentes; um checksum não autentica a origem do manifesto. Cinco testes Node 22.16.0 aprovados com SQLite real e fixture sintética: leitura do banco copiado, corrupção, manifesto inválido, links/journal e banco obrigatório. Não foi feita restauração do volume de produção, nem testada coerência entre os dois bancos. Render Free continua efêmero.
