import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MarketStatus } from '@/components/market-status';
import { MoneyText } from '@/components/money-text';
import { PriceChart } from '@/components/price-chart';
import { StockMark } from '@/components/stock-mark';
import { STOCK_BY_SYMBOL } from '@/constants/stocks';
import { sliceHistory, type HistoryPoint, type HistorySlice } from '@/domain/history';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';
import { useMarket } from '@/providers/market-provider';
import { usePortfolio } from '@/providers/portfolio-provider';
import { fetchHistory } from '@/services/market-api';
import { formatCents, formatMoney, formatPercent, formatShares } from '@/utils/format';

export default function StockDetailScreen() {
  const { symbol: rawSymbol } = useLocalSearchParams<{ symbol: string }>();
  const symbol = String(rawSymbol).toUpperCase();
  const stock = STOCK_BY_SYMBOL[symbol];
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { quotes, status } = useMarket();
  const { holdings } = usePortfolio();
  const quote = quotes[symbol];
  const holding = holdings.find((item) => item.symbol === symbol);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [slice, setSlice] = useState<HistorySlice>('day');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    setHistory([]);
    fetchHistory(symbol, controller.signal)
      .then(setHistory)
      .catch((caught) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : 'Unable to load history');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [symbol]);

  if (!user) return <Redirect href="/auth" />;

  if (!stock) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.ink }}>This symbol is not monitored.</Text>
      </View>
    );
  }

  const change = quote ? quote.price - quote.previousPrice : 0;
  const changeColor = change >= 0 ? colors.gain : colors.loss;
  const visibleHistory = sliceHistory(history, slice);

  return (
    <>
      <Stack.Screen options={{ title: symbol }} />
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 20, paddingBottom: 28, gap: 26 }}
        >
        <View style={{ gap: 12, padding: 18, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
              <StockMark stock={stock} size={52} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink, fontSize: 21, fontWeight: '800' }}>{stock.name}</Text>
                <Text style={{ color: colors.inkMuted, marginTop: 3 }}>{symbol} · {stock.sector} · USD</Text>
              </View>
            </View>
          </View>
          <MarketStatus />
          <MoneyText style={{ color: colors.ink, fontSize: 42, fontWeight: '800', letterSpacing: -1.2 }}>
            {quote ? formatMoney(quote.price) : '—'}
          </MoneyText>
          <MoneyText style={{ color: changeColor, fontSize: 15, fontWeight: '700' }}>
            {quote ? `${change >= 0 ? '▲' : '▼'} ${formatMoney(Math.abs(change))} · ${formatPercent(quote.changePercent)}` : 'Waiting for live quote'}
          </MoneyText>
        </View>

        {holding ? (
          <View style={{ backgroundColor: colors.blueSoft, borderRadius: 14, padding: 15, flexDirection: 'row', gap: 24 }}>
            <View style={{ gap: 3 }}>
              <Text style={{ color: colors.inkMuted, fontSize: 11 }}>YOUR POSITION</Text>
              <Text style={{ color: colors.ink, fontSize: 17, fontWeight: '800' }}>{formatShares(holding.quantity)} shares</Text>
            </View>
            <View style={{ gap: 3 }}>
              <Text style={{ color: colors.inkMuted, fontSize: 11 }}>AVERAGE COST</Text>
              <MoneyText style={{ color: colors.ink, fontSize: 17, fontWeight: '800' }}>{formatCents(holding.averageCostCents)}</MoneyText>
            </View>
          </View>
        ) : null}

        <View style={{ gap: 15, padding: 16, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800' }}>One-year history</Text>
              <Text style={{ color: colors.inkMuted, fontSize: 12, marginTop: 3 }}>Adjusted mock closing prices</Text>
            </View>
            <View style={{ flexDirection: 'row', borderRadius: 11, borderCurve: 'continuous', backgroundColor: colors.surfaceMuted, padding: 3 }}>
              {(['day', 'week', 'month'] as const).map((item) => (
                <Pressable
                  key={item}
                  role="button"
                  aria-label={`Show ${item} history slice`}
                  onPress={() => setSlice(item)}
                  style={{
                    minHeight: 44,
                    paddingHorizontal: 10,
                    borderRadius: 8,
                    justifyContent: 'center',
                    backgroundColor: slice === item ? colors.blue : 'transparent',
                  }}
                >
                  <Text style={{ color: slice === item ? colors.white : colors.ink, fontSize: 12, fontWeight: '700' }}>{item[0].toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          {isLoading ? <ActivityIndicator color={colors.blue} style={{ height: 260 }} /> : null}
          {error ? (
            <View style={{ backgroundColor: colors.lossSoft, borderRadius: 12, padding: 14 }}>
              <Text selectable style={{ color: colors.loss }}>{error}. Check that the mock server is running.</Text>
            </View>
          ) : null}
          {!isLoading && !error ? <PriceChart points={visibleHistory} /> : null}
        </View>

        </ScrollView>
        <View
          style={{
            paddingTop: 10,
            paddingHorizontal: 16,
            paddingBottom: Math.max(insets.bottom, 12),
            gap: 8,
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.line,
          }}
        >
          <Text style={{ color: colors.inkMuted, fontSize: 11, lineHeight: 16, textAlign: 'center' }}>
            Simulated prices · Orders execute immediately
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {([
              { side: 'sell' as const, label: 'Sell', price: quote?.sellPrice, color: colors.loss, icon: 'arrow-down' as const },
              { side: 'buy' as const, label: 'Buy', price: quote?.buyPrice, color: colors.gain, icon: 'arrow-up' as const },
            ]).map((action) => (
              <Pressable
                key={action.side}
                role="button"
                aria-label={`${action.label} ${symbol} at ${action.price ? formatMoney(action.price) : 'unavailable'}`}
                disabled={!quote || status !== 'live'}
                onPress={() =>
                  router.push({ pathname: '/trade/[symbol]', params: { symbol, side: action.side } })
                }
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: 58,
                  borderRadius: 14,
                  borderCurve: 'continuous',
                  backgroundColor: action.color,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 10,
                  opacity: !quote || status !== 'live' ? 0.4 : pressed ? 0.76 : 1,
                })}
              >
                <Ionicons name={action.icon} color={colors.white} size={18} />
                <View>
                  <Text style={{ color: colors.white, fontSize: 11, fontWeight: '700' }}>{action.label.toUpperCase()}</Text>
                  <MoneyText style={{ color: colors.white, fontSize: 17, fontWeight: '800' }}>
                    {action.price ? formatMoney(action.price) : '—'}
                  </MoneyText>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </>
  );
}
