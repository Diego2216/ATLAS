# ATLAS FAST TRACK — lote 27: correção da consistência da telemetria Mobile
11/12/2026. Base b41a6ac83b8bea46e6b9d439c18fec5a009e08d4 confirmada idêntica. Branch atlas/interface-next. Sem deploy, alteração de produção, acesso financeiro ou retomada de coleta.

## Correção e evidência
Node v22.16.0, /tmp/atlas-fast27. Reconstruídos módulo original mobile-status.mjs (d8492d2ddb4384587b01b905ad7bbb9ba898827d) e mobile-status.test.mjs (1b5e2bb821d3812928961c3a7da2c7a51f5c4ae5), hashes locais idênticos. Nova suíte de seis casos sobre contagem recente: antes da correção 3 passaram e 3 falharam, reproduzindo duplicidade, falha do Core e cobertura inválida. Após a correção, node --test core/tests/*.test.mjs na cópia parcial: 17/17 aprovados, zero falhas, cancelamentos, ignorados ou todo, 101.24816 ms. Seis novos casos e 11 casos existentes. Testes unitários com fixtures, sem rede. Contabilizar somente 17 aprovados na execução final.

## Alterações
- 5acdfb8a1165acee6e7387d9f183cc7cacf5cfdd: mobile-status.mjs calcula freshMarkets a partir dos totais da cobertura saudável e validada, retornando null para cobertura inválida, sem confundir ausência de confirmação com zero. Blob 61263e7e183732408f8be0dee3b9736b4611e9a2.
- f50ff3104826e8eb0ffa8338f890738ea29951bd: mobile-status.test.mjs substitui fixture incompleta por registros completos, preservando as asserções. Blob 5fedafc88f08904f6b02716ad4003af733b82eb1.
- 78772d4881a6c01d6dd4af26e90322a1b26ce0f4: mobile-freshness-consistency.test.mjs, blob fd0dff72608f4ff20e62a40662dbad829719668a.
Os três blobs acima conferem com os arquivos locais efetivamente testados.
- 715ccce5fbc9484c4aca1a6ceffdeaf38996ac54: manifesto atualizado, fixado na revisão 78772d4881a6c01d6dd4af26e90322a1b26ce0f4. Todos os 21 hashes consultados via Contents API nessa revisão coincidem. Blob do manifesto e8422a479cd1569cb67bdb2de50aa6b90436a4a5.
- 65b59f6f6f37a953cfdae4f1efb1671947a192f1: registro de critérios vinculado à nova revisão e manifesto; revogadas as marcas local_manifest e isolated_runtime, pois pertenciam à revisão anterior. Apenas source_manifest verificado. Blob 482f1716a70860569f0dc441364a221eae3ef27b.
- 06fba728cd8e123ffc501845f3c573706487591e: teste do registro ajustado às novas contagens, blob 5a827b3703f200b297e3e8c20b205cc05d8dcf43. Alteração conferida no GitHub, não reexecutada nesta sessão.

## Limites
Cópia local parcial: não houve nova verificação dos 21 arquivos locais, execução integral do Core, regressão combinada, build Docker, TLS, navegador ou diagnóstico novo de CI. Os 21/21 identificadores são conferência remota, não validação dos bytes locais. O inventário anterior de 95 arquivos recebeu uma nova suíte, total esperado 96, ainda não reinventariado. Critérios de promoção da nova revisão: 1/12, 11 pendentes; métricas históricas 42/50 trabalhadas e 22/50 encerradas mantidas sem reclassificação. Próxima prioridade: reconstruir a nova revisão e reexecutar as suítes técnicas e smoke, sem ampliar escopo. Nenhum deploy.
