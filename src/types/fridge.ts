export type StorageLocationType =
  | 'fridge'
  | 'freezer'
  | 'pantry'
  | 'cabinet'
  | 'cellar'
  | 'other';

export type InventoryCategory =
  | 'dairy'
  | 'protein'
  | 'produce'
  | 'frozen'
  | 'pantry'
  | 'drinks'
  | 'other';

export type InventoryStatus =
  | 'fresh'
  | 'expiring_soon'
  | 'critical'
  | 'expired'
  | 'consumed'
  | 'discarded';

export type StorageLocation = {
  id: string;
  household_id?: string;
  householdId?: string;
  code: string | null;
  name: string;
  type: StorageLocationType;
  icon: string | null;
  sort_order?: number;
  sortOrder?: number;
  temperature_zone?: string | null;
  temperatureZone?: string | null;
  is_active?: boolean;
  isActive?: boolean;
};

export type InventoryItem = {
  id: string;
  householdId: string;
  storageLocationId: string;
  storageLocationName: string | null;
  storageLocationType: StorageLocationType | null;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string | null;
  bestBeforeDate: string | null;
  notes: string | null;
  status: InventoryStatus;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserPreferences = {
  user_id?: string;
  userId?: string;
  email_notifications_enabled?: boolean;
  emailNotificationsEnabled?: boolean;
  push_notifications_enabled?: boolean;
  pushNotificationsEnabled?: boolean;
  reminder_timing?: 'same_day' | 'one_day_before';
  reminderTiming?: 'same_day' | 'one_day_before';
  dark_mode_enabled?: boolean;
  darkModeEnabled?: boolean;
  language: 'pl' | 'en';
};

export type FridgeProfile = {
  id: string;
  email: string | null;
  display_name?: string | null;
  displayName?: string | null;
  avatar_url?: string | null;
  avatarUrl?: string | null;
  preferred_language?: 'pl' | 'en';
  preferredLanguage?: 'pl' | 'en';
  timezone?: string;
};
