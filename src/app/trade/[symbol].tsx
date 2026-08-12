import * as Haptics from 'expo-haptics';
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { MoneyText } from '@/components/money-text';
import { StockMark } from '@/components/stock-mark';
import { STOCK_BY_SYMBOL } from '@/constants/stocks';
import type { TradeSide } from '@/domain/trading';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';
import { useMarket } from '@/providers/market-provider';
import { usePortfolio } from '@/providers/portfolio-provider';
import { formatCents, formatMoney, formatShares } from '@/utils/format';

export default function TradeScreen() {
  const { symbol: rawSymbol, side: initialSide } = useLocalSearchParams<{ symbol: string; side?: TradeSide }>();
  const symbol = String(rawSymbol).toUpperCase();
  const colors = useAppColors();
  const { user } = useAuth();
  const { quotes, status } = useMarket();
  const { holdings, trade } = usePortfolio();
  const [side, setSide] = useState<TradeSide>(initialSide === 'sell' ? 'sell' : 'buy');
  const [quantityText, setQuantityText] = useState('100');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const quote = quotes[symbol];
  const stock = STOCK_BY_SYMBOL[symbol];
  const holding = holdings.find((item) => item.symbol === symbol);
  const quantity = Number(quantityText);
  const executionPrice = quote ? (side === 'buy' ? quote.buyPrice : quote.sellPrice) : 0;
  const estimatedTotal = Number.isFinite(quantity) ? quantity * executionPrice : 0;
  if (!user) return <Redirect href="/auth" />;

  const submit = async () => {
    if (!quote || status !== 'live') return;
    setError(null);
    setIsSubmitting(true);
    try {
      await trade(symbol, side, quantity, executionPrice);
      if (Platform.OS === 'ios') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The order could not be completed');
      if (Platform.OS === 'ios') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: `${symbol} order` }} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 20, gap: 24, backgroundColor: colors.background }}
        >
          <View style={{ gap: 14, padding: 16, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {stock ? <StockMark stock={stock} size={48} /> : null}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink, fontSize: 19, fontWeight: '800' }}>{stock?.name}</Text>
                <Text style={{ color: colors.inkMuted, marginTop: 2 }}>{symbol} · Market order</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <Text style={{ color: colors.inkMuted, fontSize: 10, fontWeight: '700' }}>EXECUTION</Text>
                <MoneyText style={{ color: colors.ink, fontSize: 17, fontWeight: '800' }}>{quote ? formatMoney(executionPrice) : '—'}</MoneyText>
              </View>
            </View>
          </View>

          <View style={{ flexDirection: 'row', padding: 4, borderRadius: 13, backgroundColor: colors.surfaceMuted, gap: 4 }}>
            {(['buy', 'sell'] as const).map((item) => (
              <Pressable
                key={item}
                role="button"
                aria-label={`${item} shares`}
                onPress={() => {
                  setSide(item);
                  setError(null);
                }}
                style={{
                  minHeight: 46,
                  flex: 1,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: side === item ? (item === 'buy' ? colors.gain : colors.loss) : 'transparent',
                }}
              >
                <Text style={{ color: side === item ? colors.white : colors.ink, fontWeight: '800' }}>
                  {item === 'buy' ? 'Buy' : 'Sell'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ gap: 9, padding: 16, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface }}>
            <Text style={{ color: colors.ink, fontSize: 14, fontWeight: '700' }}>Number of shares</Text>
            <TextInput
              aria-label="Number of shares"
              keyboardType="number-pad"
              value={quantityText}
              onChangeText={setQuantityText}
              selectTextOnFocus
              style={{
                minHeight: 64,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 12,
                borderCurve: 'continuous',
                paddingHorizontal: 14,
                backgroundColor: colors.background,
                color: colors.ink,
                fontSize: 34,
                fontWeight: '800',
                fontVariant: ['tabular-nums'],
              }}
            />
            {side === 'sell' ? (
              <Pressable
                role="button"
                aria-label="Sell all shares"
                onPress={() => setQuantityText(String(holding?.quantity ?? 0))}
                style={{ minHeight: 44, justifyContent: 'center' }}
              >
                <Text style={{ color: colors.blue, fontSize: 14, fontWeight: '700' }}>Use all {formatShares(holding?.quantity ?? 0)} shares</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={{ gap: 0, paddingHorizontal: 16, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.surface }}>
            {[
              ['Estimated total', formatMoney(estimatedTotal)],
              ['Buying power', formatCents(user?.cashCents ?? 0)],
              ['Shares owned', formatShares(holding?.quantity ?? 0)],
            ].map(([label, value]) => (
              <View key={label} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <Text style={{ color: colors.inkMuted, flex: 1 }}>{label}</Text>
                <MoneyText style={{ color: colors.ink, fontWeight: '700' }}>{value}</MoneyText>
              </View>
            ))}
          </View>

          {error ? <Text role="alert" selectable style={{ color: colors.loss }}>{error}</Text> : null}
          <Pressable
            role="button"
            aria-label={`Confirm ${side} order for ${quantityText} ${symbol} shares`}
            disabled={!quote || status !== 'live' || isSubmitting}
            onPress={submit}
            style={({ pressed }) => ({
              minHeight: 54,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: side === 'buy' ? colors.gain : colors.loss,
              opacity: !quote || status !== 'live' || isSubmitting ? 0.45 : pressed ? 0.75 : 1,
            })}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={{ color: colors.white, fontSize: 16, fontWeight: '800' }}>
                Confirm {side} · {formatMoney(estimatedTotal)}
              </Text>
            )}
          </Pressable>
          <Text style={{ color: colors.inkMuted, fontSize: 12, lineHeight: 18 }}>
            Orders execute immediately at the displayed mock quote. The final total uses the quote rounded to the nearest cent.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
