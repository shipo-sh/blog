import { getCollection, type CollectionEntry } from 'astro:content';
import { COPY, otherOf, type Lang } from './copy';

export type Post = CollectionEntry<'posts'>;
export const slugOf = (p: Post) => p.id.split('/')[1];

/** The articles of a language, newest first. The build stops when two articles do not name each other as twins. */
export async function postsIn(lang: Lang): Promise<Post[]> {
  const all = await getCollection('posts');
  for (const p of all) {
    if (!p.data.twin) continue;
    const at = `${otherOf(p.id.split('/')[0] as Lang)}/${p.data.twin}`;
    if (all.find((x) => x.id === at)?.data.twin !== slugOf(p)) throw new Error(`content/${p.id}.md names ${at}.md as its twin, which does not name it back`);
  }
  return all.filter((p) => p.id.startsWith(`${lang}/`)).sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id));
}

export const day = (d: Date, lang: Lang) => d.toLocaleDateString(COPY[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const minutes = (p: Post) => Math.max(1, Math.round((p.body ?? '').split(/\s+/).length / 200));
export const markdownOf = (p: Post) => `# ${p.data.title}\n\n${p.data.description}\n\n${(p.body ?? '').trim()}\n`;
