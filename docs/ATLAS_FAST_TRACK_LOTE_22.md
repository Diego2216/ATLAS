# ATLAS FAST TRACK — lote 22: validação local de infraestrutura TLS
11/12/2026. Branch atlas/interface-next. Base 2167bd6de85dc1fa16a76fdb3db5199b3c30ba92 confirmada idêntica. Sem deploy, acesso financeiro, retomada de coleta, contratação ou alteração da produção.

## Evidências
Node v22.16.0, OpenSSL 3.5.5, /tmp/atlas-fast22 (cópia do lote 21). Verificador do manifesto: 21/21 arquivos coincidentes. Docker e Podman ausentes do PATH. Consulta ao Render get_selected_workspace retornou ausência de workspace selecionado; nenhuma escolha ou modificação realizada. Não foi possível inspecionar o serviço hospedado.

647fb10844bb3a1d1d87f67a01533e01e7b1ed67: core/tests/candidate-local-tls.test.mjs, blob 6bcc7e21edc45599117c6e80ded92dcd7263b07b, idêntico ao arquivo local. Teste executado com Core real em modo configurado, SQLite temporário, proxy HTTPS local, certificado de fixture gerado por OpenSSL e confiança explícita somente no cliente local. Confirma rejeição do certificado não confiado e nome divergente, negociação TLS 1.2/1.3, acesso técnico autenticado, atributos do cookie __Host, no-store, quarentena do terminal, rejeição de origem externa, logout/revogação, desligamento limpo e zero ticks. Origin e Cookie inseridos manualmente no cliente Node; não simula política de cookies de navegador ou certificado público. Guarda de saída instrumentada no processo Core, não sandbox de rede do SO. Se OpenSSL não estiver instalado, este caso é marcado skipped, não aprovado.

Execução isolada: node --experimental-sqlite --test core/tests/candidate-local-tls.test.mjs, 1/1 aprovado, 1149,09339 ms. Execução conjunta node --experimental-sqlite --test core/tests/*.test.mjs: 81/81 aprovados, zero falhas, cancelamentos, ignorados ou todo, 13020,607452 ms, 20 arquivos de teste. Contabilizar somente 81 casos da execução final (80 regressões e um novo caso). Não é suíte integral inventariada da branch.

10749e244ccafebe3a3a97847fee17138c8f9bde: atualização textual de core_regression e tls_session em core/candidate-gates.json, blob 7bd4689e7c2d868ecfcbfd8c3b860901eb9ea7e7, conferência semântica após publicação. Nenhuma marca de aprovação alterada.

## Pendências
Certificado hospedado, navegador, TLS e cookies reais de navegador, Docker/build e inspeção da imagem, volume existente, CI histórico, observações 24h/7d e revisão integral. Mantidos 3/12 critérios de aprovação, 42/50 rodadas trabalhadas e 22/50 encerradas. O teste local não prova condições de hospedagem, estabilidade prolongada ou aprovação para publicação. Próximo lote: revisar critérios de publicação e consolidar evidências de infraestrutura, sem promoção automática.
