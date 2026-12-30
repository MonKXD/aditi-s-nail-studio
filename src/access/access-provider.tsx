import type { Session } from '@supabase/supabase-js';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';

import { supabase } from '@/integrations/supabase';
import { config } from '@/shared/config';

import { getArea, type AccessState, type Area, type Role } from './area';

const CUSTOMER_MODE_KEY = 'customer-mode';

export type SignInResult = 'ok' | 'wrongDetails' | 'noConnection' | 'failed';

type Access = {
  area: Area;
  isPreview: boolean;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
  retry: () => void;
  startPreview: (role: Role) => void;
  /** False when the phone has no lock, because a customer could then unlock the app. */
  startCustomerMode: () => Promise<boolean>;
  endCustomerMode: () => Promise<void>;
};

const AccessContext = createContext<Access | null>(null);

export function useAccess(): Access {
  const access = useContext(AccessContext);
  if (!access) throw new Error('useAccess needs AccessProvider');
  return access;
}

async function loadMembership(userId: string): Promise<AccessState['membership']> {
  if (!supabase) return 'none';
  const { data, error } = await supabase
    .from('staff')
    .select('role')
    .eq('user_id', userId)
    .eq('active', true)
    .limit(1)
    .maybeSingle<{ role: string }>();
  if (error) return 'failed';
  return data?.role === 'owner' || data?.role === 'staff' ? data.role : 'none';
}

export function AccessProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(supabase === null);
  const [customerMode, setCustomerMode] = useState<boolean | null>(null);
  const [preview, setPreview] = useState<Role | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [checked, setChecked] = useState<{
    userId: string;
    attempt: number;
    result: AccessState['membership'];
  } | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync(CUSTOMER_MODE_KEY).then(
      (value) => setCustomerMode(value === '1'),
      () => setCustomerMode(true), // Unknown: stay locked.
    );
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { auth } = supabase;
    const { data } = auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setSessionReady(true);
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void auth.startAutoRefresh();
      else void auth.stopAutoRefresh();
    });
    return () => {
      data.subscription.unsubscribe();
      appState.remove();
    };
  }, []);

  const userId = session?.user.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let current = true;
    loadMembership(userId)
      .catch(() => 'failed' as const)
      .then((result) => {
        if (current) setChecked({ userId, attempt, result });
      });
    return () => {
      current = false;
    };
  }, [userId, attempt]);

  // An answer for another person or an earlier try must never decide what is shown.
  const membership =
    checked && checked.userId === userId && checked.attempt === attempt
      ? checked.result
      : 'loading';

  const saveCustomerMode = useCallback(async (on: boolean) => {
    if (on) await SecureStore.setItemAsync(CUSTOMER_MODE_KEY, '1');
    else await SecureStore.deleteItemAsync(CUSTOMER_MODE_KEY);
    setCustomerMode(on);
  }, []);

  const signOut = useCallback(async () => {
    setPreview(null);
    // Local sign-out works offline; other phones stay signed in.
    if (supabase) await supabase.auth.signOut({ scope: 'local' });
    await saveCustomerMode(false);
  }, [saveCustomerMode]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignInResult> => {
      if (!supabase) return 'failed';
      await saveCustomerMode(false);
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (!error) return 'ok';
      if (error.code === 'invalid_credentials') return 'wrongDetails';
      return error.name === 'AuthRetryableFetchError' ? 'noConnection' : 'failed';
    },
    [saveCustomerMode],
  );

  const startCustomerMode = useCallback(async () => {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) return false;
    await saveCustomerMode(true);
    return true;
  }, [saveCustomerMode]);

  const endCustomerMode = useCallback(async () => {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    // The phone lock was removed since: ask for the password again instead.
    if (level === LocalAuthentication.SecurityLevel.NONE) return signOut();
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: t('customerMode.unlockPrompt'),
    });
    if (result.success) await saveCustomerMode(false);
  }, [saveCustomerMode, signOut, t]);

  const area = getArea({
    ready: sessionReady && customerMode !== null,
    serverConfigured: supabase !== null,
    signedIn: session !== null,
    customerMode: customerMode ?? true,
    preview: config.testTools ? preview : null,
    membership,
  });

  const value = useMemo<Access>(
    () => ({
      area,
      isPreview: preview !== null,
      signIn,
      signOut,
      retry: () => setAttempt((n) => n + 1),
      startPreview: setPreview,
      startCustomerMode,
      endCustomerMode,
    }),
    [area, preview, signIn, signOut, startCustomerMode, endCustomerMode],
  );

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}
