import { NativeTabs } from 'expo-router/native-tabs';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import { colors } from '../theme';

type IconProps = ComponentProps<typeof NativeTabs.Trigger.Icon>;

const TABS = {
  dashboard: { route: 'index', sf: 'chart.bar', md: 'bar_chart' },
  today: { route: 'index', sf: 'calendar', md: 'today' },
  customers: { route: 'customers', sf: 'person.2', md: 'group' },
  tryOn: { route: 'try-on', sf: 'hand.raised', md: 'back_hand' },
  billing: { route: 'billing', sf: 'indianrupeesign.circle', md: 'receipt_long' },
  more: { route: 'more', sf: 'ellipsis.circle', md: 'more_horiz' },
} as const;

export type TabName = keyof typeof TABS;

export const OWNER_TABS: TabName[] = ['dashboard', 'customers', 'tryOn', 'billing', 'more'];
export const STAFF_TABS: TabName[] = ['today', 'customers', 'tryOn', 'billing'];

export function AreaTabs({ tabs }: { tabs: TabName[] }) {
  const { t } = useTranslation();
  return (
    <NativeTabs tintColor={colors.accent} backgroundColor={colors.card} indicatorColor={colors.accentSoft}>
      {tabs.map((name) => {
        const { route, sf, md } = TABS[name];
        return (
          <NativeTabs.Trigger key={name} name={route}>
            <NativeTabs.Trigger.Label>{t(`tabs.${name}`)}</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon {...({ sf, md } as IconProps)} />
          </NativeTabs.Trigger>
        );
      })}
    </NativeTabs>
  );
}
