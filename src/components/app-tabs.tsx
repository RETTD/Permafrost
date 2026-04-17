import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, Text, View } from 'react-native';

function TabIcon({
  focused,
  label,
  icon,
}: {
  focused: boolean;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}) {
  return (
    <View style={styles.tabItem}>
      <Ionicons name={icon} size={20} color={focused ? '#0D6B79' : '#B7C2CB'} />
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
    </View>
  );
}

function AddButton({ focused }: { focused: boolean }) {
  return (
    <View style={styles.addButtonWrap}>
      <View style={[styles.addButton, focused && styles.addButtonFocused]}>
        <MaterialCommunityIcons name="plus" size={34} color="#FFFFFF" />
      </View>
    </View>
  );
}

export default function AppTabs() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
        sceneStyle: { backgroundColor: '#EEF4F8' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.fridge'),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label={t('tabs.fridge')} icon="archive" />,
        }}
      />
      <Tabs.Screen
        name="shopping"
        options={{
          title: t('tabs.shopping'),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label={t('tabs.shopping')} icon="cart" />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: t('tabs.add'),
          tabBarIcon: ({ focused }) => <AddButton focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t('tabs.history'),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label={t('tabs.history')} icon="time" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} label={t('tabs.profile')} icon="person" />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    height: Platform.select({ ios: 86, default: 80 }),
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderTopWidth: 0,
    elevation: 0,
    shadowColor: '#B8C8D4',
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -2 },
    paddingHorizontal: 10,
    paddingTop: 12,
  },
  tabBarItem: {
    paddingTop: 2,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 64,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    fontWeight: '700',
    color: '#B7C2CB',
  },
  tabLabelFocused: {
    color: '#0D6B79',
  },
  addButtonWrap: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: -30,
  },
  addButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#27B5C8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#27B5C8',
    shadowOpacity: 0.38,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  addButtonFocused: {
    backgroundColor: '#139EB3',
  },
});
