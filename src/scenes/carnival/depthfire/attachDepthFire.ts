/** Starts depth firing for a carnival scene (called once from the breakthrough hook): the Garden only, with the arm on. */

import Phaser from 'phaser';

import { stageShown } from '../../../r3d/diorama/dioramaFlag';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import { CTL } from '../controls/controls.data';
import { rangeFor } from '../controls/slingRules';
import { TOP_STRIP_PX } from '../carnival.data';
import { playBottom } from '../playArea';
import { gardenSound } from '../../../audio/garden/gardenSound';
import { predictMotion } from '../aimLead';
import { CALM_FLIGHT } from '../calm/calm.data';
import { calmFor } from '../calm/calmRules';
import type { CarnivalTarget } from '../CarnivalTarget';
import { isPosted } from '../launchers/payloads/creatureHold';
import type { TargetField } from '../TargetField';
import type { Foresee } from './calmFlight';
import { DepthFire, depthFire, type Landing } from './DepthFire';
import { depthFireOn, depthFireStarted } from './depthFireArm';
import { deepGardenOn } from '../../../r3d/diorama/deepGarden.data';
import { lawnShares } from '../../../r3d/diorama/lawnShares';
import { DEPTHFIRE_ON, DEPTHFIRE_PLACE, DEPTHFIRE_PLACES, LAWN, TOP_KEEP_PX } from './depthfire.data';
import { flightSeconds, spanFor, type DepthSpan, type Lawn } from './depthFireRules';
import { DepthFireLog } from './DepthFireLog';
import type { CarnivalFx } from '../CarnivalFx';
import { FenceSplat } from './FenceSplat';
import { fenceSplatOn, splatEarned } from './fenceSplatRules';
import { oneSides } from '../onebomb/oneAir';
import { LawnRing } from './LawnRing';
import { LandingMark } from '../depthcue/LandingMark';
import { depthCueOn } from '../depthcue/cueRules';
import { AimRead } from '../aimread/AimRead';
import { AimMark2 } from '../aimread2/AimMark2';
import { aim2On } from '../aimread2/aim2Rules';
import { aimReadOn } from '../aimread/aimReadRules';
import { feelState } from '../pullfeel/depthFeelHook';
import { pullFeelOn } from '../pullfeel/pullFeelRules';
import { attachMeter } from '../powermeter/attachMeter';
import { attachFreeAim } from '../freeaim/attachFreeAim';
import { attachLandAt } from '../freeaim/attachLandAt';
import { attachChaseLand } from '../touchfix/chaseLand';
import { attachMouseFix } from '../mousefix/mouseFollow';
import { attachBossRead } from '../bossread/attachBossRead';

/** The scene's own fields this reads (protected there). */
interface Probe {
  _placeId?: string;
  _fire?: CarnivalFire;
  _boss?: unknown;
  _field?: TargetField;
  _fx?: CarnivalFx;
}

/** Where a creature will be, by its own way of moving; anything else stays where it is. */
const foreseeIn =
  (p: Probe): Foresee =>
  (h, s) => {
    const t = h.kind === 'target' ? (h.ref as CarnivalTarget | null) : null;
    if (!t?.m || !p._field || t.isBoss || isPosted(t)) return h;
    const speed = t.def.speed * t.speedScale;
    const b = p._field.lanes;
    const at = predictMotion(t.def.behaviour, t.m, s, b, speed, t.size, CALM_FLIGHT.leadMaxS);
    return { x: h.x + at.x - t.m.x, y: h.y + at.y - t.m.y };
  };

/** Whether the lawn seen is the 3D stage's: its own, or its still. */
const onStage = (): boolean => stageShown.still || stageShown.share > 0;

/** The lawn and the depth of whichever Garden is seen: the painted one, or the 3D stage once it has faded in. */
function placeNow(stage: boolean): { lawn: Lawn; span: DepthSpan } {
  const set = LAWN[stage ? 'stage' : 'painted'];
  const s = view.height > view.width ? set.tall : set.wide;
  const at = (share: number): number => view.top + view.height * share;
  const deep =
    stage && deepGardenOn() ? lawnShares(view.width, view.height, view.top, playBottom()) : s;
  return {
    lawn: { nearY: at(s.near), footY: at(deep.foot) },
    span: {
      ...spanFor(view.top + TOP_STRIP_PX, playBottom(), at(deep.strike)),
      ...oneSides(view.left, view.right),
    },
  };
}

