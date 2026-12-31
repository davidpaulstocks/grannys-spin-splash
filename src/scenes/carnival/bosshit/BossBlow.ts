/**
 * The boss's blow, seen: while he rears back crows scatter and a red ring swells on the ground where
 * it will land; the thing he throws at Granny is a stuffed straw FIST on a plaid sleeve that comes from
 * his shoulder, with motion lines, swelling toward the camera (below the play line `MinionSlam` carries
 * it on, wearing the same picture); at the impact a comic burst, a red-orange flash, straw and feathers,
 * the world's slow beat, a boing and his cackle, and the lost heart swells in the middle of the screen,
 * cracks and falls (`HeartPop`). Pictures only; what hurts and when is `Jeopardy`'s. Numbers: `bosshit.data.ts`.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { vibrate } from '../jeopardy/damageAudio';
import type { CarnivalBoss } from '../CarnivalBoss';
import { activeDuel } from '../duel/duelSeam';
import type { JeopardyHost } from '../jeopardy/jeopardyHost';
import type { ThreatLike } from '../jeopardy/MinionSlam';
import { playBoing, playBossSting, playCackle } from './bossHitAudio';
import {
  bakeHitArt,
  FIST_GLOVE_W,
  FIST_TEX_W,
  HIT_ART,
  RING_HALF_W,
  SLEEVE_HALF_H,
  SMEAR_HALF_H,
} from './bossHitArt';
import { blowShare, ringLook, smearAlpha } from './bossHitRules';
import { AttackArc } from './AttackArc';
import { bossAtkOn } from './bossHitRuntime';
import { BlowBurst } from './BlowBurst';
import { BLOW, FIST, WARN } from './bosshit.data';
import { HeartPop } from './HeartPop';

/** Where a fist is and how wide its glove shows (px). */
export interface FistSpot {
  key: object;
  x: number;
  y: number;
  /** Its width on screen now, px. */
  w: number;
}

