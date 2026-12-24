/**
 * The boss mercy as pure rules (unit-tested). When the villain is nearly beaten and a thrown thing
 * would take Granny's last heart, she is not knocked out: the hit still lands, she keeps one heart
 * with a longer blink, and he reels so she can finish him. Once a fight, never in a fight where the
 * rewarded revive already gave her full hearts, and never anywhere but a live boss fight.
 */

import { headStartHp } from '../../win/loss/gloatRules';
import { FINISH, MERCY } from './mercy.data';

export interface MercyAsk {
  /** The villain is up and fighting (not landing, leaving or beaten). */
  readonly fighting: boolean;
  /** His health now, and in full. */
  readonly hp: number;
  readonly maxHp: number;
  /** Granny's hearts before this hit, and whether she is blinking (a hit then does nothing anyway). */
  readonly hearts: number;
  readonly invincible: boolean;
  /** The mercy has already saved her in this fight. */
  readonly usedThisFight: boolean;
  /** The rewarded revive refilled her hearts in this fight (no help on top of help). */
  readonly revivedThisFight: boolean;
}

/** The villain's health share, 0 to 1 (0 when he has none). */
export function bossShare(hp: number, maxHp: number): number {
  return maxHp > 0 ? Math.min(1, Math.max(0, hp / maxHp)) : 0;
}

/** Whether this hit is forgiven: it would knock her out, and he is nearly beaten, for the first time this fight. */
export function mercySaves(a: MercyAsk): boolean {
  if (!a.fighting || a.invincible || a.hearts > 1) return false;
  if (a.usedThisFight || a.revivedThisFight) return false;
  if (a.hp <= 0) return false;
  return bossShare(a.hp, a.maxHp) <= MERCY.bossShare;
}

/** Whether a villain at `share` of his health shows he is nearly beaten (and is fighting). */
export function nearlyBeaten(share: number, fighting: boolean): boolean {
  return fighting && share > 0 && share <= FINISH.share;
}

/** How a knock-out is taken back. */
export type ComeBack = 'retry' | 'revive';

/**
 * The villain's health when a knocked-out Granny comes back: never more than he had (what she took
 * off stays off). The free retry keeps it as it is; a watched video also takes the gloat's head
 * start off him (`headStartHp`), so the video is still worth more than the free retry.
 */
export function comeBackHp(kind: ComeBack, hp: number, maxHp: number): number {
  return kind === 'revive' ? headStartHp(hp, maxHp) : Math.max(0, hp);
}
