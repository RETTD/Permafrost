import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAuth } from '@/providers/auth-provider';
import { useAppStore } from '@/store/useAppStore';

const onboardingSlides = [
  require('../../imagesAI/onboarding/first.png'),
  require('../../imagesAI/onboarding/second.png'),
  require('../../imagesAI/onboarding/third.png'),
  require('../../imagesAI/onboarding/fourth.png'),
];

export default function OnboardingScreen() {
  const { session, loading, isOfflineMode } = useAuth();
  const completeOnboardingForUser = useAppStore((state) => state.completeOnboardingForUser);
  const [step, setStep] = useState(0);

  if (loading) {
    return null;
  }

  if (!session && !isOfflineMode) {
    return <Redirect href="/login" />;
  }

  const userId = useMemo(() => session?.user.id ?? 'offline-demo', [session]);
  const isLast = step === onboardingSlides.length - 1;

  function finishOnboarding() {
    completeOnboardingForUser(userId);
    router.replace('/(main)');
  }

  function handleRightAction() {
    if (isLast) {
      finishOnboarding();
      return;
    }

    setStep((current) => Math.min(current + 1, onboardingSlides.length - 1));
  }

  function handleLeftAction() {
    if (step === 0) {
      finishOnboarding();
      return;
    }

    setStep((current) => Math.max(current - 1, 0));
  }

  return (
    <View style={styles.screen}>
      <Image source={onboardingSlides[step]} style={styles.image} contentFit="cover" />

      {step === 2 ? (
        <View pointerEvents="none" style={styles.thirdSlideButtonMask}>
          <View style={styles.thirdSlideButton}>
            <View style={styles.thirdSlideButtonGlow} />
            <View style={styles.thirdSlideButtonContent}>
              <View style={styles.thirdSlideLabelStack}>
                <View style={styles.thirdSlideLabelLine} />
                <View style={styles.thirdSlideLabelLineShort} />
              </View>
              <View style={styles.thirdSlideArrowWrap}>
                <View style={styles.thirdSlideArrowStem} />
                <View style={styles.thirdSlideArrowHead} />
              </View>
            </View>
          </View>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={step === 0 ? 'Skip onboarding' : 'Back'}
        onPress={handleLeftAction}
        style={step === 0 ? styles.leftSkipTap : styles.leftBackTap}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isLast ? 'Get started' : 'Next'}
        onPress={handleRightAction}
        style={styles.rightPrimaryTap}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6FAFE',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  leftSkipTap: {
    position: 'absolute',
    left: '7%',
    bottom: '4.5%',
    width: '24%',
    height: '7%',
  },
  leftBackTap: {
    position: 'absolute',
    left: '7%',
    bottom: '4.5%',
    width: '24%',
    height: '7%',
  },
  rightPrimaryTap: {
    position: 'absolute',
    right: '7%',
    bottom: '4.2%',
    width: '44%',
    height: '8.5%',
  },
  thirdSlideButtonMask: {
    position: 'absolute',
    right: '7%',
    bottom: '4.2%',
    width: '44%',
    height: '8.5%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thirdSlideButton: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  thirdSlideButtonGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1DA2B2',
    borderRadius: 999,
    shadowColor: '#006973',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  thirdSlideButtonContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  thirdSlideLabelStack: {
    alignItems: 'center',
    gap: 6,
  },
  thirdSlideLabelLine: {
    width: 34,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  thirdSlideLabelLineShort: {
    width: 22,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  thirdSlideArrowWrap: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thirdSlideArrowStem: {
    position: 'absolute',
    width: 12,
    height: 3,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  thirdSlideArrowHead: {
    position: 'absolute',
    right: 0,
    width: 8,
    height: 8,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
});
