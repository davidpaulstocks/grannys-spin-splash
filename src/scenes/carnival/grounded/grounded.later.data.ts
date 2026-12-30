/** The motion class of the later worlds' gang members (spread into `CLASS_OF`). */

import type { MotionClass } from './grounded.data';

export const LATER_CLASS_OF: Readonly<Record<string, MotionClass>> = {
  // The Bowling Alley's gang (`worlds/bowling.gang.ts`).
  gang_bw_pin: 'ground',
  gang_bw_ball: 'ground',
  gang_bw_shoe: 'mixed',
  gang_bw_moth: 'fly',
  gang_bw_soda: 'fly',
  gang_bw_hamster: 'ground',
  gang_bw_glove: 'ground',
  gang_bw_rack: 'ground',
  gang_bw_sweeper: 'ground',
  gang_bw_king: 'hover',
  // The Office's gang (`worlds/office.gang.ts`).
  gang_of_mouse: 'ground',
  gang_of_stapler: 'ground',
  gang_of_plane: 'fly',
  gang_of_tape: 'ground',
  gang_of_cash: 'ground',
  gang_of_pencil: 'ground',
  gang_of_lamp: 'ground',
  gang_of_chair: 'ground',
  gang_of_cabinet: 'ground',
  gang_of_copier: 'hover',
  // The Disco's gang (`worlds/disco/gang.disco.data.ts`).
  gang_d_lava: 'ground',
  gang_d_vinyl: 'ground',
  gang_d_mic: 'ground',
  gang_d_lizard: 'ground',
  gang_d_skate: 'ground',
  gang_d_boombox: 'ground',
  gang_d_peacock: 'mixed',
  gang_d_moth: 'fly',
  gang_d_tape: 'fly',
  gang_d_gorilla: 'hover',
};
