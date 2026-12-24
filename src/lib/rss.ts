import { COPY, href, type Lang } from './copy';
import { postsIn, slugOf } from './posts';

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function feed(lang: Lang, site: URL) {
  const t = COPY[lang], url = (slug = '') => new URL(href(lang, slug), site).href;
  const items = (await postsIn(lang)).map((p) => `<item><title>${xml(p.data.title)}</title><link>${url(slugOf(p))}</link><guid>${url(slugOf(p))}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><description>${xml(p.data.description)}</description></item>`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${xml(t.title)}</title><link>${url()}</link><description>${xml(t.description)}</description><language>${lang}</language>${items.join('')}</channel></rss>\n`;
  return new Response(body, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
