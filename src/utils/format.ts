const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const compactUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const integer = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export const formatMoney = (value: number) => usd.format(value);
export const formatCents = (value: number) => usd.format(value / 100);
export const formatCompactMoney = (value: number) => compactUsd.format(value);
export const formatShares = (value: number) => integer.format(value);
export const formatPercent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
