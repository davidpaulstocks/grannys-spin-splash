/** Whether the boss shows what you did (the kill switch, read once), and the one showing it now. */

import { featureOn } from '../../../systems/featureSwitch';
import type { BossHit } from '../bosshit/bossHitShow';
import { BOSSREAD_ON, BOSSREAD_PARAM } from './bossread.data';

let on: boolean | null = null;

/** Set by tests (null: the link decides again). */
export function forceBossRead(v: boolean | null): void {
  on = v;
}
export const bossReadOn = (): boolean => (on ??= featureOn(BOSSREAD_PARAM, BOSSREAD_ON));

/** What the row of hearts offers a hit: `struck` sends shards from (x, y) to the hearts it breaks (his health now `share`) and says how many whole ones went. */
export interface HeartRow {
  struck(x: number, y: number, weak: boolean, share: number): number;
  /** A round of the duel is won: the pair of hearts it took cracks off together. */
  pairFalls?(): void;
}

/** The parts in play (null: none, or switched off). */
export const bossRead: {
  row: HeartRow | null;
  show: { struck(h: BossHit, strike: () => void): void } | null;
} = { row: null, show: null };
