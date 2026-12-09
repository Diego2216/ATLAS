# ATLAS Core — administração privada opcional (preview)
A configuração é opcional e o Core continua coletor público se nenhuma variável administrativa estiver definida. Quando habilitada, /admin oferece login local, cofre AES-256-GCM com domínio por credencial, sessão de 12 h persistida como hash, cookie __Host- Secure/HttpOnly/SameSite Strict, checagem de Origin e CSRF, limite de tentativas e senha scrypt. Não existe rota que retorne tokens. Não existe execução de contratos no Core. A conta REAL permanece sem execução.

## Configuração do servidor (não versionar segredos)
- ATLAS_ADMIN_ORIGIN: origem HTTPS exata usada pelo proxy, sem caminho ou barra final.
- ATLAS_ADMIN_PASSWORD_HASH: hash scrypt gerado por `node core/setup.mjs password` com senha fornecida por stdin protegido, nunca como argumento.
- ATLAS_VAULT_MASTER_KEY: 32 bytes em hex gerados por `node core/setup.mjs master`. Guardar em gerenciador de segredos e backup seguro; perda da chave torna o cofre irrecuperável.
- ATLAS_CORE_READ_KEY: segredo independente, `node core/setup.mjs read`.
- Volume persistente privado, usuário sem privilégios, HTTPS por proxy confiável, porta interna não exposta, controle de acesso e rate limiting no proxy.
- Configurar variáveis via secret manager do host. Não incluir .env em Git, build ou diagnóstico.

Após login em /admin, informar PAT Deriv e/ou token GitHub uma única vez; o GitHub exige consentimento e destino privado exato. O Core valida as credenciais antes de cifrar. A cada minuto tenta consulta REST das contas DEMO e sincronização de um relatório público do coletor em uma issue privada própria, com atualização idempotente por título e número. Nenhuma consulta autenticada de saldo REAL, OTP ou compra no servidor. Diagnóstico não contém saldo, identificador de conta, contrato, PAT ou OTP. O estado e saldo DEMO ficam disponíveis somente ao administrador. Logout encerra a sessão de administração, não desliga as integrações previamente autorizadas. Remover credenciais interrompe integrações futuras; uma requisição já enviada pode concluir. A retenção de dados operacionais é separada do cofre.

Limitações: implementação preview não homologada; integração com a interface Beta, rotação de chave, backup/restore, 2FA, auditoria de segurança, limites multiusuário e servidor de execução DEMO não estão concluídos. Sessão exige HTTPS e não há exposição pública da porta interna. Nenhum token real foi usado. Não publicar /admin antes de homologação de segurança.