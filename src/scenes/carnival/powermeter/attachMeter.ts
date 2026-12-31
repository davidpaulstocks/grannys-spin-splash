/** Starts the pull power meter for a depth-firing scene (one call from attachDepthFire); returns its per-frame step and its clean-up. */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import type { DepthFire } from '../depthfire/DepthFire';
import { depthAt } from '../depthfire/depthFireRules';
import { meterHook } from './meterHook';
import { PowerMeter } from './PowerMeter';
import { PowerGauge } from './PowerGauge';
import { classicGaugeOn } from './gaugeRules';
import { powerMeterOn } from './meterRules';

/** The scene's own fields this reads (protected there). */
interface Probe {
  _fire?: CarnivalFire;
  _field?: TargetField;
}

/** A creature the meter's sweet spot can mark: out on the stage, alive, not the villain. */
const markable = (t: CarnivalTarget): boolean => t.alive && t.state === 'live' && !t.isBoss;

export function attachMeter(
  scene: Phaser.Scene,
  live: DepthFire,
): { update(): void; destroy(): void } | null {
  if (!powerMeterOn()) return null;
  const p = scene as unknown as Probe;
  const span = (): DepthFire['place']['span'] => live.place.span;
  const Make = classicGaugeOn() ? PowerGauge : PowerMeter;
  const meter = new Make(scene, live, {
    // The rig slides toward the aim, so the bar stands by the play line and the screen's middle, not the muzzle.
    muzzle: () => ({ x: view.centreX, y: p._fire?.host.muzzle().y ?? view.bottom - 160 }),
    sides: () => ({ left: view.left, right: view.right, centre: view.centreX }),
    lanes: () => p._field?.lanes ?? { top: view.top, bottom: view.bottom },
    depths: () => (p._field?.list ?? []).filter(markable).map((t) => depthAt(t.y, span())),
    depthOf: (y) => depthAt(y, span()),
  });
  meterHook.live = meter;
  return {
    update: () => meter.update(),
    destroy: () => {
      if (meterHook.live === meter) meterHook.live = null;
      meter.destroy();
    },
  };
}
