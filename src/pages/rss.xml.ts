import rss from '@astrojs/rss';
import { statSync } from 'node:fs';
import { SITE_NAME, SITE_TAGLINE, UI } from '../ui';
import { articlePath, publishedArticles } from '../lib/articles';

export async function GET(context) {
  const articles = await publishedArticles();
  return rss({
    title: `${SITE_NAME} · ${SITE_TAGLINE}`,
    description: UI.aboutBody[0],
    site: context.site,
    items: articles.map((article) => {
      const jpg = article.data.image.replace(/\.png$/i, '.jpg');
      let length = 0;
      try {
        length = statSync(`public${jpg}`).size;
      } catch {
        length = 0;
      }
      return {
        title: article.data.title,
        description: article.data.description,
        pubDate: article.data.pubDate,
        link: articlePath(article),
        guid: new URL(articlePath(article), context.site).toString(),
        categories: [UI.sections[article.data.seccion]],
        ...(length > 0 && {
          enclosure: {
            url: new URL(jpg, context.site).toString(),
            type: 'image/jpeg',
            length,
          },
        }),
      };
    }),
    customData: '<language>es-ES</language>',
  });
}
