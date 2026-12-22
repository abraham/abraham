import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';

test('fetch-statuses applies filters and writes the results as outputs', async (t) => {
  let query: Record<string, string> = {};
  const server = createServer((request, response) => {
    const url = new URL(request.url!, 'http://localhost');
    const isStatuses = url.pathname.endsWith('/statuses');
    if (isStatuses) {
      query = Object.fromEntries(url.searchParams);
    }
    const statuses = [
      { id: '2', visibility: 'public', content: 'first\nsecond', account: { id: '1' } },
      { id: '3', visibility: 'public' },
    ];
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(isStatuses ? statuses : { id: '1', display_name: 'Me' }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const directory = await mkdtemp(join(tmpdir(), 'output-'));
  t.after(async () => {
    server.close();
    await rm(directory, { recursive: true });
  });

  const output = join(directory, 'output');
  await promisify(execFile)('npm', ['run', 'fetch-statuses'], {
    env: {
      ...process.env,
      MASTODON_ACCESS_TOKEN: 'token',
      MASTODON_SERVER_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      MASTODON_ACCOUNT_ID: '1',
      MASTODON_LIMIT: '1',
      MASTODON_ONLY_MEDIA: 'true',
      MASTODON_EXCLUDE_REPLIES: 'false',
      MASTODON_EXCLUDE_REBLOGS: 'false',
      MASTODON_PINNED: 'true',
      MASTODON_TAGGED: 'cats',
      GITHUB_OUTPUT: output,
    },
    timeout: 60_000,
  });

  const outputs = Object.fromEntries(
    (await readFile(output, 'utf8'))
      .trim()
      .split('\n')
      .map((line) => {
        const [name, ...value] = line.split('=');
        return [name, JSON.parse(value.join('='))];
      }),
  );
  assert.deepEqual(query, {
    limit: '40',
    only_media: 'true',
    exclude_replies: 'false',
    exclude_reblogs: 'false',
    pinned: 'true',
    tagged: 'cats',
  });
  assert.equal(outputs.account.displayName, 'Me');
  assert.equal(outputs.statuses.length, 1);
  assert.equal(outputs.statuses[0].content, 'first\nsecond');
  assert.equal(outputs.statuses[0].account, undefined);
});
