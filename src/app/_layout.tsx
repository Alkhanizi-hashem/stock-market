/*
THESIS: A clearing-house blotter makes every quote and cash movement auditable, refusing casino-like market chrome.
OWN-WORLD: Paper-white ledgers, ink navy, cyan notation, fine rules, and restrained gain/loss stamps.
STORY: Sign in, watch twenty live instruments, inspect evidence, place an exact order, and reconcile the wallet.
FIRST VIEWPORT: Native title above a visible market pulse and dense quote rows; the primary action lives in each stock detail.
FORM: Clearing-house blotter, assigned direction seven, seed 3fe4cae7.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md
*/
import { ThemeProvider, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, useColorScheme, View } from 'react-native';

import { useAppColors } from '@/hooks/use-app-colors';
import { AuthProvider, useAuth } from '@/providers/auth-provider';
import { MarketProvider } from '@/providers/market-provider';
import { PortfolioProvider } from '@/providers/portfolio-provider';

function AppNavigator() {
  const { isReady } = useAuth();
  const colors = useAppColors();
  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.blue} />
      </View>
    );
  }
  return (
    <Stack
      screenOptions={{
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="stock/[symbol]" options={{ title: 'Stock detail' }} />
      <Stack.Screen
        name="trade/[symbol]"
        options={{ presentation: 'formSheet', title: 'Order ticket', sheetGrabberVisible: true }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <MarketProvider>
          <PortfolioProvider>
            <AppNavigator />
            <StatusBar style="auto" />
          </PortfolioProvider>
        </MarketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
