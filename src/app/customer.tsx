import { useTranslation } from 'react-i18next';

import { useAccess } from '@/access/access-provider';
import { Button, Notice, Screen } from '@/shared/ui';

export default function CustomerMode() {
  const { t } = useTranslation();
  const { endCustomerMode } = useAccess();
  return (
    <Screen title={t('customerMode.title')}>
      <Notice title={t('notBuilt.title')} body={t('notBuilt.tryOn')} />
      <Button label={t('customerMode.staffUnlock')} kind="secondary" onPress={endCustomerMode} />
    </Screen>
  );
}
