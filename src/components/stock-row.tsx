import { Link } from 'expo-router';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';

import type { StockDefinition } from '@/constants/stocks';
import { useAppColors } from '@/hooks/use-app-colors';
import type { Quote } from '@/providers/market-provider';
import { formatMoney, formatPercent } from '@/utils/format';
import { MoneyText } from '@/components/money-text';
import { StockMark } from '@/components/stock-mark';

export function StockRow({ stock, quote }: { stock: StockDefinition; quote?: Quote }) {
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const compact = width < 390;
  const quoteColumnWidth = compact ? 116 : 132;
  const markSize = compact ? 36 : 40;
  const direction = quote ? Math.sign(quote.price - quote.previousPrice) : 0;
  const directionColor = direction > 0 ? colors.gain : direction < 0 ? colors.loss : colors.inkMuted;

  return (
    <Link href={{ pathname: '/stock/[symbol]', params: { symbol: stock.symbol } }} asChild>
      <Pressable
        aria-label={`${stock.symbol}, ${stock.name}, ${quote ? formatMoney(quote.price) : 'loading quote'}`}
        style={({ pressed }) => ({
          backgroundColor: pressed ? colors.blueSoft : colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.line,
        })}
      >
        <View style={{ minHeight: 84, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center' }}>
          <StockMark stock={stock} size={markSize} />
          <View style={{ flex: 1, minWidth: 0, paddingLeft: 10, paddingRight: 8, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
              <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={{ color: colors.ink, fontSize: 16, fontWeight: '800', flexShrink: 0 }}>
                {stock.symbol}
              </Text>
              <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={{ color: colors.inkMuted, fontSize: 12, flex: 1, minWidth: 0 }}>
                {stock.name}
              </Text>
            </View>
            <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={{ color: directionColor, fontSize: 11, fontVariant: ['tabular-nums'] }}>
              {quote ? `${direction >= 0 ? '▲' : '▼'} ${formatPercent(quote.changePercent)} · ${stock.sector}` : 'Awaiting live quote'}
            </Text>
          </View>
          <View style={{ width: quoteColumnWidth, flexShrink: 0, flexDirection: 'row', gap: 6 }}>
            {[
              { label: 'Sell', value: quote?.sellPrice },
              { label: 'Buy', value: quote?.buyPrice },
            ].map((price) => (
              <View
                key={price.label}
                style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 9, borderCurve: 'continuous', backgroundColor: price.label === 'Buy' ? colors.blueSoft : colors.surfaceMuted, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}
              >
                <MoneyText adjustsFontSizeToFit minimumFontScale={0.72} numberOfLines={1} style={{ width: '100%', textAlign: 'center', color: quote ? directionColor : colors.ink, fontSize: 14, fontWeight: '800' }}>
                  {price.value ? formatMoney(price.value).replace('$', '') : '—'}
                </MoneyText>
              </View>
            ))}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}
