/* The pictures in the pipeline on the first screen: what the shop sells, the banknotes it turns into and the
   box for what is set aside. Each is a stack of layers, so the canvas (lib/scene.ts) and the page
   (components/Picture.tsx) draw the same thing. */

/** A path and its colour, and how thick it is where it is a line. */
export type Layer = [path: string, colour: string, line?: number];
export type Art = { width: number; height: number; layers: Layer[] };

const PAPER = '#f6f3ea';
const good = (...layers: Layer[]): Art => ({ width: 32, height: 32, layers });

/** One for each of the CATEGORIES (lib/orders.ts), in the same order. */
export const GOODS: Art[] = [
  // a book
  good(
    ['M9 2h17a1 1 0 0 1 1 1v26a1 1 0 0 1-1 1H9a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z', '#4f9fb0'],
    ['M9 22.6h18v4.8H9a2.4 2.4 0 0 1 0-4.8z', PAPER],
    ['M9.6 25h16', '#b9c8c6', 0.9],
    ['M9.2 2h1.6v20.6H9.2z', '#357b8b'],
    ['M14.6 7h8.8a.8.8 0 0 1 .8.8v1.4a.8.8 0 0 1-.8.8h-8.8a.8.8 0 0 1-.8-.8V7.8a.8.8 0 0 1 .8-.8z', PAPER],
    ['M14.6 12.4H20a.8.8 0 0 1 .8.8v.8a.8.8 0 0 1-.8.8h-5.4a.8.8 0 0 1-.8-.8v-.8a.8.8 0 0 1 .8-.8z', PAPER],
  ),
  // a plant
  good(
    ['M15.6 19C8.6 18.6 4.4 14.4 3.6 6.6c7 .6 11.6 5 12 12.4z', '#5fae7c'],
    ['M16.4 19c7-.4 11.2-4.6 12-12.4-7 .6-11.6 5-12 12.4z', '#5fae7c'],
    ['M16 19c-4.6-5-4.8-11.4 0-17.4 4.8 6 4.6 12.4 0 17.4z', '#8fd19f'],
    ['M16 18.5V7.5', '#5fae7c', 1.1],
    ['M9.2 21.5h13.6l-1.3 7a2 2 0 0 1-2 1.6h-7a2 2 0 0 1-2-1.6z', '#c98658'],
    ['M8.4 18.2h15.2a1.2 1.2 0 0 1 1.2 1.2v1.8a1.2 1.2 0 0 1-1.2 1.2H8.4a1.2 1.2 0 0 1-1.2-1.2v-1.8a1.2 1.2 0 0 1 1.2-1.2z', '#e0a479'],
  ),
  // a cooking pot
  good(
    ['M2.7 15.4h26.6a1.3 1.3 0 0 1 1.3 1.3v.7a1.3 1.3 0 0 1-1.3 1.3H2.7a1.3 1.3 0 0 1-1.3-1.3v-.7a1.3 1.3 0 0 1 1.3-1.3z', '#6f8d96'],
    ['M5.5 13h21v11a5 5 0 0 1-5 5h-11a5 5 0 0 1-5-5z', '#c3d5d9'],
    ['M21.5 13h5v11a5 5 0 0 1-5 5H19a5 5 0 0 0 2.5-5z', '#9fb8be'],
    ['M9.2 17.6v6', '#ffffff', 1.8],
    ['M5.6 11.5C6 7.6 10.4 5.4 16 5.4s10 2.2 10.4 6.1z', '#dbe7ea'],
    ['M4.8 11h22.4a1.1 1.1 0 0 1 0 2.2H4.8a1.1 1.1 0 0 1 0-2.2z', '#6f8d96'],
    ['M14.6 2.4h2.8a1.2 1.2 0 0 1 1.2 1.2v1.9h-5.2V3.6a1.2 1.2 0 0 1 1.2-1.2z', '#6f8d96'],
  ),
  // a football
  good(
    ['M3.6 28.4C1.4 16.6 11.6 1.4 28.4 3.6 30.6 15.4 20.4 30.6 3.6 28.4z', '#a8643c'],
    ['M3.6 28.4C20.4 30.6 30.6 15.4 28.4 3.6 27.6 16 17 26.6 3.6 28.4z', '#8b4f2d'],
    ['M5.3 18.6 13.4 26.7M18.6 5.3 26.7 13.4', PAPER, 2.1],
    ['M12.2 19.8 19.8 12.2M12.3 16.7l3 3M14.5 14.5l3 3M16.7 12.3l3 3', PAPER, 1.5],
  ),
  // a rubber duck, which engineers also explain their bugs to
  good(
    ['M2.8 14.6c0 8.6 5 14.6 13.6 14.6 8 0 12.6-4.4 12.6-9.8 0-4.2-3.2-7.2-7.6-7.2-4 0-6 3.6-9.6 4.6-3.2.9-6.6.2-9-2.2z', '#f4cf5c'],
    ['M20.8 3.4a6.4 6.4 0 1 1 0 12.8 6.4 6.4 0 0 1 0-12.8z', '#f4cf5c'],
    ['M10.4 21c3.4 1.8 8 1.4 10.4-1.6.4 4.6-2.2 7.4-5.8 7.2-2.6-.2-4.4-2.4-4.6-5.6z', '#dcae35'],
    ['M26.2 8.2c2.2-.7 4.4-.2 5.2 1.3-.9 1.9-3.2 2.6-5.4 2z', '#ee8f3c'],
    ['M22.4 6.9a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z', '#0b2f37'],
  ),
];

