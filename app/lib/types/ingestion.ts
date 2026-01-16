import { z } from 'zod';

export const IngestionSourceTypeSchema = z.enum(['rss', 'html', 'api', 'social']);
export type IngestionSourceType = z.infer<typeof IngestionSourceTypeSchema>;

export const ImportStatusSchema = z.enum(['pending', 'processed', 'failed']);
export type ImportStatus = z.infer<typeof ImportStatusSchema>;

export const IngestionSourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string().url(),
  type: IngestionSourceTypeSchema,
  active: z.boolean(),
  frequency: z.string(), // Cron expression
});

export type IngestionSource = z.infer<typeof IngestionSourceSchema>;

export const RawImportSchema = z.object({
  sourceId: z.string(),
  externalId: z.string(), // idempotency key
  url: z.string().url(),
  rawData: z.any(),
  scrapedAt: z.date(),
  status: ImportStatusSchema,
  error: z.string().optional(),
});

export type RawImport = z.infer<typeof RawImportSchema>;
