import { Redirect } from 'expo-router';

import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/useAppStore';

export default function Index() {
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
  const hasCompletedOnboarding = completedOnboardingUserIds.includes(userId);

  return <Redirect href={hasCompletedOnboarding ? '/(main)' : '/onboarding'} />;
}
