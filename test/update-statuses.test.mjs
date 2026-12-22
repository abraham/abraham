import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

test('update-statuses script loads and runs', () => {
  // Blank input makes the script stop before it writes README.md
  const { status, stdout, stderr } = spawnSync('npm', ['run', 'update-statuses'], {
    encoding: 'utf8',
    env: {
      ...process.env,
      MASTODON_ACCOUNT: '',
      MASTODON_STATUSES: '',
    },
    timeout: 60_000,
  });

  assert.match(
    stdout + stderr,
    /MASTODON_ACCOUNT is not defined/,
    `script failed before reaching its own code (exit ${status}):\n${stderr}`,
  );
});
