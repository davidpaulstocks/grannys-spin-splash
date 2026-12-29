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
import { DepthFire, depthFire } from './DepthFire';
import { depthFireOn, depthFireStarted } from './depthFireArm';
import { DEPTHFIRE_ON, DEPTHFIRE_PLACE, LAWN, TOP_KEEP_PX } from './depthfire.data';
import { flightSeconds, spanFor, type DepthSpan, type Lawn } from './depthFireRules';
import { DepthFireLog } from './DepthFireLog';
import { LawnRing } from './LawnRing';

/** The scene's own fields this reads (protected there). */
interface Probe {
  _placeId?: string;
  _fire?: CarnivalFire;
  _boss?: unknown;
}

/** Whether the lawn seen is the 3D stage's: its own, or its still. */
const onStage = (): boolean => stageShown.still || stageShown.share > 0;

/** The lawn and the depth of whichever Garden is seen: the painted one, or the 3D stage once it has faded in. */
function placeNow(stage: boolean): { lawn: Lawn; span: DepthSpan } {
  const set = LAWN[stage ? 'stage' : 'painted'];
  const s = view.height > view.width ? set.tall : set.wide;
  const at = (share: number): number => view.top + view.height * share;
  return {
    lawn: { nearY: at(s.near), footY: at(s.foot) },
    span: spanFor(view.top + TOP_STRIP_PX, playBottom(), at(s.strike)),
  };
}

export function attachDepthFire(scene: Phaser.Scene): void {
  depthFire.live = null;
  const p = scene as unknown as Probe;
  const place = p._placeId ?? DEPTHFIRE_PLACE;
  if (!DEPTHFIRE_ON || place !== DEPTHFIRE_PLACE || !depthFireOn()) return;
  depthFireStarted();
  let stage = onStage();
  const live = new DepthFire({
    ...placeNow(stage),
    topY: view.top + TOP_KEEP_PX,
    boss: () => !!p._boss,
  });
  depthFire.live = live;
  const ring = new LawnRing(scene);
  const log = new DepthFireLog();
  live.onThrow = (f) => {
    gardenSound.thrown(f.band, f.u, f.power, flightSeconds(f.band, f.u, false, false));
    const was = rangeFor(f.power ?? 0, f.from.y - view.top, CTL.rangeCurve);
    log.thrown(f, f.power !== null && was > f.from.y - live.place.span.backY);
  };
  let said = false;
  const say = (): void => {
    if (said || log.shots === 0) return;
    said = true;
    console.info(log.line());
  };
  const onAfter = (_t: number, dt: number): void => {
    live.afterMove();
    log.step(dt, live.flights);
    if (stage !== onStage()) {
      stage = !stage;
      Object.assign(live.place, placeNow(stage));
    }
    ring.show(live.landing, live.place.lawn);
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
    scene.events.off(E.POST_UPDATE, onAfter);
    document.removeEventListener('visibilitychange', onHide);
    if (depthFire.live === live) depthFire.live = null;
  });
  setDebugHook('__depthFireDebug', () => ({
    ...live.place,
    stage,
    flights: [...live.flights].filter(([b]) => b.alive).map(([, f]) => f),
    log: log.line(),
  }));
}
