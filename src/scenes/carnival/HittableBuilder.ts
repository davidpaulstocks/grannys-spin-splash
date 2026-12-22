/** Builds the list of things a bolt may hit this frame, reusing one pool of records. */

import type { CarnivalBoss } from './CarnivalBoss';
import type { Hittable } from './CarnivalFire';
import type { CarnivalTarget } from './CarnivalTarget';

const MISSILE_HIT_PX = 38;

export class HittableBuilder {
  private readonly _slots: Hittable[] = [];

  /** Solid targets (blockers first, so water reaches what hides a musician), then live missiles. */
  build(targets: readonly CarnivalTarget[], boss: CarnivalBoss | null): Hittable[] {
    let n = 0;
    const put = (
      id: number,
      kind: Hittable['kind'],
      x: number,
      y: number,
      r: number,
      ref: unknown,
    ): void => {
      const slot = this._slots[n] ?? (this._slots[n] = { id, kind, x, y, r, ref });
      slot.id = id;
      slot.kind = kind;
      slot.x = x;
      slot.y = y;
      slot.r = r;
      slot.ref = ref;
      n++;
    };
    const ordered = targets
      .filter((t) => t.solid)
      .sort((a, b) => (b.def.kind === 'blocker' ? 1 : 0) - (a.def.kind === 'blocker' ? 1 : 0));
    for (const t of ordered) put(t.id, 'target', t.x, t.y, t.hitRadius, t);
    for (const m of boss?.missiles ?? [])
      if (m.on) put(m.id, 'missile', m.x, m.y, MISSILE_HIT_PX, m);
    return this._slots.slice(0, n);
  }
}
