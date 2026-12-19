"""One synthetic round trip using Freqtrade's local dry-run fills and public depth."""
import os
import json
from pathlib import Path
from freqtrade.configuration import Configuration
from freqtrade.enums import RunMode
from freqtrade.resolvers import ExchangeResolver
from AtlasSpotDemo import check_demo


def main():
    if any(k.upper().startswith("FREQTRADE__") for k in os.environ):
        raise ValueError("Remova as substituições de ambiente antes do teste")
    config = Configuration({"config":["demo.json"],"user_data_dir":str(Path("user_data").resolve()),
                            "strategy":"AtlasSpotDemo"}, RunMode.DRY_RUN).get_config()
    check_demo(config)
    if os.getenv("REQUESTS_CA_BUNDLE"):
        config["exchange"]["ccxt_async_config"] = {"cafile":os.environ["REQUESTS_CA_BUNDLE"]}
    client = ExchangeResolver.load_exchange(config)
    try:
        for side in ("buy","sell"):
            book = client.fetch_l2_order_book("BTC/USD", 20)
            price = book["asks" if side == "buy" else "bids"][0][0]
            amount = client.amount_to_precision("BTC/USD",100 / price) if side == "buy" else filled
            order = client.create_dry_run_order("BTC/USD","market",side,amount,price,1.0)
            filled = order["filled"]
            if not order["id"].startswith("dry_run_") or order["status"] != "closed" or filled != amount:
                raise RuntimeError("Falha no preenchimento simulado")
            print(json.dumps({k: order[k] for k in ("id","average","filled","status","datetime")}))
    finally:
        client.close()


if __name__ == "__main__":
    main()