interface Slot {
  fist: Phaser.GameObjects.Image;
  sleeve: Phaser.GameObjects.Image;
  smear: Phaser.GameObjects.Image;
}

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export class BossBlow {
  private readonly _slots: Slot[];
  private readonly _rings: Phaser.GameObjects.Image;
  private readonly _pop: HeartPop;
  private readonly _burst: BlowBurst;
  private readonly _arc: AttackArc;
  /** Old look (a glove on a pole) when `?bossatk=0` or the switch is off. */
  private readonly _glove = !bossAtkOn();
  private _from: { x: number; y: number } | null = null;
  private _prev = new Map<object, { x: number; y: number }>();
  private _warnMs = 0;
  private _warnLen = 1;
  private _clock = 0;
  private _gone = false;
  private _fought = false;
  /** The red ring's centre on the floor (set from the rig's floor point). */
  private _ringAt = { x: 0, y: 0 };

  constructor(private readonly _h: JeopardyHost) {
    const s = _h.scene;
    bakeHitArt(s);
    const mk = (key: string, d: number): Phaser.GameObjects.Image =>
      s.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._slots = Array.from({ length: FIST.cap }, () => ({
      fist: mk(HIT_ART.fist, FIST.depth),
      sleeve: mk(HIT_ART.sleeve, FIST.sleeveDepth),
      smear: mk(HIT_ART.smear, FIST.smearDepth).setBlendMode(Phaser.BlendModes.ADD),
    }));
    this._rings = mk(HIT_ART.ring, WARN.depth);
    this._burst = new BlowBurst(s);
    this._arc = new AttackArc(s);
    this._pop = new HeartPop(s, _h);
  }

  /** The heart that was lost swells at the middle of the screen, cracks and falls. */
  popHeart(): void {
    this._pop.start();
  }

  /** He rears back (`tellMs` before the throw): the crows scatter, the sting sounds, and the ring begins to swell where it will land. */
  windup(x: number, y: number, tellMs: number): void {
    playBossSting(Math.min(0.9, tellMs / 1000));
    this._beginRing(tellMs + 800);
    this._burst.scatter(x, y);
  }

  /** What MinionSlam shows in place of a thrown thing: the fist while a villain fights, else its own picture (null). */
  skin(boss: CarnivalBoss | null): { key: string; px: number } | null {
    return this._glove && boss?.state === 'fight'
      ? { key: HIT_ART.fist, px: (FIST.px * FIST_TEX_W) / FIST_GLOVE_W }
      : null;
  }

  /** One frame: the fist (a boss's) and the warning ring (anything that can hurt). */
  drive(
    dtMs: number,
    boss: CarnivalBoss | null,
    threats: readonly ThreatLike[],
    below: readonly FistSpot[],
    lineY: number,
  ): void {
    const from = boss?.state === 'fight' ? { x: boss.target.x, y: boss.target.y } : null;
    // He was fighting and is not (beaten, gone): the warning of a blow that will not come goes with him.
    if (this._fought && !from) this.cancel();
    this._fought = !!from;
    this.frame(dtMs, threats, below, from, lineY);
  }

  /** The red ring starts swelling on the ground under Granny, for about `lenMs` (until the thing arrives). */
  private _beginRing(lenMs: number): void {
    this._warnMs = 0;
    this._warnLen = lenMs;
    const f = this._h.rig()?.floor();
    this._ringAt = { x: f?.x ?? view.centreX, y: (f?.y ?? view.bottom - 70) + 6 };
  }

  /** A blow landed at `at`; `fromBoss` is his own, `big` the last heart. */
  hit(at: { x: number; y: number }, fromBoss: boolean, ko: boolean): void {
    const k = blowShare(fromBoss) * (ko ? 1.2 : 1);
    this._warnMs = Infinity;
    this._rings.setVisible(false);
    this._arc.hide();
    this._burst.impact(at, k, fromBoss ? 'POW!' : 'BONK!');
    const s = this._h.state;
    s.slowMs = Math.max(s.slowMs, BLOW.slowMs * k);
    playBoing(k);
    if (fromBoss)
      this._h.scene.time.delayedCall(BLOW.cackleDelayMs, () => !this._gone && playCackle());
    if (fromBoss) this._h.boss()?.dmg.laugh(1100);
    vibrate(ko ? [90, 40, 90] : [70]);
  }

  /** Fist places this frame: the aimed things above the play line, and what `MinionSlam` holds below it. */
  frame(
    dtMs: number,
    above: readonly ThreatLike[],
    below: readonly FistSpot[],
    from: { x: number; y: number } | null,
    lineY: number,
  ): void {
    this._clock += dtMs;
    this._from = from;
    const spots: FistSpot[] = [];
    const startY = from?.y ?? 0;
    let closest = 0;
    let threats = below.length;
    for (const m of above) {
      if (!m.on || m.aimed === false) continue;
      threats++;
      if (m.y > lineY) continue;
      const k = Math.min(1, Math.max(0, (m.y - startY) / Math.max(1, lineY - startY)));
      closest = Math.max(closest, from ? k : Math.min(1, m.y / Math.max(1, lineY)));
      if (from && (this._glove || m.y > startY))
        spots.push({ key: m, x: m.x, y: m.y, w: FIST.px * lerp(0.5, 1, k) });
    }
    // Only the boss's blow is a fist; every other thing that can hurt keeps its own picture and gets the ring.
    if (from && this._glove)
      for (const b of below) spots.push({ ...b, w: (b.w * FIST_GLOVE_W) / FIST_TEX_W });
    // In a duel the blow already landing starts no new warning (a lunge has come down: there is nothing left to warn of).
    const news = activeDuel() ? threats > below.length : threats > 0;
    if (news && this._warnMs === Infinity) this._beginRing(1500);
    const next = new Map<object, { x: number; y: number }>();
    this._slots.forEach((slot, i) => {
      const sp = spots[i];
      if (!sp) {
        slot.fist.setVisible(false);
        slot.sleeve.setVisible(false);
        slot.smear.setVisible(false);
        return;
      }
      next.set(sp.key, { x: sp.x, y: sp.y });
      const was = this._prev.get(sp.key);
      const speed = was ? (Math.hypot(sp.x - was.x, sp.y - was.y) / Math.max(1, dtMs)) * 1000 : 0;
      if (from) this._place(slot, sp, from, speed);
    });
    this._prev = next;
    this._ring(dtMs, closest, threats > 0, below.length > 0);
    this._step(dtMs);
  }

  private _place(slot: Slot, sp: FistSpot, from: { x: number; y: number }, speed: number): void {
    const dx = sp.x - from.x;
    const dy = sp.y - from.y;
    const dist = Math.max(8, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx) - Math.PI / 2;
    const sc = (sp.w * BAKED_SCALE) / FIST_GLOVE_W;
    slot.fist
      .setVisible(this._glove)
      .setPosition(sp.x, sp.y)
      .setScale(sc * 1.0)
      .setRotation(angle * 0.35);
    // The sleeve spans from his shoulder to the wrist, as wide as the fist is.
    const wrist = sp.w * 0.5;
    const len = Math.max(0, dist - wrist);
    slot.sleeve
      .setVisible(this._glove && len > 6)
      .setPosition(from.x + (dx / dist) * (len / 2), from.y + (dy / dist) * (len / 2))
      .setRotation(angle)
      .setScale(
        (sp.w * FIST.sleeveShare * BAKED_SCALE) / 80,
        (len * BAKED_SCALE) / (2 * SLEEVE_HALF_H),
      );
    const a = smearAlpha(speed) * (this._glove ? 1 : 1.1);
    slot.smear
      .setVisible(a > 0.05)
      .setAlpha(a)
      .setPosition(sp.x - (dx / dist) * sp.w * 0.9, sp.y - (dy / dist) * sp.w * 0.9)
      .setRotation(angle)
      .setScale(
        (sp.w * 1.1 * BAKED_SCALE) / 120,
        ((sp.w * FIST.smearLen * 0.5 * BAKED_SCALE) / (SMEAR_HALF_H * 2)) * 2,
      );
  }

  private _ring(dtMs: number, missileK: number, haveMissile: boolean, below: boolean): void {
    if (this._warnMs === Infinity) return;
    this._warnMs += dtMs;
    const over = !haveMissile && this._warnMs > this._warnLen;
    if (over || this._warnMs > 7000) {
      this._warnMs = Infinity;
      this._rings.setVisible(false);
      this._arc.hide();
      return;
    }
    const k = haveMissile
      ? 0.5 + 0.5 * (below ? 1 : missileK)
      : (0.5 * this._warnMs) / this._warnLen;
    const look = ringLook(k, this._clock);
    this._rings
      .setVisible(true)
      .setPosition(this._ringAt.x, this._ringAt.y)
      .setAlpha(look.alpha)
      .setScale((BAKED_SCALE * look.scale * 1.15 * 230) / (2 * RING_HALF_W));
    if (this._from && !this._glove) this._arc.show(this._from, this._ringAt, this._clock, k);
    else this._arc.hide();
  }

  private _step(dtMs: number): void {
    this._burst.update(dtMs);
    this._pop.update(dtMs);
  }

  /** The blow's pictures are put away (a knock-out, the villain beaten). */
  cancel(): void {
    this._warnMs = Infinity;
    this._rings.setVisible(false);
    this._arc.hide();
    for (const s of this._slots) for (const o of [s.fist, s.sleeve, s.smear]) o.setVisible(false);
  }

  destroy(): void {
    this._gone = true;
    this._pop.destroy();
    for (const s of this._slots) for (const o of [s.fist, s.sleeve, s.smear]) o.destroy();
    this._burst.destroy();
    this._rings.destroy();
    this._arc.destroy();
  }
}
