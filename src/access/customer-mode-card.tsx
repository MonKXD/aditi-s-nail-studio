import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { Body, Button, Card } from '@/shared/ui';

import { useAccess } from './access-provider';

export function CustomerModeCard() {
  const { t } = useTranslation();
  const { startCustomerMode } = useAccess();
  const start = async () => {
    if (!(await startCustomerMode())) {
      Alert.alert(t('customerMode.needsLockTitle'), t('customerMode.needsLockBody'));
    }
  };
  return (
    <Card>
      <Body tone="muted">{t('customerMode.startHelp')}</Body>
      <Button label={t('customerMode.start')} onPress={start} />
    </Card>
  );
}
