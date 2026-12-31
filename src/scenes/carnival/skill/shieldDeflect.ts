/**
 * The blaster's one-line question each frame a bomb flies while a boss is out: does it bounce off his
 * guard plate? Any throw with the clear shield (`SHIELD_CLEAR`; only a quick lob without it), only
 * while he can be hurt and his guard is up, and only if its path meets the plate held low in front of him (`guardPlate.ts`) on its way to him. Then the bomb is spent
 * there: he takes nothing, nothing is paid, the chain and the miss count are untouched, and the bounce
 * is a picture flying off stage. A lob during a big attack's wind-up still makes him flinch, as a lob
 * on him always did. A lob that passes beside or above the plate flies on to him under the old rules.
 */

import { view } from '../../../utils/view';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { Bolt, Deflect } from '../controls/fire.types';
import { isGoldThing } from '../duel/goldLive';
import { playBottom } from '../playArea';
import { skillOn } from './currentShot';
import { plateContact, ricochet, type Plate } from './shieldRules';
import { SHIELD_CLEAR } from './skill.data';
import { shieldKnocked } from '../charge/shieldKnock';
import { activeDuel } from '../duel/duelSeam';
import { shieldLive, type LiveShield } from './shieldLive';

/** The lob comes down onto the plate's face, not its rim: the bounce is shown this share of the way from where its line meets the plate toward the plate's middle height. */
const FACE_PULL = 0.4;
/** A bomb whose flight ends this close short of the plate still meets it, px. */
const REACH_PX = 8;
/** A ricochet never comes down past this far under the plate, px. */
const RICOCHET_ROOM = 40;

/**
 * `isBoss`: the thing reached this frame is the boss himself (false: something else or nothing);
 * (dx, dy) the bomb's move this frame. 'bounce' when it meets the plate within this move on its way
 * to him (it is spent there), 'later' when it reached him but the plate is still ahead on its way (it
 * flies on toward it untouched), 'no' when the old rules apply.
 */
export function shieldDeflect(
  boss: CarnivalBoss | null,
  isBoss: boolean,
  b: Bolt,
  dx: number,
  dy: number,
): Deflect {
  if (!boss) return 'no';
  // A throw meant for the duel's gold thing goes past his plate to it.
  if (isGoldThing(b.onlyId)) return 'no';
  // A duel has its own shield: whatever is thrown at it, and it alone, says whether it stands in the way.
  const duel = activeDuel();
  if (duel) {
    const s = shieldLive.now;
    const plate = boss.vulnerable && !boss.dmg.quiet ? s?.plate() : null;
    if (!s || !plate) return 'no';
    return bounceOff(boss, isBoss, b, dx, dy, plate, s, duel.gold ? duel.circlePx(true) : 0);
  }
  if (!skillOn() || !b.shot) return 'no';
  // The clear shield stops every throw that meets it; the old plate only quick lobs.
  if (!SHIELD_CLEAR && b.shot.kind !== 'lob') return 'no';
  if (!boss.vulnerable || boss.atk.open || shieldKnocked() || boss.dmg.quiet) return 'no';
  const plate = boss.dmg.guardPlate();
  if (!plate) return 'no';
  return bounceOff(boss, isBoss, b, dx, dy, plate, null, 0);
}

/** The path against `plate`; `duel` takes the bounce when it is the duel's shield. A thing of his in the air within `goldPx` of the path before the plate is met first. */
function bounceOff(
  boss: CarnivalBoss,
  isBoss: boolean,
  b: Bolt,
  dx: number,
  dy: number,
  plate: Plate,
  duel: LiveShield | null,
  goldPx: number,
): Deflect {
  const step = Math.hypot(dx, dy) || 1;
  const ux = dx / step;
  const uy = dy / step;
  const ahead = plateContact(b.x, b.y, ux, uy, Math.max(step, b.left + REACH_PX), plate);
  if (!ahead) return 'no';
  const dist = Math.hypot(ahead.x - b.x, ahead.y - b.y);
  if (dist > step) return isBoss ? 'later' : 'no';
  if (!isBoss) {
    const inAir = (m: { on: boolean; x: number; y: number }): boolean =>
      m.on && !!plateContact(b.x, b.y, ux, uy, dist, { x: m.x, y: m.y, r: goldPx });
    if (goldPx > 0 && boss.missiles.some(inAir)) return 'no';
    // Met the plate this frame: it bounces only if its way on would have reached him.
    const t = boss.target;
    const him = { x: t.x, y: t.y, r: t.hitRadius };
    if (!plateContact(ahead.x, ahead.y, ux, uy, Math.max(0, b.left - dist) + REACH_PX, him))
      return 'no';
  }
  if (!duel) boss.atk.counter(0, ahead.x, ahead.y);
  const hit = { x: ahead.x, y: ahead.y + (plate.y - ahead.y) * FACE_PULL };
  // A plate that has followed a big boss's belly below the play line flies its ricochet from there.
  const floor = Math.max(playBottom(), plate.y + (plate.ry ?? plate.r) + RICOCHET_ROOM);
  const stage = { left: view.left, right: view.right, top: view.top, bottom: floor };
  const out = ricochet(hit, ux, uy, plate, stage);
  const img = b.img;
  (duel ?? boss.dmg).deflect(hit.x, hit.y, out, {
    key: img.texture.key,
    frame: img.frame.name,
    scale: img.scaleX,
    tint: img.tintTopLeft,
  });
  return 'bounce';
}
