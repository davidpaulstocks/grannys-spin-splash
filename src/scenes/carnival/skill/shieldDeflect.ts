/**
 * The blaster's one-line question before a bomb lands on the boss: does it bounce off his shield?
 * Only a quick lob, only while he can be hurt and his guard is closed, and only if its path meets the
 * held plate (`shieldRules`). Then the bomb is spent there: he takes nothing, nothing is paid, the
 * chain and the miss count are untouched, and the bounce is a picture flying off stage. A lob during a
 * big attack's wind-up still makes him flinch, as a lob on him always did.
 */

import { view } from '../../../utils/view';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { Bolt, Deflect } from '../controls/fire.types';
import { playBottom } from '../playArea';
import { skillOn } from './currentShot';
import { heldShield, plateContact, ricochet } from './shieldRules';

/** The lob comes down onto the plate's face, not its rim: the bounce is shown this share of the way from where its line meets the plate toward the plate's middle. */
const FACE_PULL = 0.4;
/** A bomb whose flight ends this close short of the plate still meets it, px. */
const REACH_PX = 8;

/**
 * `isBoss`: the thing reached is the boss himself; (dx, dy) the bomb's move this frame. 'bounce' when
 * it meets the plate within this move (it is spent there), 'later' when the plate is still ahead on
 * its way (it flies on toward it untouched), 'no' when the old rules apply.
 */
export function shieldDeflect(
  boss: CarnivalBoss | null,
  isBoss: boolean,
  b: Bolt,
  dx: number,
  dy: number,
): Deflect {
  if (!boss || !isBoss || !skillOn() || b.shot?.kind !== 'lob') return 'no';
  if (!boss.vulnerable || boss.atk.open || boss.dmg.quiet) return 'no';
  const line = playBottom();
  const plate = heldShield(boss.weakNow(), boss.target.size, line);
  const step = Math.hypot(dx, dy) || 1;
  const ux = dx / step;
  const uy = dy / step;
  const ahead = plateContact(b.x, b.y, ux, uy, Math.max(step, b.left + REACH_PX), plate);
  if (!ahead) return 'no';
  if (Math.hypot(ahead.x - b.x, ahead.y - b.y) > step) return 'later';
  boss.atk.counter(0, ahead.x, ahead.y);
  const hit = {
    x: ahead.x + (plate.x - ahead.x) * FACE_PULL,
    y: ahead.y + (plate.y - ahead.y) * FACE_PULL,
  };
  const stage = { left: view.left, right: view.right, top: view.top, bottom: line };
  const out = ricochet(hit, ux, uy, plate, stage);
  const img = b.img;
  boss.dmg.deflect(hit.x, hit.y, out, {
    key: img.texture.key,
    frame: img.frame.name,
    scale: img.scaleX,
    tint: img.tintTopLeft,
  });
  return 'bounce';
}
