export type StockDefinition = {
  symbol: string;
  name: string;
  sector: string;
  icon: 'business-outline' | 'cart-outline' | 'hardware-chip-outline' | 'medkit-outline' | 'flash-outline' | 'restaurant-outline' | 'construct-outline' | 'leaf-outline' | 'train-outline' | 'shield-checkmark-outline';
};

export const MONITORED_STOCKS: StockDefinition[] = [
  { symbol: 'JPM', name: 'JPMorgan Chase', sector: 'Financials', icon: 'business-outline' },
  { symbol: 'WMT', name: 'Walmart', sector: 'Consumer', icon: 'cart-outline' },
  { symbol: 'IBM', name: 'IBM', sector: 'Technology', icon: 'hardware-chip-outline' },
  { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare', icon: 'medkit-outline' },
  { symbol: 'CVX', name: 'Chevron', sector: 'Energy', icon: 'flash-outline' },
  { symbol: 'PEP', name: 'PepsiCo', sector: 'Consumer', icon: 'restaurant-outline' },
  { symbol: 'MCD', name: "McDonald's", sector: 'Consumer', icon: 'restaurant-outline' },
  { symbol: 'CAT', name: 'Caterpillar', sector: 'Industrials', icon: 'construct-outline' },
  { symbol: 'HON', name: 'Honeywell', sector: 'Industrials', icon: 'construct-outline' },
  { symbol: 'ABT', name: 'Abbott Laboratories', sector: 'Healthcare', icon: 'medkit-outline' },
  { symbol: 'PFE', name: 'Pfizer', sector: 'Healthcare', icon: 'medkit-outline' },
  { symbol: 'BAC', name: 'Bank of America', sector: 'Financials', icon: 'business-outline' },
  { symbol: 'WFC', name: 'Wells Fargo', sector: 'Financials', icon: 'business-outline' },
  { symbol: 'ADM', name: 'Archer Daniels Midland', sector: 'Consumer', icon: 'leaf-outline' },
  { symbol: 'NEE', name: 'NextEra Energy', sector: 'Utilities', icon: 'flash-outline' },
  { symbol: 'DUK', name: 'Duke Energy', sector: 'Utilities', icon: 'flash-outline' },
  { symbol: 'UNP', name: 'Union Pacific', sector: 'Industrials', icon: 'train-outline' },
  { symbol: 'HPQ', name: 'HP', sector: 'Technology', icon: 'hardware-chip-outline' },
  { symbol: 'MO', name: 'Altria Group', sector: 'Consumer', icon: 'leaf-outline' },
  { symbol: 'TRV', name: 'The Travelers Companies', sector: 'Financials', icon: 'shield-checkmark-outline' },
];

export const STOCK_BY_SYMBOL = Object.fromEntries(
  MONITORED_STOCKS.map((stock) => [stock.symbol, stock]),
) as Record<string, StockDefinition>;
