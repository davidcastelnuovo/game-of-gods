/**
 * Cycladic houses: lime-washed cubes, blue doors, windows framed by blue shutters,
 * flat roofs (a few with barrel tiles). Front (row 0) faces the street.
 */

export const house_small = {
  id: 'house_small',
  name: 'בית קטן',
  layers: [
    ['WWDWW', 'W...W', 'W...W', 'W...W', 'WWWWW'],
    ['WWDWW', 'S...S', 'G...G', 'S...S', 'WSGSW'],
    ['WWWWW', 'W...W', 'W...W', 'W...W', 'WWWWW'],
    ['WWWWW', 'WWWWW', 'WWWWW', 'WWWWW', 'WWWWW'],
    ['W...W', '.....', '.....', '.....', 'W...W'],
  ],
};

export const house_shutters = {
  id: 'house_shutters',
  name: 'בית עם תריסים כחולים',
  layers: [
    ['WWWWDWW', 'W.....W', 'W.....W', 'W.....W', 'WWWWWWW'],
    ['WSGSDWW', 'S.....S', 'G.....G', 'S.....S', 'WWSGSWW'],
    ['WWWWWWW', 'W.....W', 'W.....W', 'W.....W', 'WWWWWWW'],
    ['WWWWWWW', 'WWWWWWW', 'WWWWWWW', 'WWWWWWW', 'WWWWWWW'],
    ['WWWWWWW', 'W.....W', 'W.....W', 'W.....W', 'WWWWWWW'],
  ],
};

/** Two storeys, the upper one set back behind a roof terrace. */
export const house_two_storey = {
  id: 'house_two_storey',
  name: 'בית דו-קומתי עם מרפסת',
  layers: [
    ['WWWWDW', 'W....W', 'W....W', 'W....W', 'W....W', 'WWWWWW'],
    ['WSGSDW', 'W....W', 'S....S', 'G....G', 'S....S', 'WWSGSW'],
    ['WWWWWW', 'W....W', 'W....W', 'W....W', 'W....W', 'WWWWWW'],
    ['WWWWWW', 'WWWWWW', 'WWWWWW', 'WWWWWW', 'WWWWWW', 'WWWWWW'],
    ['WWWWWW', 'W....W', 'WWWWDW', 'W....W', 'W....W', 'WWWWWW'],
    ['......', '......', 'WSGSDW', 'W....W', 'W....W', 'WSGSWW'],
    ['......', '......', 'WWWWWW', 'W....W', 'W....W', 'WWWWWW'],
    ['......', '......', 'WWWWWW', 'WWWWWW', 'WWWWWW', 'WWWWWW'],
  ],
};

/** Barrel-tiled gable roof, the older island style. */
export const house_tiled = {
  id: 'house_tiled',
  name: 'בית עם גג רעפים',
  layers: [
    ['WWWWDW', 'W....W', 'W....W', 'W....W', 'WWWWWW'],
    ['WSGSDW', 'S....S', 'G....G', 'S....S', 'WWSGSW'],
    ['WWWWWW', 'W....W', 'W....W', 'W....W', 'WWWWWW'],
    ['TTTTTT', 'WWWWWW', 'WWWWWW', 'WWWWWW', 'TTTTTT'],
    ['......', 'TTTTTT', 'WWWWWW', 'TTTTTT', '......'],
    ['......', '......', 'TTTTTT', '......', '......'],
  ],
};

/** L-shaped house around a courtyard with a vine pergola and bougainvillea. */
export const house_courtyard = {
  id: 'house_courtyard',
  name: 'בית עם חצר',
  layers: [
    ['WWWWWDWW', 'W.W.w.wW', 'W.D....W', 'W.W....W', 'WWWDWWWW', 'W......W', 'WWWWWWWW'],
    ['WGW.....', 'W.W.w.w.', 'W.D.....', 'W.W....P', 'WWWDSGSW', 'G......G', 'WWSGSWWW'],
    ['WWW.....', 'W.W.w.w.', 'W.W.....', 'W.W....P', 'WWWWWWWW', 'W......W', 'WWWWWWWW'],
    ['WWW.....', 'WWWeeee.', 'WWWeeee.', 'WWWeeee.', 'WWWWWWWW', 'WWWWWWWW', 'WWWWWWWW'],
  ],
};
