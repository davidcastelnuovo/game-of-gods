/** Churches: the blue-domed island church and the small hilltop chapel. Door faces front. */

/** Cross-in-square church with a windowed drum, blue dome and a bell gable over the door. */
export const church_dome = {
  id: 'church_dome',
  name: 'כנסייה עם כיפה כחולה',
  parts: [
    { walls: [0, 0, 0, 6, 2, 8], fill: 'W' },
    { posts: [[3, 0]], y: [0, 1], fill: 'D' },
    { posts: [[3, 0], [3, 8]], y: [2, 2], fill: 'G' },
    { posts: [[0, 3], [0, 5], [6, 3], [6, 5]], y: [1, 1], fill: 'G' },
    { box: [0, 3, 0, 6, 3, 8], fill: 'W' },
    // drum with four windows
    { walls: [1, 4, 2, 5, 4, 6], fill: 'W' },
    { posts: [[3, 2], [3, 6], [1, 4], [5, 4]], y: [4, 4], fill: 'G' },
    // dome
    { box: [2, 5, 2, 4, 5, 6], fill: 'B' },
    { box: [1, 5, 3, 5, 5, 5], fill: 'B' },
    { box: [2, 6, 3, 4, 6, 5], fill: 'B' },
    { posts: [[3, 4]], y: [7, 7], fill: 'B' },
    { posts: [[3, 4]], y: [8, 8], fill: 'Z' },
    // bell gable over the entrance
    { posts: [[2, 0], [4, 0]], y: [4, 5], fill: 'W' },
    { box: [2, 6, 0, 4, 6, 0], fill: 'W' },
    { posts: [[3, 0]], y: [5, 5], fill: 'Z' },
    { posts: [[3, 0]], y: [7, 7], fill: 'W' },
  ],
};

/** Small chapel, the kind that sits alone on every Cycladic hill. */
export const chapel = {
  id: 'chapel',
  name: 'קפלה',
  parts: [
    { walls: [0, 0, 0, 4, 2, 5], fill: 'W' },
    { posts: [[2, 0]], y: [0, 1], fill: 'D' },
    { posts: [[0, 3], [4, 3]], y: [1, 1], fill: 'G' },
    { box: [0, 3, 0, 4, 3, 5], fill: 'W' },
    { box: [1, 4, 2, 3, 4, 4], fill: 'B' },
    { posts: [[2, 3]], y: [5, 5], fill: 'B' },
    { posts: [[2, 3]], y: [6, 6], fill: 'Z' },
    { posts: [[2, 0]], y: [4, 5], fill: 'W' },
  ],
};
