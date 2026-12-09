# ATLAS V1.0 DEMO — preparação de candidata
Status: BLOQUEADA PARA PUBLICAÇÃO. Data de planejamento: 14/12/2026, não garantia.
Base publicada observada: d5562c8f115857620d1528ac2135f6e10e156b54 (Beta 0.6.3). Branch: atlas/v1-stabilization. Base deste lote: 8605e0ff211b6f5c364e9d5a51852622898db26a.
## Portões pendentes
- CI: últimos cinco runs consultados (48372395272, 48368968840, 48367130085, 48357352495, 48355882099) concluíram failure. Não atribuir causa sem logs; executar npm test (tests/ e core/tests/) e corrigir falhas.
- Interface: ajustes CSS preparados, verificar navegador a 360/390/768/1024/1920 px, zoom 200%, navegação, diálogos, tabela e teclado. Asserções de presença de CSS não são teste visual.
- Dados: verificar prontidão dos sete mercados, idade e integridade; validar persistência conforme plano efetivo, sem ordens.
- Financeiro: auditoria somente leitura aceita registros de referência com contractId explícito e valores em centavos; não usa transaction_id como equivalente. Não conectada ao histórico oficial; cobertura, moeda, origem e horários precisam de validação.
- Pesquisa: interseção de identidades observadas não demonstra independência. Comparação fora da amostra ainda não implementada como evidência estatística; sem conclusões preditivas.
- Segurança: manter REAL desabilitada, não enviar ordens nem publicar credenciais. Confirmar orçamento/cotas antes de deploy.
- Verificar regressão dos ajustes novos e a recuperação em dados sintéticos. Somente após evidências completas preparar promoção de revisão, sem force-push.
## Evidência do lote
8 verificações síncronas JavaScript, incluindo 1 asserção estática CSS. Testes Node equivalentes escritos, sem executar suíte integral nesta rodada. Sem promoção, novo deploy ou contratação.

## Atualização 29–33
Regressão parcial de 70 verificações síncronas aprovada (67 existentes, 3 novos); detalhes em V1_REGRESSION_29_33.md. CI sem steps e logs indisponíveis; execução completa em Node e navegador não realizada. Publicação segue bloqueada. Partição temporal não equivale a comparação de desempenho independente.

## Atualização 34–38
Validar no navegador a distinção entre Core online e feed pronto durante reconexão; helper de prontidão 4/4 Node, monitor/auditoria 3/3 JS isolado. Sem homologação integral. Consulte V1_CYCLE_34_38.md.
