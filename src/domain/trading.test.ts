import { executeTrade } from '@/domain/trading';

describe('executeTrade', () => {
  test('buys whole shares and deducts the exact rounded quote total', () => {
    expect(executeTrade({ cashCents: 1_000_000_00, owned: 0 }, 'buy', 100, 123.456)).toEqual({
      cashCents: 98_765_400,
      owned: 100,
      totalCents: 1_234_600,
    });
  });

  test('rejects a purchase that exceeds available cash', () => {
    expect(() => executeTrade({ cashCents: 1_000, owned: 0 }, 'buy', 2, 6)).toThrow(
      'Not enough buying power',
    );
  });

  test('sells all shares and returns proceeds to cash', () => {
    expect(executeTrade({ cashCents: 5_000, owned: 5 }, 'sell', 5, 10.25)).toEqual({
      cashCents: 10_125,
      owned: 0,
      totalCents: 5_125,
    });
  });

  test('rejects selling more shares than the account owns', () => {
    expect(() => executeTrade({ cashCents: 0, owned: 4 }, 'sell', 5, 10)).toThrow(
      'Not enough shares',
    );
  });

  test.each([0, -1, 1.5])('rejects invalid quantity %s', (quantity) => {
    expect(() => executeTrade({ cashCents: 100_000, owned: 5 }, 'buy', quantity, 10)).toThrow(
      'Enter a whole number of shares',
    );
  });
});
