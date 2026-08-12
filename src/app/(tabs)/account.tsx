import { Redirect } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';
import { useMarket } from '@/providers/market-provider';
import { getApiUrl } from '@/services/market-api';

export default function AccountScreen() {
  const colors = useAppColors();
  const { user, logOut } = useAuth();
  const { status } = useMarket();
  if (!user) return <Redirect href="/auth" />;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 20, gap: 26, backgroundColor: colors.background, flexGrow: 1 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface }}>
        <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="person" size={25} color={colors.blue} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800' }}>{user.name}</Text>
          <Text selectable style={{ color: colors.inkMuted, fontSize: 14 }}>{user.email}</Text>
        </View>
      </View>

      <View style={{ gap: 0, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.surface, overflow: 'hidden' }}>
        {[
          ['server-outline', 'Data storage', 'Securely on this device'],
          ['globe-outline', 'Market server', getApiUrl()],
          ['radio-outline', 'Live feed', status === 'live' ? 'Connected · updates every 200 ms' : status],
          ['analytics-outline', 'Watchlist', '20 selected stocks'],
        ].map(([icon, label, value], index) => (
          <View
            key={label}
            style={{ minHeight: 64, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: index === 3 ? 0 : 1, borderBottomColor: colors.line }}
          >
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={19} color={colors.blue} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.ink, fontSize: 15, fontWeight: '700' }}>{label}</Text>
              <Text selectable numberOfLines={1} style={{ color: colors.inkMuted, fontSize: 12 }}>{value}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ gap: 8, padding: 16, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.blueSoft }}>
        <Text style={{ color: colors.ink, fontSize: 17, fontWeight: '800' }}>About this simulation</Text>
        <Text style={{ color: colors.inkMuted, fontSize: 14, lineHeight: 21 }}>
          Clearing uses mock stock data and simulated funds for education. Quotes are not suitable for real trading and nothing in this app is financial advice.
        </Text>
      </View>

      <Pressable
        role="button"
        aria-label="Log out"
        onPress={logOut}
        style={({ pressed }) => ({
          minHeight: 50,
          borderRadius: 13,
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.65 : 1,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="log-out-outline" size={20} color={colors.loss} />
          <Text style={{ color: colors.loss, fontSize: 16, fontWeight: '700' }}>Log out</Text>
        </View>
      </Pressable>
    </ScrollView>
  );
}
