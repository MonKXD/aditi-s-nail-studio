import { useTranslation } from 'react-i18next';

import { Body, Button, Card, Heading } from '@/shared/ui';

import { useAccess } from './access-provider';

export function AccountCard() {
  const { t } = useTranslation();
  const { signOut } = useAccess();
  return (
    <Card>
      <Heading>{t('more.account')}</Heading>
      <Body tone="muted">{`${t('more.language')}: ${t('more.english')}`}</Body>
      <Button label={t('common.signOut')} kind="secondary" onPress={signOut} />
    </Card>
  );
}
