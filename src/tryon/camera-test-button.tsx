import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { config } from '@/shared/config';
import { Button } from '@/shared/ui';

export function CameraTestButton() {
  const { t } = useTranslation();
  const router = useRouter();
  if (!config.testTools) return null;
  return (
    <Button
      label={t('cameraTest.open')}
      kind="secondary"
      onPress={() => router.push('/camera-test')}
    />
  );
}
