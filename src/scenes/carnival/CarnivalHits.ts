/** What a hit means: damage, gold, notes, the reaction, the chain and the show of it all. */
import { spectacleChain } from './spectacle/spectacleChain';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { bossHitShow } from './bosshit/bossHitShow';
import type { CarnivalAudio } from './CarnivalAudio';
import type { CarnivalBoss, Missile } from './CarnivalBoss';
import { hitGold } from './duel/goldLive';
import type { CarnivalFx } from './CarnivalFx';
import type { CarnivalHud } from './CarnivalHud';
import { CarnivalLosses } from './CarnivalLosses';
import type { CarnivalTarget } from './CarnivalTarget';
import { noteHit } from './targetPicture';
import {
  COINS_PER_POP_MAX,
  GOLD_PER_COIN,
  HIT_DROPLETS,
  HITSTOP_BIG_MS,
  HITSTOP_HIT_MS,
} from './carnival.data';
import { Combo, payOrientation } from './carnivalRules';
import type { CarnivalState } from './carnivalState';
import { SLOWMO_MS } from './power.data';
import { damageFor, qualityOf } from './reactions';
import type { Quality, Reaction } from './reactions.data';
import { finishGold } from './splashRules';
import { singerHit } from './SingerHit';
import { HITFEEL, MIN_COINS } from './hitfeel/hitfeel.data';
import { leastFeel } from './hitfeel/HitFeel';
import { afterBlow, asHit } from './hitfeel/hitState';
import { impacted } from './hitfeel/hooks';
import { chooseExit } from './impact/exitRules';
import { killShow } from './impact/killShow';
import { impactStrength } from './impact/impactRules';
import { showImpact } from './impact/showImpact';
import { askHitFreeze } from './impact/hitFreeze';
import { afterHit } from './impact/dropRules';
import { boostOf, finalShareOf, sendOff, soakHit } from './impact/MultiHit';
import type { TargetField } from './TargetField';
import { floatPaid, hitPay, scaledPay } from './hitpay/hitPayRules';
import { chainFlair } from './chain/chainFlair';
import { feelPop } from './feel/feelHooks';
import { splashDamage } from './skill/skillHits';
import { pursePay } from './shop/worldPurse';
import { shellBlock, showStandBlock, standBlocks } from './block/blockHits';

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
    const { fx } = this._c;
    if (y) afterBlow(fx, () => spectacleChain(fx, chain, x, y));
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
    const raw = gold / Math.max(1, s.coinMul);
    gold = pursePay(s, gold);
    s.gold += gold;
    s.roundGold += gold;
    const n = Math.max(1, Math.min(COINS_PER_POP_MAX, Math.round(raw / GOLD_PER_COIN)));
    const { fx } = this._c;
    if (coins) afterBlow(fx, () => fx.coins(x, y, leastFeel() ? Math.min(n, MIN_COINS) : n, gold));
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
    asHit(() => this._hit(t, off, px, py, dx, dy, perfect, size));
    // The frame of contact shows the blow: the field has already placed everyone.
    if (!t.struck || !t.alive) return;
    t.squash = Math.max(t.squash, HITFEEL.held);
    t.place();
  }

  private _hit(
    t: CarnivalTarget,
    off: number,
    px: number,
    py: number,
    dx: number,
    dy: number,
    perfect: boolean,
    size: number,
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
      c.fx.blow?.strike(t, 'hit', { x: px, y: py, dx, dy }, c.field.bounds);
      shellBlock(t.scene, px, py, dx, dy);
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
    const kind = !feel.final ? 'hit' : feel.bullseye ? 'bullseye' : 'kill';
    c.fx.blow?.strike(t, kind, { x: px, y: py, dx, dy }, c.field.bounds);
    c.audio.hitTarget(c.now(), t.def, t.id, px, view.width, feel);
    noteHit(t);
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
    impacted({ t, x: px, y: py, dx, dy, strength: power, chain, quality: q, final: t.hp <= 0 });
    if (t.hp <= 0) this._kill(t, q, dx, dy, power);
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

  private _kill(t: CarnivalTarget, q: Quality, dx: number, dy: number, strength: number): void {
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
    if (exit) this._lastExit = exit;
    killShow(c, { t, q, dx, dy, strength, gold, exit }, (g, x, y, coins) =>
      this.pay(g, x, y, coins),
    );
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
    const block = standBlocks(boss);
    const weak = boss.vulnerable ? boss.hit(px, py, perfect ? 2 : 1) : null;
    // His stand took it: his health holds, so nothing of a hit is shown.
    if (weak !== null && block.stopped())
      return showStandBlock(c, { boss, px, py, dx, dy }, (g, x, y, coins) =>
        this.pay(g, x, y, coins),
      );
    if (weak !== null) {
      boss.target.hitReact(dx, dy, true);
      boss.dmg.onHit(px, py, dx, weak);
    }
    const chain = c.combo.hit(c.now());
    this._flair(chain);
    const land = weak === null ? 'muted' : weak ? 'weak' : 'body';
    bossHitShow(c, { boss, land, px, py, dx, dy, chain }, (g, x, y, coins) =>
      this.pay(g, x, y, coins),
    );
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
    // The duel's gold thing goes back at him: no pop, no word, no pay of its own.
    if (hitGold(m.id)) {
      c.combo.hit(c.now());
      return;
    }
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
