/**
 * Buildings of Mount Olympus (shared/config/olympus.mjs places them).
 * Same drawing rules as every blueprint: front faces north (-z), symbols from legend.mjs,
 * A = the god's accent block (swapped per god, see shared/config/god-accents.mjs).
 */

/** Column positions: every `step` blocks from a to b along one axis, at a fixed other coordinate. */
const row = (a, b, step, at, alongX = true) =>
  Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => (alongX ? [a + i * step, at] : [at, a + i * step]));

/** Columns with their capitals on top. */
const colonnade = (posts, [y0, y1]) => [
  { posts, y: [y0, y1], fill: 'C' },
  { posts, y: [y1 + 1, y1 + 1], fill: 'I' },
];

/** Zeus' throne hall: octastyle Doric temple with a gold-and-marble Zeus on his throne. */
const templePeristyle = [
  ...row(2, 16, 2, 2), ...row(2, 16, 2, 24),          // 8 columns front and back
  ...row(4, 22, 2, 2, false), ...row(4, 22, 2, 16, false),  // 10 down each side
];
export const grand_temple = {
  id: 'grand_temple',
  name: 'היכל זאוס',
  parts: [
    // crepidoma: two limestone steps and the marble stylobate
    { box: [0, 0, 0, 18, 0, 26], fill: 'L' },
    { box: [1, 1, 1, 17, 1, 25], fill: 'L' },
    { box: [2, 2, 2, 16, 2, 24], fill: 'M' },
    { box: [6, 2, 7, 12, 2, 19], fill: 'm' },
    ...colonnade(templePeristyle, [3, 9]),
    // cella with a tall doorway and a four-column porch
    { walls: [5, 3, 6, 13, 10, 20], fill: 'M' },
    { box: [8, 3, 6, 10, 7, 6], fill: '_' },
    ...colonnade(row(6, 12, 2, 4), [3, 9]),
    // Zeus enthroned: gold base and throne, marble body
    { box: [7, 3, 16, 11, 3, 19], fill: 'A' },
    { box: [8, 4, 18, 10, 7, 19], fill: 'A' },
    { box: [8, 4, 17, 10, 7, 17], fill: 'M' },
    { posts: [[9, 17]], y: [8, 9], fill: 'M' },
    { posts: [[9, 17]], y: [10, 10], fill: 'A' },
    // architrave and meander frieze
    { box: [2, 11, 2, 16, 11, 24], fill: 'M' },
    { box: [2, 12, 2, 16, 12, 24], fill: 'M' },
    { walls: [2, 12, 2, 16, 12, 24], fill: 'F' },
    // tiled roof, marble pediments, gold acroteria
    { roof: [2, 16, 2, 24, 13], fill: 'T', gable: 'M' },
    { posts: [[9, 2], [9, 24]], y: [21, 21], fill: 'A' },
    { posts: [[2, 2], [16, 2], [2, 24], [16, 24]], y: [14, 14], fill: 'A' },
  ],
};

/** A god's palace on the ring: a small prostyle temple in marble, dressed in the god's accent. */
export const god_palace = {
  id: 'god_palace',
  name: 'ארמון אל',
  parts: [
    { box: [0, 0, 0, 8, 0, 10], fill: 'L' },
    { box: [1, 1, 1, 7, 1, 9], fill: 'M' },
    { box: [2, 1, 4, 6, 1, 8], fill: 'm' },
    ...colonnade(row(1, 7, 2, 1), [2, 5]),
    { walls: [1, 2, 3, 7, 6, 9], fill: 'M' },
    { box: [3, 2, 3, 5, 4, 3], fill: '_' },
    { posts: [[1, 6], [7, 6]], y: [4, 4], fill: '_' },      // side windows
    // the god's emblem: accent pedestals by the steps, a bronze idol inside
    { posts: [[0, 0], [8, 0]], y: [1, 2], fill: 'A' },
    { posts: [[4, 8]], y: [2, 2], fill: 'A' },
    { posts: [[4, 8]], y: [3, 4], fill: 'Z' },
    { box: [1, 7, 1, 7, 7, 9], fill: 'M' },
    { walls: [1, 7, 1, 7, 7, 9], fill: 'F' },
    { roof: [1, 7, 1, 9, 8], fill: 'T', gable: 'M' },
    { posts: [[4, 1], [4, 9]], y: [12, 12], fill: 'A' },
  ],
};

