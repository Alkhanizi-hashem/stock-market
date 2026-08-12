import { FlatList, Text, View, useWindowDimensions } from 'react-native';
import { Redirect } from 'expo-router';

import { MarketStatus } from '@/components/market-status';
import { StockRow } from '@/components/stock-row';
import { MONITORED_STOCKS } from '@/constants/stocks';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';
import { useMarket } from '@/providers/market-provider';
import { usePortfolio } from '@/providers/portfolio-provider';
import { formatCents } from '@/utils/format';

export default function MarketScreen() {
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const compact = width < 390;
  const quoteColumnWidth = compact ? 116 : 132;
  const { user } = useAuth();
  const { quotes, status, error } = useMarket();
  const { holdings } = usePortfolio();
  if (!user) return <Redirect href="/auth" />;

  const holdingsValue = holdings.reduce(
    (sum, holding) => sum + (quotes[holding.symbol]?.price ?? 0) * holding.quantity,
    0,
  );
  const totalEquity = user.cashCents / 100 + holdingsValue;

  return (
    <FlatList
      data={MONITORED_STOCKS}
      keyExtractor={(item) => item.symbol}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      ListHeaderComponent={
        <View style={{ paddingHorizontal: 16, paddingBottom: 12, gap: 14 }}>
          <View
            style={{
              backgroundColor: colors.navy,
              borderRadius: 16,
              padding: 18,
              gap: 12,
              overflow: 'hidden',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: '#D9F1FC', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>TOTAL EQUITY</Text>
              <View style={{ backgroundColor: '#FFFFFF18', paddingVertical: 5, paddingHorizontal: 9, borderRadius: 999 }}>
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>SIMULATED USD</Text>
              </View>
            </View>
            <Text selectable style={{ color: colors.white, fontSize: 31, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
              {formatCents(Math.round(totalEquity * 100))}
            </Text>
            <View style={{ flexDirection: 'row', gap: 24 }}>
              <View style={{ gap: 2 }}>
                <Text style={{ color: '#C5E9F9', fontSize: 10, fontWeight: '700' }}>CASH</Text>
                <Text style={{ color: colors.white, fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {formatCents(user.cashCents)}
                </Text>
              </View>
              <View style={{ gap: 2 }}>
                <Text style={{ color: '#C5E9F9', fontSize: 10, fontWeight: '700' }}>POSITIONS</Text>
                <Text style={{ color: colors.white, fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {formatCents(Math.round(holdingsValue * 100))}
                </Text>
              </View>
            </View>
            <View style={{ height: 3, flexDirection: 'row', gap: 3 }}>
              {Array.from({ length: 20 }, (_, index) => (
                <View
                  key={index}
                  style={{ flex: 1, backgroundColor: index % 5 === 0 ? '#BCEAFF' : '#FFFFFF52', borderRadius: 2 }}
                />
              ))}
            </View>
          </View>
          <View style={{ gap: 10 }}>
            <View style={{ gap: 4 }}>
              <Text style={{ color: colors.ink, fontSize: 18, fontWeight: '800' }}>Market watch</Text>
              <Text style={{ color: colors.inkMuted, fontSize: 13 }}>20 selected instruments · simulated quotes</Text>
            </View>
            <MarketStatus />
          </View>
          {status === 'stale' ? (
            <View style={{ backgroundColor: colors.lossSoft, borderRadius: 12, padding: 13, gap: 3 }}>
              <Text style={{ color: colors.loss, fontWeight: '700' }}>Market feed unavailable</Text>
              <Text selectable style={{ color: colors.loss, fontSize: 12 }}>
                {error}. Start the supplied server and check the API URL.
              </Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', paddingHorizontal: 2, paddingTop: 2, alignItems: 'center' }}>
            <Text style={{ flex: 1, color: colors.inkMuted, fontSize: 10, fontWeight: '700' }}>INSTRUMENT</Text>
            <View style={{ width: quoteColumnWidth, flexShrink: 0, flexDirection: 'row', gap: 6 }}>
              <Text style={{ flex: 1, textAlign: 'right', color: colors.inkMuted, fontSize: 10, fontWeight: '700' }}>SELL</Text>
              <Text style={{ flex: 1, textAlign: 'right', color: colors.inkMuted, fontSize: 10, fontWeight: '700' }}>BUY</Text>
            </View>
          </View>
        </View>
      }
      renderItem={({ item }) => <StockRow stock={item} quote={quotes[item.symbol]} />}
      ListFooterComponent={<View style={{ height: 28 }} />}
    />
  );
}
