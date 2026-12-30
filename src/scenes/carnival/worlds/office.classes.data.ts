/** How each of the Office's gang moves over the depth stage (spread into `CLASS_OF`, `grounded/grounded.data.ts`, which is full). */

import type { MotionClass } from '../grounded/grounded.data';

export const OFFICE_CLASS: Readonly<Record<string, MotionClass>> = {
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
};
