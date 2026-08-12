import { getTradablePrices } from '@/domain/quote';

describe('getTradablePrices', () => {
  test('creates a narrow cent-rounded spread around the market rate', () => {
    expect(getTradablePrices(100)).toEqual({ sellPrice: 99.98, buyPrice: 100.02 });
  });

  test('keeps low-priced stocks tradable with at least a one-cent spread', () => {
    expect(getTradablePrices(2.5)).toEqual({ sellPrice: 2.49, buyPrice: 2.51 });
  });
});
