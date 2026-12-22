/**
 * The bigger and rarer regulars (sheets R2A to R3B): bandits and hornets from wave 3, the washing from
 * wave 2, the Grump and the Sponge Knight from wave 4, and the Piggy Zeppelin, who is never drawn from
 * the pool: the director sends him once a round as the sub-boss moment (`SUB_BOSS_MS`).
 */

import type { Row } from './targets.data';

import { regular } from './targetArt';

/** One row per type, same columns as the main table: id, art, kind, behaviour, size, hp, shield, speed, gold, minWave, weight, boss. */
export const BIGGER_ROWS: readonly Row[] = [
  ['magpie_bandit', regular('magpie_bandit'), 'thief', 'zigzag', 130, 1, 0, 520, 34, 3, 4, false],
  [
    'hairdryer_hornet',
    regular('hairdryer_hornet'),
    'baddie',
    'zigzag',
    100,
    1,
    0,
    460,
    22,
    3,
    4,
    false,
  ],
  [
    'sponge_knight',
    regular('sponge_knight'),
    'baddie',
    'straight',
    140,
    3,
    2,
    190,
    34,
    4,
    4,
    false,
  ],
  ['grump', regular('grump'), 'blocker', 'anchor', 190, 5, 0, 0, 40, 4, 3, false],
  ['moth_squad', regular('moth_squad'), 'plain', 'zigzag', 150, 1, 0, 300, 30, 3, 4, false],
  ['piggy_zeppelin', regular('piggy_zeppelin'), 'giant', 'sway', 330, 12, 0, 70, 240, 99, 0, false],
  ['long_johns', regular('long_johns'), 'baddie', 'drift', 170, 1, 0, 130, 20, 2, 5, false],
  ['wig', regular('wig'), 'baddie', 'bounce', 130, 1, 0, 280, 16, 2, 5, false],
  ['string_vest', regular('string_vest'), 'baddie', 'sway', 150, 1, 0, 150, 20, 3, 5, false],
  ['tea_tray_saucer', regular('tea_tray_saucer'), 'plain', 'arc', 150, 1, 0, 360, 18, 2, 5, false],
  ['ball_of_wool', regular('ball_of_wool'), 'plain', 'bounce', 130, 1, 0, 300, 14, 2, 6, false],
  ['peg_crab', regular('peg_crab'), 'thief', 'dash', 120, 1, 0, 560, 28, 4, 3, false],
  ['bandit_teddy', regular('bandit_teddy'), 'thief', 'zigzag', 130, 1, 0, 400, 28, 3, 3, false],
  ['grumpy_pot', regular('grumpy_pot'), 'baddie', 'bounce', 120, 1, 0, 260, 20, 2, 5, false],
];
