import { getArea, type AccessState } from './area';

const signedIn: AccessState = {
  ready: true,
  serverConfigured: true,
  signedIn: true,
  customerMode: false,
  preview: null,
  membership: 'owner',
};

test.each<[string, Partial<AccessState>, string]>([
  ['owner', {}, 'owner'],
  ['staff', { membership: 'staff' }, 'staff'],
  ['still starting', { ready: false }, 'loading'],
  ['signed out', { signedIn: false }, 'login'],
  ['no server', { serverConfigured: false }, 'setup'],
  ['role not known yet', { membership: 'loading' }, 'loading'],
  ['role check failed', { membership: 'failed' }, 'unavailable'],
  ['not on the team', { membership: 'none' }, 'noAccess'],
  ['owner in customer mode', { customerMode: true }, 'customer'],
  ['customer mode while the role loads', { customerMode: true, membership: 'loading' }, 'customer'],
  ['preview without a server', { serverConfigured: false, preview: 'staff' }, 'staff'],
  ['preview is ignored with a server', { preview: 'owner', membership: 'staff' }, 'staff'],
  ['preview cannot skip sign-in', { preview: 'owner', signedIn: false }, 'login'],
])('%s', (_name, change, area) => {
  expect(getArea({ ...signedIn, ...change })).toBe(area);
});
