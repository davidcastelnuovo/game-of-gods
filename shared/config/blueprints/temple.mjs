/**
 * Doric temple: three marble-and-limestone steps, a peristyle of 6 × 8 fluted columns,
 * a cella with the god's statue, a frieze and a tiled roof with marble pediments.
 * Symbol A is the god's accent (statue base and acroteria), swapped per god.
 */
export const temple = {
  id: 'temple',
  name: 'מקדש יווני',
  parts: [
    // crepidoma: two limestone steps and the marble stylobate
    { box: [0, 0, 0, 14, 0, 18], fill: 'L' },
    { box: [1, 1, 1, 13, 1, 17], fill: 'L' },
    { box: [2, 2, 2, 12, 2, 16], fill: 'M' },
    { box: [5, 2, 6, 9, 2, 13], fill: 'm' },
    // peristyle
    { posts: [[2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2],
              [2, 16], [4, 16], [6, 16], [8, 16], [10, 16], [12, 16],
              [2, 4], [2, 6], [2, 8], [2, 10], [2, 12], [2, 14],
              [12, 4], [12, 6], [12, 8], [12, 10], [12, 12], [12, 14]], y: [3, 6], fill: 'C' },
    { posts: [[2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2],
              [2, 16], [4, 16], [6, 16], [8, 16], [10, 16], [12, 16],
              [2, 4], [2, 6], [2, 8], [2, 10], [2, 12], [2, 14],
              [12, 4], [12, 6], [12, 8], [12, 10], [12, 12], [12, 14]], y: [7, 7], fill: 'I' },
    // cella with a wide doorway and two columns in the porch
    { walls: [4, 3, 5, 10, 7, 14], fill: 'L' },
    { box: [6, 3, 5, 8, 5, 5], fill: '_' },
    { posts: [[5, 3], [9, 3]], y: [3, 6], fill: 'C' },
    { posts: [[5, 3], [9, 3]], y: [7, 7], fill: 'I' },
    // statue of the god on its base
    { posts: [[7, 12]], y: [3, 3], fill: 'A' },
    { posts: [[7, 12]], y: [4, 6], fill: 'Z' },
    // architrave and frieze
    { box: [2, 8, 2, 12, 8, 16], fill: 'M' },
    { box: [2, 9, 2, 12, 9, 16], fill: 'M' },
    { walls: [2, 9, 2, 12, 9, 16], fill: 'F' },
    // roof, marble pediments, accent acroteria at the ridge ends
    { roof: [2, 12, 2, 16, 10], fill: 'T', gable: 'M' },
    { posts: [[7, 2], [7, 16]], y: [16, 16], fill: 'A' },
  ],
};
