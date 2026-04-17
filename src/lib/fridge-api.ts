import { env } from '@/config/env';
import { storageLocations as mockLocations, storedProducts as mockProducts } from '@/data/storage';
import { bootstrapMe, apiFetch } from '@/lib/api';
import type {
  FridgeProfile,
  InventoryItem,
  StorageLocation,
  UserPreferences,
} from '@/types/fridge';

function mapMockLocation(location: (typeof mockLocations)[number]): StorageLocation {
  return {
    id: location.id,
    code: location.id,
    name: location.id.charAt(0).toUpperCase() + location.id.slice(1),
    type: (location.id === 'freezer'
      ? 'freezer'
      : location.id === 'pantry'
        ? 'pantry'
        : location.id === 'cabinet'
          ? 'cabinet'
          : location.id === 'cellar'
            ? 'cellar'
            : 'fridge') as StorageLocation['type'],
    icon: location.icon,
    sortOrder: 0,
    temperatureZone: null,
    isActive: true,
  };
}

function mapMockItem(item: (typeof mockProducts)[number]): InventoryItem {
  return {
    id: item.id,
    householdId: 'offline-household',
    storageLocationId: item.locationId,
    storageLocationName: item.locationId,
    storageLocationType: item.locationId === 'freezer' ? 'freezer' : 'fridge',
    name: item.id.replace(/-/g, ' '),
    category: item.categoryKey === 'pantry' ? 'pantry' : item.categoryKey,
    quantity: 1,
    unit: item.quantityLabel,
    bestBeforeDate: null,
    notes: null,
    status:
      item.statusKey.includes('salmon')
        ? 'critical'
        : item.statusKey.includes('milk')
          ? 'expiring_soon'
          : 'fresh',
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchFridgeMe(): Promise<{
  profile: FridgeProfile;
  household: { id: string; name: string };
  preferences: UserPreferences;
  membershipRole: 'owner' | 'admin' | 'member';
}> {
  if (env.offlineMode) {
    return {
      profile: {
        id: 'offline-demo-user',
        email: 'demo@offline.local',
        displayName: 'Offline Demo',
        preferredLanguage: 'pl',
      },
      household: { id: 'offline-household', name: 'Offline household' },
      preferences: {
        language: 'pl',
        emailNotificationsEnabled: true,
        pushNotificationsEnabled: true,
        reminderTiming: 'one_day_before',
        darkModeEnabled: false,
      },
      membershipRole: 'owner',
    };
  }
  await bootstrapMe();
  return apiFetch('/fridge/me');
}

export async function fetchStorageLocations(): Promise<{
  householdId: string;
  locations: StorageLocation[];
}> {
  if (env.offlineMode) {
    return {
      householdId: 'offline-household',
      locations: mockLocations.map(mapMockLocation),
    };
  }
  await bootstrapMe();
  return apiFetch('/storage-locations');
}

export async function createStorageLocation(payload: {
  name: string;
  type: StorageLocation['type'];
  icon?: string | null;
  code?: string | null;
  sortOrder?: number;
  temperatureZone?: string | null;
}): Promise<StorageLocation> {
  await bootstrapMe();
  return apiFetch('/storage-locations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateStorageLocation(
  id: string,
  payload: Partial<{
    name: string;
    type: StorageLocation['type'];
    icon: string | null;
    code: string | null;
    sortOrder: number;
    temperatureZone: string | null;
  }>,
): Promise<StorageLocation> {
  await bootstrapMe();
  return apiFetch(`/storage-locations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteStorageLocation(id: string): Promise<{ success: boolean }> {
  await bootstrapMe();
  return apiFetch(`/storage-locations/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchInventory(params?: {
  locationId?: string;
  category?: string;
  status?: string;
  search?: string;
}): Promise<{ householdId: string; items: InventoryItem[] }> {
  if (env.offlineMode) {
    let items = mockProducts.map(mapMockItem);
    if (params?.locationId) {
      items = items.filter((item) => item.storageLocationId === params.locationId);
    }
    return { householdId: 'offline-household', items };
  }
  await bootstrapMe();
  const searchParams = new URLSearchParams();
  if (params?.locationId) {
    searchParams.set('locationId', params.locationId);
  }
  if (params?.category) {
    searchParams.set('category', params.category);
  }
  if (params?.status) {
    searchParams.set('status', params.status);
  }
  if (params?.search) {
    searchParams.set('search', params.search);
  }
  const suffix = searchParams.size ? `?${searchParams.toString()}` : '';
  return apiFetch(`/inventory${suffix}`);
}

export async function fetchInventoryAlerts(): Promise<{
  critical: InventoryItem[];
  expiringSoon: InventoryItem[];
  expired: InventoryItem[];
}> {
  if (env.offlineMode) {
    const items = mockProducts.map(mapMockItem);
    return {
      critical: items.filter((item) => item.status === 'critical'),
      expiringSoon: items.filter((item) => item.status === 'expiring_soon'),
      expired: [],
    };
  }
  await bootstrapMe();
  return apiFetch('/inventory/alerts/expiring');
}

export async function createInventoryItem(payload: {
  storageLocationId: string;
  name: string;
  category: InventoryItem['category'];
  quantity?: number;
  unit?: string | null;
  bestBeforeDate?: string | null;
  notes?: string | null;
}): Promise<InventoryItem> {
  await bootstrapMe();
  return apiFetch('/inventory', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateInventoryItem(
  id: string,
  payload: Partial<{
    storageLocationId: string;
    name: string;
    category: InventoryItem['category'];
    quantity: number;
    unit: string | null;
    bestBeforeDate: string | null;
    notes: string | null;
    status: InventoryItem['status'];
  }>,
): Promise<InventoryItem> {
  await bootstrapMe();
  return apiFetch(`/inventory/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteInventoryItem(id: string): Promise<{ success: boolean }> {
  await bootstrapMe();
  return apiFetch(`/inventory/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchHistory(eventType?: string): Promise<{
  householdId: string;
  events: Array<{
    id: string;
    inventoryItemId: string;
    eventType: string;
    payload: Record<string, unknown>;
    createdAt: string;
  }>;
}> {
  if (env.offlineMode) {
    return { householdId: 'offline-household', events: [] };
  }
  await bootstrapMe();
  const suffix = eventType ? `?eventType=${encodeURIComponent(eventType)}` : '';
  return apiFetch(`/history${suffix}`);
}

export async function fetchPreferences(): Promise<UserPreferences> {
  if (env.offlineMode) {
    return {
      language: 'pl',
      emailNotificationsEnabled: true,
      pushNotificationsEnabled: true,
      reminderTiming: 'one_day_before',
      darkModeEnabled: false,
    };
  }
  await bootstrapMe();
  return apiFetch('/preferences');
}

export async function updatePreferences(payload: {
  emailNotificationsEnabled?: boolean;
  pushNotificationsEnabled?: boolean;
  darkModeEnabled?: boolean;
  reminderTiming?: 'same_day' | 'one_day_before';
  language?: 'pl' | 'en';
}): Promise<UserPreferences> {
  await bootstrapMe();
  return apiFetch('/preferences', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
