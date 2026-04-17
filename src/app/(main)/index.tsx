import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchHealth } from '@/lib/api';
import { fetchInventory, fetchInventoryAlerts, fetchStorageLocations } from '@/lib/fridge-api';
import { useAuth } from '@/providers/auth-provider';
import type { InventoryItem, StorageLocation } from '@/types/fridge';

type ProductCard = {
  id: string;
  name: string;
  detail: string;
  status: string;
  progress: number;
  accent: string;
  badge: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

type CompactCard = {
  id: string;
  name: string;
  detail: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

type ViewMode = 'category' | 'location';

function SectionHeader({ title, count }: { title: string; count: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionCount}>{count}</Text>
    </View>
  );
}

function InventoryCard({ item, isAlert = false }: { item: ProductCard; isAlert?: boolean }) {
  return (
    <View style={styles.inventoryCard}>
      <View style={styles.inventoryRow}>
        <View style={styles.inventoryIconWrap}>
          <MaterialCommunityIcons name={item.icon} size={26} color="#0D6B79" />
        </View>
        {!isAlert ? <Text style={styles.inventoryBadge}>{item.badge}</Text> : null}
      </View>

      <View style={styles.inventoryContentRow}>
        <Text style={styles.inventoryName}>{item.name}</Text>
        <Text style={[styles.inventoryStatus, isAlert && styles.inventoryStatusAlert]}>{item.status}</Text>
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.metaLabel}>{item.detail}</Text>
        {!isAlert ? <Text style={[styles.metaValue, { color: item.accent }]}>{item.status}</Text> : null}
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressValue, { width: `${item.progress * 100}%`, backgroundColor: item.accent }]} />
      </View>

      {isAlert ? <Text style={styles.metaFootnote}>{item.detail}</Text> : null}
    </View>
  );
}

function GardenCard({ item, wide }: { item: CompactCard; wide: boolean }) {
  return (
    <View style={[styles.gardenCard, wide && styles.gardenCardWide]}>
      <View style={styles.gardenIconWrap}>
        <MaterialCommunityIcons name={item.icon} size={24} color="#0D6B79" />
      </View>
      <Text style={styles.gardenName}>{item.name}</Text>
      <Text style={[styles.gardenMeta, item.id === 'spinach' && styles.gardenMetaAlert]}>{item.detail}</Text>
    </View>
  );
}

