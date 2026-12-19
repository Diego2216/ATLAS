import json
from pathlib import Path
import unittest
from freqtrade.enums import RunMode
from AtlasSpotDemo import AtlasSpotDemo, check_demo
from snapshot import closed


class TestDemo(unittest.TestCase):
    def setUp(self):
        self.c = json.loads(Path("demo.json").read_text())
        self.c["runmode"] = RunMode.DRY_RUN
        self.rows = [[i*300,1,2,1,2,1,1,1] for i in range(61)]

    def test_paper(self):
        check_demo(self.c)

    def test_live(self):
        self.c["runmode"] = RunMode.LIVE
        self.assertRaises(ValueError, AtlasSpotDemo, self.c)

    def test_disable(self):
        self.c["dry_run"] = False
        self.assertRaises(ValueError, AtlasSpotDemo, self.c)

    def test_secret(self):
        self.c["exchange"]["secret"] = "fake"
        self.assertRaises(ValueError, check_demo, self.c)

    def test_margin(self):
        self.c["trading_mode"] = "margin"
        self.assertRaises(ValueError, check_demo, self.c)

    def test_pair(self):
        self.c["exchange"]["pair_whitelist"].append("ETH/USD")
        self.assertRaises(ValueError, check_demo, self.c)

    def test_final_bar_removed(self):
        self.assertEqual(len(closed(self.rows,18001)),60)

    def test_stale(self):
        self.assertRaises(ValueError, closed, self.rows,18300)

    def test_duplicate(self):
        self.rows[8] = self.rows[7]
        self.assertRaises(ValueError, closed, self.rows,18001)

    def test_bad_price(self):
        self.rows[4][1] = float("nan")
        self.assertRaises(ValueError, closed, self.rows,18001)

    def test_past_signals_unchanged(self):
        df = closed(self.rows,18001)
        df["close"] = [1.5]*30 + [1.2]*10 + [2.0]*20
        def signals(frame):
            s = AtlasSpotDemo
            f = s.populate_indicators(None, frame.copy(), {})
            f = s.populate_entry_trend(None, f, {})
            return s.populate_exit_trend(None, f, {})[["enter_long","exit_long"]]
        original = signals(df)
        self.assertGreater(original.enter_long.sum(),0)
        self.assertGreater(original.exit_long.sum(),0)
        self.assertTrue(original.iloc[:50].equals(signals(df.iloc[:50])))
