# ATLAS • Kraken Spot em simulação

Módulo isolado de pesquisa em Python 3.12. Usa o Freqtrade e o CCXT com dados públicos da Kraken. A carteira é local. Sem autenticação, sem conta externa de teste, sem integração com o painel de produção. O processo não é um serviço 24/7.

Execute nesta pasta em um ambiente virtual limpo, sem chaves, sem credenciais e sem variáveis FREQTRADE__. Não versione user_data, bases locais ou logs. Em ambiente com proxy TLS use apenas a cadeia de confiança fornecida pela infraestrutura. Para o cliente assíncrono configure exchange.ccxt_async_config.cafile em arquivo local adicional, se necessário.

```sh
python -m pip install -r requirements.txt
python -m unittest -v
python snapshot.py
python probe.py
for fee in 0 0.004; do
  freqtrade backtesting --config demo.json --strategy-path "$PWD" --strategy AtlasSpotDemo --userdir "$PWD/user_data" --fee "$fee" --cache none
done
freqtrade trade --config demo.json --strategy-path "$PWD" --strategy AtlasSpotDemo --userdir "$PWD/user_data" --db-url sqlite:///user_data/paper.sqlite
```

Interrompa com Ctrl+C. O comando trade acima usa exclusivamente a configuração simulada. A classe rejeita o modo LIVE. A sonda probe.py chama diretamente create_dry_run_order para testar o preenchimento, independentemente do sinal da estratégia.

## Evidência de 19/12/2026

11 testes unitários aprovados. O processo chegou a RUNNING em dry-run e foi interrompido após cerca de um minuto. A sonda separada consumiu o livro público e simulou as duas pontas localmente.

```jsonl
{"id": "dry_run_buy_BTC/USD_e312eef6-cabc-4559-8cc4-07c07348e281", "average": 47113.2, "filled": 0.00212297, "status": "closed", "datetime": "2026-12-19T16:59:13.719073Z"}
{"id": "dry_run_sell_BTC/USD_24c77fd0-810f-4541-a369-9250804997ec", "average": 47119.0, "filled": 0.00212297, "status": "closed", "datetime": "2026-12-19T16:59:16.117267Z"}
```

Amostra móvel de 720 candles fechados de 5 min entre 17/12 04h55 e 19/12 16h50 UTC. Primeiros 30 para aquecimento. Nova consulta altera a janela. SHA-256 do Feather original d947966cd9bc58d17e6e99a4cdc08b7e27d2e1d8c87bdc7c68f5381b9d0fa265. O CSV preserva os dois cenários de execução, sem redistribuir o histórico bruto.

Hipótese inicial de cruzamento de médias simples 9/21, stop simulado de 2%, uma posição de US$ 100 por vez, carteira fictícia de US$ 1.000. Os custos são premissas de teste por lado. Não há modelagem independente de slippage ou latência.

| Tarifa por lado | Operações | Ganhos | Perdas | Resultado USD | Queda máxima |
|---|---:|---:|---:|---:|---:|
| 0% | 18 | 7 | 11 | +3,369 | 0,14% |
| 0,40% | 18 | 4 | 14 | −11,045 | 1,12% |

Reprovada para uso real. Exigir histórico mais longo, validação fora da amostra, custos específicos, teste de falhas e reconciliação antes de reavaliar. Os bloqueios locais não substituem controles financeiros independentes.

Durante o teste curto não houve entrada espontânea. Houve um alerta de desvio de relógio de 1,5 s na inicialização. Monitorar sincronização e rejeitar dados atrasados em testes prolongados.
