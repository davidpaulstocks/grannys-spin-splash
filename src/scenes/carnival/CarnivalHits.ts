/** What a hit means: damage, gold, notes, the reaction, the chain and the show of it all. */

import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { BOSS_BODY_GOLD, BOSS_COIN_SHOWER, HITSTOP_BODY_MS } from './boss.data';
import type { CarnivalAudio } from './CarnivalAudio';
import type { CarnivalBoss, Missile } from './CarnivalBoss';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalHud } from './CarnivalHud';
import { CarnivalLosses } from './CarnivalLosses';
import type { CarnivalTarget } from './CarnivalTarget';
import {
  COINS_PER_POP_MAX,
  DRENCH_BONUS,
  GOLD_PER_COIN,
  HIT_DROPLETS,
  HITSTOP_BIG_MS,
  HITSTOP_HIT_MS,
  HITSTOP_KILL_MS,
  HITSTOP_MIN_GAP_MS,
  KILL_DROPLETS,
  THIEF_RETURN_BONUS,
  DRENCH_POSE_MS,
} from './carnival.data';
import { Combo, chainWord, goldFor, goldMultiplier } from './carnivalRules';
import type { CarnivalState } from './carnivalState';
import { SLOWMO_MS } from './power.data';
import { powerTier } from './powerRules';
import { damageFor, goldScaleFor, isFlight, qualityOf, reactionFor } from './reactions';
import { REACTION_WORDS, type Quality, type Reaction } from './reactions.data';
import { chooseExit } from './impact/exitRules';
import { showExit } from './impact/showExit';
import { impactStrength } from './impact/impactRules';
import { showImpact } from './impact/showImpact';
import type { TargetField } from './TargetField';

export interface HitCtx {
  readonly state: CarnivalState;
  readonly combo: Combo;
  readonly field: TargetField;
  readonly fx: CarnivalFx;
  readonly hud: CarnivalHud;
  readonly audio: CarnivalAudio;
  boss(): CarnivalBoss | null;
  now(): number;
  /** A target was popped (the cold open's first prize listens). */
  killed?(kind: string): void;
}

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)] as T;
const SINGER_SEATS = [1, 3, 5, 2, 4, 6, 7, 0];

export class CarnivalHits {
  private readonly _losses: CarnivalLosses;
  /** Multiplies every payment (the idle lure's shot pays half). */
  payScale = 1;
  /** The last dramatic exit taken (never the same twice in a row). */
  private _lastExit: Reaction | null = null;

  constructor(private readonly _c: HitCtx) {
    this._losses = new CarnivalLosses(_c);
  }

  private _freeze(ms: number, force = false): void {
    const s = this._c.state;
    const now = this._c.now();
    if (!force && now - s.lastFreezeAt < HITSTOP_MIN_GAP_MS) return;
    s.lastFreezeAt = now;
    s.freezeMs = Math.max(s.freezeMs, ms);
  }

  /** Adds gold (and counts it toward the round). */
  pay(gold: number, x: number, y: number, coins = true): void {
    if (gold > 0 && this.payScale !== 1) gold = Math.max(1, Math.round(gold * this.payScale));
    if (gold <= 0) return;
    const s = this._c.state;
    gold = Math.round(gold * s.payMul);
    s.gold += gold;
    s.roundGold += gold;
    if (coins)
      this._c.fx.coins(
        x,
        y,
        Math.max(1, Math.min(COINS_PER_POP_MAX, Math.round(gold / GOLD_PER_COIN))),
      );
  }

