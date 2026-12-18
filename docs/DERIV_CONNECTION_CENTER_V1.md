# ATLAS · Conexões e coleta pública

Base b0b45a3. O servidor continua na arquitetura Node e SQLite. A regra de prontidão e seus dois testes vêm de 763a7b3, de atlas/cloudflare-homologation. A integração é seletiva para preservar o terminal, o login, o coletor e a administração da base. As branches de homologação permanecem separadas.

## Execução e validação

Use Node 24 ou Node 22 com SQLite experimental. Os comandos partem da raiz.

```sh
node --experimental-sqlite --test tests/*.test.mjs core/tests/*.test.mjs
node --experimental-sqlite scripts/deriv-public-check.mjs
```

O segundo comando requer rede e roda sob demanda. Abre o feed público, grava numa pasta temporária e exige três ticks consecutivos da mesma conexão em cada mercado em até 45 segundos. Remove apenas sua base temporária. Não lê contas.

O Core existente serve /connections após login. GET /healthz mede disponibilidade do processo. GET /readyz exige conexão ao vivo e dados recentes dos sete mercados na geração corrente. A prontidão se aplica exclusivamente ao feed. A coleção funciona sem navegador enquanto o processo estiver ativo.

GET /connections/api mostra estados, perfis temporários e estatísticas. POST exige sessão, origem do Core, JSON e um modo explícito. READ inicia uma consulta pontual. Os demais comandos atuam apenas sobre o modelo de simulação. START, RESUME, RESET e PROFILE exigem identificador de inicialização e revisões atuais. Uma perda de saúde pausa a simulação. O prazo de 60 segundos exige retomada explícita. A emergência fica retida no processo. Reiniciar perde os rascunhos e o bloqueio em memória e volta a STOPPED. Não habilitar execução com esse modelo.

## Consulta privada opcional

O ambiente do servidor aceita ATLAS_DERIV_APP_ID e os pares ATLAS_DERIV_DEMO_ACCOUNT_ID / ATLAS_DERIV_DEMO_TOKEN e ATLAS_DERIV_REAL_ACCOUNT_ID / ATLAS_DERIV_REAL_TOKEN. Use apenas o armazenamento de segredos do servidor. Cada modo pode ficar sem configuração. O leitor rejeita o mesmo identificador ou token nos dois modos. Não migra o cofre legado nem pede credenciais pelo navegador. O servidor requer ATLAS_LOGIN_EMAIL e ATLAS_LOGIN_PASSWORD_HASH para disponibilizar a página.

O token Bearer é pré-provisionado. Não há fluxo de concessão ou renovação OAuth neste módulo. A Deriv documenta o escopo trade para listar contas e emitir OTP. A limitação de leitura é imposta pelo adaptador, sem garantia de permissão mínima do token. Não ampliar permissões para testar. O leitor só usa GET de contas, POST de OTP da conta validada e duas mensagens fixas, balance e statement. Recusa divergências de identidade, moeda ou ambiente. Exibe no máximo 25 lançamentos, sem calcular lucro a partir de fluxo de caixa. Uma diferença entre saldos REST e WS gera aviso. Não há persistência do extrato, token ou OTP pelo leitor.

Referências utilizadas
- https://developers.deriv.com/docs/options/get-accounts/
- https://developers.deriv.com/docs/account/statement/
- https://github.com/deriv-com/deriv-api-schemas/releases/latest/download/schemas.zip (OpenAPI 1.1.0, SHA-256 beada4c01af2041ffdcd5ac1eedd4dd8f197dec38fe12b5e24ff677198e00253)
- https://render.com/docs/free

O plano gratuito do Render pode suspender o processo por inatividade e perder dados locais. Não há garantia de operação contínua. Para reverter em desenvolvimento, voltar à revisão b0b45a3. Não há migração do SQLite nem alteração de infraestrutura.

## Revisão das 80 atividades

