/**
 * What a splash on a swooper shows and what its last one sets off (owner: "a MAXIMUM number of times
 * you hit them before they spin off the stage, like you've defeated them"). Each splash fills a pip
 * of its health row and climbs a note; the last pays the solo in full, throws stars and coins, thumps
 * and whooshes, and spins the character up and off the stage, leaving a streak of gold stars.
 */

import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import { goldMultiplier } from '../carnivalRules';
import { SWOOP_EXIT } from '../hitcap/hitCap.data';
import { bonk } from '../impact/bonk';
import { askHitFreeze } from '../impact/hitFreeze';
import { showExit } from '../impact/showExit';
import type { Soakable } from '../impact/SoakFx';
import { bonkStep } from '../impact/soakRules';
import type { RailHost } from './RailSet';
import {
  CHAR_HEIGHT_PER_R,
  WIN_CHAIN_GAP_MS,
  WIN_CHAIN_HITS,
  WIN_CONFETTI,
  WIN_RAIN_COINS,
} from './swoop.data';
import { winPay } from './swoopRules';
import type { Swooper } from './Swooper';
import { payWord } from '../hitpay/hitPayRules';

const pan = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));

/** The solo asks for this hold (the hit-freeze gate grants at most 40 ms, and none on a phone). */
const SOLO_FREEZE_MS = 120;
const views = new WeakMap<Swooper, Soakable>();

/** The swooper as the soak's health row sees it (one view each, so the row knows which pip is new). */
function soakView(sw: Swooper): Soakable {
  let v = views.get(sw);
  if (!v) {
    v = {
      get x() {
        return sw.x;
      },
      get y() {
        return sw.y;
      },
      size: sw.plan.r * CHAR_HEIGHT_PER_R,
      get alive() {
        return sw.phase !== 'done';
      },
      get state() {
        return sw.won ? 'flung' : 'live';
      },
      onPlace: null,
    };
    views.set(sw, v);
  }
  return v;
}

/** A splash landed on `sw` (its count already taken): its health row fills a pip and its note climbs. */
export function swoopSplash(h: RailHost, sw: Swooper): void {
  h.fx().impact.soak.pips(soakView(sw), sw.hits, sw.cap);
  if (!sw.won) bonk(bonkStep(sw.hits, sw.cap), pan(sw.x), false);
}

/** The solo: the full payout, a shower of coins and stars, a thump and a whoosh, and it spins off the stage. */
export function swoopSendOff(
  h: RailHost,
  sw: Swooper,
  chain: number,
  later: (ms: number, run: () => void) => void,
  placeIdx: number,
): void {
  const fx = h.fx();
  const { x, y } = sw;
  sw.win(view.centreX);
  const gold = Math.round(winPay(placeIdx) * goldMultiplier(chain));
  const paid = h.hits().pay(gold, x, y);
  fx.coinRain(WIN_RAIN_COINS);
  fx.coins(x, y, SWOOP_EXIT.coins);
  fx.confetti(x, y, WIN_CONFETTI);
  fx.impact.soak.stars(x, y, SWOOP_EXIT.stars, 1.4);
  fx.impact.kill(x, y, sw.plan.r * 2, chain, true);
  fx.ring(x, y, 3, COLOUR.sunnyGold);
  later(140, () => fx.ring(x, y, 4.2, COLOUR.grannyPink));
  later(300, () => fx.ring(x, y, 5.4, COLOUR.waterBlue));
  fx.float(x, y - sw.plan.r * 1.3, `SOLO! ${payWord(paid) ?? ''}`, '#FFC93C', true);
  fx.kick(true);
  askHitFreeze(h.state, SOLO_FREEZE_MS, h.scene.time.now);
  showExit(fx, 'spinfly', x, y, 0, -1);
  h.audio.splashOn('heavy', sw.plan.r * 2.4, x, view.width, { chain, final: true, bullseye: true });
  bonk(bonkStep(sw.cap, sw.cap), pan(x), true);
  h.audio.accent('cheer');
  h.audio.accent('full', 3);
  for (let i = 1; i <= WIN_CHAIN_HITS; i++)
    later(i * WIN_CHAIN_GAP_MS, () => {
      h.hits().railHit(sw.seat, sw.x, sw.y);
      h.audio.accent('combo', 2 + i);
      fx.confetti(sw.x, sw.y, 8);
    });
}

const streakClock = new WeakMap<Swooper, number>();

/** While `sw` spins off: a streak of gold stars and water behind it. */
export function swoopStreak(h: RailHost, sw: Swooper, dtS: number): void {
  if (!sw.off || sw.phase === 'done') return;
  const t = (streakClock.get(sw) ?? 0) + dtS;
  if (t < SWOOP_EXIT.streakEveryS) return void streakClock.set(sw, t);
  streakClock.set(sw, 0);
  h.fx().impact.soak.streak(sw.x, sw.y);
  h.fx().trail(sw.x, sw.y);
}
