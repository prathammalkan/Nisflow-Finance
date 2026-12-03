export interface StorageObjectEntry {
  name: string;
  id?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface StorageBucketClient {
  list: (
    path?: string,
    options?: { limit?: number; offset?: number }
  ) => Promise<{ data: StorageObjectEntry[] | null; error: { message: string } | null }>;
  remove: (
    paths: string[]
  ) => Promise<{ data: unknown; error: { message: string } | null }>;
}

export interface StorageClientLike {
  storage: {
    from: (bucket: string) => StorageBucketClient;
  };
}

const LIST_PAGE_SIZE = 1000;
const REMOVE_BATCH_SIZE = 100;
const MAX_RECURSION_DEPTH = 20;

function isFolderEntry(entry: StorageObjectEntry): boolean {
  return entry.id === null || (entry.id === undefined && !entry.metadata);
}

/**
 * Recursively lists every object path under `rootPrefix` using paginated `list()` calls.
 */
export async function listAllStorageFilePaths(
  supabase: StorageClientLike,
  bucket: string,
  rootPrefix: string
): Promise<string[]> {
  const storageBucket = supabase.storage.from(bucket);
  const filePaths: string[] = [];
  const visitedPrefixes = new Set<string>();

  async function walk(prefix: string, depth: number): Promise<void> {
    if (depth > MAX_RECURSION_DEPTH || visitedPrefixes.has(prefix)) {
      return;
    }
    visitedPrefixes.add(prefix);

    let offset = 0;
    while (true) {
      const { data, error } = await storageBucket.list(prefix, {
        limit: LIST_PAGE_SIZE,
        offset,
      });

      if (error) {
        throw new Error(error.message);
      }

      const entries = data || [];
      for (const entry of entries) {
        const name = entry.name?.trim();
        if (!name || name === '.' || name === '..') continue;

        const fullPath = prefix ? `${prefix}/${name}` : name;
        if (isFolderEntry(entry)) {
          await walk(fullPath, depth + 1);
        } else {
          filePaths.push(fullPath);
        }
      }

      if (entries.length < LIST_PAGE_SIZE) {
        break;
      }
      offset += LIST_PAGE_SIZE;
    }
  }

  await walk(rootPrefix, 0);
  return filePaths;
}

/**
 * Recursively paginates and deletes all storage objects under `rootPrefix` in batches.
 */
export async function purgeUserStorageFolder(
  supabase: StorageClientLike,
  bucket: string,
  rootPrefix: string
): Promise<{ deletedCount: number }> {
  const storageBucket = supabase.storage.from(bucket);
  const filePaths = await listAllStorageFilePaths(supabase, bucket, rootPrefix);

  for (let i = 0; i < filePaths.length; i += REMOVE_BATCH_SIZE) {
    const batch = filePaths.slice(i, i + REMOVE_BATCH_SIZE);
    const { error } = await storageBucket.remove(batch);
    if (error) {
      throw new Error(error.message);
    }
  }

  return { deletedCount: filePaths.length };
}
