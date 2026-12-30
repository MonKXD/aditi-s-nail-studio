import * as Sentry from '@sentry/react-native';

import { config } from '@/shared/config';

import { removePersonalData } from './remove-personal-data';

export const crashReportsOn = config.sentryDsn !== '';

export function startCrashReports() {
  if (!crashReportsOn) return;
  Sentry.init({
    dsn: config.sentryDsn,
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    maxBreadcrumbs: 0,
    enableAutoSessionTracking: false,
    beforeSend: (event) => removePersonalData(event),
  });
}

export function sendTestReport() {
  Sentry.captureException(new Error('Test report for test@example.com, +91 98765 43210'));
}
