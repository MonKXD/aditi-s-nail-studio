import '@/shared/i18n';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AccessProvider, useAccess } from '@/access/access-provider';
import { startCrashReports } from '@/integrations/crash-reports';
import { config } from '@/shared/config';
import { colors } from '@/shared/theme';
import { Banner, OfflineBanner } from '@/shared/ui';

startCrashReports();
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AccessProvider>
        <StatusBar style="dark" />
        <Areas />
      </AccessProvider>
    </SafeAreaProvider>
  );
}

function Areas() {
  const { t } = useTranslation();
  const { area, isPreview } = useAccess();

  // Where a blocked screen sends people: their own part of the app, in the same step.
  const home = area === 'owner' || area === 'staff' || area === 'customer' ? area : 'index';

  useEffect(() => {
    if (area !== 'loading') void SplashScreen.hideAsync();
  }, [area]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={area === 'owner'} redirectTo={{ name: home }}>
          <Stack.Screen name="owner" />
        </Stack.Protected>
        <Stack.Protected guard={area === 'staff'} redirectTo={{ name: home }}>
          <Stack.Screen name="staff" />
        </Stack.Protected>
        <Stack.Protected guard={area === 'customer'} redirectTo={{ name: home }}>
          <Stack.Screen name="customer" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected
          guard={config.testTools && area !== 'customer' && area !== 'loading'}
          redirectTo={{ name: home }}>
          <Stack.Screen name="camera-test" />
        </Stack.Protected>
      </Stack>
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: colors.background }}>
        {isPreview ? <Banner text={t('preview')} /> : null}
        <OfflineBanner />
      </SafeAreaView>
    </View>
  );
}
