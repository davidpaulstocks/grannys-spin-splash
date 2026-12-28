/** Which launchers have a true 3D model (`public/r3d/models/<id>.glb`, built by `tools/r3d/build-models.mjs`), in ladder order. The list is written by `node tools/r3d/log-models.mjs`. */

export const MODEL_IDS = [
  'shark_soaker',
  'bubble_blitz',
  'squirter',
  'slime_slinger',
  'penguin_popper',
  'splashjr',
  'paper_plane_launcher',
  'hydro_blaster',
  'snowball_slinger',
  'popcorn_popper',
  'bowling_ball_blaster',
  'whistle_blaster',
  'coffee_cannon',
  'spin_cycle_soaker',
  'teddy_blaster',
  'stapler_squirter',
  'tea_kettle_torrent',
  'soaker3000',
  'windup_zapper',
  'cricket_bat_blaster',
  'goal_getter',
  'strike_popper',
  'mega_cannon',
  'castle_crasher',
  'triceratops_tank',
  'banana_blaster',
  'snake_blaster',
  'chicken_egg_blaster',
  'rocking_chair_flinger',
  'peacock_blaster',
  'coconut_cannon',
  'seal_splasher',
  'vine_whipper',
  'pineapple_blaster',
  'jellyfish_jet',
  'scarab_spinner',
  'giraffe_flinger',
  'ogre_spoon',
  'knights_lance',
] as const;

export type ModelId = (typeof MODEL_IDS)[number];

/** Relative, as every asset is: Poki and the play-test site both serve the game from a folder. */
export const modelPath = (id: ModelId): string => `r3d/models/${id}.glb`;
