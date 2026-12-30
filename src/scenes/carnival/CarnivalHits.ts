/** What a hit means: damage, gold, notes, the reaction, the chain and the show of it all. */
import { spectacleChain } from './spectacle/spectacleChain';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { BOSS_BODY_GOLD, HITSTOP_BODY_MS } from './boss.data';
import type { CarnivalAudio } from './CarnivalAudio';
import type { CarnivalBoss, Missile } from './CarnivalBoss';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalHud } from './CarnivalHud';
import { CarnivalLosses } from './CarnivalLosses';
import type { CarnivalTarget } from './CarnivalTarget';
import {
  COINS_PER_POP_MAX,
  GOLD_PER_COIN,
  HIT_DROPLETS,
  HITSTOP_BIG_MS,
  HITSTOP_HIT_MS,
  HITSTOP_KILL_MS,
  KILL_DROPLETS,
  THIEF_RETURN_BONUS,
} from './carnival.data';
import { Combo, goldMultiplier, payOrientation } from './carnivalRules';
import type { CarnivalState } from './carnivalState';
import { SLOWMO_MS } from './power.data';
import { damageFor, isFlight, qualityOf, reactionFor } from './reactions';
import { REACTION_WORDS, type Quality, type Reaction } from './reactions.data';
import { COMEBACK_WORDS, SOAK_HIT_GOLD } from './splash.data';
import { finishGold, isThreat } from './splashRules';
import { singerHit } from './SingerHit';
import { chooseExit } from './impact/exitRules';
import { showExit } from './impact/showExit';
import { impactStrength } from './impact/impactRules';
import { showImpact } from './impact/showImpact';
import { askHitFreeze, perfectSlowMs, slowMoAllowed } from './impact/hitFreeze';
import { afterHit } from './impact/dropRules';
import { boostOf, finalShareOf, launch, sendOff, soakHit } from './impact/MultiHit';
import type { TargetField } from './TargetField';
import { floatPaid, hitPay, scaledPay } from './hitpay/hitPayRules';
import { chainFlair } from './chain/chainFlair';
import { feelPop } from './feel/feelHooks';
import { bossShotGold, splashDamage } from './skill/skillHits';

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
export class CarnivalHits {
  private readonly _losses: CarnivalLosses;
  /** Multiplies every payment (the idle lure's shot pays half). */
  payScale = 1;
  /** The last dramatic exit taken (never the same twice in a row). */
  private _lastExit: Reaction | null = null;

  constructor(private readonly _c: HitCtx) {
    this._losses = new CarnivalLosses(_c);
  }

  private _flair(chain: number, x = 0, y = 0): void {
    chainFlair(this._c, chain);
    if (y) spectacleChain(this._c.fx, chain, x, y);
  }

  /** Only a `big` hit may hold the world, and only as `impact/hitFreeze.ts` allows (an ordinary hit never stalls a bomb). */
  private _freeze(ms: number, big = false): void {
    if (big) askHitFreeze(this._c.state, ms, this._c.now());
  }

  /** Adds gold (times the launcher's coin multiple; counted toward the round); returns what the counter really gained, for the "+N" shown. */
  pay(gold: number, x: number, y: number, coins = true): number {
    if (gold > 0 && this.payScale !== 1) gold = Math.max(1, Math.round(gold * this.payScale));
    const s = this._c.state;
    gold = scaledPay(gold, s.payMul, payOrientation(view.portrait), s.coinMul);
    if (gold <= 0) return 0;
    s.gold += gold;
    s.roundGold += gold;
    const raw = gold / Math.max(1, s.coinMul);
    const n = Math.max(1, Math.min(COINS_PER_POP_MAX, Math.round(raw / GOLD_PER_COIN)));
    if (coins) this._c.fx.coins(x, y, n, gold);
    return gold;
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
    if (!t.isBoss && t.state !== 'live') return; // already spinning off: nothing more, never paid twice
    const q: Quality = perfect ? 'bullseye' : qualityOf(off, t.hitRadius);
    // Every splash pays at least the hit's own coins (`hitpay/`), with the chain it extends.
    const paid = (g: number): number => this.pay(Math.max(g, hitPay(c.combo.chain)), px, py);
    if (t.shield > 0) {
      t.shield--;
      this._flair(c.combo.hit(c.now()));
      c.audio.shield(px, view.width);
      soakHit(c, t, px, py, dx, dy, paid, true);
      return this._freeze(HITSTOP_HIT_MS);
    }
    const chain = c.combo.hit(c.now());
    this._flair(chain, px, py);
    const dmg = splashDamage(damageFor(q), t.maxHp + t.def.shield, t.def.shield);
    const feel = {
      chain,
      final: t.def.kind !== 'singer' && afterHit(t.hp, dmg) <= 0,
      bullseye: q === 'bullseye',
    };
    c.audio.hitTarget(c.now(), t.def, t.id, px, view.width, feel);
    t.noteHit();
    const power = impactStrength(size, chain, q) * c.state.punch;
    t.hitReact(dx, dy, q !== 'graze', power * boostOf(t));
    this._freeze(showImpact(c.fx, px, py, dx, dy, power, chain, q === 'bullseye'));
    if (q === 'bullseye') c.fx.ring(px, py, 0.8, COLOUR.sunnyGold);
    if (t.def.kind === 'singer')
      return singerHit(
        c,
        t,
        px,
        py,
        (g, x, y) => this.pay(Math.max(g, hitPay(c.combo.chain)), x, y),
        () => this._freeze(HITSTOP_BIG_MS, true),
      );
    t.hp = afterHit(t.hp, dmg);
    if (t.hp <= 0) this._kill(t, q, dx, dy);
    else soakHit(c, t, px, py, dx, dy, paid);
  }