/** Stoa: a long colonnade with a back wall, where the city meets (front = colonnade). */
export const stoa = {
  id: 'stoa',
  name: 'סטואה',
  parts: [
    { box: [0, 0, 0, 14, 0, 6], fill: 'L' },
    { box: [1, 0, 1, 13, 0, 5], fill: 'm' },
    ...colonnade(row(1, 13, 2, 1), [1, 4]),
    { posts: row(3, 11, 4, 3), y: [1, 5], fill: 'C' },
    { box: [0, 1, 6, 14, 5, 6], fill: 'L' },
    { box: [0, 1, 1, 0, 5, 6], fill: 'L' },
    { box: [14, 1, 1, 14, 5, 6], fill: 'L' },
    { box: [0, 6, 0, 14, 6, 6], fill: 'M' },
    { box: [0, 6, 0, 14, 6, 0], fill: 'F' },
    // shallow roof with its ridge along the colonnade
    { box: [0, 7, 1, 14, 7, 5], fill: 'T' },
    { box: [0, 8, 2, 14, 8, 4], fill: 'T' },
    { box: [0, 9, 3, 14, 9, 3], fill: 'T' },
  ],
};

/** Courtyard house: plastered walls on a stone course, columns round an open atrium. */
export const ancient_house = {
  id: 'ancient_house',
  name: 'בית עתיק עם אטריום',
  parts: [
    { walls: [0, 0, 0, 6, 3, 8], fill: 'W' },
    { walls: [0, 0, 0, 6, 0, 8], fill: 'L' },
    { box: [1, 0, 1, 5, 0, 7], fill: 'f' },
    { box: [3, 0, 0, 3, 2, 0], fill: '_' },
    { posts: [[0, 4], [6, 4], [2, 8], [4, 8]], y: [2, 2], fill: '_' },
    { posts: [[2, 3], [4, 3], [2, 5], [4, 5]], y: [1, 3], fill: 'C' },
    { walls: [0, 4, 0, 6, 4, 8], fill: 'T' },
    { walls: [1, 4, 1, 5, 4, 7], fill: 'T' },
    { walls: [1, 5, 1, 5, 5, 7], fill: 't' },
  ],
};

/** Two-storey town house in ochre plaster with a gable of barrel tiles. */
export const ancient_house_tall = {
  id: 'ancient_house_tall',
  name: 'בית עירוני עתיק',
  parts: [
    { walls: [0, 0, 0, 5, 5, 6], fill: 'O' },
    { walls: [0, 0, 0, 5, 0, 6], fill: 'L' },
    { box: [1, 3, 1, 4, 3, 5], fill: 'w' },
    { box: [2, 0, 0, 3, 2, 0], fill: '_' },
    { box: [2, 3, 0, 3, 3, 0], fill: 'w' },
    { posts: [[1, 0], [4, 0]], y: [4, 4], fill: '_' },
    { posts: [[0, 3], [5, 3]], y: [1, 1], fill: '_' },
    { roof: [0, 5, 0, 6, 6], fill: 'T', gable: 'O' },
  ],
};

/** Marble fountain with a gold finial. */
export const fountain = {
  id: 'fountain',
  name: 'מזרקה',
  legend: { V: 'water' },
  parts: [
    { box: [0, 0, 0, 4, 0, 4], fill: 'M' },
    { walls: [0, 1, 0, 4, 1, 4], fill: 'M' },
    { box: [1, 1, 1, 3, 1, 3], fill: 'V' },
    { posts: [[2, 2]], y: [1, 3], fill: 'C' },
    { posts: [[2, 2]], y: [4, 4], fill: 'A' },
  ],
};

/** Gold statue on a marble plinth. */
export const statue = {
  id: 'statue',
  name: 'פסל זהב',
  parts: [
    { box: [0, 0, 0, 2, 0, 2], fill: 'M' },
    { posts: [[1, 1]], y: [1, 1], fill: 'L' },
    { posts: [[1, 1]], y: [2, 4], fill: 'A' },
    { box: [0, 3, 1, 2, 3, 1], fill: 'A' },
  ],
};

/** Propylaea: the monumental gate at the head of the avenue, opening onto the clouds. Passage 5 wide. */
export const propylaea = {
  id: 'propylaea',
  name: 'שער האולימפוס',
  parts: [
    { box: [0, 0, 0, 10, 0, 4], fill: 'M' },
    ...colonnade([[0, 0], [2, 0], [8, 0], [10, 0], [0, 4], [2, 4], [8, 4], [10, 4]], [1, 6]),
    { box: [0, 1, 1, 1, 6, 3], fill: 'M' },
    { box: [9, 1, 1, 10, 6, 3], fill: 'M' },
    { box: [0, 8, 0, 10, 8, 4], fill: 'M' },
    { box: [0, 8, 0, 10, 8, 0], fill: 'F' },
    { box: [0, 8, 4, 10, 8, 4], fill: 'F' },
    { roof: [0, 10, 0, 4, 9], fill: 'T', gable: 'M' },
    { posts: [[5, 0], [5, 4]], y: [15, 15], fill: 'A' },
  ],
};
