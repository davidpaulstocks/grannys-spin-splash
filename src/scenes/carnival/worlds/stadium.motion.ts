/** How each of the Football Stadium's gang is in the world (`grounded/grounded.data.ts`; the same as its `motion` in `stadium.gang.ts`). */

export const STADIUM_MOTION = {
  gang_st_ball: 'ground',
  gang_st_fox: 'ground',
  gang_st_scarf: 'fly',
  gang_st_flag: 'mixed',
  gang_st_boot: 'ground',
  gang_st_tout: 'ground',
  gang_st_whistle: 'fly',
  gang_st_drum: 'ground',
  gang_st_keeper: 'ground',
  gang_st_hand: 'hover',
} as const;

/** Those with their faces on one flat side: they shuffle along facing the camera, like the crab, so the face is always seen. */
export const STADIUM_SIDEWAYS: readonly string[] = [
  'gang_st_flag',
  'gang_st_whistle',
  'gang_st_drum',
  'gang_st_keeper',
  'gang_st_hand',
  'gang_st_scarf',
];
