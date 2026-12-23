/**
 * The lock-on: like a fighter pilot's target lock, four gold corner brackets start wide round the
 * creature the aim has found and snap in onto its body with a "clack", a dashed ring turns inside
 * them, and the creature gives a tiny pop and a quiet tick. A lock that moves to another creature
 * slides across; a moving creature keeps its brackets; a fan of bombs locks up to three. When the
 * shot is fired the brackets flash and fade. Baked pictures, a pooled set of three, no tweens.
 */

import Phaser from 'phaser';

import { COLOUR } from '../../../../utils/colour';
import { LOW_POWER } from '../../../../config';
import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import {
  CORNER_ARM,
  LOCK_ART,
  LOCK_SCALE,
  RING_R,
  bakeLockArt,
  cornerPic,
  lockRingPic,
} from './lockArt';
import { lockHooks, setLocked } from './lockRegistry';
import {
  LOCK,
  bracketAlpha,
  bracketScale,
  freeSlot,
  leadChevron,
  reconcile,
  slideShare,
  type LockTarget,
  type SlotState,
} from './lockRules';

const DEPTH = 66;
const CORNER_SIGNS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

class Slot {
  readonly st: SlotState = freeSlot();
  readonly corners: Phaser.GameObjects.Image[];
  readonly ring: Phaser.GameObjects.Image;
  readonly chevron: Phaser.GameObjects.Image;
  data: LockTarget | null = null;
  x = 0;
  y = 0;
  fromX = 0;
  fromY = 0;
  slideMs: number = LOCK.slideMs;
  ageMs = 0;
  flashMs = 0;
  half = 0;

  constructor(scene: Phaser.Scene) {
    const add = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(DEPTH).setScale(LOCK_SCALE).setVisible(false);
    const corner = cornerPic(scene, CORNER_ARM);
    this.corners = CORNER_SIGNS.map((_, i) => add(corner.key).setRotation((i * Math.PI) / 2));
    this.ring = add(lockRingPic(scene, RING_R).key);
    this.chevron = add(LOCK_ART.chevron);
  }

  hide(): void {
    for (const c of this.corners) c.setVisible(false);
    this.ring.setVisible(false);
    this.chevron.setVisible(false);
  }

  destroy(): void {
    for (const c of this.corners) c.destroy();
    this.ring.destroy();
    this.chevron.destroy();
  }
}

export class LockOn {
  private readonly _slots: Slot[];
  private _want: readonly LockTarget[] = [];
  private _clock = 0;
  private _tickAt = -1e9;
  private readonly _tick = (_t: number, dt: number): void => this._update(dt);

  constructor(private readonly _scene: Phaser.Scene) {
    bakeLockArt(_scene);
    this._slots = Array.from({ length: LOCK.maxSlots }, () => new Slot(_scene));
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
  }

  /** The creatures to wear brackets this frame (call every frame; an empty list lets go). */
  set(targets: readonly LockTarget[]): void {
    this._want = targets;
  }

  /** The shot is fired: every lock flashes and fades out. */
  fired(): void {
    for (const s of this._slots) {
      if (s.st.id === null || s.st.frozen) continue;
      s.st.frozen = true;
      s.flashMs = LOCK.flashMs;
    }
  }

  private _update(dtMs: number): void {
    this._clock += dtMs;
    const byId = new Map(this._want.map((t) => [t.id, t] as const));
    const states = this._slots.map((s) => s.st);
    for (const e of reconcile(
      states,
      this._want.map((t) => t.id),
      dtMs,
    )) {
      const s = this._slots[e.slot] as Slot;
      const t = byId.get(e.id);
      if (e.kind === 'acquire' && t) {
        s.x = t.seenX;
        s.y = t.seenY;
        s.slideMs = LOCK.slideMs;
        s.ageMs = 0;
        this._announce(e.id);
      } else if (e.kind === 'switch') {
        s.fromX = s.x;
        s.fromY = s.y;
        s.slideMs = 0;
        s.ageMs = LOCK.acquireMs * 0.5;
        this._announce(e.id);
      } else if (e.kind === 'release') s.hide();
    }
    const live: number[] = [];
    for (const s of this._slots) {
      if (s.st.id === null) continue;
      const t = s.st.frozen ? s.data : (byId.get(s.st.id) ?? s.data);
      if (!t) continue;
      s.data = t;
      this._draw(s, t, dtMs);
      if (!s.st.frozen && s.st.lostMs === 0) live.push(s.st.id);
    }
    setLocked(live);
  }

