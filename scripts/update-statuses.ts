import { updateReadme } from './utils/markdown.ts';
import { getStatuses } from './utils/mastodon.ts';

const { MASTODON_ACCESS_TOKEN, MASTODON_SERVER_URL, MASTODON_ACCOUNT_ID } = process.env;

async function main() {
  if (!MASTODON_ACCESS_TOKEN) {
    throw new Error('MASTODON_ACCESS_TOKEN is not defined');
  }

  if (!MASTODON_SERVER_URL) {
    throw new Error('MASTODON_SERVER_URL is not defined');
  }

  if (!MASTODON_ACCOUNT_ID) {
    throw new Error('MASTODON_ACCOUNT_ID is not defined');
  }

  const response = await getStatuses({
    accessToken: MASTODON_ACCESS_TOKEN,
    serverUrl: MASTODON_SERVER_URL,
    accountId: MASTODON_ACCOUNT_ID,
  });
  const { data, account } = response;

  // Always update the README to ensure engagement counts are fresh
  console.log('Updating README.md with latest statuses and engagement counts.');
  const content = await updateReadme(data, account, []);
}

main();
