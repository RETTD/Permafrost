import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchInventory, fetchStorageLocations } from '@/lib/fridge-api';
import type { InventoryItem, StorageLocation } from '@/types/fridge';

export default function StorageLocationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const [location, setLocation] = useState<StorageLocation | null>(null);
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [locationsResponse, inventoryResponse] = await Promise.all([
          fetchStorageLocations(),
          fetchInventory({ locationId: id }),
        ]);
        if (!active) {
          return;
        }
        const nextLocation =
          locationsResponse.locations.find((entry) => entry.id === id) ??
          locationsResponse.locations[0] ??
          null;
        setLocation(nextLocation);
        setProducts(inventoryResponse.items);
      } catch (error) {
        if (active) {
          Alert.alert('Storage', error instanceof Error ? error.message : 'Failed to load storage location');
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
  }, [id]);

  const title = useMemo(() => location?.name ?? 'Storage', [location]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={28} color="#0B7884" />
          </Pressable>
          <Text style={styles.title}>{title}</Text>
        </View>

        <Text style={styles.subtitle}>{t('storage.locationDetailSubtitle')}</Text>

        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <MaterialCommunityIcons
              name={(location?.icon as React.ComponentProps<typeof MaterialCommunityIcons>['name']) ?? 'fridge-outline'}
              size={34}
              color="#0B7884"
            />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>{title}</Text>
            <Text style={styles.heroSubtitle}>{location?.type ?? 'storage'}</Text>
          </View>
          <Pressable onPress={() => router.push('/storage-locations')} style={styles.heroButton}>
            <Text style={styles.heroButtonText}>{t('storage.openManager')}</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('storage.productsLabel')}</Text>
          <Text style={styles.sectionCount}>{products.length}</Text>
        </View>

        <View style={styles.list}>
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color="#0B7884" />
            </View>
          ) : null}
          {products.map((product) => (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productRow}>
                <View style={styles.productIconWrap}>
                  <MaterialCommunityIcons name="package-variant" size={24} color="#0B7884" />
                </View>
                <Text style={styles.productBadge}>
                  {product.quantity}
                  {product.unit ? ` ${product.unit}` : ''}
                </Text>
              </View>
              <View style={styles.productContent}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text
                  style={[
                    styles.productStatus,
                    { color: product.status === 'critical' ? '#B9281E' : product.status === 'expiring_soon' ? '#F5A54A' : '#67C56D' },
                  ]}>
                  {product.status.replaceAll('_', ' ')}
                </Text>
              </View>
              <Text style={styles.productMeta}>
                {product.bestBeforeDate ? `BEST BEFORE ${product.bestBeforeDate}` : (product.storageLocationType ?? 'storage').toUpperCase()}
              </Text>
            </View>
          ))}
        </View>

        <Pressable onPress={() => router.push('/storage-locations')} style={({ pressed }) => [styles.backCta, pressed && styles.pressed]}>
          <Text style={styles.backCtaText}>{t('storage.backToStorage')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6FAFE' },
  content: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 34 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, lineHeight: 32, color: '#101216', fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { marginTop: 28, color: '#4A5A62', fontSize: 16, lineHeight: 28 },
  heroCard: {
    marginTop: 24,
    borderRadius: 30,
    backgroundColor: '#F0F4F8',
    padding: 22,
    gap: 16,
  },
  heroIconWrap: { width: 68, height: 68, borderRadius: 22, backgroundColor: '#D9F5FA', alignItems: 'center', justifyContent: 'center' },
  heroText: { gap: 6 },
  heroTitle: { fontSize: 28, lineHeight: 32, fontWeight: '700', color: '#101216' },
  heroSubtitle: { color: '#74828A', fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 2 },
  heroButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    minHeight: 42,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroButtonText: { color: '#0B7884', fontSize: 14, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  sectionHeader: { marginTop: 28, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { color: '#101216', fontSize: 24, lineHeight: 30, fontWeight: '700' },
  sectionCount: { color: '#74828A', fontSize: 13, lineHeight: 18, fontWeight: '700', textTransform: 'uppercase' },
  list: { marginTop: 16, gap: 16 },
  loadingWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  productCard: {
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 18,
    shadowColor: '#006973',
    shadowOpacity: 0.05,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  productRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productIconWrap: { width: 48, height: 54, borderRadius: 14, backgroundColor: '#E8F7FA', alignItems: 'center', justifyContent: 'center' },
  productBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#EEF3F6', color: '#6E7B83', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  productContent: { marginTop: 18, flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  productName: { flex: 1, color: '#101216', fontSize: 19, lineHeight: 26, fontWeight: '700' },
  productStatus: { maxWidth: 120, fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 1.1, fontWeight: '800' },
  productMeta: { marginTop: 10, color: '#74828A', fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 1.2 },
  backCta: {
    marginTop: 26,
    minHeight: 56,
    borderRadius: 22,
    backgroundColor: '#F0F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backCtaText: { color: '#0B7884', fontSize: 15, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.1 },
  pressed: { opacity: 0.84 },
});
