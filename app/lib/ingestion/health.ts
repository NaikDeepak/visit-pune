import { getAdminDb } from '../firebase-admin';
import { INGESTION_SOURCES } from './config';
import { Timestamp } from 'firebase-admin/firestore';

export interface HealthStatus {
  sourceId: string;
  sourceName: string;
  status: 'healthy' | 'unhealthy' | 'unknown';
  lastImportAt: Date | null;
  message?: string;
}

/**
 * Checks the health of all active ingestion sources by looking at their recent import activity.
 * If a source hasn't had a successful import in the last 48 hours, it's considered unhealthy.
 */
export async function checkSourcesHealth() {
  const db = getAdminDb();
  const activeSources = INGESTION_SOURCES.filter(s => s.active);
  const healthResults: HealthStatus[] = [];
  const alerts: any[] = [];

  const thresholdHours = 48;
  const thresholdDate = new Date();
  thresholdDate.setHours(thresholdDate.getHours() - thresholdHours);

  for (const source of activeSources) {
    try {
      // Get the most recent successful import for this source
      const latestImportQuery = await db
        .collection('raw_imports')
        .where('sourceId', '==', source.id)
        .where('status', '==', 'processed')
        .orderBy('scrapedAt', 'desc')
        .limit(1)
        .get();

      let lastImportDate: Date | null = null;
      let status: 'healthy' | 'unhealthy' | 'unknown' = 'healthy';
      let message: string | undefined;

      if (latestImportQuery.empty) {
        status = 'unknown';
        message = 'No successful imports found for this source.';
      } else {
        const latestDoc = latestImportQuery.docs[0].data();
        lastImportDate = latestDoc.scrapedAt instanceof Timestamp
          ? latestDoc.scrapedAt.toDate()
          : new Date(latestDoc.scrapedAt);

        if (lastImportDate < thresholdDate) {
          status = 'unhealthy';
          message = `Last successful import was more than ${thresholdHours} hours ago (${lastImportDate.toISOString()}).`;
        }
      }

      const result: HealthStatus = {
        sourceId: source.id,
        sourceName: source.name,
        status,
        lastImportAt: lastImportDate,
        message,
      };

      healthResults.push(result);

      // Log alert if unhealthy
      if (status === 'unhealthy') {
        alerts.push({
          type: 'ingestion_health',
          severity: 'warning',
          sourceId: source.id,
          message: result.message,
          timestamp: new Date(),
        });
      }
    } catch (error: any) {
      console.error(`Error checking health for source ${source.id}:`, error);
      healthResults.push({
        sourceId: source.id,
        sourceName: source.name,
        status: 'unhealthy',
        lastImportAt: null,
        message: `Error during health check: ${error.message}`,
      });
    }
  }

  // Record alerts in system_alerts collection
  if (alerts.length > 0) {
    const batch = db.batch();
    for (const alert of alerts) {
      const alertRef = db.collection('system_alerts').doc();
      batch.set(alertRef, alert);
    }
    await batch.commit();
  }

  return {
    checkedAt: new Date(),
    summary: {
      total: healthResults.length,
      healthy: healthResults.filter(r => r.status === 'healthy').length,
      unhealthy: healthResults.filter(r => r.status === 'unhealthy').length,
      unknown: healthResults.filter(r => r.status === 'unknown').length,
    },
    results: healthResults,
  };
}
