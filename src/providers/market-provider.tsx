import { createContext, type PropsWithChildren, use, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { MONITORED_STOCKS } from '@/constants/stocks';
import { getTradablePrices } from '@/domain/quote';
import { fetchQuote } from '@/services/market-api';

export type Quote = {
  symbol: string;
  price: number;
  previousPrice: number;
  sellPrice: number;
  buyPrice: number;
  changePercent: number;
  updatedAt: string;
};

type MarketContextValue = {
  quotes: Record<string, Quote>;
  status: 'connecting' | 'live' | 'stale';
  tick: number;
  error: string | null;
};

const MarketContext = createContext<MarketContextValue | null>(null);
const POLL_INTERVAL_MS = 200;

export function MarketProvider({ children }: PropsWithChildren) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [status, setStatus] = useState<MarketContextValue['status']>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const latestCompletedRequest = useRef(0);

  useEffect(() => {
    let active = AppState.currentState === 'active';
    let cancelled = false;
    let requestSequence = 0;
    const controllers = new Set<AbortController>();

    const poll = async () => {
      if (!active) return;
      const requestId = ++requestSequence;
      const controller = new AbortController();
      controllers.add(controller);
      try {
        const results = await Promise.all(
          MONITORED_STOCKS.map(async ({ symbol }) => ({ symbol, data: await fetchQuote(symbol, controller.signal) })),
        );
        if (cancelled || requestId < latestCompletedRequest.current) return;
        latestCompletedRequest.current = requestId;
        setQuotes((previous) => {
          const next = { ...previous };
          for (const { symbol, data } of results) {
            const previousPrice = previous[symbol]?.price ?? data.rate;
            next[symbol] = {
              symbol,
              price: data.rate,
              previousPrice,
              ...getTradablePrices(data.rate),
              changePercent: previousPrice ? ((data.rate - previousPrice) / previousPrice) * 100 : 0,
              updatedAt: data.datetime,
            };
          }
          return next;
        });
        setStatus('live');
        setError(null);
        setTick((value) => value + 1);
      } catch (caught) {
        if (!cancelled && requestId >= latestCompletedRequest.current) {
          setStatus('stale');
          setError(caught instanceof Error ? caught.message : 'Market server is unavailable');
        }
      } finally {
        controllers.delete(controller);
      }
    };

    void poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    const subscription = AppState.addEventListener('change', (nextState) => {
      active = nextState === 'active';
      if (active) void poll();
    });
    return () => {
      cancelled = true;
      controllers.forEach((controller) => controller.abort());
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  return <MarketContext value={{ quotes, status, tick, error }}>{children}</MarketContext>;
}

export function useMarket() {
  const context = use(MarketContext);
  if (!context) throw new Error('useMarket must be used within MarketProvider');
  return context;
}
