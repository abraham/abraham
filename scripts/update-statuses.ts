import { updateReadme } from './utils/markdown.ts';

const { MASTODON_ACCOUNT, MASTODON_STATUSES } = process.env;

async function main() {
  if (!MASTODON_ACCOUNT) {
    throw new Error('MASTODON_ACCOUNT is not defined');
  }

  if (!MASTODON_STATUSES) {
    throw new Error('MASTODON_STATUSES is not defined');
  }

  // Always update the README to ensure engagement counts are fresh
  console.log('Updating README.md with latest statuses and engagement counts.');
  await updateReadme(JSON.parse(MASTODON_STATUSES), JSON.parse(MASTODON_ACCOUNT), []);
}

main();
