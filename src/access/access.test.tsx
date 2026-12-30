import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

type Membership = { data: { role: string } | null; error: object | null };
type AuthListener = (event: string, session: object | null) => void;

let app: Awaited<ReturnType<typeof renderRouter>>;
let mockMembership: Membership;
let mockListener: AuthListener;
const mockStore = new Map<string, string>();

jest.mock('@/shared/config', () => ({
  config: { testTools: true, sentryDsn: '' },
  serverConfigured: true,
}));
jest.mock('@/integrations/supabase', () => {
  const query = {
    select: () => query,
    eq: () => query,
    limit: () => query,
    maybeSingle: () => Promise.resolve(mockMembership),
  };
  return {
    supabase: {
      from: () => query,
      auth: {
        onAuthStateChange: (listener: AuthListener) => {
          mockListener = listener;
          return { data: { subscription: { unsubscribe: () => {} } } };
        },
        signOut: async () => mockListener('SIGNED_OUT', null),
        signInWithPassword: async () => ({
          error: { code: 'invalid_credentials', name: 'AuthApiError' },
        }),
        startAutoRefresh: async () => {},
        stopAutoRefresh: async () => {},
      },
    },
  };
});
jest.mock('@/integrations/crash-reports', () => ({
  startCrashReports: () => {},
  sendTestReport: () => {},
  crashReportsOn: false,
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => mockStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockStore.set(key, value),
  deleteItemAsync: async (key: string) => void mockStore.delete(key),
}));
jest.mock('expo-local-authentication', () => ({
  SecurityLevel: { NONE: 0, SECRET: 1 },
  getEnrolledLevelAsync: jest.fn(async () => 1),
  authenticateAsync: jest.fn(async () => ({ success: false })),
}));
jest.mock('@react-native-community/netinfo', () => ({
  useNetInfo: () => ({ isConnected: true }),
}));
jest.mock('@/tryon/camera-test-screen', () => ({ CameraTestScreen: () => null }));
jest.mock('@/shared/ui/tabs', () => {
  const { Slot } = jest.requireActual('expo-router');
  return { AreaTabs: () => <Slot />, OWNER_TABS: [], STAFF_TABS: [] };
});

async function open(role: string | null, session: object | null = { user: { id: 'person-1' } }) {
  mockMembership = { data: role ? { role } : null, error: null };
  app = await renderRouter('./src/app');
  await act(async () => mockListener('INITIAL_SESSION', session));
}

const path = () => app.getPathname();
const go = (path: string) => act(async () => router.navigate(path as '/'));

const OWNER_PATHS = ['/owner', '/owner/customers', '/owner/try-on', '/owner/billing', '/owner/more'];
const STAFF_PATHS = ['/staff', '/staff/customers', '/staff/try-on', '/staff/billing'];

beforeEach(() => mockStore.clear());

test('the owner lands on the dashboard', async () => {
  await open('owner');
  await waitFor(() => expect(path()).toBe('/owner'));
  expect(screen.getByText('Dashboard')).toBeTruthy();
});

test('staff land on Today and cannot open any owner screen', async () => {
  await open('staff');
  await waitFor(() => expect(path()).toBe('/staff'));
  for (const target of OWNER_PATHS) {
    await go(target);
    expect(path()).toBe('/staff');
    expect(screen.queryByText('Dashboard')).toBeNull();
  }
});

test('a signed-out phone cannot open any studio screen', async () => {
  await open(null, null);
  await waitFor(() => expect(screen.getByText('Sign in')).toBeTruthy());
  for (const target of [...OWNER_PATHS, ...STAFF_PATHS, '/customer']) {
    await go(target);
    expect(screen.getByText('Sign in')).toBeTruthy();
  }
});

test('someone who is not on the team sees no studio screen', async () => {
  await open(null);
  await waitFor(() => expect(screen.getByText('No studio access')).toBeTruthy());
  await go('/owner');
  expect(screen.getByText('No studio access')).toBeTruthy();
});

test('a wrong password is explained', async () => {
  await open(null, null);
  await waitFor(() => screen.getByLabelText('Email'));
  await fireEvent.changeText(screen.getByLabelText('Email'), 'a@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'wrong');
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(screen.getByText('That email or password is not right.')).toBeTruthy());
});

describe('customer mode', () => {
  test('locks the owner out of everything until the phone is unlocked', async () => {
    await open('owner');
    await waitFor(() => expect(path()).toBe('/owner'));
    await go('/owner/try-on');
    await fireEvent.press(screen.getByText('Hand phone to customer'));
    await waitFor(() => expect(path()).toBe('/customer'));

    for (const target of [...OWNER_PATHS, ...STAFF_PATHS, '/camera-test']) {
      await go(target);
      expect(path()).toBe('/customer');
    }

    await fireEvent.press(screen.getByText('Staff unlock'));
    expect(path()).toBe('/customer'); // Unlock was refused.

    jest.mocked(LocalAuthentication.authenticateAsync).mockResolvedValueOnce({ success: true });
    await fireEvent.press(screen.getByText('Staff unlock'));
    await waitFor(() => expect(path()).toBe('/owner'));
  });

  test('stays locked after the app is closed and reopened', async () => {
    mockStore.set('customer-mode', '1');
    await open('owner');
    await waitFor(() => expect(path()).toBe('/customer'));
  });

  test('does not start on a phone without a lock', async () => {
    jest.mocked(LocalAuthentication.getEnrolledLevelAsync).mockResolvedValueOnce(0);
    await open('staff');
    await waitFor(() => expect(path()).toBe('/staff'));
    await go('/staff/try-on');
    await fireEvent.press(screen.getByText('Hand phone to customer'));
    expect(path()).toBe('/staff/try-on');
  });
});
