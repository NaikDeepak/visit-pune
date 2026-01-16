import { NextRequest, NextResponse } from 'next/server';
import { runIngestion } from '../../../lib/ingestion/service';

/**
 * GET /api/ingestion/run
 * Triggers the ingestion pipeline.
 *
 * Security: In production, this should be protected by:
 * 1. An API Key / Secret (e.g. for Cron jobs)
 * 2. Admin authentication (for manual runs)
 */
export async function GET(req: NextRequest) {
  try {
    // Basic secret check for MVP
    const authHeader = req.headers.get('authorization');
    const secret = req.nextUrl.searchParams.get('secret');
    const cronSecret = process.env.INGESTION_CRON_SECRET;

    // In dev, we might want to allow it without secret if CRON_SECRET is not set
    if (cronSecret && authHeader !== `Bearer ${cronSecret}` && secret !== cronSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sourceId = req.nextUrl.searchParams.get('sourceId') || undefined;
    const results = await runIngestion(sourceId);

    return NextResponse.json({
      message: 'Ingestion completed',
      results,
    });
  } catch (error: any) {
    console.error('Ingestion endpoint error:', error);
    return NextResponse.json(
      {
        error: 'Ingestion failed',
        message: error.message,
      },
      { status: 500 }
    );
  }
}