/** The water's own colour, until a launcher says. */
const WATER = 0x4db3e5;

export function attachDepthFire(scene: Phaser.Scene): void {
  depthFire.live = null;
  feelState.on = false;
  const p = scene as unknown as Probe;
  const place = p._placeId ?? DEPTHFIRE_PLACE;
  attachFreeAim(p._fire, (f) => scene.events.once(Phaser.Scenes.Events.SHUTDOWN, f));
  attachBossRead(scene, p._fire);
  if (!DEPTHFIRE_ON || !DEPTHFIRE_PLACES.includes(place) || !(depthFireOn() || calmFor(place))) return;
  if (depthFireOn()) depthFireStarted();
  let stage = onStage();
  const live = new DepthFire({
    ...placeNow(stage),
    topY: view.top + TOP_KEEP_PX,
    boss: () => !!p._boss,
    foresee: foreseeIn(p),
  });
  depthFire.live = live;
  attachLandAt(live);
  attachChaseLand(live, p._fire);
  feelState.on = pullFeelOn();
  feelState.place = live.place;
  const joined = depthCueOn() && aim2On() ? new AimMark2(scene, () => live._power) : null;
  const ring: { show(at: Landing | null, lawn: Lawn): void } = joined
    ? joined
    : depthCueOn()
      ? new LandingMark(scene, () => live._power)
      : new LawnRing(scene);
  const read = !joined && depthCueOn() && aimReadOn() ? new AimRead(scene, () => live._power) : null;
  const meter = attachMeter(scene, live);
  const log = new DepthFireLog();
  live.onThrow = (f) => {
    gardenSound.thrown(f.band, f.u, f.power, flightSeconds(f.band, f.u, false, false));
    const was = rangeFor(f.power ?? 0, f.from.y - view.top, CTL.rangeCurve);
    log.thrown(f, f.power !== null && was > f.from.y - live.place.span.backY);
  };
  const splat = fenceSplatOn() ? new FenceSplat(scene, () => p._fx, WATER) : null;
  live.onLand = (b, f, u) => {
    if (splat && splatEarned(f.power, u)) splat.hit(b.x, b.y, p._fire?.bombTint ?? WATER);
  };
  if (p._fire) attachMouseFix(live, p._fire);
  let said = false;
  const say = (): void => {
    if (said || log.shots === 0) return;
    said = true;
    console.info(log.line());
  };
  const onAfter = (_t: number, dt: number): void => {
    live.afterMove();
    splat?.update(dt);
    log.step(dt, live.flights);
    if (stage !== onStage()) {
      stage = !stage;
      Object.assign(live.place, placeNow(stage));
    }
    read?.show(live.landing, live.place.lawn);
    ring.show(live.landing, live.place.lawn);
    meter?.update();
    live.landing = null;
  };
  const onHide = (): void => {
    if (document.hidden) say();
  };
  const E = Phaser.Scenes.Events;
  scene.events.on(E.POST_UPDATE, onAfter);
  document.addEventListener('visibilitychange', onHide);
  scene.events.once(E.SHUTDOWN, () => {
    say();
    splat?.destroy();
    meter?.destroy();
    read?.destroy();
    joined?.destroy();
    scene.events.off(E.POST_UPDATE, onAfter);
    document.removeEventListener('visibilitychange', onHide);
    if (depthFire.live === live) depthFire.live = null;
    feelState.on = false;
    feelState.place = null;
  });
  setDebugHook('__depthFireLive', () => live);
  setDebugHook('__depthFireDebug', () => ({
    ...live.place,
    stage,
    splats: [splat?.showing ?? 0, splat?.thrown ?? 0],
    flights: [...live.flights].filter(([b]) => b.alive).map(([, f]) => f),
    log: log.line(),
  }));
}
