import { getImage } from 'astro:assets';

const scenes = import.meta.glob<{ default: ImageMetadata }>('/src/assets/scenes/*.webp', { eager: true });

/** The picture a shared link shows (1200 x 630), cut from a painting. */
export const cardOf = async (scene: string) => (await getImage({ src: scenes[`/src/assets/scenes/${scene}.webp`].default, width: 1200, height: 630, fit: 'cover', position: 'bottom', format: 'jpeg' })).src;
