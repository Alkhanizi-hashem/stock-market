export function getTradablePrices(rate: number) {
  const halfSpread = Math.max(0.01, rate * 0.0002);
  return {
    sellPrice: Math.round((rate - halfSpread) * 100) / 100,
    buyPrice: Math.round((rate + halfSpread) * 100) / 100,
  };
}
