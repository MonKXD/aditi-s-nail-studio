import type { ErrorEvent } from '@sentry/react-native';

const EMAIL = /[^\s@"'<>]+@[^\s@"'<>]+/g;
const PHONE = /\+?\d[\d\s()-]{8,}\d/g;

export function cleanText(text: string): string {
  return text.replace(EMAIL, '[email]').replace(PHONE, '[number]');
}

/**
 * Keeps only what is needed to fix an error: its type, cleaned message, code location,
 * app version and phone model. Everything else that could hold customer details is dropped.
 */
export function removePersonalData(event: ErrorEvent): ErrorEvent {
  const { device, os, app } = event.contexts ?? {};
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    release: event.release,
    dist: event.dist,
    environment: event.environment,
    sdk: event.sdk,
    debug_meta: event.debug_meta,
    message: event.message ? cleanText(event.message) : undefined,
    exception: event.exception && {
      values: event.exception.values?.map((e) => ({
        type: e.type,
        value: e.value ? cleanText(e.value) : undefined,
        mechanism: e.mechanism && { type: e.mechanism.type, handled: e.mechanism.handled },
        stacktrace: e.stacktrace && {
          frames: e.stacktrace.frames?.map(({ vars: _vars, ...frame }) => frame),
        },
      })),
    },
    contexts: {
      ...(device && { device: { model: device.model, family: device.family } }),
      ...(os && { os: { name: os.name, version: os.version } }),
      ...(app && { app: { app_version: app.app_version, app_build: app.app_build } }),
    },
  };
}
