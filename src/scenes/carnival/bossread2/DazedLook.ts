/**
 * How a worn villain shows it, the same for every boss, painted or 3D: he sways and sinks under one ring of
 * gold stars (in front of him and behind him), and rings close in on his weak point while a shot counts.
 * A villain whose 3D body has a dazed clip and stars of its own keeps those and gets only the rings.
 * It only looks: the fight's own numbers say when.
 */

import type Phaser from 'phaser';

import { wearsOwnDaze } from '../../../r3d/rigged/boss/bossSeam';
import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { BOSS_LOOK } from '../BossDamage';
import { bossBarLayout } from '../bossBarRules';
import type { CarnivalBoss } from '../CarnivalBoss';
import { shieldKnocked } from '../charge/shieldKnock';
import { activeDuel } from '../duel/duelSeam';
import { dazeShare, openOr } from '../duel/window/openNow';
import type { JeopardyHost } from '../jeopardy/jeopardyHost';
import { bossShare } from '../jeopardy/mercy/mercyRules';
import { CHANCE, DAZE, WET_TINT } from './bossClear.data';
import { CLEAR_ART, prepareClearArt, RING_R } from './clearArt';
import { chance, chanceRing, dazed, orbitAt, starAt, type BossNow } from './clearRules';

type Img = Phaser.GameObjects.Image;

/** The star's and the orbit's pictures measure this many px across. */
const STAR_PX = 60;
const ORBIT_HALF = 100;

export class DazedLook {
  private readonly _stars: Img[];
  private readonly _orbit: Img;
  private readonly _rings: Img[];
  private _boss: CarnivalBoss | null = null;
  private _guards = false;
  /** His own body shows it: no stars and no sway from here. */
  private _own = false;
  private _t = 0;
  /** How dazed he looks, and how strongly the shot is called, 0 to 1. */
  private _daze = 0;
  private _call = 0;

  constructor(private readonly _h: JeopardyHost) {
    const { scene } = _h;
    prepareClearArt(scene);
    const add = (key: string, depth: number): Img =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._orbit = add(CLEAR_ART.orbit, DAZE.depthFar).setAlpha(0);
    this._stars = Array.from({ length: DAZE.stars }, () => add(CLEAR_ART.star, DAZE.depthNear));
    this._rings = Array.from({ length: CHANCE.rings }, () => add(CLEAR_ART.ring, CHANCE.depth));
  }

  /** What is showing (the debug read-out). */
  get shown(): { daze: number; call: number } {
    return { daze: this._daze, call: this._call };
  }

  /** One frame of `ms`, after the fight has moved. */
  update(ms: number): void {
    const boss = this._h.boss();
    if (boss !== this._boss) this._adopt(boss);
    const dt = Math.min(ms, 100) / 1000;
    this._t += dt;
    this._own = !!boss && wearsOwnDaze(boss.target);
    const now = boss ? this._read(boss) : null;
    const ease = (v: number, on: boolean): number =>
      Math.min(1, Math.max(0, v + (on ? dt : -dt) * DAZE.easePerS));
    this._daze = boss ? ease(this._daze, !!now && dazed(now)) : 0;
    this._call = boss ? ease(this._call, !!now && chance(now)) : 0;
    const w = boss?.weakNow() ?? { x: 0, y: 0, r: 1 };
    this._drawStars(w, boss?.target.y ?? 0, boss?.target.size ?? 1);
    this._drawRings(w);
  }

  private _read(b: CarnivalBoss): BossNow {
    const open = openOr(b.atk.open || shieldKnocked());
    if (!open) this._guards = true;
    return {
      share: dazeShare(bossShare(b.hp, b.maxHp)),
      fighting: b.state === 'fight' && !b.dmg.quiet,
      winding: b.atk.tell > 0 && !openOr(false),
      standing: b.dmg.pace.stand.up,
      open,
      guards: this._guards,
    };
  }

  private _drawStars(w: { x: number; y: number; r: number }, y: number, size: number): void {
    const on = this._daze > 0 && !this._own;
    const bar = bossBarLayout(view.left, view.right, view.top, view.portrait);
    const at = orbitAt(w, y, size, bar.rimBottom);
    const half = size * DAZE.orbit * (0.7 + 0.3 * this._daze);
    const k = (BAKED_SCALE * half) / ORBIT_HALF;
    this._orbit
      .setVisible(on)
      .setPosition(at.x, at.y)
      .setScale(k)
      .setAlpha(this._daze * 0.5);
    const n = lightFx() ? DAZE.starsLight : DAZE.stars;
    this._stars.forEach((s, i) => {
      s.setVisible(on && i < n);
      if (!on || i >= n) return;
      const p = starAt(i, n, this._t);
      const px = (DAZE.farPx + (DAZE.nearPx - DAZE.farPx) * p.near) * this._daze;
      const sc = (BAKED_SCALE * px) / STAR_PX;
      s.setPosition(at.x + p.x * half, at.y + p.y * half)
        .setScale(sc * p.wide, sc)
        .setDepth(p.near > 0.5 ? DAZE.depthNear : DAZE.depthFar);
    });
  }

  private _drawRings(w: { x: number; y: number; r: number }): void {
    const n = lightFx() ? CHANCE.ringsLight : CHANCE.rings;
    this._rings.forEach((g, i) => {
      // In a duel his weak point's own gold ring is the one sign that he is open.
      const on = this._call > 0 && i < n && !activeDuel();
      g.setVisible(on);
      if (!on) return;
      const c = chanceRing(i, n, this._t);
      g.setPosition(w.x, w.y)
        .setScale((BAKED_SCALE * w.r * c.r) / RING_R)
        .setAlpha(c.alpha * this._call);
    });
  }

  /** A new villain: his picture sways, sinks and keeps its dizzy face while he is dazed (on top of his own look). */
  private _adopt(boss: CarnivalBoss | null): void {
    this._boss = boss;
    this._guards = false;
    if (!boss) return;
    const { target } = boss;
    const own = target.onPlace;
    target.onPlace = (img) => {
      own?.(img);
      if (this._boss === boss) this._pose(img, target.size, target.def.poses);
    };
  }

  private _pose(img: Img, size: number, poses?: { idle: string; hurt: string }): void {
    if (img.isTinted && img.tintTopLeft === BOSS_LOOK.wetTint) img.setTint(WET_TINT);
    const k = this._daze;
    if (k <= 0 || this._own) return;
    if (poses && k > 0.5 && img.texture.key === poses.idle && img.scene.textures.exists(poses.hurt))
      img.setTexture(poses.hurt);
    img.rotation += Math.sin(this._t * Math.PI * 2 * DAZE.swayHz) * DAZE.swayRad * k;
    img.scaleY *= 1 - DAZE.squash * k;
    img.y += size * DAZE.dropShare * k;
  }

  destroy(): void {
    for (const o of [this._orbit, ...this._stars, ...this._rings]) o.destroy();
  }
}
