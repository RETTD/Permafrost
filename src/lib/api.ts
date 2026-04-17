import { env } from '@/config/env';
import { OFFLINE_MOCK_SESSION } from '@/lib/offline-session';
import { supabase } from '@/lib/supabase';

let bootstrapPromise: Promise<unknown> | null = null;

async function getAccessToken(): Promise<string> {
  if (env.offlineMode) {
    return OFFLINE_MOCK_SESSION.access_token;
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    throw new Error('Brak sesji');
  }
  return token;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getAccessToken();

  const headers = new Headers(init?.headers);
  headers.set('Authorization', `Bearer ${token}`);
  headers.set('Accept', 'application/json');
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${text}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await fetch(`${env.apiUrl}/health`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${text}`);
  }

  return (await res.json()) as { status: string };
}

export async function bootstrapMe(): Promise<unknown> {
  if (env.offlineMode) {
    return { ok: true };
  }

  bootstrapPromise ??= apiFetch('/bootstrap/me', { method: 'POST' }).catch((error) => {
    bootstrapPromise = null;
    throw error;
  });

  return bootstrapPromise;
}

export async function fetchAuthMe(): Promise<unknown> {
  if (env.offlineMode) {
    return {
      id: 'offline-demo-user',
      email: 'demo@offline.local',
      user_metadata: { mock: true, source: 'EXPO_PUBLIC_OFFLINE_MODE' },
      app_metadata: {},
    };
  }

  return apiFetch('/auth/me');
}