Cada número aparece uma vez. A coluna central indica a evidência disponível na branch. Todos os resultados de interface e processo referem-se ao ambiente local. Os itens com simulação ou cobertura parcial continuam abertos para operação.

| Atividades | Evidência | Validação restante |
|---|---|---|
| 01–02, 04 | Core sem navegador, SQLite e prontidão pública | Validar ambiente hospedado |
| 03, 05–08 | Controle de processo, reinício parado, reconexão, plano gratuito verificado | Supervisão contínua, persistência e estabilidade prolongada |
| 09–10, 14, 16 | Feed oficial ao vivo e testes de reconexão | Interrupção prolongada em nuvem |
| 11–13, 15 | Adaptador e sessões pontuais com testes de identidade | Autenticação DEMO e REAL separadamente |
| 17–20, 22–24 | Histórico, janela contínua, distribuição, repetições, qualidade e rejeições | Medições prolongadas |
| 21 | Qui-quadrado descritivo | Validar detector de anomalias |
| 25–28 | Pesquisa, Paper e replay existentes no cliente | Integrar comparação ao Core |
| 29–32 | Evidências cronológicas e intervalos em research-evidence.js | Validação prospectiva, fora da amostra e sobreajuste |
| 33–37 | Controle remoto de simulação com prazo e pausa | Motor de estratégia em nuvem |
| 38–40 | Reservas sintéticas e bloqueio de comandos antigos | Horários, contratos da corretora e recuperação persistente |
| 41–44 | Rascunhos editáveis, limites vazios e prévia offline | Mínimo verificado por contrato e bloqueios financeiros efetivos |
| 45–48 | Emergência, identidade, duplicidades e isolamento em testes | Drawdown, retenção e reconciliação após reinício |
| 49–50, 55–56 | Leitor de saldo e extrato, divergência de saldo sinalizada | Contas reais e auditoria durável |
| 51–54 | Sem fechamento financeiro homologado | Resultados por período e reconciliação integral |
| 57–60 | Cofre anterior e login com sessão protegida | Rotação, monitoramento e segregação de permissões |
| 61–64 | Eventos do coletor, validação HTTP e erros filtrados | Auditoria completa e contingência |
| 65–67, 72 | Painel em português, estado remoto, simulação e controles responsivos | Safari em iPhone físico e acesso remoto autenticado |
| 68–71 | Alertas locais e consulta pontual | Notificações, consolidação e indicadores financeiros |
| 73–76 | Testes locais unitários, HTTP, regressão e falhas injetadas | Repetir após cada mudança |
| 77 | Dados públicos ao vivo | Consultas privadas autorizadas |
| 78–80 | Execução desabilitada | Homologação DEMO, REAL em leitura e auditoria operacional |

A expansão internacional permanece posterior à Deriv. O centro recebe um leitor e funções de saúde e estatísticas por injeção. Nenhuma corretora adicional foi conectada.

## Verificação privada sob demanda

No servidor de homologação com segredos já provisionados, rodar primeiro
`node scripts/deriv-private-check.mjs DEMO`. Após conferir o resultado, validar
separadamente com `node scripts/deriv-private-check.mjs REAL` apenas para leitura autorizada.
Não passar tokens pela linha de comando. Nenhum modo é selecionado por padrão.

O código de saída 0 indica READ_OK, com conta ativa, identidade e moeda conferidas,
saldo consistente entre REST e WebSocket e extrato válido na amostra consultada.
REVIEW_BALANCE pede nova conferência de saldo após o intervalo entre leituras.
NOT_CONFIGURED indica configuração ausente, inválida ou compartilhada entre modos.
UNVERIFIED indica leitura inconclusiva. INVALID_ARGUMENT exige um único modo.
Todos esses estados retornam código 1. O diagnóstico omite valores e identificadores.
Uma leitura bem-sucedida não aprova execução, estratégia ou conciliação integral.
