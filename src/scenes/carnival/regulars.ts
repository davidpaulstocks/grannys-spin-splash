/** The regulars: painted characters that turn up in every world, each with an idle picture and a flung one (CORE_VERB 4.5.11). */

/** Their ids; pictures are public/sprites/visitors/<id>.webp and <id>_flung.webp, fetched by the carnival only. */
export const REGULAR_IDS = [
  'dust_bunny',
  'plug_imp',
  'mime_pigeon',
  'mop',
  'tumble_dryer',
  'penny_pincher',
  'sock_puppet',
  'rubber_chicken',
  'chatter_teeth',
  'balloon_dog',
  'jelly',
  'tea_cosy_ghost',
  'magpie_bandit',
  'hairdryer_hornet',
  'sponge_knight',
  'grump',
  'moth_squad',
  'piggy_zeppelin',
  'long_johns',
  'wig',
  'string_vest',
  'tea_tray_saucer',
  'ball_of_wool',
  'peg_crab',
  'crab_king',
  'bandit_teddy',
  'grumpy_pot',
] as const;
export type RegularId = (typeof REGULAR_IDS)[number];

export const regularKey = (id: string): string => `carn_reg_${id}`;
export const regularFlungKey = (id: string): string => `carn_reg_${id}_flung`;
export const regularPath = (id: string): string => `sprites/visitors/${id}.webp`;
export const regularFlungPath = (id: string): string => `sprites/visitors/${id}_flung.webp`;

/** A boss's staggered, aggrieved picture, shown while a hit lands and when it is nearly beaten. */
export const bossHurtKey = (id: string): string => `carn_boss_${id}_hurt`;
export const bossHurtPath = (id: string): string => `sprites/visitors/${id}_hurt.webp`;
