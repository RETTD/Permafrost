import type { ComponentProps } from 'react';

import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type StorageLocation = {
  id: string;
  nameKey: string;
  subtitleKey: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  itemCount: number;
};

export type StoredProduct = {
  id: string;
  nameKey: string;
  metaKey: string;
  statusKey: string;
  quantityLabel: string;
  accent: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  locationId: string;
  categoryKey: 'dairy' | 'protein' | 'produce' | 'pantry';
};

export const storageLocations: StorageLocation[] = [
  { id: 'fridge', nameKey: 'storage.locations.fridge.name', subtitleKey: 'storage.locations.fridge.subtitle', icon: 'fridge-outline', itemCount: 8 },
  { id: 'freezer', nameKey: 'storage.locations.freezer.name', subtitleKey: 'storage.locations.freezer.subtitle', icon: 'snowflake', itemCount: 4 },
  { id: 'pantry', nameKey: 'storage.locations.pantry.name', subtitleKey: 'storage.locations.pantry.subtitle', icon: 'package-variant-closed', itemCount: 7 },
  { id: 'cabinet', nameKey: 'storage.locations.cabinet.name', subtitleKey: 'storage.locations.cabinet.subtitle', icon: 'cupboard-outline', itemCount: 5 },
  { id: 'cellar', nameKey: 'storage.locations.cellar.name', subtitleKey: 'storage.locations.cellar.subtitle', icon: 'glass-wine', itemCount: 3 },
];

export const storedProducts: StoredProduct[] = [
  {
    id: 'milk',
    nameKey: 'home.milkName',
    metaKey: 'storage.productMeta.middleShelf',
    statusKey: 'home.milkStatus',
    quantityLabel: '1.5L',
    accent: '#F5A54A',
    icon: 'water',
    locationId: 'fridge',
    categoryKey: 'dairy',
  },
  {
    id: 'eggs',
    nameKey: 'home.eggsName',
    metaKey: 'storage.productMeta.topDrawer',
    statusKey: 'home.eggsStatus',
    quantityLabel: '6 pcs',
    accent: '#44C7DE',
    icon: 'egg',
    locationId: 'fridge',
    categoryKey: 'dairy',
  },
  {
    id: 'salmon',
    nameKey: 'home.salmonName',
    metaKey: 'home.salmonDetail',
    statusKey: 'home.salmonStatus',
    quantityLabel: '450g',
    accent: '#B9281E',
    icon: 'fish',
    locationId: 'freezer',
    categoryKey: 'protein',
  },
  {
    id: 'chicken',
    nameKey: 'home.chickenName',
    metaKey: 'home.chickenDetail',
    statusKey: 'home.chickenStatus',
    quantityLabel: '2 units',
    accent: '#F5A54A',
    icon: 'food-drumstick-outline',
    locationId: 'freezer',
    categoryKey: 'protein',
  },
  {
    id: 'apples',
    nameKey: 'home.applesName',
    metaKey: 'storage.productMeta.frontBasket',
    statusKey: 'storage.status.stable',
    quantityLabel: '4 left',
    accent: '#67C56D',
    icon: 'fruit-cherries',
    locationId: 'pantry',
    categoryKey: 'produce',
  },
  {
    id: 'spinach',
    nameKey: 'home.spinachName',
    metaKey: 'storage.productMeta.crisperDrawer',
    statusKey: 'home.spinachDetail',
    quantityLabel: '1 bag',
    accent: '#F5A54A',
    icon: 'leaf',
    locationId: 'fridge',
    categoryKey: 'produce',
  },
  {
    id: 'carrots',
    nameKey: 'home.carrotsName',
    metaKey: 'storage.productMeta.crisperDrawer',
    statusKey: 'storage.status.stable',
    quantityLabel: 'Full bag',
    accent: '#67C56D',
    icon: 'carrot',
    locationId: 'fridge',
    categoryKey: 'produce',
  },
  {
    id: 'olive-oil',
    nameKey: 'storage.products.oliveOil',
    metaKey: 'storage.productMeta.eyeLevel',
    statusKey: 'storage.status.stable',
    quantityLabel: '1 bottle',
    accent: '#67C56D',
    icon: 'bottle-tonic-outline',
    locationId: 'cabinet',
    categoryKey: 'pantry',
  },
];
