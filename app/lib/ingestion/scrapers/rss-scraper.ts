import Parser from 'rss-parser';
import { IngestionSource, RawImport } from '../../types/ingestion';

const parser = new Parser();

export async function scrapeRssSource(source: IngestionSource): Promise<Partial<RawImport>[]> {
  try {
    const feed = await parser.parseURL(source.url);

    return feed.items.map(item => ({
      sourceId: source.id,
      externalId: item.guid || item.link || '',
      url: item.link || source.url,
      rawData: {
        title: item.title,
        content: item.content,
        contentSnippet: item.contentSnippet,
        pubDate: item.pubDate,
        isoDate: item.isoDate,
        categories: item.categories,
        author: item.author || item.creator,
      },
      scrapedAt: new Date(),
      status: 'pending',
    }));
  } catch (error) {
    console.error(`Error scraping RSS source ${source.id}:`, error);
    throw error;
  }
}
