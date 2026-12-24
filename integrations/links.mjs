// Reads every page of dist/ after the build and stops it when a link inside the blog leads to no page or no section.
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export default function links() {
  return {
    name: 'shipo-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => join(root, f));
        const pages = new Map(await Promise.all(files.map(async (f) => [f, await readFile(f, 'utf8')])));
        const wrong = new Set();
        for (const [file, html] of pages) {
          for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([/#][^"]*)"/g)) {
            const [path, hash] = href.split('#');
            const file2 = path === '' ? file : existsSync(join(root, path, 'index.html')) ? join(root, path, 'index.html') : join(root, path);
            const from = relative(root, file).replace(/\/?index\.html$/, '') || '/';
            if (!existsSync(file2)) wrong.add(`${from}: ${href} leads to no page`);
            else if (hash && !pages.get(file2)?.includes(` id="${decodeURIComponent(hash)}"`)) wrong.add(`${from}: ${href} leads to no section of that page`);
          }
        }
        if (wrong.size) throw new Error(`broken links\n  ${[...wrong].join('\n  ')}`);
        logger.info(`${files.length} pages, no broken link`);
      },
    },
  };
}
