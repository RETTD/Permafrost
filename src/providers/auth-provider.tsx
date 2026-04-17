import type { Session } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { env, hasSupabaseConfig } from '@/config/env';
import { OFFLINE_MOCK_SESSION } from '@/lib/offline-session';
import { supabase } from '@/lib/supabase';

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  /** Tylko gdy `EXPO_PUBLIC_OFFLINE_MODE` — ponowne wejście do apki bez OAuth. */
  enterOfflineDemo?: () => void;
  isOfflineMode: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const enterOfflineDemo = useCallback(() => {
    if (!env.offlineMode) {
      return;
    }
    setSession(OFFLINE_MOCK_SESSION);
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (env.offlineMode) {
      setSession(OFFLINE_MOCK_SESSION);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    if (!hasSupabaseConfig) {
      setSession(null);
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      isOfflineMode: env.offlineMode,
      enterOfflineDemo: env.offlineMode ? enterOfflineDemo : undefined,
      signOut: async () => {
        if (env.offlineMode) {
          setSession(null);
          return;
        }
        await supabase.auth.signOut();
      },
    }),
    [session, loading, enterOfflineDemo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth musi być wewnątrz AuthProvider');
  }
  return ctx;
}
