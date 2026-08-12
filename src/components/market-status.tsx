import { Text, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';
import { useMarket } from '@/providers/market-provider';

export function MarketStatus() {
  const colors = useAppColors();
  const { status, tick } = useMarket();
  const isLive = status === 'live';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: isLive ? colors.gain : status === 'stale' ? colors.loss : colors.amber,
        }}
      />
      <Text style={{ color: colors.inkMuted, fontSize: 12, fontWeight: '700', letterSpacing: 0.4 }}>
        {isLive ? `LIVE · TICK ${tick}` : status === 'stale' ? 'FEED STALE' : 'CONNECTING'}
      </Text>
    </View>
  );
}
