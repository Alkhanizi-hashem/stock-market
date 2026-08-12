import type { HistoryPoint } from '@/domain/history';

const API_URL = (process.env.EXPO_PUBLIC_STOCK_API_URL ?? 'http://localhost:5001').replace(/\/$/, '');

export type QuoteResponse = {
  currency: string;
  rate: number;
  datetime: string;
};

async function checkedJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Market server returned ${response.status}`);
  return response.json() as Promise<T>;
}

export async function fetchQuote(symbol: string, signal?: AbortSignal) {
  return checkedJson<QuoteResponse>(`${API_URL}/exchange_rate/${symbol}`, signal);
}

export async function fetchHistory(symbol: string, signal?: AbortSignal): Promise<HistoryPoint[]> {
  const end = new Date();
  const start = new Date(end);
  start.setFullYear(end.getFullYear() - 1);
  const query = new URLSearchParams({
    start_date: start.toISOString().slice(0, 10),
    end_date: end.toISOString().slice(0, 10),
  });
  const response = await checkedJson<{ currency: string; values: { date: string; close: number }[] }>(
    `${API_URL}/hist/${symbol}?${query}`,
    signal,
  );
  return response.values.map((point) => ({
    date: new Date(point.date).toISOString().slice(0, 10),
    close: point.close,
  }));
}

export function getApiUrl() {
  return API_URL;
}
