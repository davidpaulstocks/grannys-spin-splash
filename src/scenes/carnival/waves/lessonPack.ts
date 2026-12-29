/**
 * The PACK formation (the charge lesson's wave): a tight honeycomb stack of slow, harmless creatures
 * floating high over the launcher. They drop in from above, then sway gently as one; they never flee and
 * never hurt. Each takes two plain hits and a neighbour's chain splash passes them by (`packGuard`), so a
 * throw only dents the stack while a charged blast takes the lot. They are placed here each frame before
 * the field steps (a swaying creature with its sway and fall zeroed, so its own motion leaves them be).
 */

import { CALM_WAVES } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import { PACK } from '../charge/chargeLesson.data';
import { holdForLesson, setPackOut } from '../charge/packGuard';
import { packDrift, packSlots } from '../charge/lessonRules';
import { PORTRAIT_SIZE_SCALE } from '../carnival.data';
import { targetDef } from '../targets.data';

interface Member {
  readonly t: CarnivalTarget;
  readonly dx: number;
  readonly dy: number;
  readonly phase: number;
}

export class LessonPack {
  private readonly _members: Member[] = [];
  private _t = 0;
  private _cx = 0;
  private _cy = 0;

  /** Throws the pack onto `field` over the launcher at x `muzzleX`; returns how many came. */
  constructor(
    field: TargetField,
    muzzleX: number,
    private readonly _def: string = PACK.defId,
  ) {
    const portrait = view.portrait;
    const grid = pick<{ cols: number; rows: number }>(
      portrait ? PACK.portrait : PACK.landscape,
      CALM_WAVES.pack,
    );
    const size = targetDef(this._def).size * (portrait ? PORTRAIT_SIZE_SCALE : 1);
    const b = field.bounds;
    const slots = packSlots(grid.cols, grid.rows, size);
    const halfW = Math.max(...slots.map((s) => Math.abs(s.dx))) + size / 2;
    this._cx = Math.min(b.right - halfW, Math.max(b.left + halfW, muzzleX));
    this._cy = b.top + (b.bottom - b.top) * PACK.centreShare;
    slots.forEach((s, i) => {
      const at = { x: this._cx + s.dx, y: this._cy + s.dy - view.height };
      const t = field.spawn(this._def, { speedScale: 0, hpScale: 1, hp: PACK.hp, at });
      if (!t) return;
      holdForLesson(t, true);
      this._members.push({ t, dx: s.dx, dy: s.dy, phase: i * 1.7 });
    });
    setPackOut(true);
    this._place();
  }

  /** The members still to be popped. */
  get live(): CarnivalTarget[] {
    return this._members.map((m) => m.t).filter((t) => t.alive && t.state === 'live');
  }

  get count(): number {
    return this._members.length;
  }

  /** Ms since it was thrown. */
  get age(): number {
    return this._t;
  }

  /** The stack's centre now. */
  get centre(): { x: number; y: number } {
    const d = packDrift(this._t);
    return { x: this._cx + d.x, y: this._cy + d.y };
  }

  /** One frame (before the field steps): `dtMs` world ms. */
  update(dtMs: number): void {
    this._t += dtMs;
    this._place();
  }

  private _place(): void {
    const d = packDrift(this._t);
    const drop = (1 - d.arrive) * view.height;
    for (const m of this._members) {
      const t = m.t;
      if (!t.alive || t.state !== 'live') {
        holdForLesson(t, false);
        continue;
      }
      const w = Math.sin(this._t / 700 + m.phase) * PACK.wobblePx;
      const x = this._cx + m.dx + d.x + w;
      const y = this._cy + m.dy + d.y - drop + Math.cos(this._t / 830 + m.phase) * PACK.wobblePx;
      t.m.x = t.m.cx = x;
      t.m.y = t.m.cy = y;
      // A swaying creature with no sway and no fall stays exactly where it is put (`behaviours.ts`).
      t.m.vx = t.m.vy = 0;
      t.m.amp = 0;
      t.m.life = Infinity;
    }
  }

  /** Lets every member go (the scene's end). */
  destroy(): void {
    setPackOut(false);
    for (const m of this._members) {
      holdForLesson(m.t, false);
    }
  }
}
