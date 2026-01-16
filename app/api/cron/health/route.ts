import { NextResponse } from 'next/server';
import { checkSourcesHealth } from '../../../lib/ingestion/health';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Basic security check for Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    console.log('Running ingestion health check...');
    const result = await checkSourcesHealth();

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Ingestion health check failed:', error);
    return NextResponse.json(
      { error: 'Health check failed', message: error.message },
      { status: 500 }
    );
  }
}
