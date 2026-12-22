import { createRestAPIClient } from 'masto';
import type { mastodon } from 'masto';

// Re-export types from masto for consistency with the existing codebase
export type MastodonStatus = mastodon.v1.Status;
export type MastodonAccount = mastodon.v1.Account;
export type MastodonMediaAttachment = mastodon.v1.MediaAttachment;

export interface MastodonApiResponse {
  data: MastodonStatus[];
  account: MastodonAccount;
}

export type Statuses = MastodonStatus[];
export type Status = MastodonStatus;
export type User = MastodonAccount;
export type Media = MastodonMediaAttachment[];

export interface StatusFilters {
  limit?: number;
  onlyMedia?: boolean;
  excludeReplies?: boolean;
  excludeReblogs?: boolean;
  pinned?: boolean;
  tagged?: string;
}

export async function getStatuses({
  accessToken,
  serverUrl,
  accountId,
  limit = 20,
  onlyMedia = false,
  excludeReplies = true,
  excludeReblogs = true,
  pinned = false,
  tagged,
}: {
  accessToken: string;
  serverUrl: string;
  accountId: string;
} & StatusFilters): Promise<MastodonApiResponse> {
  const client = createRestAPIClient({
    url: serverUrl,
    accessToken,
  });

  // Get the account info
  const account = await client.v1.accounts.$select(accountId).fetch();

  // Get the account's statuses, requesting the maximum so enough remain after filtering
  const allStatuses = await client.v1.accounts.$select(accountId).statuses.list({
    limit: 40,
    onlyMedia,
    excludeReplies,
    excludeReblogs,
    pinned,
    tagged,
  });

  // Filter to only include public statuses
  const statuses = allStatuses.filter((status) => status.visibility === 'public');

  if (!statuses || statuses.length === 0) {
    throw new Error('No statuses found');
  }

  return {
    data: statuses.slice(0, limit),
    account: account,
  };
}
