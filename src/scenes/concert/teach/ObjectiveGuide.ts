/**
 * Picks the one objective each frame (objective.ts) from the live Concert and marks it: a single
 * pulsing gold ring and a bouncing arrow drawn above the instruments. Every hand in the first-run
 * teaching asks this for its target, so the ring, the hand and the demo drag always agree.
 */

import Phaser from 'phaser';

import { SpinnerState } from '../../../entities/spinner/spinner.types';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import {
  isReachable,
  nextDwell,
  objectivePoint,
  padlockNeeds,
  pickObjective,
  settled,
  type Objective,
  type Pt,
  type Spot,
} from './objective';
import { TEACH_DEPTH } from './teach.data';

const RING_KEY = 'objective-ring';
const ARROW_KEY = 'objective-arrow';
const RING_BASE = 60;
const RING_STROKE = 7;
const ARROW_PX = 26;
const PULSE = { period: 900, amount: 0.1, alpha: 0.9 } as const;
/** The stronger pulse once the player has ignored the target for a long while (nagEscalation.ts). */
const PULSE_STRONG = { period: 520, amount: 0.28, alpha: 1 } as const;
const BOUNCE = { period: 700, px: 12, gap: 30 } as const;
/** The marks sit above the instruments, the buy bar and the hand's own ring. */
const MARK_DEPTH = TEACH_DEPTH - 1;

export class ObjectiveGuide {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private _now: Objective | null = null;
  private _dwell = 0;
  private _last = 0;

  constructor(private readonly _kit: ConcertKit) {
    const scene = _kit.scene;
    bakeGraphics(scene, ARROW_KEY, ARROW_PX + 6, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).lineStyle(4, COLOUR.ink, 1);
      const pts = [
        { x: 0, y: ARROW_PX },
        { x: -ARROW_PX * 0.8, y: -ARROW_PX * 0.5 },
        { x: ARROW_PX * 0.8, y: -ARROW_PX * 0.5 },
      ];
      g.fillPoints(pts, true).strokePoints(pts, true);
    });
    bakeGraphics(scene, RING_KEY, RING_BASE + RING_STROKE + 4, (g) => {
      g.lineStyle(RING_STROKE, COLOUR.sunnyGold, 1).strokeCircle(0, 0, RING_BASE);
      g.lineStyle(2, COLOUR.ink, 0.85).strokeCircle(0, 0, RING_BASE + RING_STROKE / 2 + 1);
    });
    this._ring = addBaked(scene, RING_KEY).setDepth(MARK_DEPTH).setVisible(false);
    this._arrow = addBaked(scene, ARROW_KEY).setDepth(MARK_DEPTH).setVisible(false);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this._ring.destroy();
      this._arrow.destroy();
    });
  }

  /** The objective chosen this frame (null: nothing to point at). */
  get objective(): Objective | null {
    return this._now;
  }

  /** Where a hand's fingertip should be: the objective's centre, a little ahead of a mover. */
  get point(): Pt | null {
    return this._now ? objectivePoint(this._now) : null;
  }

  /** Where a thumb-drag demo should aim: the objective's place, or null while the stick cannot reach it. */
  get reachablePoint(): Pt | null {
    return isReachable(this._now) ? this.point : null;
  }

  /** True once the player's own aim has sat on the objective long enough for the hand to go away. */
  get settled(): boolean {
    return settled(this._dwell);
  }

  /** Chooses the objective for this frame (scene clock `now` and play time `playMs`, ms; `quietToo`: slow instruments count as stopped). Call before anything reads it. */
  choose(now: number, playMs: number, quietToo = false, buyable = false): void {
    const kit = this._kit;
    const dt = Math.min(100, Math.max(0, now - this._last));
    this._last = now;
    const hand = kit.input.hasAimed() ? kit.fire.hand : null;
    const all = kit.wall.spinners.map((s, i) => ({
      id: String(i),
      x: s.x,
      y: s.y,
      radius: s.def.r * s.scaleX,
      speed: s.playingSpeed,
    }));
    // A padlock waits for the band: whatever is not yet full speed needs water, never a full one.
    const stopped = quietToo
      ? padlockNeeds(all)
      : kit.wall.spinners
          .map((s, i) => ({ s, spot: all[i] }))
          .filter(({ s }) => s.playingState === SpinnerState.STOPPED)
          .map(({ spot }) => spot);
    const reach = (t: Spot | null, reachable: boolean): Spot | null =>
      t ? { ...t, reachable } : null;
    this._now = pickObjective({
      playMs,
      popups: kit.flyers.targets.map((t) => ({
        x: t.x,
        y: t.y,
        radius: t.hitRadius,
        lead: t.lead,
      })),
      chair: reach(kit.ghost.spot, kit.ghost.aimPoints.length > 0),
      prize: reach(kit.crate.spot, kit.crate.aimPoints.length > 0),
      stopped,
      from: hand ?? { x: view.centreX, y: view.centreY },
      keep: this._now?.kind === 'instrument' ? this._now.id : null,
      padlockFirst: quietToo && !buyable,
    });
    this._dwell = nextDwell(this._dwell, hand, this._now, dt);
  }

  /** Draws the ring and arrow on the objective (or hides them); `strong`: the ignored-target pulse. */
  mark(now: number, show: boolean, strong = false): void {
    const o = this._now;
    const on = show && o !== null && !this.settled;
    this._ring.setVisible(on);
    this._arrow.setVisible(on);
    if (!on || !o) return;
    const at = objectivePoint(o);
    const pulse = strong ? PULSE_STRONG : PULSE;
    const beat = Math.sin((now / pulse.period) * Math.PI * 2);
    this._ring
      .setPosition(at.x, at.y)
      .setScale((BAKED_SCALE * (o.radius + 8) * (1 + pulse.amount * beat)) / RING_BASE)
      .setAlpha(pulse.alpha);
    const bounce = Math.abs(Math.sin((now / BOUNCE.period) * Math.PI)) * BOUNCE.px;
    this._arrow.setPosition(at.x, at.y - o.radius - BOUNCE.gap - bounce).setScale(BAKED_SCALE);
  }
}
