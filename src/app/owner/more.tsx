import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { AccountCard } from '@/access/account-card';
import { crashReportsOn, sendTestReport } from '@/integrations/crash-reports';
import { config } from '@/shared/config';
import { Button, Card, Heading, Screen } from '@/shared/ui';

export default function More() {
  const { t } = useTranslation();
  const testReport = () => {
    if (crashReportsOn) sendTestReport();
    Alert.alert(t(crashReportsOn ? 'more.crashSent' : 'more.crashOff'));
  };
  return (
    <Screen title={t('tabs.more')}>
      <AccountCard />
      {config.testTools ? (
        <Card>
          <Heading>{t('more.testTools')}</Heading>
          <Button label={t('more.crashTest')} kind="secondary" onPress={testReport} />
        </Card>
      ) : null}
    </Screen>
  );
}
