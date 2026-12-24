import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** One Markdown file per article and language. The file's name is its address: content/fr/quitter-zeabur.md is /quitter-zeabur. */
const posts = defineCollection({
  loader: glob({ pattern: '{fr,en}/*.md', base: './content' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** With its time: two articles of one day are in that order. */
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** The painting above the article: src/assets/scenes/<scene>.webp, and what stays in view when it is cropped. */
    scene: z.string(),
    at: z.string().default('50% 100%'),
    /** The same article in the other language, by its file's name. */
    twin: z.string().optional(),
  }).strict(),
});

export const collections = { posts };
