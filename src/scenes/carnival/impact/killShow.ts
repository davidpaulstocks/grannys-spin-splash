/** The show of a finished creature: its exit, the pay and the words over it, the burst, and the pop itself. (What it is worth and which exit it takes: `CarnivalHits._kill`.) */

import { feelTier } from '../../../systems/feelTier';
import {
  COINS_PER_POP_MAX,
  GOLD_PER_COIN,
  HITSTOP_BIG_MS,
  HITSTOP_KILL_MS,
  KILL_DROPLETS,
  THIEF_RETURN_BONUS,
} from '../carnival.data';
import type { HitCtx } from '../CarnivalHits';
import type { CarnivalTarget } from '../CarnivalTarget';
import { killed } from '../hitfeel/hooks';
import { BULLSEYE_SLOW, PAID_LIFT } from '../hitfeel/hitfeel.data';
import { afterBlow, hitfeelOn } from '../hitfeel/hitState';
import { floatPaid } from '../hitpay/hitPayRules';
import { isFlight, reactionFor } from '../reactions';
import { bigSlamOn } from '../bigslam/bigSlamRules';
import { REACTION_WORDS, type Quality, type Reaction } from '../reactions.data';
import { COMEBACK_WORDS } from '../splash.data';
import { isThreat } from '../splashRules';
import { askHitFreeze, perfectSlowMs, slowMoAllowed } from './hitFreeze';
import { launch } from './MultiHit';
import { showExit } from './showExit';

/** Adds gold and throws its coins from (x, y); returns what the counter gained (`CarnivalHits.pay`). */
export type Pay = (gold: number, x: number, y: number, coins?: boolean) => number;

export interface Kill {
  readonly t: CarnivalTarget;
  readonly q: Quality;
  readonly dx: number;
  readonly dy: number;
  readonly strength: number;
  readonly gold: number;
  /** The dramatic exit chosen for it, or null for its kind's own. */
  readonly exit: Reaction | null;
}

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;

/** What is left of the hold on `t`, ms. */
const blowMs = (t: CarnivalTarget): number =>
  t.struck ? Math.max(0, t.struck.until - performance.now()) : 0;

/** A bullseye's moment at half speed, where the feel is full and nobody else has the slow motion. */
function halfSpeed(c: HitCtx): void {
  const s = c.state;
  if (feelTier() !== 'full' || !slowMoAllowed() || s.slowMs > 0 || s.slowScale !== 0) return;
  s.slowMs = BULLSEYE_SLOW.ms;
  s.slowScale = BULLSEYE_SLOW.scale;
  c.fx.after(BULLSEYE_SLOW.ms, () => {
    if (s.slowScale === BULLSEYE_SLOW.scale) s.slowMs = s.slowScale = 0;
  });
}

/** Plays the whole of it. */
export function killShow(c: HitCtx, k: Kill, pay: Pay): void {
  const { t, q, dx, dy, gold, exit } = k;
  const s = c.state;
  const bullseye = q === 'bullseye';
  const slam = t.def.kind === 'giant' && !t.isBoss && bigSlamOn();
  // Big slam: a giant always leaves spun off the stage, never the lazy flip.
  const reaction = exit ?? (slam ? 'spinfly' : reactionFor(t.def.kind, q));
  const { x, y, size } = t;
  const later = (run: () => void): void => afterBlow(c.fx, run);
  // It leaves when its hold ends.
  if (exit) afterBlow(c.fx, () => showExit(c.fx, exit, x, y, dx, dy), blowMs(t));
  const paid = pay(gold, t.x, t.y, reaction !== 'coinburst');
  floatPaid(
    c.fx,
    t.x,
    y - size * (hitfeelOn() ? PAID_LIFT : 0.55),
    paid,
    bullseye ? '#FFC93C' : '#F5F2E8',
    bullseye,
  );
  const word = pick(isThreat(t.def.kind) ? COMEBACK_WORDS : REACTION_WORDS[reaction]);
  later(() => c.fx.float(x + 30, y + size * 0.4, word, '#7FD9A8'));
  if (t.loot > 0) {
    const back = Math.round(t.loot * THIEF_RETURN_BONUS);
    const got = pay(back, t.x, t.y);
    later(() => c.fx.float(x, y - size * 0.9, `Got it back! +${got}`, '#7FD9A8', true));
    t.loot = 0;
  }
  if (reaction === 'coinburst')
    later(() =>
      c.fx.coins(x, y, Math.min(COINS_PER_POP_MAX + 6, 4 + Math.round(gold / GOLD_PER_COIN))),
    );
  if (reaction === 'confetti' || reaction === 'coinburst') later(() => c.fx.confetti(x, y, 20));
  if (!hitfeelOn()) c.fx.splash(t.x, t.y, KILL_DROPLETS, 1.2);
  c.fx.impact.kill(t.x, t.y, t.size, c.combo.chain, bullseye);
  c.fx.kick(bullseye || slam);
  if (slam) {
    c.fx.ring(x, y, 2.6, 0xffc93c);
    c.audio.accent('full');
  }
  askHitFreeze(s, bullseye ? HITSTOP_BIG_MS : HITSTOP_KILL_MS, c.now());
  if (bullseye) {
    s.perfects++;
    if (hitfeelOn()) halfSpeed(c);
    else if (slowMoAllowed()) s.slowMs = perfectSlowMs(t.x, t.y);
    later(() => c.hud.shout('PERFECT!', '#FFC93C', 520));
    c.audio.accent('full');
  }
  const len = Math.hypot(dx, dy) || 1;
  t.pop(reaction, dx / len, dy / len);
  if (isFlight(reaction)) t.onTrail = (x, y) => c.fx.trail(x, y);
  launch(c, t);
  const { strength } = k;
  killed({ t, x: t.x, y: t.y, dx, dy, strength, chain: c.combo.chain, quality: q, final: true });
}
