import { IngestionSource } from '../types/ingestion';

export const INGESTION_SOURCES: IngestionSource[] = [
  {
    id: 'punekar-news-rss',
    name: 'Punekar News',
    url: 'https://www.punekarnews.in/feed/',
    type: 'rss',
    active: true,
    frequency: '0 */2 * * *', // Every 2 hours
  },
  {
    id: 'pune-times-mirror-rss',
    name: 'Pune Times Mirror',
    url: 'https://punetimesmirror.com/feed',
    type: 'rss',
    active: false,
    frequency: '0 */4 * * *', // Every 4 hours (inactive example)
  }
];
