// Content-Security-Policy for blog.shipo.sh, written after every build.
//
// Astro inlines small page scripts. Rather than allow 'unsafe-inline' for scripts, this hook hashes each
// inline script of dist/ and writes csp.caddy, which the Caddyfile imports.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
// Data blocks (JSON-LD and the like) are not run, so script-src does not apply to them.
const DATA = /\btype\s*=\s*["']?(application\/(ld\+)?json|text\/template)/i;

async function pages(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await pages(path)));
    else if (entry.name.endsWith('.html')) out.push(path);
  }
  return out;
}

export async function inlineScriptHashes(distDir) {
  const hashes = new Set();
  for (const file of await pages(distDir)) {
    const html = await readFile(file, 'utf8');
    // An onclick="" attribute would need 'unsafe-hashes': refuse it rather than weaken the policy.
    const handler = /<[a-z][^>]*\son[a-z]+\s*=[^>]*>/i.exec(html.replace(SCRIPT, ''));
    if (handler) throw new Error(`csp: inline event handler in ${file}: ${handler[0].slice(0, 120)}`);
    for (const [, attrs, body] of html.matchAll(SCRIPT)) {
      if (/\bsrc\s*=/i.test(attrs) || DATA.test(attrs)) continue;
      hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

export function policy(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`.trim(),
    // style="" attributes (code colours, picture positions). Styles cannot run code; scripts stay strict.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export default function csp() {
  return {
    name: 'shipo-csp',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const hashes = await inlineScriptHashes(distDir);
        const target = fileURLToPath(new URL('../csp.caddy', import.meta.url));
        await writeFile(target, `# Written by integrations/csp.mjs after each build. Do not edit.\nheader Content-Security-Policy "${policy(hashes)}"\n`);
        logger.info(`csp.caddy: ${hashes.length} inline script hashes`);
      },
    },
  };
}
