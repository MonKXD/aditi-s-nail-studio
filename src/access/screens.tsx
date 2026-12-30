import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { config } from '@/shared/config';
import { Body, Button, Card, Field, Notice, Screen } from '@/shared/ui';
import { CameraTestButton } from '@/tryon/camera-test-button';

import { useAccess, type SignInResult } from './access-provider';

export function SetupScreen() {
  const { t } = useTranslation();
  const { startPreview } = useAccess();
  return (
    <Screen>
      <Notice title={t('setup.title')} body={t('setup.body')}>
        {config.testTools ? (
          <>
            <Button label={t('setup.previewOwner')} onPress={() => startPreview('owner')} />
            <Button
              label={t('setup.previewStaff')}
              kind="secondary"
              onPress={() => startPreview('staff')}
            />
            <CameraTestButton />
          </>
        ) : null}
      </Notice>
    </Screen>
  );
}

export function LoginScreen() {
  const { t } = useTranslation();
  const { signIn } = useAccess();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Exclude<SignInResult, 'ok'> | null>(null);

  const submit = async () => {
    setBusy(true);
    setProblem(null);
    const result = await signIn(email, password).catch(() => 'failed' as const);
    setBusy(false);
    if (result !== 'ok') setProblem(result);
  };

  return (
    <Screen title={t('login.title')}>
      <Card>
        <Body tone="muted">{t('login.subtitle')}</Body>
        <Field
          label={t('login.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <Field
          label={t('login.password')}
          value={password}
          onChangeText={setPassword}
          autoComplete="current-password"
          secureTextEntry
        />
        {problem ? <Body tone="error">{t(`login.${problem}`)}</Body> : null}
        <Button
          label={t('login.signIn')}
          onPress={submit}
          busy={busy}
          disabled={!email.trim() || !password}
        />
      </Card>
    </Screen>
  );
}

export function NoAccessScreen() {
  const { t } = useTranslation();
  const { retry, signOut } = useAccess();
  return (
    <Screen>
      <Notice title={t('noAccess.title')} body={t('noAccess.body')}>
        <Button label={t('common.tryAgain')} onPress={retry} />
        <Button label={t('common.signOut')} kind="secondary" onPress={signOut} />
      </Notice>
    </Screen>
  );
}

export function UnavailableScreen() {
  const { t } = useTranslation();
  const { retry, signOut } = useAccess();
  return (
    <Screen>
      <Notice title={t('unavailable.title')} body={t('unavailable.body')}>
        <Button label={t('common.tryAgain')} onPress={retry} />
        <Button label={t('common.signOut')} kind="secondary" onPress={signOut} />
      </Notice>
    </Screen>
  );
}
