import { getAdminDb } from '../firebase-admin';
import { INGESTION_SOURCES } from './config';
import { scrapeHtmlSource } from './scrapers/html-scraper';
import { scrapeRssSource } from './scrapers/rss-scraper';
import { scrapeSocialSource } from './scrapers/social-scraper';
import { IngestionSource, RawImport } from '../types/ingestion';
import crypto from 'crypto';

/**
 * Generates a deterministic ID for a raw import to ensure idempotency.
 */
function generateImportId(sourceId: string, externalId: string): string {
  return crypto
    .createHash('sha256')
    .update(`${sourceId}:${externalId}`)
    .digest('hex');
}

/**
 * Runs the ingestion process for a specific source or all active sources.
 */
export async function runIngestion(sourceId?: string) {
  const db = getAdminDb();
  const sourcesToRun = sourceId
    ? INGESTION_SOURCES.filter(s => s.id === sourceId)
    : INGESTION_SOURCES.filter(s => s.active);

  const stats = {
    totalSources: sourcesToRun.length,
    successSources: 0,
    failedSources: 0,
    totalItems: 0,
    writtenItems: 0,
    errors: [] as string[],
  };

  for (const source of sourcesToRun) {
    try {
      console.log(`Starting ingestion for source: ${source.name} (${source.id})`);

      let items: Partial<RawImport>[] = [];

      if (source.type === 'rss') {
        items = await scrapeRssSource(source);
      } else if (source.type === 'html') {
        items = await scrapeHtmlSource(source);
      } else if (source.type === 'social') {
        items = await scrapeSocialSource(source);
      } else {
        throw new Error(`Unsupported source type: ${source.type}`);
      }

      console.log(`Scraped ${items.length} items from ${source.id}`);
      stats.totalItems += items.length;

      // Write items to Firestore
      const batch = db.batch();

      for (const item of items) {
        if (!item.externalId) continue;

        const importId = generateImportId(item.sourceId!, item.externalId);
        const docRef = db.collection('raw_imports').doc(importId);

        batch.set(docRef, {
          ...item,
          updatedAt: new Date(), // Add a field to track when it was last updated/seen
        }, { merge: true });

        stats.writtenItems++;
      }

      await batch.commit();
      stats.successSources++;
      console.log(`Successfully processed source: ${source.id}`);
    } catch (error: any) {
      console.error(`Failed to process source ${source.id}:`, error);
      stats.failedSources++;
      stats.errors.push(`${source.id}: ${error.message}`);
    }
  }

  return stats;
}
