import { cleanText, removePersonalData } from './remove-personal-data';

test('hides emails and phone numbers in messages', () => {
  expect(cleanText('Saving priya@example.com on +91 98765 43210 failed')).toBe(
    'Saving [email] on [number] failed',
  );
  expect(cleanText('Status 404 after 12 tries')).toBe('Status 404 after 12 tries');
});

test('drops everything that could identify a person', () => {
  const cleaned = JSON.stringify(
    removePersonalData({
      type: undefined,
      user: { id: 'SECRET', email: 'SECRET' },
      extra: { note: 'SECRET' },
      tags: { customer: 'SECRET' },
      request: { url: 'https://x/SECRET' },
      breadcrumbs: [{ message: 'SECRET' }],
      contexts: { device: { model: 'iPhone', name: 'SECRET' }, visit: { name: 'SECRET' } },
      exception: {
        values: [
          {
            type: 'Error',
            value: 'call 9876543210',
            stacktrace: { frames: [{ filename: 'a.ts', vars: { name: 'SECRET' } }] },
          },
        ],
      },
    }),
  );
  expect(cleaned).not.toContain('SECRET');
  expect(cleaned).not.toContain('9876543210');
  expect(cleaned).toContain('iPhone');
  expect(cleaned).toContain('a.ts');
});
