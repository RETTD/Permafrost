/** Zmienne z `.env` (Expo ładuje `EXPO_PUBLIC_*` przy starcie). */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseKey:
    process.env.EXPO_PUBLIC_SUPABASE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  /** Nest API — emulator Android: `http://10.0.2.2:3000`, iOS: `http://localhost:3000` */
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000',
  /**
   * `1` / `true` — brak Nest i Supabase: mock sesji + mock `/auth/me`.
   * Uruchom: `npm run start:offline`
   */
  offlineMode:
    process.env.EXPO_PUBLIC_OFFLINE_MODE === '1' || process.env.EXPO_PUBLIC_OFFLINE_MODE === 'true',
} as const;

export const hasSupabaseConfig = Boolean(env.supabaseUrl && env.supabaseKey);
