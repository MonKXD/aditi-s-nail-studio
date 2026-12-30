import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

import { config, serverConfigured } from '@/shared/config';

/** Null until a studio server is set in .env.local. The sign-in is kept in the phone's secure storage. */
export const supabase: SupabaseClient | null = serverConfigured
  ? createClient(config.supabaseUrl, config.supabaseKey, {
      auth: {
        storage: {
          getItem: (key) => SecureStore.getItemAsync(key),
          setItem: (key, value) => SecureStore.setItemAsync(key, value),
          removeItem: (key) => SecureStore.deleteItemAsync(key),
        },
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;
