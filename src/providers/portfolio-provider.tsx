import { createContext, type PropsWithChildren, use, useEffect, useRef, useState } from 'react';

import type { TradeSide } from '@/domain/trading';
import { getHoldings, getTrades, placeTrade, type Holding, type TradeRecord } from '@/services/database';
import { useAuth } from '@/providers/auth-provider';

type PortfolioContextValue = {
  holdings: Holding[];
  trades: TradeRecord[];
  isLoading: boolean;
  trade: (symbol: string, side: TradeSide, quantity: number, price: number) => Promise<void>;
  refresh: () => Promise<void>;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: PropsWithChildren) {
  const { user, refreshUser } = useAuth();
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [trades, setTrades] = useState<TradeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const refreshGeneration = useRef(0);

  const refresh = async () => {
    const generation = ++refreshGeneration.current;
    const requestedUserId = user?.id;
    if (!user) {
      setHoldings([]);
      setTrades([]);
      return;
    }
    setIsLoading(true);
    try {
      const [nextHoldings, nextTrades] = await Promise.all([getHoldings(user.id), getTrades(user.id)]);
      if (generation !== refreshGeneration.current || requestedUserId !== user.id) return;
      setHoldings(nextHoldings);
      setTrades(nextTrades);
    } finally {
      if (generation === refreshGeneration.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const value: PortfolioContextValue = {
    holdings,
    trades,
    isLoading,
    refresh,
    trade: async (symbol, side, quantity, price) => {
      if (!user) throw new Error('Log in to place a trade');
      await placeTrade(user.id, symbol, side, quantity, price);
      await Promise.all([refresh(), refreshUser()]);
    },
  };

  return <PortfolioContext value={value}>{children}</PortfolioContext>;
}

export function usePortfolio() {
  const context = use(PortfolioContext);
  if (!context) throw new Error('usePortfolio must be used within PortfolioProvider');
  return context;
}
