import { appendFile } from 'node:fs/promises';
import { getStatuses } from './utils/mastodon.ts';

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not defined`);
  }
  return value;
}

function booleanEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    return undefined;
  }
  if (value !== 'true' && value !== 'false') {
    throw new Error(`${name} must be true or false`);
  }
  return value === 'true';
}

function limitEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    return undefined;
  }
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 40) {
    throw new Error(`${name} must be an integer from 1 to 40`);
  }
  return limit;
}

const { data, account } = await getStatuses({
  accessToken: requireEnv('MASTODON_ACCESS_TOKEN'),
  serverUrl: requireEnv('MASTODON_SERVER_URL'),
  accountId: requireEnv('MASTODON_ACCOUNT_ID'),
  limit: limitEnv('MASTODON_LIMIT'),
  onlyMedia: booleanEnv('MASTODON_ONLY_MEDIA'),
  excludeReplies: booleanEnv('MASTODON_EXCLUDE_REPLIES'),
  excludeReblogs: booleanEnv('MASTODON_EXCLUDE_REBLOGS'),
  pinned: booleanEnv('MASTODON_PINNED'),
  tagged: process.env.MASTODON_TAGGED || undefined,
});

// Each status repeats the account, which can push the output past the 128 KB limit of an env var
const statuses = data.map(({ account: _, ...status }) => status);

// JSON.stringify escapes newlines, so each output fits on one line
await appendFile(
  requireEnv('GITHUB_OUTPUT'),
  `account=${JSON.stringify(account)}\nstatuses=${JSON.stringify(statuses)}\n`,
);
