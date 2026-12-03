import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  listAllStorageFilePaths,
  purgeUserStorageFolder,
  type StorageClientLike,
  type StorageObjectEntry,
} from '../src/lib/supabase/storage-cleanup.ts';

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

function createMockPagedStorage(tree: Record<string, StorageObjectEntry[]>): {
  client: StorageClientLike;
  removedBatches: string[][];
} {
  const removedBatches: string[][] = [];
  const state = new Map<string, StorageObjectEntry[]>(
    Object.entries(tree).map(([k, v]) => [k, [...v]])
  );

  const client: StorageClientLike = {
    storage: {
      from: (bucket: string) => {
        assert.equal(bucket, 'documents');
        return {
          list: async (prefix = '', options = {}) => {
            const limit = options.limit ?? 1000;
            const offset = options.offset ?? 0;
            const items = state.get(prefix) || [];
            return { data: items.slice(offset, offset + limit), error: null };
          },
          remove: async (paths: string[]) => {
            removedBatches.push(paths);
            for (const p of paths) {
              const lastSlash = p.lastIndexOf('/');
              const prefix = lastSlash === -1 ? '' : p.slice(0, lastSlash);
              const name = lastSlash === -1 ? p : p.slice(lastSlash + 1);
              const existing = state.get(prefix) || [];
              state.set(
                prefix,
                existing.filter((e) => e.name !== name)
              );
            }
            return { data: paths, error: null };
          },
        };
      },
    },
  };

  return { client, removedBatches };
}

test('STORAGE CLEANUP: recursively paginates >1000 objects and nested folders', async () => {
  const userId = 'user-123';
  const rootFiles: StorageObjectEntry[] = Array.from({ length: 1050 }, (_, i) => ({
    name: `doc-${i}.pdf`,
    id: `id-${i}`,
    metadata: { size: 100 },
  }));
  // Add a nested folder at root
  rootFiles.push({
    name: '2026',
    id: null,
    metadata: null,
  });

  const { client, removedBatches } = createMockPagedStorage({
    [userId]: rootFiles,
    [`${userId}/2026`]: [
      { name: 'tax', id: null, metadata: null },
      { name: 'receipt.png', id: 'id-nested-1', metadata: { size: 50 } },
    ],
    [`${userId}/2026/tax`]: [
      { name: 'form16.pdf', id: 'id-nested-2', metadata: { size: 200 } },
    ],
  });

  const before = await listAllStorageFilePaths(client, 'documents', userId);
  assert.equal(before.length, 1052);
  assert.ok(before.includes(`${userId}/doc-0.pdf`));
  assert.ok(before.includes(`${userId}/doc-1049.pdf`));
  assert.ok(before.includes(`${userId}/2026/receipt.png`));
  assert.ok(before.includes(`${userId}/2026/tax/form16.pdf`));

  const { deletedCount } = await purgeUserStorageFolder(client, 'documents', userId);
  assert.equal(deletedCount, 1052);
  assert.ok(removedBatches.length >= 11, 'Should delete in batches');

  const after = await listAllStorageFilePaths(client, 'documents', userId);
  assert.equal(after.length, 0);
});

test('RUNTIME SCHEMA: /api/ai/insights queries transaction_categories not categories', () => {
  const src = readProjectFile('src/app/api/ai/insights/route.ts');
  assert.match(src, /category:transaction_categories\(name\)/);
  assert.doesNotMatch(src, /category:categories\(name\)/);
});

test('SECURITY: /api/recurring/execute does not leak raw rulesError.message to client', () => {
  const src = readProjectFile('src/app/api/recurring/execute/route.ts');
  assert.doesNotMatch(src, /NextResponse\.json\(\s*\{\s*error:\s*rulesError\.message/);
  assert.match(src, /console\.error\(/);
});

test('SECURITY: /api/finance/intelligence enforces IP rate limiting via limitRequest', () => {
  const src = readProjectFile('src/app/api/finance/intelligence/route.ts');
  assert.match(src, /limitRequest\(/);
  assert.match(src, /getClientIp\(/);
  assert.match(src, /status:\s*429/);
});

test('SW & ASSETS: sw.js uses /icon-192.png and validates same-origin on notificationclick', () => {
  const sw = readProjectFile('public/sw.js');
  assert.doesNotMatch(sw, /1l\.png/);
  assert.match(sw, /\/icon-192\.png/);
  assert.match(sw, /parsedUrl\.origin === self\.location\.origin/);
  assert.equal(
    fs.existsSync(path.join(process.cwd(), 'public', '1l.png')),
    false,
    'public/1l.png bloat asset must be removed'
  );
});

test('SEO & PUBLIC ACCESS: middleware, landing page, tools, robots, sitemap, llms.txt are wired', () => {
  const middleware = readProjectFile('src/lib/supabase/middleware.ts');
  assert.match(middleware, /pathname === '\/'/);
  assert.match(middleware, /\/tools/);
  assert.match(middleware, /\/robots\.txt/);
  assert.match(middleware, /\/sitemap\.xml/);
  assert.match(middleware, /\/llms\.txt/);

  const home = readProjectFile('src/app/page.tsx');
  assert.match(home, /redirect\('\/dashboard'\)/);
  assert.match(home, /SoftwareApplication/);
  assert.match(home, /\/tools\/tax-calculator/);
  assert.match(home, /\/tools\/upi-limits/);

  const privacy = readProjectFile('src/app/privacy/page.tsx');
  const terms = readProjectFile('src/app/terms/page.tsx');
  assert.doesNotMatch(privacy, /href="\/dashboard"/);
  assert.doesNotMatch(terms, /href="\/dashboard"/);

  assert.ok(fs.existsSync(path.join(process.cwd(), 'src/app/robots.ts')));
  assert.ok(fs.existsSync(path.join(process.cwd(), 'src/app/sitemap.ts')));
  assert.ok(fs.existsSync(path.join(process.cwd(), 'public/llms.txt')));
});
