/**
 * Greek-island palette: the single source of every colour in media/visuals.
 * Change a value here and every texture, the sky, the sea and the boat follow.
 * Ramps run from the most common tone to the rarest accent.
 */

export const RAMPS = {
  whitewash:     [0xF6F3EC, 0xEEE9E0, 0xE2DCD0, 0xD2CABB, 0xBFB6A5],
  aegeanBlue:    [0x1E5FA6, 0x18528F, 0x2B6FBA, 0x113F73, 0x3C82CC],
  stone:         [0xA9A193, 0x958D80, 0xBCB4A6, 0x7F786D, 0x6A645B],
  mortar:        [0xD8D0C0, 0xC8BFAE, 0xE6DFD2],
  terracotta:    [0xC6714A, 0xB2623E, 0xD58660, 0x9A5233, 0xE39C75],
  marble:        [0xEDE7DC, 0xE2DBCE, 0xF5F1EA, 0xD3CABB, 0xC2B8A7],
  marbleVein:    [0xA59C8E, 0x8F8678],
  volcanic:      [0x3E3836, 0x332E2C, 0x4A4441, 0x272322, 0x5A5350],
  sand:          [0xEAD6A6, 0xDEC690, 0xF3E4BF, 0xD0B57C, 0xC4A66B],
  dryGrass:      [0x66733A, 0x586532, 0x767C44, 0x4B572B, 0x8C8550],
  earth:         [0x9B7A55, 0x8A6B49, 0xAD8C63, 0x77593B, 0x66492F],
  olive:         [0x66773F, 0x556535, 0x7C8B55, 0x45532B, 0x93A06B],
  wood:          [0x8C6D4E, 0x7B5E42, 0x9E7F5E, 0x684E36, 0xB0926F],
  bougainvillea: [0xD42A6F, 0xBA1E5E, 0xEA4D8A, 0x9C164C, 0xF57BAA],
  leafDark:      [0x4E6B2C, 0x3F5A22, 0x5F7D36],
  glass:         [0x9FD6EA, 0x7FC3DD, 0xC5E8F4],
  // ── building materials ──
  limestone:     [0xD9C9A3, 0xCDBB93, 0xE4D6B4, 0xBFAC83, 0xB09C74],
  ochre:         [0xE2B36A, 0xD6A45B, 0xEBC27F, 0xC79450, 0xB88444],
  shutterGreen:  [0x3F7A4E, 0x356A43, 0x4B8A5B, 0x2A5636, 0x5C9C6B],
  slate:         [0x7C7A74, 0x6E6C67, 0x8A8780, 0x5F5D58, 0x9A968E],
  pebbleDark:    [0x3A3634, 0x2E2B29, 0x45403D],
  bronze:        [0x9A7440, 0x86643A, 0xB08850, 0x6A4C28, 0xC49A5E],
  patina:        [0x5FA08A, 0x4C8A76, 0x74B29C],
  driftwood:     [0x9A948A, 0x8A847A, 0xA8A298, 0x77716A, 0xB4AEA3],
  sailcloth:     [0xF2E8D2, 0xE8DCC2, 0xF7F0E0, 0xDCCFB2],
  meander:       [0x9A5233, 0x84452A],
  yachtNavy:     [0x1B2A4A, 0x15223D, 0x24365C],
  gold:          [0xE8BE4A, 0xD4A73A, 0xF4D877, 0xB8892A, 0xFFE9A0],
  cloudBlock:    [0xFFFFFF, 0xF4F7FA, 0xE9EEF4, 0xD9E1EA],
  // Iris' rainbow, top band to bottom
  rainbow:       [0xE8504A, 0xF29A3A, 0xF6D64A, 0x6CC25A, 0x3E9BD8, 0x6A5AC8, 0xA45AC0],
};

export const SEA = {
  deep:     0x08335E,
  mid:      0x0F5C96,
  shallow:  0x2AA2C2,
  turquoise:0x46C3CF,
  foam:     0xEAF7F8,
  sparkle:  0xFFFFF4,
};

/** Sky keyframes for the day cycle. `t` is the sun height (-1 night … 1 noon). */
export const SKY_KEYS = [
  { t: -1.00, zenith: 0x040A1C, horizon: 0x131E3C, sun: 0x8090C0, light: 0.10, ambient: 0.18 },
  { t: -0.10, zenith: 0x0E1838, horizon: 0x3A3A60, sun: 0xC06850, light: 0.20, ambient: 0.25 },
  { t:  0.05, zenith: 0x37589A, horizon: 0xF5A26A, sun: 0xFF9A4D, light: 0.80, ambient: 0.40 },
  { t:  0.30, zenith: 0x2F78CF, horizon: 0xBCDDF0, sun: 0xFFF0D0, light: 1.90, ambient: 0.55 },
  { t:  1.00, zenith: 0x2468C4, horizon: 0xB4DCF2, sun: 0xFFF8E8, light: 2.20, ambient: 0.60 },
];

export const SUN = {
  core:  0xFFFBEA,
  rim:   0xFFE7A8,
  glow:  0xFFD27A,
};

export const CLOUD = {
  light:  0xFFFFFF,
  mid:    0xEEF2F6,
  shadow: 0xC9D3DE,
};

export const BOAT = {
  hull:      0xF4F1EA,
  stripeTop: 0x1E5FA6,
  stripeMid: 0xD8B23A,
  stripeLow: 0xB8352E,
  deck:      0x9E7F5E,
  mast:      0x7B5E42,
  sail:      0xF2E8D2,
  rope:      0xC8B48A,
  eye:       0x113F73,
};