  /** A bolt reached a target `off` px from its centre; (dx, dy) is the way it was going. */
  hitTarget(
    t: CarnivalTarget,
    off: number,
    px: number,
    py: number,
    dx: number,
    dy: number,
    perfect: boolean,
    size = 1,
  ): void {
    const c = this._c;
    const boss = c.boss();
    if (t.isBoss && boss) return this._hitBoss(boss, px, py, dx, dy, perfect);
    const q: Quality = perfect ? 'bullseye' : qualityOf(off, t.hitRadius);
    if (t.shield > 0) {
      t.shield--;
      t.hitReact(dx, dy, false);
      c.fx.ring(px, py, 0.7, COLOUR.sunnyGold);
      c.fx.float(px, py - 30, 'Clang!', '#F5F2E8');
      this._freeze(HITSTOP_HIT_MS);
      return;
    }
    const chain = c.combo.hit(c.now());
    this._chainFlair(chain);
    c.audio.hit(
      c.now(),
      t.def.kind === 'singer' ? (SINGER_SEATS[t.id % SINGER_SEATS.length] ?? 0) : null,
      px,
      view.width,
    );
    t.noteHit();
    const power = impactStrength(size, chain, q);
    t.hitReact(dx, dy, q !== 'graze', power);
    this._freeze(showImpact(c.fx, px, py, dx, dy, power, chain, q === 'bullseye'));
    if (q === 'bullseye') c.fx.ring(px, py, 0.8, COLOUR.sunnyGold);
    if (t.def.kind === 'singer') return this._sing(t, px, py);
    t.hp -= damageFor(q);
    if (t.hp <= 0) this._kill(t, q, dx, dy);
  }

  /** A bolt struck a rail spinner: the chain goes on, its instrument (band seat `seat`) sounds, the water splashes. Returns the chain. */
  railHit(seat: number | null, px: number, py: number): number {
    const c = this._c;
    const chain = c.combo.hit(c.now());
    this._chainFlair(chain);
    c.audio.hit(c.now(), seat, px, view.width);
    c.fx.splash(px, py, HIT_DROPLETS, 1);
    this._freeze(HITSTOP_HIT_MS);
    return chain;
  }

  private _sing(t: CarnivalTarget, px: number, py: number): void {
    const c = this._c;
    t.charge = Math.min(1, t.charge + 0.34);
    t.hp -= 1;
    c.fx.float(px, py - 40, pick(['La!', 'Fa la!', 'Do re mi!']), '#FF6BA8');
    if (t.hp <= 0 && !t.drenched) {
      t.drenched = true;
      c.state.drenches++;
      if (t.tf) t.tf.onCrown = (x, y) => c.fx.confetti(x, y, 2);
      t.m.life = t.m.age + DRENCH_POSE_MS / 1000;
      t.m.leaving = false;
      this.pay(Math.round(DRENCH_BONUS * goldMultiplier(c.combo.chain)), t.x, t.y);
      c.fx.confetti(t.x, t.y, 30);
      c.fx.ring(t.x, t.y, 2.5, COLOUR.sunnyGold);
      c.fx.float(t.x, t.y - t.size * 0.6, 'SINGING!', '#FFC93C', true);
      c.audio.accent('cheer');
      this._freeze(HITSTOP_BIG_MS, true);
      c.fx.kick();
    }
  }

  private _kill(t: CarnivalTarget, q: Quality, dx: number, dy: number): void {
    const c = this._c;
    const s = c.state;
    const base = t.def.gold;
    const gold = goldFor(base, t.def.kind, c.combo.chain, goldScaleFor(q));
    s.kills++;
    c.killed?.(t.def.kind);
    const exit = chooseExit(t.def.kind, q === 'bullseye', this._lastExit, Math.random());
    const reaction = exit ?? reactionFor(t.def.kind, q);
    if (exit) {
      this._lastExit = exit;
      showExit(c.fx, exit, t.x, t.y, dx, dy);
    }
    this.pay(gold, t.x, t.y, reaction !== 'coinburst');
    c.fx.float(
      t.x,
      t.y - t.size * 0.55,
      `+${gold}`,
      q === 'bullseye' ? '#FFC93C' : '#F5F2E8',
      q === 'bullseye',
    );
    c.fx.float(t.x + 30, t.y + t.size * 0.4, pick(REACTION_WORDS[reaction]), '#7FD9A8');
    if (t.loot > 0) {
      const back = Math.round(t.loot * THIEF_RETURN_BONUS);
      this.pay(back, t.x, t.y);
      c.fx.float(t.x, t.y - t.size * 0.9, `Got it back! +${back}`, '#7FD9A8', true);
      t.loot = 0;
    }
    if (reaction === 'coinburst')
      c.fx.coins(t.x, t.y, Math.min(COINS_PER_POP_MAX + 6, 4 + Math.round(gold / GOLD_PER_COIN)));
    if (reaction === 'confetti' || reaction === 'coinburst') c.fx.confetti(t.x, t.y, 20);
    c.fx.splash(t.x, t.y, KILL_DROPLETS, 1.2);
    c.fx.ring(t.x, t.y, 1.2);
    c.fx.kick(q === 'bullseye');
    this._freeze(q === 'bullseye' ? HITSTOP_BIG_MS : HITSTOP_KILL_MS, true);
    if (q === 'bullseye') {
      s.perfects++;
      s.slowMs = SLOWMO_MS;
      c.hud.shout('PERFECT!', '#FFC93C', 520);
      c.audio.accent('full');
    }
    const len = Math.hypot(dx, dy) || 1;
    t.pop(reaction, dx / len, dy / len);
    if (isFlight(reaction)) {
      t.onTrail = (x, y) => c.fx.trail(x, y);
    }
  }

