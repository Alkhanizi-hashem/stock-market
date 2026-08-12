import { View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';

export function BrandMark({ size = 38 }: { size?: number }) {
  const colors = useAppColors();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ width: size * 0.45, gap: size * 0.08 }}>
        <View style={{ height: 2, backgroundColor: colors.blue }} />
        <View style={{ height: 2, width: '72%', backgroundColor: colors.gain, alignSelf: 'flex-end' }} />
        <View style={{ height: 2, backgroundColor: colors.blue }} />
      </View>
    </View>
  );
}
