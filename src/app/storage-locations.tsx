import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchStorageLocations } from '@/lib/fridge-api';
import type { StorageLocation } from '@/types/fridge';

export default function StorageLocationsScreen() {
  const { t } = useTranslation();
  const [locations, setLocations] = useState<StorageLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    void fetchStorageLocations()
      .then((response) => {
        if (active) {
          setLocations(response.locations);
        }
      })
      .catch((error) => {
        if (active) {
          Alert.alert('Storage', error instanceof Error ? error.message : 'Failed to load storage');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={28} color="#0B7884" />
          </Pressable>
          <Text style={styles.title}>{t('storage.title')}</Text>
        </View>

        <Text style={styles.subtitle}>{t('storage.subtitle')}</Text>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color="#0B7884" />
          </View>
        ) : (
          <View style={styles.list}>
            {locations.map((location) => (
            <Pressable
              key={location.id}
              onPress={() => router.push(`/storage-location/${location.id}`)}
              style={({ pressed }) => [styles.locationCard, pressed && styles.pressed]}>
              <View style={styles.locationInfo}>
                <View style={styles.iconWrap}>
                  <MaterialCommunityIcons
                    name={(location.icon as React.ComponentProps<typeof MaterialCommunityIcons>['name']) ?? 'fridge-outline'}
                    size={30}
                    color="#0B7884"
                  />
                </View>
                <View>
                  <Text style={styles.locationName}>{location.name}</Text>
                  <Text style={styles.locationSubtitle}>{location.type}</Text>
                </View>
              </View>
              <View style={styles.locationActions}>
                <MaterialCommunityIcons name="pencil-outline" size={22} color="#B6C4CB" />
                <MaterialCommunityIcons name="dots-grid" size={22} color="#B6C4CB" />
              </View>
            </Pressable>
            ))}
          </View>
        )}

        <Pressable style={({ pressed }) => [styles.addCard, pressed && styles.pressed]}>
          <MaterialCommunityIcons name="plus" size={28} color="#0B7884" />
          <Text style={styles.addText}>{t('storage.addLocation')}</Text>
        </Pressable>

        <View style={styles.tipCard}>
          <View style={styles.tipBadge}>
            <Ionicons name="bulb-outline" size={18} color="#7A4D00" />
          </View>
          <Text style={styles.tipTitle}>{t('storage.tipTitle')}</Text>
          <Text style={styles.tipBody}>{t('storage.tipBody')}</Text>
          <View style={styles.tipGhost} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6FAFE' },
  content: { paddingHorizontal: 34, paddingTop: 12, paddingBottom: 34 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, lineHeight: 32, color: '#101216', fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { marginTop: 42, color: '#33444C', fontSize: 16, lineHeight: 28, maxWidth: 470 },
  loadingWrap: { marginTop: 40, alignItems: 'center', justifyContent: 'center' },
  list: { marginTop: 34, gap: 18 },
  locationCard: {
    minHeight: 126,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: { opacity: 0.86 },
  locationInfo: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  iconWrap: { width: 60, height: 60, borderRadius: 18, backgroundColor: '#D9F5FA', alignItems: 'center', justifyContent: 'center' },
  locationName: { fontSize: 20, lineHeight: 24, color: '#101216', fontWeight: '700' },
  locationSubtitle: { marginTop: 6, color: '#798891', fontSize: 13, lineHeight: 18, textTransform: 'uppercase', letterSpacing: 2.2 },
  locationActions: { flexDirection: 'row', gap: 24 },
  addCard: {
    marginTop: 22,
    minHeight: 96,
    borderRadius: 28,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#D8E4EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#F8FBFD',
  },
  addText: { color: '#0B7884', fontSize: 18, lineHeight: 22, fontWeight: '700' },
  tipCard: {
    marginTop: 24,
    borderRadius: 28,
    backgroundColor: '#FFB257',
    paddingHorizontal: 24,
    paddingVertical: 22,
    overflow: 'hidden',
  },
  tipBadge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tipTitle: { marginTop: 6, color: '#6F4100', fontSize: 14, lineHeight: 18, fontWeight: '800', textTransform: 'uppercase' },
  tipBody: { marginTop: 16, color: '#67410C', fontSize: 18, lineHeight: 34, maxWidth: 420 },
  tipGhost: {
    position: 'absolute',
    right: -12,
    top: -10,
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(160, 90, 0, 0.12)',
  },
});