  private _hitBoss(
    boss: CarnivalBoss,
    px: number,
    py: number,
    dx: number,
    dy: number,
    perfect: boolean,
  ): void {
    const c = this._c;
    if (!boss.vulnerable) return;
    const weak = boss.hit(px, py, perfect ? 2 : 1);
    boss.target.hitReact(dx, dy, true);
    boss.dmg.onHit(px, py, dx, weak);
    if (weak) {
      const chain = c.combo.hit(c.now());
      this._chainFlair(chain);
      c.audio.hit(c.now(), null, px, view.width);
      c.fx.splash(px, py, 10, 1.4, COLOUR.sunnyGold);
      c.fx.ring(px, py, 1, COLOUR.sunnyGold);
      c.fx.float(px, py - 40, 'BULLSEYE!', '#FFC93C');
      this.pay(Math.round(30 * goldMultiplier(c.combo.chain)), px, py, false);
      this._freeze(HITSTOP_KILL_MS);
      c.fx.kick();
    } else {
      c.fx.float(px, py - 20, `+${BOSS_BODY_GOLD}`, '#FFC93C');
      this.pay(BOSS_BODY_GOLD, px, py, false);
      this._freeze(HITSTOP_BODY_MS);
      c.audio.hit(c.now(), null, px, view.width);
    }
  }

  private _chainFlair(chain: number): void {
    const c = this._c;
    const word = chainWord(chain);
    if (word) {
      c.hud.shout(word, '#FF6BA8', 700);
      c.audio.accent('combo', Math.min(5, 1 + Math.floor(chain / 6)));
      c.fx.kick();
    }
    const prev = powerTier(chain - 1, c.state.runMs);
    const now = powerTier(chain, c.state.runMs);
    if (now > prev) {
      c.hud.shout('BIGGER SPLASH!', '#4DB3E5', 800);
      c.audio.accent('powerup');
    }
  }

  /** A flung body knocked `victim`: it takes a hit as if shot (never a singer). */
  knock(by: CarnivalTarget, victim: CarnivalTarget): void {
    const v = by.flightVelocity;
    this.hitTarget(
      victim,
      0.4 * victim.hitRadius,
      victim.x,
      victim.y,
      v?.vx ?? 1,
      v?.vy ?? 0,
      false,
    );
  }

  /** A thief takes its share of the counter. */
  steal(t: CarnivalTarget): void {
    this._losses.steal(t);
  }

  /** A target left the wall alive. */
  escaped(t: CarnivalTarget): void {
    this._losses.escaped(t);
  }

  /** A boss's missile reached Granny. */
  missileLanded(x: number): void {
    this._losses.missileLanded(x);
  }

  /** A missile was shot down. */
  shootMissile(boss: CarnivalBoss, m: Missile): void {
    const c = this._c;
    c.combo.hit(c.now());
    c.audio.hit(c.now(), null, m.x, view.width);
    boss.shootDown(m);
    this._freeze(HITSTOP_HIT_MS);
  }

  /** The boss fell: the show of it. */
  bossDown(): void {
    void BOSS_COIN_SHOWER;
    this._c.state.slowMs = SLOWMO_MS * 2;
  }
}
