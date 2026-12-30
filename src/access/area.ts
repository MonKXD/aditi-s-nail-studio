export type Role = 'owner' | 'staff';

export type Area =
  | 'loading'
  | 'setup'
  | 'login'
  | 'unavailable'
  | 'noAccess'
  | 'customer'
  | Role;

export type AccessState = {
  ready: boolean;
  serverConfigured: boolean;
  signedIn: boolean;
  customerMode: boolean;
  /** Screen preview for test builds that have no server. */
  preview: Role | null;
  /** The signed-in person's place in the studio, as answered by the server. */
  membership: 'loading' | 'failed' | 'none' | Role;
};

/** Decides the single part of the app this phone may show. Anything uncertain shows no studio data. */
export function getArea(s: AccessState): Area {
  if (!s.ready) return 'loading';
  const preview = s.serverConfigured ? null : s.preview;
  const inside = preview !== null || (s.serverConfigured && s.signedIn);
  if (!inside) return s.serverConfigured ? 'login' : 'setup';
  if (s.customerMode) return 'customer';
  if (preview) return preview;
  switch (s.membership) {
    case 'loading':
      return 'loading';
    case 'failed':
      return 'unavailable';
    case 'none':
      return 'noAccess';
    default:
      return s.membership;
  }
}
