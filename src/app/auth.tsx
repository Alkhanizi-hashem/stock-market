import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Redirect } from 'expo-router';

import { BrandMark } from '@/components/brand-mark';
import { useAppColors } from '@/hooks/use-app-colors';
import { useAuth } from '@/providers/auth-provider';

export default function AuthScreen() {
  const colors = useAppColors();
  const { user, logIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  if (user) return <Redirect href="/(tabs)" />;

  const submit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === 'signup') await signUp(name, email, password);
      else await logIn(email, password);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to continue');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 15,
    color: colors.ink,
    backgroundColor: colors.surface,
    fontSize: 16,
  } as const;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ flexGrow: 1, padding: 20, justifyContent: 'center', backgroundColor: colors.navy }}
      >
        <View style={{ width: '100%', maxWidth: 460, alignSelf: 'center', gap: 24 }}>
          <View style={{ gap: 18 }}>
            <BrandMark size={48} />
            <View style={{ gap: 8 }}>
              <Text style={{ color: colors.white, fontSize: 34, lineHeight: 39, fontWeight: '800', letterSpacing: -0.8 }}>
                Practice the market.{Platform.OS === 'web' ? ' ' : '\n'}Keep every dollar clear.
              </Text>
              <Text style={{ color: '#D9F1FC', fontSize: 16, lineHeight: 23 }}>
                Start with $1,000,000 in simulated funds and learn by trading 20 live instruments.
              </Text>
            </View>
          </View>

          <View style={{ gap: 15, padding: 18, borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.surface, boxShadow: '0 14px 36px rgba(15, 49, 66, 0.18)' }}>
            <View
              style={{ flexDirection: 'row', padding: 4, borderRadius: 13, backgroundColor: colors.surfaceMuted, gap: 4 }}
            >
              {(['login', 'signup'] as const).map((item) => (
                <Pressable
                  key={item}
                  role="button"
                  aria-label={item === 'login' ? 'Log in' : 'Create account'}
                  onPress={() => {
                    setMode(item);
                    setError(null);
                  }}
                  style={{
                    flex: 1,
                    minHeight: 44,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: mode === item ? colors.white : 'transparent',
                  }}
                >
                  <Text style={{ color: colors.ink, fontWeight: '700' }}>{item === 'login' ? 'Log in' : 'Sign up'}</Text>
                </Pressable>
              ))}
            </View>
            {mode === 'signup' ? (
              <View style={{ gap: 7 }}>
                <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>Full name</Text>
                <TextInput
                  testID="full-name-input"
                  aria-label="Full name"
                  autoCapitalize="words"
                  autoComplete="name"
                  returnKeyType="next"
                  placeholder="Your name"
                  placeholderTextColor={colors.inkMuted}
                  value={name}
                  onChangeText={setName}
                  style={[inputStyle, { backgroundColor: colors.background }]}
                />
              </View>
            ) : null}
            <View style={{ gap: 7 }}>
              <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>Email address</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="mail-outline" size={19} color={colors.inkMuted} style={{ position: 'absolute', left: 14, zIndex: 1 }} />
                <TextInput
                  testID="email-input"
                  aria-label="Email address"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  placeholder="you@example.com"
                  placeholderTextColor={colors.inkMuted}
                  value={email}
                  onChangeText={setEmail}
                  style={[inputStyle, { flex: 1, paddingLeft: 44, backgroundColor: colors.background }]}
                />
              </View>
            </View>
            <View style={{ gap: 7 }}>
              <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '700' }}>Password</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="lock-closed-outline" size={19} color={colors.inkMuted} style={{ position: 'absolute', left: 14, zIndex: 1 }} />
                <TextInput
                  testID="password-input"
                  aria-label="Password"
                  autoCapitalize="none"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  secureTextEntry
                  placeholder="At least 8 characters"
                  placeholderTextColor={colors.inkMuted}
                  value={password}
                  onChangeText={setPassword}
                  onSubmitEditing={submit}
                  style={[inputStyle, { flex: 1, paddingLeft: 44, backgroundColor: colors.background }]}
                />
              </View>
            </View>
            {error ? (
              <Text role="alert" selectable style={{ color: colors.loss, fontSize: 14, lineHeight: 20 }}>
                {error}
              </Text>
            ) : null}
            <Pressable
              testID="auth-submit"
              role="button"
              aria-label={mode === 'signup' ? 'Create account with one million dollars' : 'Log in to account'}
              disabled={isSubmitting}
              onPress={submit}
              style={({ pressed }) => ({
                minHeight: 54,
                borderRadius: 13,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.blue,
                opacity: pressed || isSubmitting ? 0.78 : 1,
              })}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '800' }}>
                  {mode === 'signup' ? 'Create $1,000,000 account' : 'Log in'}
                </Text>
              )}
            </Pressable>
          </View>

          <Text style={{ color: '#D9F1FC', fontSize: 12, lineHeight: 18, textAlign: 'center' }}>
            Educational simulation only. Accounts and trades stay on this device. No real money or financial advice.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
