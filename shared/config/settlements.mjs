/**
 * How each kind of settlement is built: which house blueprints (with weights), which
 * church, how many piers and which boats moor in its harbour. `grade` (0..1) is how much
 * the site's slopes are evened out before building. Blueprint ids are from
 * shared/config/blueprints/.
 */
export const SETTLEMENT_STYLES = {
  port: {
    grade: 0.8,
    density: 1.0,
    houses: { house_shutters: 3, house_small: 2, house_two_storey: 3, house_tiled: 1, house_courtyard: 2 },
    church: 'church_dome',
    harbor: { piers: 2, length: [7, 10], ferryPier: 16, boats: { kaiki: 2, kaiki_motor: 3, yacht_motor: 1 } },
  },
  fishing: {
    grade: 0.8,
    density: 0.9,
    houses: { house_small: 3, house_shutters: 3, house_two_storey: 2, house_tiled: 1, house_courtyard: 1 },
    church: 'church_dome',
    harbor: { piers: 3, length: [7, 10], boats: { kaiki: 3, kaiki_motor: 3, yacht_sail: 1 } },
  },
  mountain: {
    grade: 0.8,
    density: 1.2,
    houses: { house_small: 3, house_shutters: 2, house_two_storey: 3, house_courtyard: 1 },
    church: 'church_dome',
  },
  village: {
    grade: 0.7,
    density: 0.8,
    houses: { house_small: 3, house_shutters: 3, house_tiled: 2, house_courtyard: 2 },
    church: 'chapel',
  },
  marina: {
    grade: 0.8,
    density: 0.6,
    houses: { house_shutters: 3, house_small: 2, house_courtyard: 2, house_tiled: 1 },
    church: 'chapel',
    harbor: { piers: 4, length: [13, 17], boats: { yacht_sail: 3, yacht_motor: 3, kaiki: 1 } },
  },
};
