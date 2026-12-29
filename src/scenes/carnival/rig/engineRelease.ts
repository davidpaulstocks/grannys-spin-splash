/**
 * A launcher's release, beyond its motion and sound: the camera knock (today's with the `eng` arm off;
 * the engine's, by class, with it; none on a phone or in the light mode) and, under the arm, the engine's effect
 * (`ENGINE_FX`), drawn by `EngineFx.ts`, which registers itself here when the rig is loaded. Free of
 * Phaser, so the sling's control can call it and still be unit-tested.
 */

import { oneBombNow } from '../onebomb/onebombRules';
import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { engOn } from '../launchers/engArm';
import { ENGINE_FX, type ReleaseFx } from '../launchers/engineMotion.data';
import { engineFeel, engineOf, knockFor } from '../launchers/engineRules';

/** A point on screen. */
export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** What the release needs of its scene: the camera to knock, and its zoom (the render scale). */
export interface ReleaseScene {
  readonly cameras: {
    readonly main: { readonly zoom: number; shake(ms: number, strength: number): unknown };
  };
}

/** Draws engine effect `fx` for launcher `gunId` at the muzzle `at`, its feet at `feet`, in its colour `tint`. */
export type EngineFxPlayer = (
  scene: ReleaseScene,
  fx: ReleaseFx,
  gunId: string,
  at: Pt,
  feet: Pt,
  tint: number,
) => void;

let fxPlayer: EngineFxPlayer | null = null;

/** `EngineFx.ts` hands over its player when it is loaded. */
export function setEngineFxPlayer(p: EngineFxPlayer): void {
  fxPlayer = p;
}

/** The release of launcher `gunId` at muzzle `at` with a pull of `power`, in the launcher's colour `tint`. */
export function playEngineRelease(
  scene: ReleaseScene,
  gunId: string,
  at: Pt,
  power: number,
  tint: number,
): void {
  // One bomb a throw: the band's twang and the recoil are the release, nothing bursts round the launcher.
  if (oneBombNow()) return;
  const eng = engOn();
  const { engine, scale } = engineOf(gunId);
  if (!lightFx()) {
    // The camera's zoom is the render scale, which Phaser's shake travel grows with (knockFor).
    const cam = scene.cameras.main;
    const k = knockFor(power, eng ? engineFeel(engine, scale).camera : null, cam.zoom);
    if (k) cam.shake(k.ms, k.strength);
  }
  const fx = ENGINE_FX[engine];
  if (eng && fx !== 'none') fxPlayer?.(scene, fx, gunId, at, { x: at.x, y: view.bottom }, tint);
}
