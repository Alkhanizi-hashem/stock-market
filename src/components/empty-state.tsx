import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';

export function EmptyState({ title, message }: { title: string; message: string }) {
  const colors = useAppColors();
  return (
    <View style={{ paddingVertical: 56, paddingHorizontal: 28, alignItems: 'center', gap: 10 }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.blueSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 4,
        }}
      >
        <Ionicons name="receipt-outline" size={25} color={colors.blue} />
      </View>
      <Text style={{ color: colors.ink, fontSize: 18, fontWeight: '700', textAlign: 'center' }}>{title}</Text>
      <Text style={{ color: colors.inkMuted, fontSize: 15, lineHeight: 21, textAlign: 'center' }}>{message}</Text>
    </View>
  );
}
