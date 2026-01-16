import axios from 'axios';
import * as cheerio from 'cheerio';
import { IngestionSource, RawImport } from '../../types/ingestion';

export async function scrapeHtmlSource(source: IngestionSource): Promise<Partial<RawImport>[]> {
  try {
    const response = await axios.get(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data as string);
    const results: Partial<RawImport>[] = [];

    // For the MVP, we might want to have specific logic per source or generic selectors
    // Since selectors aren't in the schema yet, we'll implement a basic extraction
    // that can be refined. If this were a real production system, selectors would be in the DB/config.

    // Example: Punekar News HTML (if we weren't using RSS)
    // For now, let's look for common article patterns or just return the whole page as rawData for one item
    // if no specific item extraction is defined.

    // However, the goal is "extract list items".
    // Let's assume we might add 'selector' to the source config in the future.
    // For now, let's try some common selectors or just treat the page as a single source if it's a single article.

    // For testing/MVP, let's try to find articles.
    $('article, .post, .entry').each((i, el) => {
      const element = $(el);
      const title = element.find('h1, h2, h3, .title').first().text().trim();
      const link = element.find('a').first().attr('href');
      const absoluteLink = link ? (link.startsWith('http') ? link : new URL(link, source.url).toString()) : source.url;

      if (title && absoluteLink) {
        results.push({
          sourceId: source.id,
          externalId: absoluteLink, // Using URL as externalId for HTML items
          url: absoluteLink,
          rawData: {
            title,
            excerpt: element.find('p, .excerpt, .summary').first().text().trim(),
            html: element.html(),
          },
          scrapedAt: new Date(),
          status: 'pending',
        });
      }
    });

    // If no items found, maybe it's a single page we want to ingest
    if (results.length === 0) {
      results.push({
        sourceId: source.id,
        externalId: source.url,
        url: source.url,
        rawData: {
          title: $('title').text().trim(),
          html: $('body').html(),
        },
        scrapedAt: new Date(),
        status: 'pending',
      });
    }

    return results;
  } catch (error) {
    console.error(`Error scraping HTML source ${source.id}:`, error);
    throw error;
  }
}