  /** A bolt struck a rail spinner: the chain goes on, its instrument (band seat `seat`) sounds, the water splashes. Returns the chain. */
  railHit(seat: number | null, px: number, py: number): number {
    const c = this._c;
    const chain = c.combo.hit(c.now());
    this._flair(chain);
    c.audio.hit(c.now(), seat, px, view.width);
    c.fx.splash(px, py, HIT_DROPLETS, 1);
    this._freeze(HITSTOP_HIT_MS);
    return chain;
  }

  private _kill(t: CarnivalTarget, q: Quality, dx: number, dy: number): void {
    const c = this._c;
    const s = c.state;
    const base = t.def.gold;
    const gold =
      finishGold(base, t.def.kind, c.combo.chain, q) * finalShareOf(t) + hitPay(c.combo.chain);
    s.kills++;
    c.killed?.(t.def.kind);
    feelPop(c.combo.chain, t.x, t.y);
    const exit =
      sendOff(c, t) ??
      chooseExit(t.def.kind, q === 'bullseye', this._lastExit, Math.random(), t.def.id);
    const reaction = exit ?? reactionFor(t.def.kind, q);
    if (exit) {
      this._lastExit = exit;
      showExit(c.fx, exit, t.x, t.y, dx, dy);
    }
    const paid = this.pay(gold, t.x, t.y, reaction !== 'coinburst');
    floatPaid(
      c.fx,
      t.x,
      t.y - t.size * 0.55,
      paid,
      q === 'bullseye' ? '#FFC93C' : '#F5F2E8',
      q === 'bullseye',
    );
    c.fx.float(
      t.x + 30,
      t.y + t.size * 0.4,
      pick(isThreat(t.def.kind) ? COMEBACK_WORDS : REACTION_WORDS[reaction]),
      '#7FD9A8',
    );
    if (t.loot > 0) {
      const back = Math.round(t.loot * THIEF_RETURN_BONUS);
      const got = this.pay(back, t.x, t.y);
      c.fx.float(t.x, t.y - t.size * 0.9, `Got it back! +${got}`, '#7FD9A8', true);
      t.loot = 0;
    }
    if (reaction === 'coinburst')
      c.fx.coins(t.x, t.y, Math.min(COINS_PER_POP_MAX + 6, 4 + Math.round(gold / GOLD_PER_COIN)));
    if (reaction === 'confetti' || reaction === 'coinburst') c.fx.confetti(t.x, t.y, 20);
    c.fx.splash(t.x, t.y, KILL_DROPLETS, 1.2);
    c.fx.impact.kill(t.x, t.y, t.size, c.combo.chain, q === 'bullseye');
    c.fx.kick(q === 'bullseye');
    this._freeze(q === 'bullseye' ? HITSTOP_BIG_MS : HITSTOP_KILL_MS, true);
    if (q === 'bullseye') {
      s.perfects++;
      if (slowMoAllowed()) s.slowMs = perfectSlowMs(t.x, t.y);
      c.hud.shout('PERFECT!', '#FFC93C', 520);
      c.audio.accent('full');
    }
    const len = Math.hypot(dx, dy) || 1;
    t.pop(reaction, dx / len, dy / len);
    if (isFlight(reaction)) t.onTrail = (x, y) => c.fx.trail(x, y);
    launch(c, t);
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
    if (!boss.vulnerable) {
      this._flair(c.combo.hit(c.now()));
      c.audio.bossHit('muted', boss, px, view.width);
      c.fx.splash(px, py, 6, 1);
      floatPaid(
        c.fx,
        px,
        py - 20,
        this.pay(Math.max(SOAK_HIT_GOLD, hitPay(c.combo.chain)), px, py),
      );
      return;
    }
    const weak = boss.hit(px, py, perfect ? 2 : 1);
    boss.target.hitReact(dx, dy, true);
    boss.dmg.onHit(px, py, dx, weak);
    if (weak) {
      const chain = c.combo.hit(c.now());
      this._flair(chain);
      c.audio.bossHit('weak', boss, px, view.width, chain);
      c.fx.splash(px, py, 10, 1.4, COLOUR.sunnyGold);
      c.fx.ring(px, py, 1, COLOUR.sunnyGold);
      c.fx.float(px, py - 40, 'BULLSEYE!', '#FFC93C');
      this.pay(Math.round(30 * goldMultiplier(c.combo.chain) * bossShotGold()), px, py, false);
      this._freeze(HITSTOP_KILL_MS, true);
      c.fx.kick();
    } else {
      this._flair(c.combo.hit(c.now()));
      const gold = Math.max(BOSS_BODY_GOLD, hitPay(c.combo.chain));
      floatPaid(c.fx, px, py - 20, this.pay(gold, px, py), '#FFC93C');
      this._freeze(HITSTOP_BODY_MS);
      c.audio.bossHit('body', boss, px, view.width);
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
  missileLanded(x: number, aimed = true): void {
    this._losses.missileLanded(x, aimed);
  }

  /** A missile was shot down. */
  shootMissile(boss: CarnivalBoss, m: Missile): void {
    const c = this._c;
    this._flair(c.combo.hit(c.now()));
    c.audio.hit(c.now(), null, m.x, view.width);
    boss.shootDown(m);
    floatPaid(c.fx, m.x, m.y - 30, this.pay(hitPay(c.combo.chain), m.x, m.y));
    c.audio.accent('cheer');
    this._freeze(HITSTOP_HIT_MS);
  }

  /** The boss fell: the show of it. */
  bossDown(): void {
    this._c.state.slowMs = SLOWMO_MS * 2;
  }
}