  private _announce(id: number): void {
    lockHooks.onLock?.(id);
    if (this._clock - this._tickAt < LOCK.tickGapMs) return;
    this._tickAt = this._clock;
    audioOrchestra.tick(false);
  }

  private _draw(s: Slot, t: LockTarget, dtMs: number): void {
    s.ageMs += dtMs;
    if (s.st.frozen) {
      s.flashMs -= dtMs;
      if (s.flashMs <= 0) {
        s.st.frozen = false;
        s.st.id = null;
        s.data = null;
        s.hide();
        return;
      }
    }
    // Follow the body the player sees; after a hand-over, slide from the old spot.
    s.slideMs += dtMs;
    if (!s.st.frozen) {
      const k = slideShare(s.slideMs);
      s.x = s.fromX + (t.seenX - s.fromX) * k;
      s.y = s.fromY + (t.seenY - s.fromY) * k;
      if (k >= 1) {
        s.fromX = s.x;
        s.fromY = s.y;
      }
    }
    const flash = s.st.frozen ? 1 - s.flashMs / LOCK.flashMs : 0;
    const lost = Math.min(1, s.st.lostMs / LOCK.holdMs);
    const slideBump = 0.28 * (1 - slideShare(s.slideMs));
    const scale = s.st.frozen
      ? 1 + 0.5 * flash
      : bracketScale(s.ageMs) * (1 + slideBump + 0.18 * lost);
    const alpha = (s.st.frozen ? 1 - flash : bracketAlpha(s.ageMs) * (1 - 0.8 * lost)) * 0.97;
    const tint = s.st.frozen ? 0xffffff : COLOUR.sunnyGold;
    // Each bracket is drawn from the baked size nearest its arm, so a big creature's lock is as crisp as a small one's.
    const arm = cornerPic(this._scene, Math.max(0.8, Math.min(2.4, t.half / 46)) * CORNER_ARM);
    s.half = t.half;
    CORNER_SIGNS.forEach(([sx, sy], i) => {
      (s.corners[i] as Phaser.GameObjects.Image)
        .setTexture(arm.key)
        .setOrigin(arm.origin, arm.origin)
        .setVisible(true)
        .setPosition(s.x + sx * t.half * scale, s.y + sy * t.half * scale)
        .setScale(arm.scale)
        .setTint(tint)
        .setAlpha(alpha);
    });
    const spin = LOW_POWER ? 0 : this._clock * 0.001 * LOCK.spinRadS;
    const pulse = LOW_POWER
      ? 0.7
      : 0.6 + 0.25 * Math.sin(this._clock * 0.001 * LOCK.pulseHz * Math.PI * 2);
    const ring = lockRingPic(this._scene, t.half * 0.74 * scale);
    s.ring
      .setTexture(ring.key)
      .setVisible(true)
      .setPosition(s.x, s.y)
      .setRotation(spin)
      .setScale(ring.scale)
      .setTint(tint)
      .setAlpha(alpha * pulse);
    const lead = s.st.frozen ? null : leadChevron(t);
    if (lead) {
      s.chevron
        .setVisible(true)
        .setPosition(t.x + lead.dx * 18, t.y + lead.dy * 18)
        .setRotation(Math.atan2(lead.dy, lead.dx))
        .setTint(COLOUR.sunnyGold)
        .setAlpha(alpha);
    } else s.chevron.setVisible(false);
  }

  destroy(): void {
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    for (const s of this._slots) s.destroy();
    setLocked([]);
  }
}
