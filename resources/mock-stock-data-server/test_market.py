import unittest

from utils import next_market_rate


class MarketRateTest(unittest.TestCase):
    def test_small_movements_are_applied_to_the_previous_quote(self):
        self.assertEqual(next_market_rate(100.0, 100.0, 0.0005), 100.05)

    def test_price_is_bounded_near_the_resource_backed_close(self):
        self.assertEqual(next_market_rate(105.0, 100.0, 0.001), 105.0)
        self.assertEqual(next_market_rate(95.0, 100.0, -0.001), 95.0)


if __name__ == "__main__":
    unittest.main()
