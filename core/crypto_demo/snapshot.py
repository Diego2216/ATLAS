"""Collect only closed 5-minute bars for Freqtrade's Kraken data directory."""
from pathlib import Path
import time
import ccxt
import pandas as pd


def closed(rows, now):
    # Kraken always returns a final unfinished bar.
    if len(rows) < 61 or not 0 <= now - int(rows[-1][0]) < 300:
        raise ValueError("Amostra insuficiente ou desatualizada")
    data = pd.DataFrame([[int(t), float(o), float(h), float(l), float(c), float(v)]
                         for t,o,h,l,c,_,v,_ in rows[:-1]],
                        columns=["date","open","high","low","close","volume"])
    if (not data.date.diff().iloc[1:].eq(300).all() or
            int(rows[-1][0]) - data.date.iloc[-1] != 300 or
            (data.date % 300 != 0).any() or
            data.isna().any().any() or data.isin([float("inf"),-float("inf")]).any().any() or
            (data.low <= 0).any() or (data.volume < 0).any() or
            (data.low > data[["open","close"]].min(axis=1)).any() or
            (data.high < data[["open","close"]].max(axis=1)).any()):
        raise ValueError("Série inválida")
    data["date"] = pd.to_datetime(data.date, unit="s", utc=True).astype("datetime64[ms, UTC]")
    return data


if __name__ == "__main__":
    client = ccxt.kraken({"requests_trust_env": True, "timeout": 20000})
    rows = client.public_get_ohlc({"pair":"XBTUSD", "interval":5})["result"]["XXBTZUSD"]
    bars = closed(rows, time.time())
    dest = Path("user_data/data/kraken/BTC_USD-5m.feather")
    dest.parent.mkdir(parents=True, exist_ok=True)
    bars.to_feather(dest)
    print(len(bars), bars.date.iloc[0], bars.date.iloc[-1])
