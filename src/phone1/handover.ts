/** The hand-over's shortened holds (phone1); each returns `usual` with the switch off. */

import { HANDOVER } from './phone1.data';
import { phone1On } from './phone1';

export const rescueMs = (usual: number, on: boolean = phone1On()): number =>
  on ? Math.min(usual, HANDOVER.rescueMs) : usual;

export const burstHold = (usual: number, on: boolean = phone1On()): number =>
  on ? Math.min(usual, HANDOVER.burstHoldMs) : usual;
