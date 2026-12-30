import { Redirect } from 'expo-router';

import { useAccess } from '@/access/access-provider';
import { LoginScreen, NoAccessScreen, SetupScreen, UnavailableScreen } from '@/access/screens';
import { Loading } from '@/shared/ui';

export default function Index() {
  const { area } = useAccess();
  switch (area) {
    case 'loading':
      return <Loading />;
    case 'setup':
      return <SetupScreen />;
    case 'login':
      return <LoginScreen />;
    case 'unavailable':
      return <UnavailableScreen />;
    case 'noAccess':
      return <NoAccessScreen />;
    case 'customer':
      return <Redirect href="/customer" />;
    case 'owner':
      return <Redirect href="/owner" />;
    case 'staff':
      return <Redirect href="/staff" />;
  }
}