function LocationCard({
  location,
  title,
  subtitle,
  count,
}: {
  location: StorageLocation;
  title: string;
  subtitle: string;
  count: string;
}) {
  return (
    <Pressable
      onPress={() => router.push(`/storage-location/${location.id}`)}
      style={({ pressed }) => [styles.locationCard, pressed && styles.locationPressed]}>
      <View style={styles.locationInfo}>
        <View style={styles.locationIconWrap}>
          <MaterialCommunityIcons
            name={(location.icon as React.ComponentProps<typeof MaterialCommunityIcons>['name']) ?? 'fridge-outline'}
            size={28}
            color="#0B7884"
          />
        </View>
        <View style={styles.locationTextWrap}>
          <Text style={styles.locationName}>{title}</Text>
          <Text style={styles.locationSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={styles.locationActionWrap}>
        <Text style={styles.locationCount}>{count}</Text>
        <Ionicons name="chevron-forward" size={20} color="#6C7C84" />
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const { session, loading: authLoading, isOfflineMode } = useAuth();
  const isWide = width >= 768;
  const [viewMode, setViewMode] = useState<ViewMode>('category');
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [locations, setLocations] = useState<StorageLocation[]>([]);
  const [criticalCount, setCriticalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [healthStatus, setHealthStatus] = useState('Checking backend...');

  const authStatus = authLoading
    ? 'Auth: loading'
    : session?.user?.id
      ? `Auth: session ok (${isOfflineMode ? 'offline' : 'online'})`
      : 'Auth: no session';

  useEffect(() => {
    let active = true;

    void fetchHealth()
      .then((response) => {
        if (active) {
          setHealthStatus(`Backend: ${response.status}`);
        }
      })
      .catch((error) => {
        if (active) {
          setHealthStatus(
            `Backend error: ${error instanceof Error ? error.message : 'request failed'}`,
          );
        }
      });

    async function load() {
      try {
        const [inventoryResponse, locationsResponse, alertsResponse] = await Promise.all([
          fetchInventory(),
          fetchStorageLocations(),
          fetchInventoryAlerts(),
        ]);
        if (!active) {
          return;
        }
        setInventoryItems(inventoryResponse.items);
        setLocations(locationsResponse.locations);
        setCriticalCount(alertsResponse.critical.length + alertsResponse.expiringSoon.length);
      } catch {
        if (active) {
          setInventoryItems([]);
          setLocations([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  function formatStatus(status: InventoryItem['status']) {
    return status.replaceAll('_', ' ');
  }

  function statusAccent(status: InventoryItem['status']) {
    switch (status) {
      case 'critical':
      case 'expired':
        return '#B9281E';
      case 'expiring_soon':
        return '#F5A54A';
      default:
        return '#67C56D';
    }
  }

  function progressForStatus(status: InventoryItem['status']) {
    switch (status) {
      case 'critical':
      case 'expired':
        return 0.08;
      case 'expiring_soon':
        return 0.32;
      default:
        return 0.74;
    }
  }

  function quantityBadge(item: InventoryItem) {
    return item.unit ? `${item.quantity} ${item.unit}` : String(item.quantity);
  }

  const dairyItems: ProductCard[] = inventoryItems
    .filter((item) => item.category === 'dairy')
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      name: item.name,
      detail: item.bestBeforeDate ? `Best before ${item.bestBeforeDate}` : item.storageLocationName ?? t('home.freshness'),
      status: formatStatus(item.status),
      progress: progressForStatus(item.status),
      accent: statusAccent(item.status),
      badge: quantityBadge(item),
      icon: 'water',
    }));

  const proteinItems: ProductCard[] = inventoryItems
    .filter((item) => item.category === 'protein' || item.category === 'frozen')
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      name: item.name,
      detail: item.bestBeforeDate ? `Best before ${item.bestBeforeDate}` : item.storageLocationName ?? 'Storage',
      status: formatStatus(item.status),
      progress: progressForStatus(item.status),
      accent: statusAccent(item.status),
      badge: quantityBadge(item),
      icon: item.category === 'protein' ? 'fish' : 'snowflake',
    }));

  const gardenItems: CompactCard[] = inventoryItems
    .filter((item) => item.category === 'produce' || item.category === 'pantry')
    .slice(0, 4)
    .map((item) => ({
      id: item.id,
      name: item.name,
      detail: item.bestBeforeDate ? `Best before ${item.bestBeforeDate}` : formatStatus(item.status),
      icon: item.category === 'produce' ? 'leaf' : 'package-variant-closed',
    }));

  const locationRows = useMemo(
    () =>
      locations.map((location) => ({
        ...location,
        title: location.name,
        subtitle: location.type,
        count: `${inventoryItems.filter((item) => item.storageLocationId === location.id).length} ${t('storage.productsLabel').toLowerCase()}`,
      })),
    [inventoryItems, locations, t],
  );

  return (
    <LinearGradient colors={['#F6FAFE', '#EEF4F8', '#EAF1F5']} style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, isWide && styles.contentWide]}>
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <View style={styles.logoMark}>
                {Array.from({ length: 8 }).map((_, index) => (
                  <View key={index} style={[styles.logoRay, { transform: [{ rotate: `${index * 45}deg` }] }]} />
                ))}
              </View>
              <Text style={styles.brand}>{t('home.brand')}</Text>
            </View>

            <Pressable style={styles.iconButton}>
              <Ionicons name="search-outline" size={22} color="#171C1F" />
            </Pressable>
          </View>

          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={24} color="#7D8A96" />
              <Text style={styles.searchPlaceholder}>{t('home.searchPlaceholder')}</Text>
            </View>
            <Pressable
              onPress={() => router.push('/storage-locations')}
              style={({ pressed }) => [styles.filterButton, pressed && styles.filterButtonPressed]}>
              <MaterialIcons name="tune" size={22} color="#0D6B79" />
            </Pressable>
          </View>

          <View style={styles.healthBadge}>
            <Text style={styles.healthBadgeText}>{healthStatus}</Text>
          </View>

          <View style={styles.healthBadge}>
            <Text style={styles.healthBadgeText}>{authStatus}</Text>
          </View>

          <View style={styles.viewSwitcherRow}>
            <View style={styles.viewSwitcher}>
              <Pressable
                onPress={() => setViewMode('category')}
                style={({ pressed }) => [
                  styles.viewPill,
                  viewMode === 'category' && styles.viewPillActive,
                  pressed && styles.filterButtonPressed,
                ]}>
                <Text style={[styles.viewPillText, viewMode === 'category' && styles.viewPillTextActive]}>
                  {t('home.viewByCategory')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setViewMode('location')}
                style={({ pressed }) => [
                  styles.viewPill,
                  viewMode === 'location' && styles.viewPillActive,
                  pressed && styles.filterButtonPressed,
                ]}>
                <Text style={[styles.viewPillText, viewMode === 'location' && styles.viewPillTextActive]}>
                  {t('home.viewByLocation')}
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => router.push('/storage-locations')}
              style={({ pressed }) => [styles.manageStorageButton, pressed && styles.filterButtonPressed]}>
              <MaterialCommunityIcons name="plus" size={18} color="#0B7884" />
              <Text style={styles.manageStorageText}>{t('home.manageStorage')}</Text>
            </Pressable>
          </View>

          <View style={styles.alertCard}>
            <View style={styles.alertIconWrap}>
              <Text style={styles.alertIcon}>!</Text>
            </View>
            <View style={styles.alertBody}>
              <Text style={styles.alertTitle}>{t('home.meltingAlertTitle')}</Text>
              <Text style={styles.alertText}>
                {criticalCount > 0
                  ? `${criticalCount} items need attention.`
                  : t('home.meltingAlertBody')}
              </Text>
            </View>
            <Text style={styles.alertGhost}>!</Text>
          </View>

          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color="#0B7884" />
            </View>
          ) : null}

          {viewMode === 'category' ? (
            <>
              <SectionHeader title={t('home.dairyTitle')} count={`${dairyItems.length} items`} />
              <View style={styles.cardColumn}>
                {dairyItems.map((item) => (
                  <InventoryCard key={item.id} item={item} />
                ))}
              </View>

              <SectionHeader title={t('home.proteinTitle')} count={`${proteinItems.length} items`} />
              <View style={styles.cardColumn}>
                {proteinItems.map((item) => (
                  <InventoryCard key={item.id} item={item} isAlert={item.status === 'critical'} />
                ))}
              </View>

              <SectionHeader title={t('home.gardenTitle')} count={`${gardenItems.length} items`} />
              <View style={[styles.gardenGrid, isWide && styles.gardenGridWide]}>
                {gardenItems.map((item) => (
                  <GardenCard key={item.id} item={item} wide={isWide} />
                ))}
              </View>
            </>
          ) : (
            <>
              <SectionHeader title={t('storage.title')} count={`${inventoryItems.length} ${t('storage.productsLabel').toLowerCase()}`} />
              <View style={styles.locationColumn}>
                {locationRows.map((location) => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    title={location.title}
                    subtitle={location.subtitle}
                    count={location.count}
                  />
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: Platform.select({ ios: 148, default: 132 }),
    gap: 22,
  },
  contentWide: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 900,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  logoRay: { position: 'absolute', width: 3, height: 20, borderRadius: 999, backgroundColor: '#0D6B79' },
  brand: { color: '#0B6274', fontSize: 20, lineHeight: 24, fontWeight: '700', letterSpacing: -0.4 },
  iconButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  searchBox: {
    flex: 1,
    minHeight: 58,
    borderRadius: 22,
    backgroundColor: '#E7EDF2',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: { color: '#98A6B3', fontSize: 17, lineHeight: 22, fontWeight: '500' },
  healthBadge: {
    marginTop: -8,
    borderRadius: 16,
    backgroundColor: '#E8F7FA',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  healthBadgeText: {
    color: '#0B7884',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  filterButton: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: '#DEE7EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonPressed: { opacity: 0.82 },
  viewSwitcherRow: { gap: 12 },
  viewSwitcher: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#F0F4F8',
    borderRadius: 24,
    padding: 6,
  },
  viewPill: {
    flex: 1,
    minHeight: 44,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewPillActive: { backgroundColor: '#FFFFFF' },
  viewPillText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: '#627079',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  viewPillTextActive: { color: '#0B7884' },
  manageStorageButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0F4F8',
    paddingHorizontal: 16,
    minHeight: 44,
    borderRadius: 18,
  },
  manageStorageText: {
    color: '#0B7884',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  alertCard: {
    minHeight: 140,
    borderRadius: 24,
    backgroundColor: '#FFE5C7',
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    overflow: 'hidden',
  },
  alertIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFB252',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIcon: { color: '#573000', fontSize: 28, lineHeight: 30, fontWeight: '700' },
  alertBody: { flex: 1, gap: 6 },
  alertTitle: { color: '#5E3300', fontSize: 20, lineHeight: 24, fontWeight: '700' },
  alertText: { color: '#7A4D1F', fontSize: 16, lineHeight: 28, fontWeight: '500', maxWidth: 250 },
  alertGhost: {
    position: 'absolute',
    right: 24,
    top: 16,
    color: 'rgba(162, 110, 46, 0.14)',
    fontSize: 76,
    lineHeight: 84,
    fontWeight: '800',
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 },
  sectionTitle: { color: '#101216', fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.7 },
  sectionCount: {
    color: '#5D6974',
    fontSize: 14,
    lineHeight: 18,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    fontWeight: '700',
  },
  cardColumn: { gap: 18 },
  inventoryCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 18,
    shadowColor: '#006973',
    shadowOpacity: 0.06,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  inventoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inventoryIconWrap: {
    width: 48,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#E8F7FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inventoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#EFF3F6',
    color: '#677582',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  inventoryContentRow: { marginTop: 18, flexDirection: 'row', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' },
  inventoryName: { flex: 1, color: '#101216', fontSize: 19, lineHeight: 28, fontWeight: '700', letterSpacing: -0.5 },
  inventoryStatus: { maxWidth: 120, color: '#9F4E02', fontSize: 13, lineHeight: 20, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.2 },
  inventoryStatusAlert: { color: '#BE241C' },
  progressRow: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', gap: 10, alignItems: 'center' },
  metaLabel: { color: '#6E7782', fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 1.15, fontWeight: '600' },
  metaValue: { fontSize: 14, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 1.1, fontWeight: '800' },
  progressTrack: { marginTop: 12, height: 6, borderRadius: 999, backgroundColor: '#E5EBF0', overflow: 'hidden' },
  progressValue: { height: '100%', borderRadius: 999 },
  metaFootnote: { marginTop: 10, color: '#6E7782', fontSize: 13, lineHeight: 20, textTransform: 'uppercase' },
  gardenGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  gardenGridWide: { justifyContent: 'space-between' },
  gardenCard: {
    width: '47%',
    minHeight: 142,
    borderRadius: 24,
    backgroundColor: '#F0F4F8',
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  gardenCardWide: { width: '31%' },
  gardenIconWrap: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#E8F7FA', alignItems: 'center', justifyContent: 'center' },
  gardenName: { color: '#101216', fontSize: 17, lineHeight: 22, fontWeight: '700' },
  gardenMeta: { color: '#6E7782', fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 1.3, textAlign: 'center' },
  gardenMetaAlert: { color: '#9F4E02', fontWeight: '800' },
  locationColumn: { gap: 16 },
  locationCard: {
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    minHeight: 102,
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#006973',
    shadowOpacity: 0.05,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  locationPressed: { opacity: 0.86 },
  locationInfo: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
  locationIconWrap: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#D9F5FA', alignItems: 'center', justifyContent: 'center' },
  locationTextWrap: { flex: 1 },
  locationName: { fontSize: 22, lineHeight: 26, fontWeight: '700', color: '#101216', letterSpacing: -0.6 },
  locationSubtitle: { marginTop: 4, color: '#677582', fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 2 },
  locationActionWrap: { alignItems: 'flex-end', gap: 8 },
  locationCount: { color: '#677582', fontSize: 12, lineHeight: 16, textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '700' },
  loadingWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
});