const banknote = (paper: string, print: string, light: string): Art => ({
  width: 52,
  height: 28,
  layers: [
    ['M3 0h46a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z', paper],
    ['M7.5 3.2h37c0 2 1.4 3.4 3.4 3.4v14.8c-2 0-3.4 1.4-3.4 3.4h-37c0-2-1.4-3.4-3.4-3.4V6.6c2 0 3.4-1.4 3.4-3.4z', print, 1.1],
    ['M26 5.6a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8z', light],
    ['M10.6 14h3.2M38.2 14h3.2', print, 1.6],
    ['M28.9 10.9c-.5-1-1.6-1.5-2.9-1.5-1.7 0-3 .8-3 2.2 0 3.2 6.2 1.5 6.2 4.8 0 1.5-1.4 2.3-3.2 2.3-1.5 0-2.7-.6-3.2-1.8M26 7.7v12.6', print, 1.5],
  ],
});

/** Paper money: counted, just counted, and what should not have been counted. */
export const NOTES = {
  money: banknote('#a9dcc0', '#2c6e5c', '#cdeedb'),
  fresh: banknote('#f7c263', '#7d520c', '#fde2a8'),
  wrong: banknote('#ff9a87', '#8c2a1c', '#ffc6ba'),
};

const box = (...layers: Layer[]): Art => ({ width: 40, height: 30, layers });

/** The open box at the end of the line, in two halves: things fall in between them. */
export const BOX = {
  back: box(['M5 11.5 9 5h22l4 6.5z', '#7d3226'], ['M5 11.5 9 5 4.2 1.2.4 7.4zM35 11.5 31 5l4.8-3.8 3.8 6.2z', '#ffb5a6']),
  front: box(['M5 11.5h30V27a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z', '#ff9a87'], ['M17.5 11.5h5v7l-2.5-1.8-2.5 1.8z', '#ffd0c6']),
};

/** A picture as a background image, for a style. */
export const image = ({ width, height, layers }: Art) => {
  const paths = layers.map(([d, colour, line]) => (line ? `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${line}" stroke-linecap="round"/>` : `<path d="${d}" fill="${colour}"/>`));
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${paths.join('')}</svg>`)}")`;
};
