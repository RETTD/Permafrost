import { Redirect } from 'expo-router';
import React from 'react';

import AppTabs from '@/components/app-tabs';
import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/useAppStore';

export default function MainLayout() {
  const { session, loading, isOfflineMode } = useAuth();
  const hydrated = useAppStore((state) => state.hydrated);
  const completedOnboardingUserIds = useAppStore((state) => state.completedOnboardingUserIds);

  if (loading || !hydrated) {
    return null;
  }

  if (!session && !isOfflineMode) {
    return <Redirect href="/login" />;
  }

  const userId = session?.user?.id ?? 'offline-demo';
  if (!completedOnboardingUserIds.includes(userId)) {
    return <Redirect href="/onboarding" />;
  }

  return <AppTabs />;
}
