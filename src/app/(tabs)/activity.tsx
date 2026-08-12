import { Redirect } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { EmptyState } from '@/components/empty-state';
import { MoneyText } from '@/components/money-text';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';
import { usePortfolio } from '@/providers/portfolio-provider';
import { formatCents, formatShares } from '@/utils/format';

export default function ActivityScreen() {
  const colors = useAppColors();
  const { user } = useAuth();
  const { trades } = usePortfolio();
  if (!user) return <Redirect href="/auth" />;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30, backgroundColor: colors.background, flexGrow: 1 }}
    >
      {trades.length === 0 ? (
        <EmptyState title="The ledger is clear" message="Completed buy and sell orders will appear here with their exact execution price and total." />
      ) : (
        trades.map((trade) => (
          <View
            key={trade.id}
            style={{ paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: 'row' }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                borderCurve: 'continuous',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: trade.side === 'buy' ? colors.gainSoft : colors.lossSoft,
              }}
            >
              <Ionicons
                name={trade.side === 'buy' ? 'arrow-down-circle' : 'arrow-up-circle'}
                size={23}
                color={trade.side === 'buy' ? colors.gain : colors.loss}
              />
            </View>
            <View style={{ flex: 1, paddingHorizontal: 12, gap: 3 }}>
              <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '700' }}>
                {trade.side === 'buy' ? 'Buy order' : 'Sell order'} · {trade.symbol}
              </Text>
              <MoneyText style={{ color: colors.inkMuted, fontSize: 12 }}>
                {formatShares(trade.quantity)} shares at {formatCents(trade.priceCents)}
              </MoneyText>
              <Text style={{ color: colors.inkMuted, fontSize: 11 }}>{new Date(`${trade.createdAt}Z`).toLocaleString()}</Text>
            </View>
            <MoneyText style={{ color: colors.ink, fontSize: 15, fontWeight: '700' }}>
              {trade.side === 'buy' ? '−' : '+'}{formatCents(trade.totalCents)}
            </MoneyText>
          </View>
        ))
      )}
    </ScrollView>
  );
}
