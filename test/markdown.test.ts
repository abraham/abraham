import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { updateReadme } from '../scripts/utils/markdown.ts';
import type { Status, User } from '../scripts/utils/mastodon.ts';

const root = join(import.meta.dirname, '..');
let directory: string;

// updateReadme uses relative paths, so run it in a copy to protect the real README.md
before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'readme-'));
  for (const file of ['README.md.erb', 'scripts/utils/status.md.erb']) {
    await cp(join(root, file), join(directory, file), { recursive: true });
  }
  process.chdir(directory);
});

after(async () => {
  process.chdir(root);
  await rm(directory, { recursive: true });
});

const user = {
  displayName: 'Test User',
  username: 'tester',
  url: 'https://example.com/@tester',
  avatar: 'https://example.com/avatar.png',
} as User;

async function render(overrides: object = {}) {
  const status = {
    id: '1',
    content: '<p>Hello <a href="https://example.com">world</a></p>',
    createdAt: '2026-12-01T13:30:00Z',
    url: 'https://example.com/1',
    mediaAttachments: [],
    ...overrides,
  } as unknown as Status;
  await updateReadme([status], user, []);
  return readFile('README.md', 'utf8');
}

const image = (name: string, description: string | null = name) => ({
  type: 'image',
  url: `https://example.com/${name}.png`,
  description,
});

test('renders status text without HTML and the date in UTC', async () => {
  const readme = await render();

  assert.match(readme, /^> Hello world$/m);
  assert.match(readme, /Tuesday, December 1, 2026 at 1:30 PM/);
});

test('shows non-zero metrics and hides zero metrics', async () => {
  const readme = await render({ reblogsCount: 3, repliesCount: 0 });

  assert.match(readme, /"Boost"\)&ensp;3\]/);
  assert.match(readme, /"Reply"\)\]/);
});

test('renders a single image with fallback alt text', async () => {
  const readme = await render({ mediaAttachments: [image('one', null)] });

  assert.match(readme, /^> !\[No alt text provided\]\(https:\/\/example\.com\/one\.png\)$/m);
});

test('renders multiple images as a table and skips other media', async () => {
  const video = { type: 'video', url: 'https://example.com/clip.mp4' };
  const readme = await render({ mediaAttachments: [image('one'), video, image('two')] });

  assert.match(readme, /^> \| Image 1 \| Image 2 \|$/m);
  assert.match(readme, /!\[one\]\(.+\) \| !\[two\]\(.+\)/);
  assert.doesNotMatch(readme, /clip\.mp4/);
});
