import type { Session, User } from '@supabase/supabase-js';

/** Minimalna sesja do UI w trybie `EXPO_PUBLIC_OFFLINE_MODE` (bez Supabase i bez Nest). */
const mockUser = {
  id: 'offline-demo-user',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'demo@offline.local',
  email_confirmed_at: new Date().toISOString(),
  app_metadata: {},
  user_metadata: { full_name: 'Demo (offline)' },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
} as User;

export const OFFLINE_MOCK_SESSION = {
  access_token: 'offline-mock-access-token',
  refresh_token: 'offline-mock-refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: mockUser,
} as Session;
