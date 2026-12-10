/** Cycladic windmill: white tower, wooden cap, four cloth sails at the front (row 0). */
export const windmill = {
  id: 'windmill',
  name: 'טחנת רוח',
  parts: [
    { box: [2, 0, 1, 4, 5, 3], fill: 'W' },
    { posts: [[3, 1]], y: [0, 1], fill: 'D' },
    { posts: [[3, 2], [2, 2], [4, 2], [3, 1], [3, 3]], y: [6, 6], fill: 'w' },
    { posts: [[3, 2]], y: [7, 7], fill: 'w' },
    // hub and arms in the plane in front of the tower
    { box: [0, 5, 0, 6, 5, 0], fill: 'w' },
    { box: [3, 2, 0, 3, 8, 0], fill: 'w' },
    // cloth beside each arm, turning the same way
    { box: [4, 6, 0, 6, 6, 0], fill: 'K' },
    { box: [0, 4, 0, 2, 4, 0], fill: 'K' },
    { box: [2, 6, 0, 2, 8, 0], fill: 'K' },
    { box: [4, 2, 0, 4, 4, 0], fill: 'K' },
  ],
};
