/**
 * Gives a phone that stays slow the painted look: its frame rate is averaged over whole waves, and once it has been too low the
 * theatre curtain shuts at the next wave break, the 3D goes behind it, and it parts on the painted world. Never in a wave.
 * With no curtain to cover it the change waits for the next world (`takeFall` in the look lock's `beginLook`).
 */

import type Phaser from 'phaser';

import { say } from '../look3d/look3d';
import { dropLook, lookPhase, lookWorld } from '../looklock/lookLock';
import { setDebugHook } from '../utils/debugHook';
import {
  closeCurtain,
  curtainOver,
  raiseWorldCurtain,
  stageCurtainOn,
} from '../worldflash/curtainDoor';
import { fallDue, lookFallen, oweFall, slowPaintOn, takeFall } from './fallen';
import { FALL } from './slowfight.data';
import { WaveFps } from './slowfightRules';

const waves = new WaveFps();
let changing = false;

/** One frame of the game (`held`: a loading screen, a hidden tab). */
export const waveFrame = (dtMs: number, held: boolean): void =>
  waves.frame(dtMs, held || changing || lookPhase() === 'pending');

/** The frame rate of late (0: nothing measured). */
export const fpsOfLate = (): number => waves.fps;

/** A wave is over and the next has not begun: the place for the change, when one is owed. */
export function waveBreak(scene: Phaser.Scene, placeId: string): void {
  const slow = waves.waveOver(lookWorld());
  if (slow && slowPaintOn() && !lookFallen()) {
    say(`${placeId}: slow, ${waves.fps.toFixed(1)} fps a wave: painted next`);
    oweFall();
  }
  if (fallDue()) change(scene, placeId);
}

function change(scene: Phaser.Scene, placeId: string): void {
  if (changing || lookPhase() !== 'stage' || !stageCurtainOn()) return;
  if (!closeCurtain(placeId, FALL.closeMs)) return;
  changing = true;
  const { state } = scene as unknown as { state?: { freezeMs: number } };
  // Nothing moves on while it shuts: the wave waits behind it.
  const hold = (): void => {
    if (state) state.freezeMs = Math.max(state.freezeMs, 60);
  };
  scene.events.on('update', hold);
  window.setTimeout(() => {
    scene.events.off('update', hold);
    changing = false;
    // A world changed or turned under the curtain has taken the change with it.
    if (scene.sys.isActive() && lookPhase() === 'stage' && takeFall()) dropLook();
    raiseWorldCurtain(placeId);
    curtainOver(scene);
  }, FALL.changeMs);
}

setDebugHook('__paintFall', (now?: boolean) => {
  if (now) oweFall();
  return { fps: waves.fps, due: fallDue(), fallen: lookFallen(), changing };
});
