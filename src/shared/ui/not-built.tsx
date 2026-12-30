import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Notice, Screen } from './index';

type Section = 'dashboard' | 'today' | 'customers' | 'tryOn' | 'billing';

export function NotBuilt({ section, children }: { section: Section; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Screen title={t(`tabs.${section}`)}>
      <Notice title={t('notBuilt.title')} body={t(`notBuilt.${section}`)} />
      {children}
    </Screen>
  );
}
