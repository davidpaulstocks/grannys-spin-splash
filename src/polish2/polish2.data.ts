/** The switches of the second polish pass (docs/POLISH2_2026-12-30.md): each false puts one thing back as it was. `?polish2=0` (where test links work) switches all of them off, `?polish2=-gold,-wall` the ones named. */

export const POLISH2 = {
  /** The theatre curtain over a change of world, and the next world's models fetched ahead. */
  curtain: true,
  /** A big surprise in a gang member's picture wears that member's skeleton. */
  surprises: true,
  /** The Stadium's football is a football when no 3D stands in for it. */
  football: true,
  /** The Workshop's back wall runs on past the view's edge. */
  wall: true,
  /** Loot keeps its gold under coloured light. */
  gold: true,
} as const;

export type Polish2 = keyof typeof POLISH2;
export const POLISH2_PARAM = 'polish2';
