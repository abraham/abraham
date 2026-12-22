import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { getStatuses } from '../scripts/utils/mastodon.ts';

const options = { accessToken: 'token', serverUrl: 'https://mastodon.example', accountId: '1' };

function mockApi(t: TestContext, statuses: { id: string; visibility: string }[]) {
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input);
    return Response.json(url.includes('/statuses') ? statuses : { id: '1' });
  });
}

test('returns the first 20 public statuses by default', async (t) => {
  const visibilities = ['unlisted', 'public', 'private', ...Array(25).fill('public')];
  mockApi(
    t,
    visibilities.map((visibility, index) => ({ id: String(index), visibility })),
  );

  const { data, account } = await getStatuses(options);

  assert.deepEqual(
    data.map((status) => status.id),
    ['1', ...Array.from({ length: 19 }, (_, index) => String(index + 3))],
  );
  assert.equal(account.id, '1');
});

test('throws when there are no public statuses', async (t) => {
  mockApi(t, [{ id: '1', visibility: 'private' }]);

  await assert.rejects(getStatuses(options), /No statuses found/);
});
