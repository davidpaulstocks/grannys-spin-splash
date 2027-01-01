/**
 * The idle cue (phone1): a player who has not thrown for 5 s of play (1.5 s before the very first throw) sees a
 * pulsing gold ring on the nearest creature and the hint hand pointing at it, until the next throw. The ring is baked
 * once; nothing is drawn while the cue is away. Never during a boss, a pause, a cage or the end-of-place moments.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { bakeGraphicsAt, BAKED_SCALE } from '../utils/bake';
import { RENDER_SCALE } from '../config';
import { COLOUR } from '../utils/colour';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../ui/hand.data';
import { view } from '../utils/view';
import { deskOwnsHints } from '../scenes/carnival/deskfirst/deskfirstState';
import { cueDue, nearestOnScreen, ringPulse, type Spot } from './idleCueRules';
import { IDLE_CUE } from './phone1.data';
import { phone1On } from './phone1';

const RING_KEY = 'phone1-idle-ring';

/** What the cue reads of the scene. */
export interface CueHost {
  readonly scene: Phaser.Scene;
  /** Throws so far. */
  shots(): number;
  /** Creatures a throw can hit now, with where they are. */
  spots(): Spot[];
  /** Where the launcher is (the cue points at the creature nearest it). */
  from(): { x: number; y: number };
  /** True while play is live and nothing else (a boss, a cage, a result) owns the screen. */
  live(): boolean;
}

export class IdleCue {
  private _since = 0;
  private _seenShots = 0;
  private _ring: Phaser.GameObjects.Image | null = null;
  private _hand: Phaser.GameObjects.Image | null = null;
  private _on = false;
  private _clock = 0;

  constructor(private readonly _h: CueHost) {
    _h.scene.events.on(Phaser.Scenes.Events.UPDATE, this._update, this);
    _h.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** Whether the cue is showing (test builds read it). */
  get showing(): boolean {
    return this._on;
  }

  private _update(_t: number, dt: number): void {
    const step = Math.min(dt, IDLE_CUE.maxDtMs);
    const shots = this._h.shots();
    if (shots !== this._seenShots) {
      this._seenShots = shots;
      this._since = 0;
      this._hide();
    }
    if (!this._h.live()) return this._hide();
    this._since += step;
    this._clock += step;
    if (!cueDue(this._since, shots)) return;
    const near = nearestOnScreen(this._h.spots(), this._h.from(), {
      left: view.left + 40,
      right: view.right - 40,
      top: view.top + 160,
      bottom: view.bottom - 260,
    });
    if (!near) return this._hide();
    this._show(near);
  }

  private _make(): void {
    const s = this._h.scene;
    const half = IDLE_CUE.ringHalf + IDLE_CUE.ringWidth + 4;
    bakeGraphicsAt(s, RING_KEY, half, half, RENDER_SCALE, (g) => {
      g.lineStyle(IDLE_CUE.ringWidth + 5, COLOUR.ink, 0.85).strokeCircle(0, 0, IDLE_CUE.ringHalf);
      g.lineStyle(IDLE_CUE.ringWidth, COLOUR.sunnyGold, 1).strokeCircle(0, 0, IDLE_CUE.ringHalf);
    });
    this._ring = s.add.image(0, 0, RING_KEY).setDepth(IDLE_CUE.depth).setScale(BAKED_SCALE);
    // The hand only after the first throw has been missed for a while: the first hand of a first-ever run is `FirstHand`'s.
    if (s.textures.exists(SPRITE_KEYS.hintHand)) {
      this._hand = s.add
        .image(0, 0, SPRITE_KEYS.hintHand)
        .setDepth(IDLE_CUE.handDepth)
        .setOrigin(HAND_TIP.x, HAND_TIP.y);
      this._hand.setScale(HAND_DISPLAY_HEIGHT / this._hand.height);
    }
  }

  private _show(at: Spot): void {
    if (!this._ring) this._make();
    this._on = true;
    const pulse = ringPulse(this._clock);
    this._ring
      ?.setVisible(true)
      .setPosition(at.x, at.y)
      .setScale(BAKED_SCALE * pulse);
    const press = Math.sin((this._clock / 1000) * Math.PI * 2 * 1.1) * 0.5 + 0.5;
    // Before the first throw the hand is `FirstHand`'s own: only the ring is added.
    this._hand
      ?.setVisible(this._h.shots() > 0)
      .setPosition(at.x, at.y + IDLE_CUE.handDrop + 22 * (1 - press));
  }

  private _hide(): void {
    if (!this._on) return;
    this._on = false;
    this._ring?.setVisible(false);
    this._hand?.setVisible(false);
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._update, this);
    this._ring?.destroy();
    this._hand?.destroy();
    this._ring = this._hand = null;
  }
}

/** Reads a carnival scene the way the cue needs, or null when phone1 is off. */
export function attachIdleCue(scene: Phaser.Scene): IdleCue | null {
  if (!phone1On()) return null;
  interface S {
    state?: { mode: string };
    _field?: {
      list: { id: number; x: number; y: number; solid: boolean; def: { kind: string } }[];
    };
    _fire?: { shots: number };
    _boss?: unknown;
    _cage?: { active?: boolean } | null;
  }
  const s = scene as unknown as S;
  if (!s.state || !s._field || !s._fire) return null;
  return new IdleCue({
    scene,
    shots: () => s._fire?.shots ?? 0,
    spots: () =>
      (s._field?.list ?? [])
        .filter((t) => t.solid && t.def.kind !== 'boss')
        .map((t) => ({ id: t.id, x: t.x, y: t.y })),
    from: () => ({ x: view.centreX, y: view.bottom - 200 }),
    live: () =>
      s.state?.mode === 'play' && !s._boss && !(s._cage?.active ?? false) && !deskOwnsHints(),
  });
}
