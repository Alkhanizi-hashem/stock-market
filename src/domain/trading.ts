export type TradeSide = 'buy' | 'sell';

type Position = {
  cashCents: number;
  owned: number;
};

type TradeResult = Position & {
  totalCents: number;
};

export function executeTrade(
  position: Position,
  side: TradeSide,
  quantity: number,
  price: number,
): TradeResult {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Enter a whole number of shares');
  }
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('A valid live quote is required');
  }

  const priceCents = Math.round(price * 100);
  const totalCents = priceCents * quantity;

  if (side === 'buy') {
    if (totalCents > position.cashCents) {
      throw new Error('Not enough buying power');
    }
    return {
      cashCents: position.cashCents - totalCents,
      owned: position.owned + quantity,
      totalCents,
    };
  }

  if (quantity > position.owned) {
    throw new Error('Not enough shares');
  }
  return {
    cashCents: position.cashCents + totalCents,
    owned: position.owned - quantity,
    totalCents,
  };
}
