import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkResetDataRateLimit } from '@/lib/security/rate-limit';
import {
  listAllStorageFilePaths,
  purgeUserStorageFolder,
  type StorageClientLike,
} from '@/lib/supabase/storage-cleanup';

export type ResetLifecycleState =
  | 'PREPARING'
  | 'DATABASE_PURGING'
  | 'STORAGE_PURGING'
  | 'VERIFYING'
  | 'COMPLETED'
  | 'FAILED_REQUIRES_RETRY';

const CONFIRMATION = 'RESET MY DATA';

export async function POST(req: Request) {
  const startTime = Date.now();

  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const rateLimitResult = await checkResetDataRateLimit(user.id, req);
    if (rateLimitResult.status === 'rate_limited') {
      return NextResponse.json(
        { error: `Too many reset requests. Please wait ${rateLimitResult.retryAfter}s before retrying.` },
        { status: 429, headers: { 'Retry-After': String(rateLimitResult.retryAfter) } },
      );
    }
    if (rateLimitResult.status === 'service_unavailable') {
      return NextResponse.json({ error: 'Reset service is temporarily unavailable.' }, { status: 503 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const input = body && typeof body === 'object' ? body as Record<string, unknown> : {};
    if (input.confirmation !== CONFIRMATION) {
      return NextResponse.json({ error: `Type "${CONFIRMATION}" exactly to confirm.` }, { status: 400 });
    }

    const requestedResetId = typeof input.resetId === 'string' ? input.resetId : null;
    const retryStorage = input.action === 'retry_storage';
    const resetId = requestedResetId?.startsWith(`RESET:${user.id}:`)
      ? requestedResetId
      : `RESET:${user.id}:${crypto.randomUUID()}`;

    let dbDeletedCounts: Record<string, number> = {};
    let totalDbDeleted = 0;

    if (!retryStorage) {
      const { data: rpcData, error: rpcError } = await (supabase.rpc as any)('reset_user_data', {
        p_reset_id: resetId,
        p_confirmation_phrase: CONFIRMATION,
      });

      if (rpcError || !rpcData || !(rpcData as { success?: boolean }).success) {
        console.error('[DATA_RESET_DATABASE_FAILED]', {
          resetId,
          code: rpcError?.code,
          message: rpcError?.message,
        });
        return NextResponse.json(
          { success: false, lifecycleState: 'FAILED_REQUIRES_RETRY', resetId, error: 'Database reset could not be completed.' },
          { status: 500 },
        );
      }

      const result = rpcData as { totalDeleted?: number; deletedCounts?: Record<string, number> };
      dbDeletedCounts = result.deletedCounts || {};
      totalDbDeleted = result.totalDeleted || 0;
    }

    let storageDeletedCount = 0;
    try {
      const { deletedCount } = await purgeUserStorageFolder(
        supabase as unknown as StorageClientLike,
        'documents',
        user.id
      );
      storageDeletedCount = deletedCount;
    } catch (error) {
      console.error('[DATA_RESET_STORAGE_FAILED]', { resetId, message: error instanceof Error ? error.message : 'unknown' });
      return NextResponse.json(
        {
          success: false,
          lifecycleState: 'FAILED_REQUIRES_RETRY',
          resetId,
          databaseDeleted: !retryStorage,
          storageDeleted: false,
          error: 'Database reset completed, but file cleanup needs to be retried.',
        },
        { status: 500 },
      );
    }

    // Authoritative post-reset verification uses the same DB function as the preview endpoint.
    const { data: previewData, error: verifyDbError } = await (supabase.rpc as any)('preview_user_data_reset');
    const remainingDbRecords = Number((previewData as { totalRecords?: number } | null)?.totalRecords || 0);

    let remainingFiles: string[] = [];
    let verifyStorageError: Error | null = null;
    try {
      remainingFiles = await listAllStorageFilePaths(
        supabase as unknown as StorageClientLike,
        'documents',
        user.id
      );
    } catch (err) {
      verifyStorageError = err instanceof Error ? err : new Error('Storage verification failed');
    }

    if (verifyDbError || remainingDbRecords !== 0 || verifyStorageError || remainingFiles.length !== 0) {
      console.error('[DATA_RESET_VERIFY_FAILED]', {
        resetId,
        verifyDbCode: verifyDbError?.code,
        remainingDbRecords,
        remainingFiles: remainingFiles.length,
      });
      return NextResponse.json(
        { success: false, lifecycleState: 'FAILED_REQUIRES_RETRY', resetId, error: 'Reset could not be fully verified. Please retry.' },
        { status: 500 },
      );
    }

    const durationMs = Date.now() - startTime;
    if (process.env.NODE_ENV !== 'production') {
      console.log('[DATA_RESET_COMPLETED]', { resetId, durationMs, totalDbDeleted, storageDeletedCount });
    }

    return NextResponse.json({
      success: true,
      lifecycleState: 'COMPLETED',
      resetId,
      deletedCounts: { ...dbDeletedCounts, storage_documents: storageDeletedCount },
      totalDeleted: totalDbDeleted + storageDeletedCount,
      verification: { databaseClean: true, storageClean: true, zeroRecordsVerified: true },
      durationMs,
    });
  } catch (error) {
    console.error('[DATA_RESET_UNHANDLED_ERROR]', error);
    return NextResponse.json(
      { success: false, lifecycleState: 'FAILED_REQUIRES_RETRY', error: 'Reset service is temporarily unavailable.' },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method Not Allowed. Destructive reset requires POST with confirmation.' },
    { status: 405 },
  );
}
