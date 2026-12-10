/**
 * Boats, bow at row 0. The bottom layer is the hull at sea level, so it sits in the water.
 */

/** Double-ended wooden kaiki with a small lateen sail. */
export const kaiki = {
  id: 'kaiki',
  name: 'קאיקי',
  parts: [
    { box: [0, 0, 1, 2, 0, 4], fill: 'H' },
    { posts: [[1, 0], [1, 5]], y: [0, 1], fill: 'H' },
    { walls: [0, 1, 1, 2, 1, 4], fill: 'H' },
    { box: [1, 1, 2, 1, 1, 3], fill: 'w' },
    { posts: [[1, 2]], y: [2, 4], fill: 'w' },
    { box: [1, 3, 3, 1, 4, 3], fill: 'K' },
    { posts: [[1, 1]], y: [3, 3], fill: 'K' },
  ],
};

/** Fishing kaiki with a wheelhouse and nets aft. */
export const kaiki_motor = {
  id: 'kaiki_motor',
  name: 'קאיקי דייגים',
  parts: [
    { box: [0, 0, 1, 2, 0, 5], fill: 'H' },
    { posts: [[1, 0], [1, 6]], y: [0, 1], fill: 'H' },
    { walls: [0, 1, 1, 2, 1, 5], fill: 'H' },
    { box: [1, 1, 2, 1, 1, 4], fill: 'w' },
    { posts: [[1, 2]], y: [2, 2], fill: 'W' },
    { posts: [[1, 2]], y: [3, 3], fill: 'G' },
    { posts: [[1, 2]], y: [4, 4], fill: 'B' },
    { posts: [[1, 4]], y: [2, 2], fill: 'e' },
  ],
};

/** Sailing yacht: white hull, teak deck, low cabin, tall mast with main and jib. */
export const yacht_sail = {
  id: 'yacht_sail',
  name: 'יאכטת מפרש',
  parts: [
    { box: [0, 0, 2, 2, 0, 9], fill: 'Y' },
    { box: [1, 0, 0, 1, 0, 1], fill: 'Y' },
    { walls: [0, 1, 2, 2, 1, 9], fill: 'Y' },
    { box: [1, 1, 1, 1, 1, 8], fill: 'w' },
    { posts: [[1, 0]], y: [1, 1], fill: 'Y' },
    { box: [1, 2, 5, 1, 2, 6], fill: 'g' },
    { posts: [[1, 3]], y: [2, 11], fill: 'w' },
    { box: [1, 3, 4, 1, 10, 4], fill: 'K' },
    { box: [1, 3, 5, 1, 8, 5], fill: 'K' },
    { box: [1, 3, 6, 1, 6, 6], fill: 'K' },
    { box: [1, 3, 7, 1, 4, 7], fill: 'K' },
    { box: [1, 3, 2, 1, 8, 2], fill: 'K' },
    { box: [1, 3, 1, 1, 5, 1], fill: 'K' },
  ],
};

/** Motor yacht: wide hull, glass saloon, flybridge with radar mast, swim platform aft. */
export const yacht_motor = {
  id: 'yacht_motor',
  name: 'יאכטה מנועית',
  parts: [
    { box: [0, 0, 2, 4, 0, 11], fill: 'Y' },
    { box: [1, 0, 1, 3, 0, 1], fill: 'Y' },
    { posts: [[2, 0]], y: [0, 1], fill: 'Y' },
    { walls: [0, 1, 1, 4, 1, 10], fill: 'Y' },
    { box: [1, 1, 2, 3, 1, 9], fill: 'w' },
    { box: [1, 1, 11, 3, 1, 11], fill: 'w' },
    // saloon
    { box: [1, 2, 4, 3, 2, 8], fill: 'W' },
    { box: [1, 2, 4, 3, 2, 4], fill: 'g' },
    { posts: [[1, 5], [1, 6], [3, 5], [3, 6]], y: [2, 2], fill: 'g' },
    // flybridge
    { box: [1, 3, 5, 3, 3, 8], fill: 'W' },
    { box: [1, 3, 5, 3, 3, 5], fill: 'g' },
    { posts: [[2, 7]], y: [4, 4], fill: 'W' },
    { posts: [[2, 7]], y: [5, 5], fill: 'Z' },
  ],
};
