import { Link, Redirect } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { MoneyText } from '@/components/money-text';
import { StockMark } from '@/components/stock-mark';
import { STOCK_BY_SYMBOL } from '@/constants/stocks';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';
import { useMarket } from '@/providers/market-provider';
import { usePortfolio } from '@/providers/portfolio-provider';
import { formatCents, formatMoney, formatShares } from '@/utils/format';

export default function WalletScreen() {
  const colors = useAppColors();
  const { user } = useAuth();
  const { quotes } = useMarket();
  const { holdings } = usePortfolio();
  if (!user) return <Redirect href="/auth" />;

  const marketValue = holdings.reduce((sum, holding) => sum + (quotes[holding.symbol]?.price ?? 0) * holding.quantity, 0);
  const costBasis = holdings.reduce((sum, holding) => sum + holding.costBasisCents / 100, 0);
  const pnl = marketValue - costBasis;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 22, backgroundColor: colors.background, flexGrow: 1 }}
    >
      <View style={{ gap: 13, padding: 20, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.navy }}>
        <Text style={{ color: '#D9F1FC', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>PORTFOLIO VALUE</Text>
        <MoneyText style={{ color: colors.white, fontSize: 35, fontWeight: '800', letterSpacing: -1 }}>
          {formatMoney(user.cashCents / 100 + marketValue)}
        </MoneyText>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: '#C5E9F9', fontSize: 11 }}>Available cash</Text>
            <MoneyText adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1} style={{ color: colors.white, fontSize: 15, fontWeight: '700' }}>
              {formatCents(user.cashCents)}
            </MoneyText>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: '#C5E9F9', fontSize: 11 }}>Invested value</Text>
            <MoneyText adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1} style={{ color: colors.white, fontSize: 15, fontWeight: '700' }}>
              {formatMoney(marketValue)}
            </MoneyText>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: '#C5E9F9', fontSize: 11 }}>Open P/L</Text>
            <MoneyText adjustsFontSizeToFit minimumFontScale={0.7} numberOfLines={1} style={{ color: pnl >= 0 ? '#9BF0C8' : '#FFD0D3', fontSize: 15, fontWeight: '700' }}>
              {formatMoney(pnl)}
            </MoneyText>
          </View>
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: colors.line }} />
      <View style={{ gap: 10 }}>
        <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800' }}>Positions</Text>
        {holdings.length === 0 ? (
          <EmptyState title="No positions yet" message="Open a stock from Market and place a buy order. Your holdings will settle here immediately." />
        ) : (
          holdings.map((holding) => {
            const quote = quotes[holding.symbol];
            const value = (quote?.price ?? 0) * holding.quantity;
            const positionPnl = value - holding.costBasisCents / 100;
            return (
              <Link key={holding.symbol} href={{ pathname: '/stock/[symbol]', params: { symbol: holding.symbol } }} asChild>
                <Pressable
                  style={({ pressed }) => ({
                    borderBottomWidth: 1,
                    borderBottomColor: colors.line,
                    opacity: pressed ? 0.65 : 1,
                  })}
                >
                  <View style={{ minHeight: 76, paddingVertical: 12, flexDirection: 'row', alignItems: 'center' }}>
                    <StockMark stock={STOCK_BY_SYMBOL[holding.symbol]} size={42} />
                    <View style={{ flex: 1, minWidth: 0, paddingLeft: 12, gap: 3 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7, minWidth: 0 }}>
                        <Text numberOfLines={1} style={{ color: colors.ink, fontSize: 17, fontWeight: '800' }}>{holding.symbol}</Text>
                        <Text numberOfLines={1} style={{ color: colors.inkMuted, fontSize: 12, flex: 1 }}>{STOCK_BY_SYMBOL[holding.symbol]?.name}</Text>
                      </View>
                      <Text numberOfLines={1} style={{ color: colors.inkMuted, fontSize: 12 }}>
                        {formatShares(holding.quantity)} shares · Avg. {formatCents(holding.averageCostCents)}
                      </Text>
                    </View>
                    <View style={{ width: 98, alignItems: 'flex-end', gap: 2 }}>
                      <MoneyText adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} style={{ width: '100%', textAlign: 'right', color: colors.ink, fontSize: 16, fontWeight: '700' }}>
                        {formatMoney(value)}
                      </MoneyText>
                      <MoneyText numberOfLines={1} style={{ color: positionPnl >= 0 ? colors.gain : colors.loss, fontSize: 12 }}>
                        {positionPnl >= 0 ? '+' : ''}{formatMoney(positionPnl)}
                      </MoneyText>
                    </View>
                  </View>
                </Pressable>
              </Link>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}
