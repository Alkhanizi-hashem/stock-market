import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { View } from 'react-native';

import { STOCK_LOGOS } from '@/constants/stock-logos';
import type { StockDefinition } from '@/constants/stocks';
import { useAppColors } from '@/hooks/use-app-colors';

export function StockMark({ stock, size = 44 }: { stock: StockDefinition; size?: number }) {
  const colors = useAppColors();
  const logo = STOCK_LOGOS[stock.symbol];

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${stock.name} logo`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        borderCurve: 'continuous',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.blueSoft,
      }}
    >
      <Ionicons name={stock.icon} size={size * 0.5} color={colors.blue} />
      {logo ? (
        <Image
          source={logo}
          contentFit="contain"
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size * 0.3,
          }}
        />
      ) : null}
    </View>
  );
}
