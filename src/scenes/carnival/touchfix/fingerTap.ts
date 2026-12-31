/**
 * A finger's tap in the Garden throws like a mouse click: it lands on the spot touched, drawn onto a creature near it, and not on
 * the far fence (the old tap lob flew on past the touched point and only hit what stood on its line). The contact point of a thumb sits
 * below where it was meant, so the spot is lifted a little. Pure parts are in `tapRules.ts`.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import { CTL } from '../controls/controls.data';
import { aimsAtStage, clickSize, powerForDist } from '../controls/mouseRules';
import { planLaunch } from '../launchers/planLaunch';
import { throwRelease } from '../launchers/payloads/releaseShots';
import { LOB } from '../skill/shotRules';
import { SHOT } from '../skill/skill.data';
import { skillOn } from '../skill/currentShot';
import { depthAt } from '../depthfire/depthFireRules';
import { depthFire } from '../depthfire/DepthFire';
import { onGoldThing } from '../duel/goldLive';
import { tapDepthLimit } from '../tapfirst/tapfirstArm';
import { TOUCHFIX } from './touchfix.data';
import { EASY_AIM } from '../easyaim/easyaim.data';
import { easyAimOn, tapOnLauncher } from '../easyaim/easyRules';
import { fixing, logicalFor } from './touchfixRules';
import { tapPick } from './tapRules';
import { touchChase } from './chaseLand';

/** True when the tap was thrown here (false: the caller keeps its own tap lob). */
export function fingerTap(
  scene: Phaser.Scene,
  fire: CarnivalFire,
  p: { worldX: number; worldY: number; wasTouch: boolean },
  twang: (angle: number, power: number) => void,
): boolean {
  if (!p.wasTouch || !fixing()) return false;
  const host = fire.host;
  const m = host.muzzle();
  const picked = tapPick({ x: p.worldX, y: p.worldY }, host.assistTargets());
  // A tap on the launcher itself goes straight up the lane (assist may still bend it onto a creature there).
  const onLauncher =
    easyAimOn() &&
    !onGoldThing({ x: p.worldX, y: p.worldY }) &&
    tapOnLauncher(p.worldX, p.worldY, m, logicalFor(EASY_AIM.tapOnLauncherCssPx));
  const at = onLauncher
    ? { x: m.x, y: m.y - Math.max(CTL.rangeMinPx, (m.y - view.top) * EASY_AIM.tapUpShare) }
    : picked.spot;
  // Near the fence and above it the old tap lob (a line through whatever flies there) still reaches best.
  const span = depthFire.live?.place.span;
  if (
    !aimsAtStage(at, m) ||
    (span && depthAt(at.y, span) > tapDepthLimit(TOUCHFIX.tapExactMaxDepth))
  )
    return false;
  fire.aimAt(at.x, at.y, true);
  fire.reload.request(() => {
    const dist = Math.hypot(at.x - m.x, at.y - m.y);
    const power = powerForDist(dist, Math.max(m.y - view.top, CTL.rangeMinPx));
    const lp = planLaunch(
      host,
      fire.shots,
      Math.atan2(at.y - m.y, at.x - m.x),
      fire.shots < CTL.forgivingShots,
      power,
      fire.launcher,
      dist,
    );
    const skill = skillOn();
    touchChase.id = picked.id;
    throwRelease(scene, fire, lp, fire.launcher, power, {
      forgiving: fire.shots < CTL.forgivingShots,
      size: skill ? SHOT.lobSize : clickSize(power),
      shot: LOB,
      burstPower: skill ? SHOT.lobPower : power,
    });
    touchChase.id = null;
    twang(lp.plan.angle, power);
  }, true);
  return true;
}
