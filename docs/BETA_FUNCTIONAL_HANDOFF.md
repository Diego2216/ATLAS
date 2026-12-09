# ATLAS Beta funcional — consolidação de evidências (ciclo 10)
Base revisada: 42debb5d66390ec96b8d388e14ccb108096a3ca4. V1.0 permanece pausada. Sem alteração de estratégias ou execução de contratos.
## Critérios de entrega
3 de 8 portões registrados no checklist anterior estão atendidos: versionamento, testes isolados e painel Beta preparado. 5 pendentes. 37,5% é somente a fração de portões atendidos, não desenvolvimento nem validação funcional.
| Portão | Evidência | Estado |
|---|---|---|
| Branch e preservação | main dd54e1fef3f664d24972d10534184c84038e56ac; V1 b120e98435d0bafe1a7a0584a1c133ec4f85911d | Atendido |
| Testes isolados | ciclos 1–10, resultados incluem repetições | Atendido |
| Painel Beta | fonte JSON e parser versionados; não publicado | Atendido |
| Runner Node integral | testes parciais HTTP, criptografia e SQLite; 32 arquivos de teste na base revisada | Pendente |
| CI | run 48399885827 job 148646359645 failure; steps=null; log 404 BlobNotFound | Pendente |
| Navegador | validação visual da candidata não realizada | Pendente |
| Integrações somente leitura | candidata ainda não homologada | Pendente |
| Deploy | confirmação de configuração e autorização pendentes | Pendente |
## Rodadas 46–50
- 46: inventário do Git e conferência das referências anteriores; 32 arquivos de teste na base.
- 47: verificação de 36 referências locais JS/CSS e arquivos do Docker: nenhuma ausência. Verificação estática via conector, não execução de imagem Docker.
- 48: dois novos casos reais SQLite em Node 22.16.0, 2/2 aprovados. Retenção mista e reabertura; fonte store.mjs conferida com blob cd5c67789f04e8642282dc1d2000bf87940197b8, teste local 60a974e1fb45bd0b5b828e6fc4d0891e7da14b45. Teste de empacotamento acrescentado, seus dois casos equivalentes foram verificados estaticamente; ainda não rodados pelo runner Node.
- 49: CI continua sem etapas; consulta de check-run não suportada pelo conector; git ls-remote novamente falhou por DNS. Não atribuir causa a billing, permissão, ou erro de código sem evidência.
- 50: consolidada candidata para revisão, sem deploy. 34 arquivos de teste após inclusão de dois arquivos, 144 verificações dinâmicas acumuladas conforme registros históricos, incluindo repetições. Não somar verificações estáticas deste ciclo como casos Node.
## Próximas ações indispensáveis
1. Rodar npm test a partir de checkout integral da branch, Node 22, sem dependência de operações financeiras.
2. Obter diagnóstico de GitHub Actions no painel do proprietário, incluindo mensagem de falha anterior aos passos. Não criar runners pagos.
3. Homologar interface, sessão e consultas somente leitura da candidata em ambiente permitido.
4. Corrigir apenas falhas comprovadas, conferir os portões e decidir publicação.
Não repetir ciclos documentais como progresso funcional; sem acesso aos recursos acima, trabalho restante permanece bloqueado. Percentuais históricos 75%/50%; plano 30/30. Nenhum custo adicional ou operação financeira.
