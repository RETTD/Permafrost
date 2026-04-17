import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { env, hasSupabaseConfig } from '@/config/env';
import { completeOAuthSessionFromUrl } from '@/lib/oauth-session';
import { assertSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

const { height: WINDOW_HEIGHT } = Dimensions.get('window');

type OAuthProvider = 'google' | 'apple';

export default function LoginScreen() {
  const [busy, setBusy] = useState(false);
  const { enterOfflineDemo } = useAuth();
  const { t } = useTranslation();

  async function openOAuth(provider: OAuthProvider) {
    if (env.offlineMode) {
      Alert.alert(t('login.offlineTitle'), t('login.offlineBody'));
      return;
    }

    try {
      assertSupabaseConfigured();
    } catch (e) {
      Alert.alert(t('login.configTitle'), e instanceof Error ? e.message : t('login.configBody'));
      return;
    }

    setBusy(true);
    try {
      const redirectTo = Linking.createURL('auth/callback');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });
      if (error) {
        throw error;
      }
      if (!data.url) {
        throw new Error('Brak URL OAuth');
      }

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

      if (result.type === 'success' && result.url) {
        await completeOAuthSessionFromUrl(result.url);
        router.replace('/');
      }
    } catch (e) {
      Alert.alert(t('login.oauthTitle'), e instanceof Error ? e.message : t('login.oauthBody'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <LinearGradient
        colors={['#115e59', '#0f3d3a', '#020807']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[styles.orb, styles.orb1]} />
        <View style={[styles.orb, styles.orb2]} />
        <View style={[styles.orb, styles.orb3]} />
      </View>

      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        <ScrollView
          bounces={false}
          contentContainerStyle={[styles.scrollContent, { minHeight: WINDOW_HEIGHT }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.scrollInner}>
            <View style={styles.header}>
              <View style={styles.logoRing}>
                <MaterialCommunityIcons name="snowflake" size={36} color="#0d4f4a" />
              </View>
              <Text style={styles.brandTitle}>Digital Permafrost</Text>
              <Text style={styles.tagline}>{t('login.tagline')}</Text>
            </View>

            {env.offlineMode ? (
              <View style={styles.offlineBanner}>
                <Text style={styles.offlineBannerText}>{t('login.offlineBanner')}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    enterOfflineDemo?.();
                    router.replace('/');
                  }}
                  style={({ pressed }) => [styles.offlineCta, pressed && styles.pressed]}>
                  <Text style={styles.offlineCtaText}>{t('login.enterDemo')}</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.cardWrap}>
              {Platform.OS === 'ios' ? (
                <BlurView intensity={55} tint="dark" style={styles.cardBlur}>
                  <CardInner
                    busy={busy}
                    hasSupabaseConfig={hasSupabaseConfig}
                    isOfflineMode={env.offlineMode}
                    onForgot={() => Alert.alert(t('login.passwordTitle'), t('login.passwordBody'))}
                    onEmailSignIn={() => Alert.alert(t('login.signInTitle'), t('login.signInBody'))}
                    onEmailCreate={() => Alert.alert(t('login.createTitle'), t('login.createBody'))}
                    onOAuth={openOAuth}
                  />
                </BlurView>
              ) : (
                <View style={[styles.cardBlur, styles.cardFallback]}>
                  <CardInner
                    busy={busy}
                    hasSupabaseConfig={hasSupabaseConfig}
                    isOfflineMode={env.offlineMode}
                    onForgot={() => Alert.alert(t('login.passwordTitle'), t('login.passwordBody'))}
                    onEmailSignIn={() => Alert.alert(t('login.signInTitle'), t('login.signInBody'))}
                    onEmailCreate={() => Alert.alert(t('login.createTitle'), t('login.createBody'))}
                    onOAuth={openOAuth}
                  />
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const CardInner = ({
  busy,
  hasSupabaseConfig,
  isOfflineMode,
  onForgot,
  onEmailSignIn,
  onEmailCreate,
  onOAuth,
}: {
  busy: boolean;
  hasSupabaseConfig: boolean;
  isOfflineMode: boolean;
  onForgot: () => void;
  onEmailSignIn: () => void;
  onEmailCreate: () => void;
  onOAuth: (p: OAuthProvider) => void | Promise<void>;
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.cardInner}>
      {isOfflineMode ? (
        <Text style={styles.configHint}>{t('login.offlineHint')}</Text>
      ) : !hasSupabaseConfig ? (
        <Text style={styles.configHint}>{t('login.envHint')}</Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onEmailSignIn}
        style={({ pressed }) => pressed && styles.pressed}>
        <LinearGradient
          colors={['#0d9488', '#2dd4bf']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.primaryBtn, busy && styles.btnDisabled]}>
          <Text style={styles.primaryBtnText}>{t('login.primaryCta')}</Text>
        </LinearGradient>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onEmailCreate}
        style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
        <Text style={styles.secondaryBtnText}>{t('login.secondaryCta')}</Text>
      </Pressable>

      <View style={styles.orRow}>
        <View style={styles.orLine} />
        <Text style={styles.orText}>{t('login.divider')}</Text>
        <View style={styles.orLine} />
      </View>

      <View style={styles.oauthRow}>
        <Pressable
          accessibilityRole="button"
          disabled={busy || !hasSupabaseConfig || isOfflineMode}
          onPress={() => void onOAuth('google')}
          style={({ pressed }) => [
            styles.oauthBtn,
            styles.oauthBtnHalf,
            pressed && styles.pressed,
          ]}>
          <Text style={styles.oauthIconG}>G</Text>
          <Text style={styles.oauthLabel}>Google</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={busy || !hasSupabaseConfig || isOfflineMode}
          onPress={() => void onOAuth('apple')}
          style={({ pressed }) => [
            styles.oauthBtn,
            styles.oauthBtnHalf,
            pressed && styles.pressed,
          ]}>
          <Ionicons name="logo-apple" size={22} color="#ffffff" />
          <Text style={styles.oauthLabel}>Apple</Text>
        </Pressable>
      </View>

      <Pressable onPress={onForgot} style={({ pressed }) => pressed && styles.pressed}>
        <Text style={styles.forgot}>{t('login.forgot')}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#031512',
  },
  safe: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  scrollInner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 42,
    paddingBottom: 28,
    justifyContent: 'flex-start',
    gap: 22,
  },
  header: {
    alignItems: 'center',
    gap: 14,
    marginTop: 22,
  },
  logoRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#d6fff6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    color: '#ecfdf5',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
  },
  tagline: {
    color: '#99f6e4',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 2.2,
    fontWeight: '700',
    textAlign: 'center',
  },
  offlineBanner: {
    borderRadius: 24,
    backgroundColor: 'rgba(13, 148, 136, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.24)',
    padding: 16,
    gap: 14,
  },
  offlineBannerText: {
    color: '#d1fae5',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  offlineCta: {
    borderRadius: 16,
    backgroundColor: '#99f6e4',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  offlineCtaText: {
    color: '#042f2e',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 15,
  },
  cardWrap: {
    width: '100%',
    marginTop: 8,
  },
  cardBlur: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  cardFallback: {
    backgroundColor: 'rgba(10, 25, 24, 0.88)',
  },
  cardInner: {
    padding: 22,
    gap: 14,
  },
  configHint: {
    color: '#a7f3d0',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  primaryBtn: {
    minHeight: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#03211f',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
  },
  secondaryBtn: {
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  secondaryBtnText: {
    color: '#ecfdf5',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  orText: {
    color: 'rgba(236,253,245,0.68)',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    fontWeight: '700',
  },
  oauthRow: {
    flexDirection: 'row',
    gap: 12,
  },
  oauthBtn: {
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  oauthBtnHalf: {
    flex: 1,
  },
  oauthIconG: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 20,
    lineHeight: 22,
  },
  oauthLabel: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  forgot: {
    color: '#99f6e4',
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  btnDisabled: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.82,
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(45, 212, 191, 0.12)',
  },
  orb1: {
    width: 220,
    height: 220,
    top: 30,
    left: -60,
  },
  orb2: {
    width: 180,
    height: 180,
    top: 260,
    right: -40,
  },
  orb3: {
    width: 240,
    height: 240,
    bottom: -30,
    left: 40,
  },
});
