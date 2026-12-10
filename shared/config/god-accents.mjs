/**
 * Each god's accent block: the statue base and acroteria of a temple built for that god
 * (blueprint symbol A). Used by the in-game temple tool and by the palaces on Olympus.
 */
export const GOD_ACCENTS = {
  zeus: 'gold', hermes: 'diamond', apollo: 'gold', athena: 'bronze',
  aphrodite: 'bougainvillea', poseidon: 'diamond', hephaestus: 'bronze',
  ares: 'brick', artemis: 'leaves', demeter: 'leaves',
  dionysus: 'brick', hades: 'stone',
};

/** Blueprint swap that dresses a temple or palace in a god's accent. */
export const godSwap = (god) => ({ A: GOD_ACCENTS[god] || 'gold' });
