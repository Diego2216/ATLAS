"""ATLAS isolated spot experiment. No authenticated account supported."""
from freqtrade.strategy import IStrategy
from freqtrade.enums import RunMode


def check_demo(config):
    exchange = config["exchange"]
    if (config.get("dry_run") is not True or
            config.get("runmode") not in (RunMode.DRY_RUN, RunMode.BACKTEST) or
            config.get("trading_mode") != "spot" or
            exchange.get("name") != "kraken" or
            exchange.get("pair_whitelist") != ["BTC/USD"] or
            any(exchange.get(key) for key in ("key", "secret", "password", "uid"))):
        raise ValueError("ATLAS exige simulação BTC/USD sem credenciais")


class AtlasSpotDemo(IStrategy):
    timeframe = "5m"
    startup_candle_count = 30
    can_short = False
    position_adjustment_enable = False
    minimal_roi = {}
    stoploss = -0.02
    use_exit_signal = True

    def __init__(self, config):
        check_demo(config)
        super().__init__(config)

    def populate_indicators(self, dataframe, metadata):
        close = dataframe["close"]
        dataframe["fast"] = close.rolling(9).mean()
        dataframe["slow"] = close.rolling(21).mean()
        return dataframe

    def populate_entry_trend(self, dataframe, metadata):
        above = dataframe.fast > dataframe.slow
        dataframe["enter_long"] = (above & ~above.shift(fill_value=True)
                                   & (dataframe.volume > 0)).astype(int)
        return dataframe

    def populate_exit_trend(self, dataframe, metadata):
        dataframe["exit_long"] = (dataframe.fast < dataframe.slow).astype(int)
        return dataframe
