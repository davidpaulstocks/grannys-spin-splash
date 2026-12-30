/** What every painted shape shares: the two pictures, the place's light, and the switch that turns the paint off. One set for the whole overlay. */

import {
  Color,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  Vector3,
  type Texture,
} from 'three';

import { RAMP_ROWS, brushPixels, rampPixels } from './brush';
import { creatureLiftMul, fogMul } from '../../phone1/gardenLift';
import { BRUSH, R3D_PAINT_ON, RAMP, lightOf } from './paint.data';

/** A colour kept as the painter's own numbers: the paint is mixed as the eye sees it, not as light adds. */
const seen = (hex: number): Color =>
  new Color().setRGB(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

const start = lightOf(undefined);

export const paintUniforms = {
  uPaint: { value: R3D_PAINT_ON ? 1 : 0 },
  uTime: { value: 0 },
  uRamp: { value: null as Texture | null },
  uBrush: { value: null as Texture | null },
  uKey: { value: new Vector3() },
  uKeyColour: { value: seen(start.keyColour) },
  uFill: { value: seen(start.fill) },
  uRim: { value: seen(start.rim) },
  uGround: { value: seen(start.ground) },
  uFog: { value: seen(start.fog) },
  uFogShare: { value: start.fogShare },
  uInkLit: { value: seen(start.inkLit) },
  uInkDeep: { value: seen(start.inkDeep) },
  /** Not a shader's: the colour the ground's shadow is made in. */
  uShadow: { value: seen(start.shadow) },
};

/** Makes the two pictures, once. */
export function mixPaint(): void {
  if (paintUniforms.uRamp.value) return;
  const ramp = new DataTexture(rampPixels(), RAMP.width, RAMP_ROWS);
  ramp.minFilter = ramp.magFilter = LinearFilter;
  ramp.needsUpdate = true;
  const brush = new DataTexture(brushPixels(), BRUSH.size, BRUSH.size);
  brush.wrapS = brush.wrapT = RepeatWrapping;
  brush.magFilter = LinearFilter;
  brush.minFilter = LinearMipmapLinearFilter;
  brush.generateMipmaps = true;
  brush.needsUpdate = true;
  paintUniforms.uRamp.value = ramp;
  paintUniforms.uBrush.value = brush;
}

/** Lights everything as `placeId` is lit. */
export function lightPlace(placeId: string | undefined): void {
  const l = lightOf(placeId);
  const u = paintUniforms;
  u.uKey.value.set(l.key.x, l.key.y, l.key.z).normalize();
  u.uKeyColour.value.copy(seen(l.keyColour));
  u.uFill.value.copy(seen(l.fill));
  u.uRim.value.copy(seen(l.rim));
  u.uGround.value.copy(seen(l.ground));
  u.uFog.value.copy(seen(l.fog));
  u.uFogShare.value = l.fogShare * fogMul(placeId ?? 'garden');
  const lift = creatureLiftMul(placeId ?? 'garden');
  u.uKeyColour.value.multiplyScalar(lift);
  u.uFill.value.multiplyScalar(lift);
  u.uInkLit.value.copy(seen(l.inkLit));
  u.uInkDeep.value.copy(seen(l.inkDeep));
  u.uShadow.value.copy(seen(l.shadow));
}

export const painted = (): boolean => paintUniforms.uPaint.value > 0;

/** Back to the flat toon for the rest of the session (a slow device); false when it is flat already. */
export function dropPaint(): boolean {
  if (!painted()) return false;
  paintUniforms.uPaint.value = 0;
  return true;
}

lightPlace(undefined);
