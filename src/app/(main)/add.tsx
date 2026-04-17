import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { createInventoryItem, fetchStorageLocations } from '@/lib/fridge-api';
import { useAppStore } from '@/store/useAppStore';
import type { StorageLocation } from '@/types/fridge';

type CategoryKey = 'dairy' | 'protein' | 'produce' | 'frozen' | 'pantry' | 'drinks' | 'other';

type ProductLookupResponse = {
  status?: number;
  code?: string;
  product?: {
    product_name?: string;
    product_name_en?: string;
    product_name_pl?: string;
    categories?: string;
    categories_tags?: string[];
  };
};

const STORE_SEARCH_URL = Platform.select({
  ios: 'https://apps.apple.com/us/search?term=Digital%20Permafrost',
  android: 'market://search?q=Digital%20Permafrost',
  default: 'https://play.google.com/store/search?q=Digital%20Permafrost&c=apps',
});

function clampQuantity(value: number) {
  return Math.min(99, Math.max(1, value));
}

function mapCategoryFromTags(tags: string[] | undefined): CategoryKey {
  const joined = (tags ?? []).join(' ').toLowerCase();

  if (/(milk|egg|cheese|yogurt|dairy)/.test(joined)) {
    return 'dairy';
  }
  if (/(fish|meat|chicken|beef|pork|protein|seafood)/.test(joined)) {
    return 'protein';
  }
  if (/(fruit|vegetable|produce|leafy|apple|spinach|carrot)/.test(joined)) {
    return 'produce';
  }
  if (/(frozen|ice-cream)/.test(joined)) {
    return 'frozen';
  }
  if (/(drink|beverage|juice|water|soda)/.test(joined)) {
    return 'drinks';
  }
  if (/(pantry|cereal|pasta|rice|sauce|snack)/.test(joined)) {
    return 'pantry';
  }
  return 'other';
}

