import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { completeOAuthSessionFromUrl } from '@/lib/oauth-session';

/** Gdy aplikacja otwiera się z deep linkiem po OAuth (np. zamiast powrotu do WebBrowser). */
export default function AuthCallbackScreen() {
  const url = Linking.useURL();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    void (async () => {
      const initial = await Linking.getInitialURL();
      const target = url ?? initial;
      if (target) {
        try {
          await completeOAuthSessionFromUrl(target);
          if (!cancelled) {
            router.replace('/');
          }
        } catch {
          if (!cancelled) {
            setFailed(true);
            router.replace('/');
          }
        }
        return;
      }
      timeout = setTimeout(() => {
        if (!cancelled) {
          router.replace('/');
        }
      }, 800);
    })();

    return () => {
      cancelled = true;
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [url]);

  if (failed) {
    return null;
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator />
    </View>
  );
}
