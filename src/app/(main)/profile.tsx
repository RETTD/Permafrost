import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { type Href, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/providers/auth-provider';
import { fetchFridgeMe, updatePreferences } from '@/lib/fridge-api';
import { SupportedLanguage, useAppStore } from '@/store/useAppStore';

const languageOptions: SupportedLanguage[] = ['en', 'pl'];

type RowProps = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  title: string;
  subtitle: string;
  right: React.ReactNode;
};

function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

function SettingsRow({ icon, title, subtitle, right }: RowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIconWrap}>
          <MaterialCommunityIcons name={icon} size={28} color="#0B7884" />
        </View>
        <View style={styles.rowTextWrap}>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowSubtitle}>{subtitle}</Text>
        </View>
      </View>
      {right}
    </View>
  );
}

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { session, signOut } = useAuth();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [reminderFrequency, setReminderFrequency] = useState<'before' | 'sameDay'>('before');
  const [languageSheetVisible, setLanguageSheetVisible] = useState(false);
  const [searchSheetVisible, setSearchSheetVisible] = useState(false);
  const [screenQuery, setScreenQuery] = useState('');
  const [remoteDisplayName, setRemoteDisplayName] = useState<string | null>(null);
  const [remoteEmail, setRemoteEmail] = useState<string | null>(null);

  React.useEffect(() => {
    let active = true;

    void fetchFridgeMe()
      .then((response) => {
        if (!active) {
          return;
        }
        setRemoteDisplayName(response.profile.displayName ?? response.profile.display_name ?? null);
        setRemoteEmail(response.profile.email ?? null);
        setEmailNotifications(
          response.preferences.emailNotificationsEnabled ??
            response.preferences.email_notifications_enabled ??
            true,
        );
        setPushNotifications(
          response.preferences.pushNotificationsEnabled ??
            response.preferences.push_notifications_enabled ??
            true,
        );
        setDarkMode(
          response.preferences.darkModeEnabled ??
            response.preferences.dark_mode_enabled ??
            false,
        );
        const reminder =
          response.preferences.reminderTiming ?? response.preferences.reminder_timing;
        setReminderFrequency(reminder === 'same_day' ? 'sameDay' : 'before');
        const preferredLanguage =
          response.preferences.language ??
          response.profile.preferredLanguage ??
          response.profile.preferred_language;
        if (preferredLanguage === 'pl' || preferredLanguage === 'en') {
          setLanguage(preferredLanguage);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [setLanguage]);

  const displayName = useMemo(() => {
    if (remoteDisplayName && remoteDisplayName.trim().length > 0) {
      return remoteDisplayName;
    }
    const rawName = session?.user?.user_metadata?.full_name ?? session?.user?.user_metadata?.name;
    if (typeof rawName === 'string' && rawName.trim().length > 0) {
      return rawName;
    }
    return 'Elena Frost';
  }, [session]);

  const email = remoteEmail ?? session?.user?.email ?? 'elena.frost@icebox.io';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const languageLabel = language === 'pl' ? t('common.polish') : t('common.english');
  const screenLinks = useMemo(
    () => [
      {
        key: 'storage-home',
        title: t('tabs.fridge'),
        subtitle: 'Glowny podglad produktow i alertow',
        route: '/(main)' as Href,
        icon: 'archive-outline' as const,
      },
      {
        key: 'shopping',
        title: t('tabs.shopping'),
        subtitle: 'Lista zakupow i sugestie uzupelnienia',
        route: '/(main)/shopping' as Href,
        icon: 'cart-outline' as const,
      },
      {
        key: 'add',
        title: t('tabs.add'),
        subtitle: 'Dodaj nowy produkt do lodowki',
        route: '/(main)/add' as Href,
        icon: 'add-circle-outline' as const,
      },
      {
        key: 'history',
        title: t('tabs.history'),
        subtitle: 'Historia zmian i terminow',
        route: '/(main)/history' as Href,
        icon: 'time-outline' as const,
      },
      {
        key: 'profile',
        title: t('tabs.profile'),
        subtitle: 'Ustawienia konta i preferencji',
        route: '/(main)/profile' as Href,
        icon: 'person-outline' as const,
      },
      {
        key: 'locations',
        title: t('storage.title'),
        subtitle: 'Lista stref przechowywania',
        route: '/storage-locations' as Href,
        icon: 'grid-outline' as const,
      },
    ],
    [t],
  );
  const filteredScreenLinks = useMemo(() => {
    const normalizedQuery = screenQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return screenLinks;
    }

    return screenLinks.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.subtitle.toLowerCase().includes(normalizedQuery),
    );
  }, [screenLinks, screenQuery]);

  async function handleSignOut() {
    await signOut();
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              {Array.from({ length: 8 }).map((_, index) => (
                <View
                  key={index}
                  style={[styles.logoRay, { transform: [{ rotate: `${index * 45}deg` }] }]}
                />
              ))}
            </View>
            <Text style={styles.brand}>Digital Permafrost</Text>
          </View>

          <Pressable
            onPress={() => setSearchSheetVisible(true)}
            style={({ pressed }) => [styles.searchButton, pressed && styles.actionPressed]}>
            <Ionicons name="search-outline" size={26} color="#0B7884" />
          </Pressable>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Pressable style={styles.editFab}>
              <MaterialCommunityIcons name="pencil" size={18} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.profileTextWrap}>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.email}>{email}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{t('profile.premiumBadge')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.settingsCard}>
          <SectionLabel>{t('profile.notifications')}</SectionLabel>
          <SettingsRow
            icon="email-outline"
            title={t('profile.emailNotifications')}
            subtitle={t('profile.emailNotificationsHint')}
            right={
              <Switch
                value={emailNotifications}
                onValueChange={(value) => {
                  setEmailNotifications(value);
                  void updatePreferences({ emailNotificationsEnabled: value }).catch(() => undefined);
                }}
                trackColor={{ false: '#D9E0E6', true: '#0B7B84' }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#D9E0E6"
              />
            }
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="bell-ring-outline"
            title={t('profile.pushNotifications')}
            subtitle={t('profile.pushNotificationsHint')}
            right={
              <Switch
                value={pushNotifications}
                onValueChange={(value) => {
                  setPushNotifications(value);
                  void updatePreferences({ pushNotificationsEnabled: value }).catch(() => undefined);
                }}
                trackColor={{ false: '#D9E0E6', true: '#0B7B84' }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#D9E0E6"
              />
            }
          />

          <View style={styles.sectionSpacer} />
          <SectionLabel>{t('profile.reminderFrequency')}</SectionLabel>
          <Pressable
            onPress={() => {
              setReminderFrequency('before');
              void updatePreferences({ reminderTiming: 'one_day_before' }).catch(() => undefined);
            }}
            style={({ pressed }) => [pressed && styles.rowPressed]}>
            <SettingsRow
              icon="clock-time-four-outline"
              title={t('profile.reminderOneDay')}
              subtitle={t('profile.reminderOneDayHint')}
              right={
                <View style={[styles.choiceCircle, reminderFrequency === 'before' && styles.choiceCircleActive]}>
                  {reminderFrequency === 'before' ? (
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  ) : null}
                </View>
              }
            />
          </Pressable>
          <View style={styles.divider} />
          <Pressable
            onPress={() => {
              setReminderFrequency('sameDay');
              void updatePreferences({ reminderTiming: 'same_day' }).catch(() => undefined);
            }}
            style={({ pressed }) => [pressed && styles.rowPressed]}>
            <SettingsRow
              icon="calendar-month-outline"
              title={t('profile.reminderSameDay')}
              subtitle={t('profile.reminderSameDayHint')}
              right={<View style={styles.choiceCircleOutline}>{reminderFrequency === 'sameDay' ? <View style={styles.choiceInner} /> : null}</View>}
            />
          </Pressable>

          <View style={styles.sectionSpacer} />
          <SectionLabel>{t('profile.appPreferences')}</SectionLabel>
          <SettingsRow
            icon="weather-night"
            title={t('profile.darkMode')}
            subtitle={t('profile.darkModeHint')}
            right={
              <Switch
                value={darkMode}
                onValueChange={(value) => {
                  setDarkMode(value);
                  void updatePreferences({ darkModeEnabled: value }).catch(() => undefined);
                }}
                trackColor={{ false: '#D9E0E6', true: '#0B7B84' }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#D9E0E6"
              />
            }
          />
          <View style={styles.divider} />
          <Pressable
            onPress={() => setLanguageSheetVisible(true)}
            style={({ pressed }) => [pressed && styles.rowPressed]}>
            <SettingsRow
              icon="translate"
              title={t('profile.language')}
              subtitle={languageLabel}
              right={<Ionicons name="chevron-forward" size={24} color="#2E434A" />}
            />
          </Pressable>
        </View>

        <View style={styles.actionsRow}>
          <Pressable style={({ pressed }) => [styles.manageButton, pressed && styles.actionPressed]}>
            <MaterialCommunityIcons name="star-four-points" size={18} color="#0B7884" />
            <Text style={styles.manageButtonText}>{t('profile.managePro')}</Text>
          </Pressable>

          <Pressable onPress={() => void handleSignOut()} style={({ pressed }) => [styles.signOutButton, pressed && styles.actionPressed]}>
            <MaterialCommunityIcons name="logout-variant" size={20} color="#C91B14" />
            <Text style={styles.signOutText}>{t('profile.signOut')}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={languageSheetVisible}
        onRequestClose={() => setLanguageSheetVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setLanguageSheetVisible(false)} />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{t('profile.languageSheetTitle')}</Text>
            <Text style={styles.sheetHint}>{t('profile.languageSheetHint')}</Text>

            <View style={styles.sheetOptions}>
              {languageOptions.map((option) => {
                const active = option === language;
                const label = option === 'pl' ? t('common.polish') : t('common.english');

                return (
                  <Pressable
                    key={option}
                    onPress={() => {
                      setLanguage(option);
                      void updatePreferences({ language: option }).catch(() => undefined);
                      setLanguageSheetVisible(false);
                    }}
                    style={({ pressed }) => [
                      styles.sheetOption,
                      active && styles.sheetOptionActive,
                      pressed && styles.actionPressed,
                    ]}>
                    <Text style={[styles.sheetOptionLabel, active && styles.sheetOptionLabelActive]}>{label}</Text>
                    <View style={[styles.sheetRadio, active && styles.sheetRadioActive]}>
                      {active ? <View style={styles.sheetRadioInner} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={searchSheetVisible}
        onRequestClose={() => setSearchSheetVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              setSearchSheetVisible(false);
              setScreenQuery('');
            }}
          />
          <View style={styles.searchSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Przejdz do ekranu</Text>
            <Text style={styles.sheetHint}>
              Wyszukaj glowny ekran aplikacji i otworz go od razu.
            </Text>

            <View style={styles.searchInputWrap}>
              <Ionicons name="search-outline" size={20} color="#67808A" />
              <TextInput
                value={screenQuery}
                onChangeText={setScreenQuery}
                placeholder="Szukaj ekranow..."
                placeholderTextColor="#90A0A7"
                style={styles.searchInput}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.quickLinks}>
              {filteredScreenLinks.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    setSearchSheetVisible(false);
                    setScreenQuery('');
                    router.push(item.route);
                  }}
                  style={({ pressed }) => [
                    styles.quickLinkCard,
                    pressed && styles.actionPressed,
                  ]}>
                  <View style={styles.quickLinkIconWrap}>
                    <Ionicons name={item.icon} size={22} color="#0B7884" />
                  </View>
                  <View style={styles.quickLinkTextWrap}>
                    <Text style={styles.quickLinkTitle}>{item.title}</Text>
                    <Text style={styles.quickLinkSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color="#6A7B84" />
                </Pressable>
              ))}
              {filteredScreenLinks.length === 0 ? (
                <View style={styles.emptySearchState}>
                  <Text style={styles.emptySearchTitle}>Brak wynikow</Text>
                  <Text style={styles.emptySearchHint}>
                    Sprobuj wpisac np. Storage, Zakupy albo Profil.
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F8FC',
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: Platform.select({ ios: 148, default: 132 }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 26,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoMark: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRay: {
    position: 'absolute',
    width: 4,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#0B7884',
  },
  brand: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600',
    color: '#101216',
    letterSpacing: -0.8,
  },
  searchButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    borderRadius: 28,
    backgroundColor: '#EEF4F9',
    borderWidth: 1,
    borderColor: '#E3EBF1',
    padding: 20,
    flexDirection: 'row',
    gap: 18,
    alignItems: 'center',
    marginBottom: 22,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#0A2234',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9BB0BF',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  avatarText: {
    color: '#F2F8FC',
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  editFab: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#0B7884',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#EEF4F9',
  },
  profileTextWrap: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '700',
    color: '#11161A',
    letterSpacing: -0.9,
  },
  email: {
    fontSize: 15,
    lineHeight: 22,
    color: '#314148',
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#BFEFFD',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#47C8F2',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 1.9,
  },
  settingsCard: {
    borderRadius: 30,
    backgroundColor: '#EEF4F9',
    borderWidth: 1,
    borderColor: '#E3EBF1',
    overflow: 'hidden',
  },
  sectionLabel: {
    paddingHorizontal: 28,
    paddingTop: 26,
    paddingBottom: 14,
    fontSize: 12,
    lineHeight: 18,
    textTransform: 'uppercase',
    letterSpacing: 2.2,
    fontWeight: '800',
    color: '#36464D',
  },
  sectionSpacer: {
    height: 2,
  },
  row: {
    minHeight: 108,
    paddingHorizontal: 28,
    paddingVertical: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  rowIconWrap: {
    width: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 24,
    lineHeight: 28,
    color: '#101216',
    fontWeight: '500',
    letterSpacing: -0.6,
  },
  rowSubtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: '#47575F',
  },
  divider: {
    height: 1,
    backgroundColor: '#DDE6EC',
  },
  choiceCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4DEE5',
  },
  choiceCircleActive: {
    backgroundColor: '#0B7884',
  },
  choiceCircleOutline: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D4DEE5',
    backgroundColor: 'transparent',
  },
  choiceInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0B7884',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 22,
  },
  manageButton: {
    flex: 1,
    minHeight: 82,
    borderRadius: 28,
    backgroundColor: '#EEF4F9',
    borderWidth: 1,
    borderColor: '#E3EBF1',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  manageButtonText: {
    color: '#0B7884',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  signOutButton: {
    flex: 1,
    minHeight: 82,
    borderRadius: 28,
    backgroundColor: '#FFF7F7',
    borderWidth: 1.5,
    borderColor: '#EDC2C2',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  signOutText: {
    color: '#C91B14',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  actionPressed: {
    opacity: 0.84,
  },
  rowPressed: {
    backgroundColor: 'rgba(11, 120, 132, 0.04)',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 22, 26, 0.28)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#F8FBFD',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: Platform.select({ ios: 36, default: 24 }),
  },
  searchSheet: {
    marginTop: 92,
    marginHorizontal: 16,
    borderRadius: 30,
    backgroundColor: '#F6FAFD',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 54,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#D1DCE5',
    marginBottom: 18,
  },
  sheetTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: '#101216',
  },
  sheetHint: {
    marginTop: 6,
    color: '#5D6A74',
    fontSize: 15,
    lineHeight: 22,
  },
  searchInputWrap: {
    marginTop: 16,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: '#EAF1F5',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 20,
    color: '#101216',
  },
  quickLinks: {
    marginTop: 16,
    gap: 12,
  },
  quickLinkCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E9EF',
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  quickLinkIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#DCF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLinkTextWrap: {
    flex: 1,
  },
  quickLinkTitle: {
    color: '#101216',
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
  },
  quickLinkSubtitle: {
    marginTop: 4,
    color: '#64767F',
    fontSize: 13,
    lineHeight: 18,
  },
  emptySearchState: {
    borderRadius: 22,
    backgroundColor: '#EFF4F8',
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptySearchTitle: {
    color: '#182026',
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
  },
  emptySearchHint: {
    marginTop: 6,
    color: '#64767F',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  sheetOptions: {
    marginTop: 22,
    gap: 12,
  },
  sheetOption: {
    minHeight: 64,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCE6EC',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetOptionActive: {
    borderColor: '#0B7884',
    backgroundColor: '#ECFAFB',
  },
  sheetOptionLabel: {
    fontSize: 17,
    lineHeight: 22,
    color: '#101216',
    fontWeight: '600',
  },
  sheetOptionLabelActive: {
    color: '#0B7884',
  },
  sheetRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#C8D4DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRadioActive: {
    borderColor: '#0B7884',
  },
  sheetRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0B7884',
  },
});
