/**
 * A bomb comes down on the boss where it counts. The sweep meets the edge of his circle, some 200 px before
 * the point his hit is counted at (`sceneHosts.routeBolt`: the nearest to his weak point on the bomb's way),
 * so it burst short of him. Here it flies on, straight, over him to that very point; what it hits there,
 * and what that does to him, is decided as before.
 */

import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFire } from '../CarnivalFire';
import type { Bolt, Deflect, FireHost, Hittable } from '../controls/fire.types';
import { OVER_PACE } from './bossread.data';
import { countedPoint, fliesOn } from './bossReadRules';

/** Bombs that go their own way over him: they burst at the point, without the last stretch. */
const ownWay = (b: Bolt): boolean => !!b.path || !!b.roll || !!b.seek;

/** Wraps the fire's own question each frame a bolt reaches something. */
export function landOnBoss(
  fire: CarnivalFire,
  boss: () => Pick<CarnivalBoss, 'target' | 'weakNow'> | null,
): void {
  const host = fire.host as { deflect?: FireHost['deflect'] };
  const was = host.deflect?.bind(host);
  /** The way each bolt was going when it reached him: it no longer turns. */
  const kept = new WeakMap<Bolt, number>();
  host.deflect = (h: Hittable | null, b: Bolt, dx: number, dy: number): Deflect => {
    const d = was?.(h, b, dx, dy) ?? 'no';
    const him = boss();
    if (d !== 'no' || !h || !him || h.kind !== 'target' || h.id !== him.target.id) {
      if (d !== 'later') kept.delete(b);
      return d;
    }
    const step = Math.hypot(dx, dy);
    const angle = kept.get(b) ?? b.angle;
    const at = countedPoint(b, angle, b.left, him.weakNow());
    b.angle = angle;
    if (!ownWay(b) && fliesOn(at.along, step, b.left)) {
      kept.set(b, angle);
      // It has reached him, so nothing over him takes it now.
      b.onlyId = him.target.id;
      // The fire adds this frame's step (dx, dy) as it was turned: straight on instead, and quicker.
      const go = Math.min(at.along, step * OVER_PACE);
      b.x += Math.cos(angle) * go - dx;
      b.y += Math.sin(angle) * go - dy;
      b.left = Math.max(step + 1, b.left - (go - step));
      return 'later';
    }
    kept.delete(b);
    // The fire bursts it `t` of its step on, the nearest that comes to his middle: that is to be the point.
    const t = Math.max(0, Math.min(1, ((h.x - b.x) * dx + (h.y - b.y) * dy) / (step * step || 1)));
    b.x = at.x - dx * t;
    b.y = at.y - dy * t;
    return 'no';
  };
}
