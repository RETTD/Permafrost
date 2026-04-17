import { env, hasSupabaseConfig } from '@/config/env';
import { supabase } from '../../utils/supabase';

export { supabase };

export function assertSupabaseConfigured(): void {
  if (!hasSupabaseConfig) {
    throw new Error(
      'Brak EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY — skopiuj .env.local lub .env.example',
    );
  }

  if (!env.supabaseUrl || !env.supabaseKey) {
    throw new Error('Supabase config is incomplete.');
  }
}
