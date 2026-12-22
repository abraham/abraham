import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

test('update-statuses script loads and runs', () => {
  // Blank credentials make the script stop before it calls Mastodon or writes README.md
  const { status, stdout, stderr } = spawnSync('npm', ['run', 'update-statuses'], {
    encoding: 'utf8',
    env: {
      ...process.env,
      MASTODON_ACCESS_TOKEN: '',
      MASTODON_SERVER_URL: '',
      MASTODON_ACCOUNT_ID: '',
    },
    timeout: 60_000,
  });

  assert.match(
    stdout + stderr,
    /MASTODON_ACCESS_TOKEN is not defined/,
    `script failed before reaching its own code (exit ${status}):\n${stderr}`,
  );
});
