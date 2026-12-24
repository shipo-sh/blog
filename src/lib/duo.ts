/**
 * Shipo identity « Duo » (2026-12-23): two links of a chain, held by a bar. In the name they are the bowl of the p and
 * the o. Drawings copied from the identity files (Shipo-Duo.zip): « standard », and « compact » for small widths, where
 * the gaps around the bar are wider. Pure data, no React: Astro pages, React and scripts share it.
 */
type Drawing = { link: string; w: number; bar: [x: number, width: number] };
const STANDARD: Drawing = { w: 442, bar: [142, 158], link: 'M205.2133 64A96 93 0 0 0 114 0H96A96 93 0 0 0 0 93V93A96 93 0 0 0 96 186H114A96 93 0 0 0 205.2133 122H162.7616A57 56 0 0 1 114 149H96A57 56 0 0 1 39 93V93A57 56 0 0 1 96 37H114A57 56 0 0 1 162.7616 64Z' };
const COMPACT: Drawing = { w: 444, bar: [140, 164], link: 'M202.9421 58A96 93 0 0 0 114 0H96A96 93 0 0 0 0 93V93A96 93 0 0 0 96 186H114A96 93 0 0 0 202.9421 128H158.4956A57 56 0 0 1 114 149H96A57 56 0 0 1 39 93V93A57 56 0 0 1 96 37H114A57 56 0 0 1 158.4956 58Z' };
/** The letters « shi » and the stem of the p. */
const LETTERS = '<path d="M157.7 86.7 137.4 114.9C122.9 107.3 105.5 103.4 84.9 103.4 60.7 103.4 47.8 110.3 47.8 121.5 47.8 131.5 58.2 136.1 90.5 141.7 141.9 150.7 164.5 163.5 164.5 197.1 164.5 232 131.6 256 80 256 48.6 256 19 246.8 0 231.4L21.2 202C38.2 215.1 58.9 221.7 82.4 221.7 109.9 221.7 125.1 214.4 125.1 201.5 125.1 191.2 116 186.4 79.9 179.4 29.7 169.8 8.6 156.4 8.6 125.8 8.6 91.8 39.9 70 86.3 70 115.3 70 140.6 76.6 157.7 86.7Z"/><path d="M188 19L201.68 0H227V98C240.5 80 261.5 70 287 70 332 70 359 99.5 359 146V252H320V151C320 122.6 303.4 106.5 276.2 106.5 247 106.5 227 126.2 227 155.2V252H188Z"/><rect x="389" y="0" width="42" height="49" rx="21"/><path d="M390.5 74H429.5V252H390.5Z"/><path d="M461 74H500V296L486.32 315H461Z"/>';
const duo = ({ link, w, bar }: Drawing) =>
  `<path d="${link}"/><g class="duo-link"><path transform="translate(${w} 0) scale(-1 1)" d="${link}"/></g><rect class="duo-bar" x="${bar[0]}" y="76" width="${bar[1]}" height="34" rx="17"/>`;

/** The symbol for a rendered width in CSS px: compact under 40. */
export const symbol = (width: number) => { const d = width < 40 ? COMPACT : STANDARD; return { viewBox: `0 0 ${d.w} 186`, inner: duo(d) }; };
/** The wordmark for a rendered width in CSS px: compact under 120 (never under 64). */
export const wordmark = (width: number) => { const d = width < 120 ? COMPACT : STANDARD; return { viewBox: `0 0 ${d.w + 461} 315`, inner: `${LETTERS}<g transform="translate(461 70)">${duo(d)}</g>` }; };
export const WORDMARK_RATIO = 903 / 315;
export const SYMBOL_RATIO = 442 / 186;

/** The tab icon, drawn for a 16 × 16 grid (Shipo-Favicon.svg). */
const TAB = 'M6.84 6.25C6.28 5.17 5.21 4.5 3.58 4.5 1.46 4.5 0 5.85 0 8s1.46 3.5 3.58 3.5c1.63 0 2.7-.67 3.26-1.75h-2C4.5 10 4.05 10.1 3.58 10.1 2.27 10.1 1.5 9.34 1.5 8s.77-2.1 2.08-2.1c.47 0 .92.1 1.26.35Z';
export const tabMark = `<path d="${TAB}"/><path transform="translate(16 0) scale(-1 1)" d="${TAB}"/><rect x="4.75" y="7.25" width="6.5" height="1.5" rx=".75"/>`;

/** One step of an endless vertical chain made of the same links, in a 186 × 232 box: a pattern repeats it. */
const HALF = 'M205.2133 64A96 93 0 0 0 114 0H96A96 93 0 0 0 4.7867 64H47.2384A57 56 0 0 1 96 37H114A57 56 0 0 1 162.7616 64Z';
export const chainStep = `<g transform="translate(186 0) rotate(90)">${[0, -232].map((x) => `<g transform="translate(${x} 0)"><path d="${HALF}"/><path transform="translate(0 186) scale(1 -1)" d="${HALF}"/><rect x="142" y="76" width="158" height="34" rx="17"/></g>`).join('')}</g>`;