export default function AddScreen() {
  const { t } = useTranslation();
  const language = useAppStore((state) => state.language);
  const [permission, requestPermission] = useCameraPermissions();
  const insets = useSafeAreaInsets();

  const categoryOptions: { key: CategoryKey; label: string }[] = useMemo(
    () => [
      { key: 'dairy', label: t('addProduct.categoryDairy') },
      { key: 'protein', label: t('addProduct.categoryProtein') },
      { key: 'produce', label: t('addProduct.categoryProduce') },
      { key: 'frozen', label: t('addProduct.categoryFrozen') },
      { key: 'pantry', label: t('addProduct.categoryPantry') },
      { key: 'drinks', label: t('addProduct.categoryDrinks') },
      { key: 'other', label: t('addProduct.categoryOther') },
    ],
    [t],
  );

  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState<CategoryKey>('dairy');
  const [bestBefore, setBestBefore] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [barcodeModalVisible, setBarcodeModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [premiumModalVisible, setPremiumModalVisible] = useState(false);
  const [premiumFeatureTitle, setPremiumFeatureTitle] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [scannerLocked, setScannerLocked] = useState(false);
  const [scannerMessage, setScannerMessage] = useState<string | null>(null);
  const [storageLocations, setStorageLocations] = useState<StorageLocation[]>([]);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    let active = true;

    void fetchStorageLocations()
      .then((response) => {
        if (active) {
          setStorageLocations(response.locations);
        }
      })
      .catch(() => {
        if (active) {
          setStorageLocations([]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedCategoryLabel = categoryOptions.find((option) => option.key === category)?.label ?? '';

  const storageTipBody =
    category === 'dairy'
      ? t('home.milkName').length > 0
        ? t('addProduct.storageTipBody')
        : t('addProduct.storageTipBody')
      : t('addProduct.storageTipBody');

  async function openStore() {
    if (!STORE_SEARCH_URL) {
      return;
    }

    try {
      await Linking.openURL(STORE_SEARCH_URL);
    } catch {
      await Linking.openURL('https://play.google.com/store/search?q=Digital%20Permafrost&c=apps');
    }
  }

  function showPremiumFeature(title: string) {
    setPremiumFeatureTitle(title);
    setPremiumModalVisible(true);
  }

  async function fetchProductForBarcode(barcode: string) {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=code,product_name,product_name_en,product_name_pl,categories,categories_tags`,
    );
    const data = (await response.json()) as ProductLookupResponse;

    if (!response.ok || data.status !== 1 || !data.product) {
      throw new Error('NOT_FOUND');
    }

    const translatedName =
      language === 'pl' ? data.product.product_name_pl : data.product.product_name_en;
    const nextName = translatedName || data.product.product_name || data.product.product_name_en;

    if (!nextName) {
      throw new Error('NOT_FOUND');
    }

    setProductName(nextName);
    setCategory(mapCategoryFromTags(data.product.categories_tags));
  }

  async function handleBarcodeScanned(result: BarcodeScanningResult) {
    if (scannerLocked || lookupLoading) {
      return;
    }

    setScannerLocked(true);
    setLookupLoading(true);
    setScannerMessage(null);

    try {
      await fetchProductForBarcode(result.data);
      setBarcodeModalVisible(false);
    } catch (error) {
      setScannerMessage(error instanceof Error && error.message === 'NOT_FOUND' ? t('addProduct.barcodeNotFound') : t('addProduct.barcodeError'));
    } finally {
      setLookupLoading(false);
      setTimeout(() => setScannerLocked(false), 800);
    }
  }

  function resetScannerState() {
    setScannerMessage(null);
    setScannerLocked(false);
    setLookupLoading(false);
  }

  async function handleAddToFridge() {
    if (!productName.trim()) {
      Alert.alert(t('addProduct.productName'), t('addProduct.productNamePlaceholder'));
      return;
    }

    const defaultLocation = storageLocations[0];
    if (!defaultLocation) {
      Alert.alert('Storage', 'No storage location is available yet.');
      return;
    }

    setSubmitting(true);
    try {
      await createInventoryItem({
        storageLocationId: defaultLocation.id,
        name: productName.trim(),
        category,
        quantity,
        bestBeforeDate: bestBefore || null,
      });
      setProductName('');
      setBestBefore('');
      setQuantity(1);
      Alert.alert(t('addProduct.addedTitle'), t('addProduct.addedBody'));
    } catch (error) {
      Alert.alert('Add product', error instanceof Error ? error.message : t('addProduct.addedBody'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              {Array.from({ length: 8 }).map((_, index) => (
                <View key={index} style={[styles.logoRay, { transform: [{ rotate: `${index * 45}deg` }] }]} />
              ))}
            </View>
            <Text style={styles.brand}>Digital Permafrost</Text>
          </View>
          <Pressable style={styles.headerIcon}>
            <Ionicons name="search-outline" size={24} color="#0B7884" />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>{t('addProduct.title')}</Text>
          <Text style={styles.subtitle}>{t('addProduct.subtitle')}</Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => {
              resetScannerState();
              setBarcodeModalVisible(true);
            }}
            style={({ pressed }) => [styles.actionCard, styles.actionPrimary, pressed && styles.actionPressed]}>
            <MaterialCommunityIcons name="barcode-scan" size={34} color="#1A6D79" />
            <Text style={styles.actionText}>{t('addProduct.scanBarcode')}</Text>
          </Pressable>

          <Pressable
            onPress={() => showPremiumFeature(t('addProduct.premiumReceiptTitle'))}
            style={({ pressed }) => [styles.actionCard, styles.actionSecondary, pressed && styles.actionPressed]}>
            <MaterialCommunityIcons name="camera-plus-outline" size={34} color="#577B82" />
            <Text style={[styles.actionText, styles.actionTextMuted]}>{t('addProduct.snapReceipt')}</Text>
          </Pressable>
        </View>

        <View style={styles.formCard}>
          <FieldLabel>{t('addProduct.productName')}</FieldLabel>
          <TextInput
            value={productName}
            onChangeText={setProductName}
            placeholder={t('addProduct.productNamePlaceholder')}
            placeholderTextColor="#B8C1C9"
            style={styles.input}
          />

          <FieldLabel>{t('addProduct.category')}</FieldLabel>
          <Pressable onPress={() => setCategoryModalVisible(true)} style={({ pressed }) => [styles.input, styles.selectInput, pressed && styles.actionPressed]}>
            <Text style={styles.selectValue}>{selectedCategoryLabel}</Text>
            <Ionicons name="chevron-down" size={24} color="#6D7A83" />
          </Pressable>

          <FieldLabel>{t('addProduct.bestBefore')}</FieldLabel>
          <View style={styles.dateRow}>
            <View style={styles.dateInputWrap}>
              <TextInput
                value={bestBefore}
                onChangeText={setBestBefore}
                placeholder={t('addProduct.bestBeforePlaceholder')}
                placeholderTextColor="#B8C1C9"
                style={styles.dateInput}
              />
              <Ionicons name="calendar-outline" size={22} color="#2D6E83" />
            </View>
            <Pressable
              onPress={() => showPremiumFeature(t('addProduct.premiumDateTitle'))}
              style={({ pressed }) => [styles.scanDateButton, pressed && styles.actionPressed]}>
              <MaterialCommunityIcons name="line-scan" size={26} color="#1A6D79" />
            </Pressable>
          </View>

          <FieldLabel>{t('addProduct.quantity')}</FieldLabel>
          <View style={styles.quantityCard}>
            <Pressable onPress={() => setQuantity((current) => clampQuantity(current - 1))} style={({ pressed }) => [styles.quantityButton, pressed && styles.actionPressed]}>
              <Ionicons name="remove" size={28} color="#376677" />
            </Pressable>
            <Text style={styles.quantityValue}>{String(quantity).padStart(2, '0')}</Text>
            <Pressable onPress={() => setQuantity((current) => clampQuantity(current + 1))} style={({ pressed }) => [styles.quantityButton, pressed && styles.actionPressed]}>
              <Ionicons name="add" size={28} color="#376677" />
            </Pressable>
          </View>

          <Pressable
            disabled={submitting}
            onPress={() => void handleAddToFridge()}
            style={({ pressed }) => [
              styles.submitButtonWrap,
              pressed && styles.actionPressed,
              submitting && styles.submitDisabled,
            ]}>
            <LinearGradient colors={['#0E7C86', '#4DC6E0']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.submitButton}>
              {submitting ? <ActivityIndicator color="#FFFFFF" /> : <Ionicons name="briefcase" size={24} color="#FFFFFF" />}
              <Text style={styles.submitText}>{t('addProduct.addToFridge')}</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipIconWrap}>
            <Ionicons name="bulb-outline" size={20} color="#945A00" />
          </View>
          <View style={styles.tipBody}>
            <Text style={styles.tipTitle}>{t('addProduct.storageTip')}</Text>
            <Text style={styles.tipText}>{storageTipBody}</Text>
          </View>
        </View>
      </ScrollView>

      <Modal visible={barcodeModalVisible} animationType="slide" onRequestClose={() => setBarcodeModalVisible(false)}>
        <SafeAreaView style={styles.modalScreen}>
          <View style={[styles.modalHeader, { paddingTop: insets.top + 20 }]}>
            <View>
              <Text style={styles.modalTitle}>{t('addProduct.barcodeTitle')}</Text>
              <Text style={styles.modalSubtitle}>{t('addProduct.barcodeHint')}</Text>
            </View>
            <Pressable onPress={() => setBarcodeModalVisible(false)} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#101216" />
            </Pressable>
          </View>

          {!permission?.granted ? (
            <View style={styles.permissionState}>
              <MaterialCommunityIcons name="camera-lock-outline" size={44} color="#0B7884" />
              <Text style={styles.permissionText}>{t('addProduct.barcodePermission')}</Text>
              <Pressable onPress={() => void requestPermission()} style={({ pressed }) => [styles.permissionButton, pressed && styles.actionPressed]}>
                <Text style={styles.permissionButtonText}>{t('addProduct.grantPermission')}</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.cameraWrap}>
                <CameraView
                  style={styles.camera}
                  facing="back"
                  barcodeScannerSettings={{
                    barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
                  }}
                  onBarcodeScanned={handleBarcodeScanned}
                />
                <View pointerEvents="none" style={styles.scannerOverlay}>
                  <View style={styles.scannerFrame} />
                </View>
              </View>

              <View style={styles.cameraFooter}>
                {lookupLoading ? (
                  <View style={styles.lookupRow}>
                    <ActivityIndicator color="#0B7884" />
                    <Text style={styles.lookupText}>{t('addProduct.barcodeSearching')}</Text>
                  </View>
                ) : null}
                {scannerMessage ? <Text style={styles.scannerMessage}>{scannerMessage}</Text> : null}
                <Text style={styles.manualHint}>{t('addProduct.barcodeManualHint')}</Text>
                {scannerMessage ? (
                  <Pressable onPress={resetScannerState} style={({ pressed }) => [styles.retryButton, pressed && styles.actionPressed]}>
                    <Text style={styles.retryButtonText}>{t('addProduct.barcodeRetry')}</Text>
                  </Pressable>
                ) : null}
              </View>
            </>
          )}
        </SafeAreaView>
      </Modal>

      <Modal transparent visible={categoryModalVisible} animationType="fade" onRequestClose={() => setCategoryModalVisible(false)}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCategoryModalVisible(false)} />
          <View style={styles.sheet}>
            {categoryOptions.map((option) => (
              <Pressable
                key={option.key}
                onPress={() => {
                  setCategory(option.key);
                  setCategoryModalVisible(false);
                }}
                style={({ pressed }) => [styles.sheetRow, category === option.key && styles.sheetRowActive, pressed && styles.actionPressed]}>
                <Text style={[styles.sheetRowText, category === option.key && styles.sheetRowTextActive]}>{option.label}</Text>
                {category === option.key ? <Ionicons name="checkmark" size={22} color="#0B7884" /> : null}
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal transparent visible={premiumModalVisible} animationType="fade" onRequestClose={() => setPremiumModalVisible(false)}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPremiumModalVisible(false)} />
          <View style={styles.premiumModal}>
            <View style={styles.premiumBadge}>
              <MaterialCommunityIcons name="star-four-points" size={22} color="#0B7884" />
            </View>
            <Text style={styles.premiumTitle}>{premiumFeatureTitle || t('addProduct.premiumTitle')}</Text>
            <Text style={styles.premiumBody}>{t('addProduct.premiumBody')}</Text>
            <Pressable onPress={() => void openStore()} style={({ pressed }) => [styles.premiumPrimary, pressed && styles.actionPressed]}>
              <Text style={styles.premiumPrimaryText}>{t('addProduct.premiumCta')}</Text>
            </Pressable>
            <Pressable onPress={() => setPremiumModalVisible(false)} style={({ pressed }) => [styles.premiumSecondary, pressed && styles.actionPressed]}>
              <Text style={styles.premiumSecondaryText}>{t('addProduct.premiumLater')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F8FB',
  },
  content: {
    paddingHorizontal: 30,
    paddingTop: 12,
    paddingBottom: Platform.select({ ios: 148, default: 132 }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 34,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoMark: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRay: {
    position: 'absolute',
    width: 4,
    height: 22,
    borderRadius: 999,
    backgroundColor: '#0B7884',
  },
  brand: {
    fontSize: 20,
    lineHeight: 24,
    color: '#101216',
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  headerIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    marginBottom: 26,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    color: '#101216',
    letterSpacing: -1.2,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 17,
    lineHeight: 24,
    color: '#2E3D44',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 18,
    marginBottom: 22,
  },
  actionCard: {
    flex: 1,
    borderRadius: 32,
    minHeight: 150,
    padding: 22,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },
  actionPrimary: {
    backgroundColor: '#63D2E5',
  },
  actionSecondary: {
    backgroundColor: '#B9ECF3',
  },
  actionText: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    color: '#15505A',
    textAlign: 'center',
  },
  actionTextMuted: {
    color: '#4D737A',
  },
  actionPressed: {
    opacity: 0.86,
  },
  formCard: {
    borderRadius: 34,
    backgroundColor: '#EEF4F9',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
  },
  fieldLabel: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 12,
    lineHeight: 16,
    color: '#5B6A73',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 2.2,
  },
  input: {
    minHeight: 70,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    fontSize: 17,
    color: '#101216',
    justifyContent: 'center',
  },
  selectInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectValue: {
    fontSize: 17,
    color: '#101216',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  dateInputWrap: {
    flex: 1,
    minHeight: 70,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dateInput: {
    flex: 1,
    fontSize: 17,
    color: '#101216',
  },
  scanDateButton: {
    width: 74,
    height: 70,
    borderRadius: 20,
    backgroundColor: '#B9ECF3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityCard: {
    marginTop: 8,
    minHeight: 80,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  quantityButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E8EEF3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '700',
    color: '#101216',
    letterSpacing: 2,
  },
  submitButtonWrap: {
    marginTop: 28,
  },
  submitDisabled: {
    opacity: 0.72,
  },
  submitButton: {
    minHeight: 84,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#1C9BB5',
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
  },
  tipCard: {
    marginTop: 20,
    borderRadius: 30,
    backgroundColor: '#FFF6ED',
    borderWidth: 1,
    borderColor: '#F0D6B6',
    padding: 22,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  tipIconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBody: {
    flex: 1,
  },
  tipTitle: {
    color: '#8B5603',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  tipText: {
    marginTop: 8,
    color: '#5F4A31',
    fontSize: 16,
    lineHeight: 28,
  },
  modalScreen: {
    flex: 1,
    backgroundColor: '#F4F8FB',
  },
  modalHeader: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 18,
  },
  modalTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: '#101216',
  },
  modalSubtitle: {
    marginTop: 6,
    color: '#51616A',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 260,
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E9EFF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionState: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  permissionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#33444C',
    textAlign: 'center',
    maxWidth: 280,
  },
  permissionButton: {
    marginTop: 8,
    minHeight: 54,
    minWidth: 180,
    borderRadius: 18,
    backgroundColor: '#0B7884',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cameraWrap: {
    marginHorizontal: 24,
    marginTop: 8,
    borderRadius: 28,
    overflow: 'hidden',
    flex: 0.8,
    backgroundColor: '#0E1E28',
  },
  camera: {
    flex: 1,
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrame: {
    width: '72%',
    aspectRatio: 1.5,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'transparent',
  },
  cameraFooter: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 10,
  },
  lookupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lookupText: {
    color: '#0B7884',
    fontSize: 15,
    fontWeight: '600',
  },
  scannerMessage: {
    color: '#A24513',
    fontSize: 15,
    lineHeight: 22,
  },
  manualHint: {
    color: '#66757F',
    fontSize: 14,
    lineHeight: 20,
  },
  retryButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#E9EFF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: {
    color: '#0B7884',
    fontSize: 14,
    fontWeight: '700',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(16, 22, 26, 0.28)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#F8FBFD',
    padding: 20,
    gap: 10,
  },
  sheetRow: {
    minHeight: 62,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DBE5EB',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetRowActive: {
    borderColor: '#0B7884',
    backgroundColor: '#ECFAFB',
  },
  sheetRowText: {
    fontSize: 16,
    color: '#101216',
    fontWeight: '500',
  },
  sheetRowTextActive: {
    color: '#0B7884',
    fontWeight: '700',
  },
  premiumModal: {
    marginHorizontal: 24,
    marginBottom: 36,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    padding: 24,
    alignItems: 'center',
  },
  premiumBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EAF8FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumTitle: {
    marginTop: 16,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: '#101216',
    textAlign: 'center',
  },
  premiumBody: {
    marginTop: 10,
    color: '#55636C',
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
  },
  premiumPrimary: {
    marginTop: 22,
    minHeight: 54,
    alignSelf: 'stretch',
    borderRadius: 18,
    backgroundColor: '#0B7884',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  premiumSecondary: {
    marginTop: 10,
    minHeight: 48,
    alignSelf: 'stretch',
    borderRadius: 18,
    backgroundColor: '#EDF2F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumSecondaryText: {
    color: '#4D5A63',
    fontSize: 15,
    fontWeight: '600',
  },
});
