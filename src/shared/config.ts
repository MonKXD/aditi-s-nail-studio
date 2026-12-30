export const config = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
  testTools: process.env.EXPO_PUBLIC_TEST_TOOLS === '1',
};

export const serverConfigured = config.supabaseUrl !== '' && config.supabaseKey !== '';
