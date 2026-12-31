/**
 * A stand on the stage: the villain's henchmen (his own crows in the Garden, silver shields for a villain
 * with none and the clear look off) sweep in and circle him, one spins off with each throw that lands, and the last one's going
 * lets him be hurt again. With the clear look a villain with none stands in one bubble (`StandBubble`). The rules are `bossStandRules.ts`; this draws them.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { asVisitorId, villainOf } from '../bosses/villains.data';
import { bossClearOn } from '../bossread2/bossClearOn';
import { StandBubble } from '../bossread2/StandBubble';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalTarget } from '../CarnivalTarget';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { SHIELD_KEY } from '../impact/HealthRows';
import { scareBigAt, scareDamage, standShare } from '../scarebig/scareBigRules';
import { STAND, STAND_LOOK as L, STAND_ON } from './bossStand.data';
import { StandClock } from './bossStandRules';

interface Henchman {
  readonly img: Phaser.GameObjects.Image;
  readonly slot: number;
  /** How far in he is, 0 to 1. */
  come: number;
  /** Knocked off: seconds since (-1: still circling), and the way he goes. */
  off: number;
  dir: number;
}

export class BossStand {
  private readonly _clock: StandClock;
  private _gang: Henchman[] = [];
  private _bubble: StandBubble | null = null;
  private _size = 1;
  private _turn = 0;
  /** Ms since he came on. */
  private _ms = 0;

  constructor(
    world: number,
    private readonly _placeId: string,
    private readonly _fx: CarnivalFx,
    private readonly _t: CarnivalTarget,
  ) {
    this._clock = StandClock.forWorld(world, STAND_ON, standShare(_placeId));
  }

  /** His health after `damage` now. */
  take(hp: number, damage: number, maxHp: number): number {
    const was = this._clock.up;
    const d = scareBigAt(this._placeId) ? scareDamage(damage, maxHp) : damage;
    const r = this._clock.take(hp, d, this._mercy() ? Infinity : this._ms, maxHp);
    if (!was && this._clock.up) this._gather();
    if (r.hit === 'off' || r.hit === 'broken') this._knockOff();
    if (r.hit === 'broken') this._open();
    return r.hp;
  }

  /** Granny is nearly out: he stands no longer. */
  private _mercy(): boolean {
    return (activeJeopardy()?.health.hearts ?? Infinity) <= STAND.mercyHearts;
  }

  /** He is making a stand: nothing hurts him. */
  get up(): boolean {
    return this._clock.up;
  }

  /** He is inside his bubble: his weak point says nothing until it bursts. */
  get covered(): boolean {
    return this._clock.up && this._bubble !== null;
  }

  /** His moves' speed now. */
  get moveScale(): number {
    return this._clock.up ? STAND.moveScale : 1;
  }

  /** One frame of `dt` seconds, `ms` since he came on. */
  update(dt: number, ms: number): void {
    this._ms = ms;
    if (this._clock.step(this._mercy() ? Infinity : ms)) this._open();
    if (this._bubble && !this._bubble.update(dt)) this._dropBubble();
    if (this._gang.length === 0) return;
    this._turn += dt * L.turnPerS;
    for (const h of this._gang) this._place(h, dt);
    this._gang = this._gang.filter((h) => {
      if (h.off * 1000 < L.offMs) return true;
      h.img.destroy();
      return false;
    });
  }

  private _gather(): void {
    const { scene } = this._t;
    const files = villainOf(this._placeId)?.retinue?.files ?? [];
    this._fx.ring(this._t.x, this._t.y, 3.2, COLOUR.danger);
    if (files.length === 0 && bossClearOn()) {
      this._dropBubble();
      this._bubble = new StandBubble(this._t, this._fx, this._clock.left);
      return;
    }
    this._size = L.sizePx[view.portrait ? 'portrait' : 'landscape'];
    for (let i = 0; i < this._clock.left; i++) {
      const f = files[i % Math.max(1, files.length)];
      const own = f ? SPRITE_KEYS.visitor(asVisitorId(f)) : '';
      const key = own && scene.textures.exists(own) ? own : SHIELD_KEY;
      const img = scene.add.image(-9999, 0, key).setDepth(L.depth);
      img.setScale(this._size / Math.max(img.width, img.height));
      this._gang.push({ img, slot: i / this._clock.left, come: 0, off: -1, dir: 1 });
    }
  }

  private _place(h: Henchman, dt: number): void {
    const { img } = h;
    if (h.off >= 0) {
      h.off += dt;
      img.x += h.dir * L.offPx.x * dt;
      img.y += (L.offPx.fall * h.off - L.offPx.up) * dt;
      img.rotation += h.dir * L.spinPerS * dt;
      img.setAlpha(Math.max(0, Math.min(1, 2 - (h.off * 2000) / L.offMs)));
      return;
    }
    h.come = Math.min(1, h.come + (dt * 1000) / L.inMs);
    const away = (1 - h.come) ** 2 * L.fromPx;
    const a = this._turn + h.slot * Math.PI * 2;
    const t = this._t;
    img
      .setPosition(
        t.x + Math.cos(a) * (t.size * L.ring.x + away),
        t.y + Math.sin(a) * (t.size * L.ring.y + away),
      )
      .setFlipX(Math.sin(a) < 0);
  }

  /** The one nearest the front goes: a splash, a few coins and a tumble off the stage. */
  private _knockOff(): void {
    this._bubble?.hit();
    const up = this._gang.filter((h) => h.off < 0);
    const h = up.sort((a, b) => b.img.y - a.img.y)[0];
    if (!h) return;
    h.off = 0;
    h.dir = h.img.x < this._t.x ? -1 : 1;
    this._fx.splash(h.img.x, h.img.y, 9, 1.2, COLOUR.waterBlue);
    this._fx.coins(h.img.x, h.img.y, 3);
  }

  /** The stand is over: whoever is left scatters and he can be hurt again. */
  private _open(): void {
    this._bubble?.pop();
    for (const h of this._gang) {
      if (h.off >= 0) continue;
      h.off = 0;
      h.dir = h.img.x < this._t.x ? -1 : 1;
    }
    this._fx.ring(this._t.x, this._t.y, 3.4, COLOUR.sunnyGold);
    this._fx.kick(true);
  }

  private _dropBubble(): void {
    this._bubble?.destroy();
    this._bubble = null;
  }

  destroy(): void {
    this._dropBubble();
    for (const h of this._gang) h.img.destroy();
    this._gang = [];
  }
}
