/** Starts the per-place grade, the lights and the coin glows for a carnival scene (one call from the breakthrough hook); a no-op unless the 3D look is on and the switch is. */

import Phaser from 'phaser';

import { WAVES_PER_ROUND } from '../../../scenes/carnival/carnival.data';
import { dioramaWanted } from '../../diorama/dioramaFlag';
import { r3dWanted } from '../../r3dFlag';
import { FlatGrade } from '../air/FlatGrade';
import { setLookProgress, lookProgress } from '../air/lookDrift';
import { v1LookOn } from '../air/lookSwitch';
import { followProgress, progressOf } from '../air/placeLookRules';
import { CoinGlow } from './CoinGlow';

/** The scene's own fields this reads (protected there). */
interface Probe {
  _placeId?: string;
  _director?: { wave: number; phase: string };
}

export function attachLook(scene: Phaser.Scene): void {
  if (!v1LookOn() || !r3dWanted()) return;
  const p = scene as unknown as Probe;
  const place = p._placeId ?? 'garden';
  const flat = !dioramaWanted(place);
  setLookProgress(0);
  const grade = flat ? new FlatGrade(scene, place) : null;
  const coins = new CoinGlow(scene);
  const step = (_t: number, delta: number): void => {
    const d = p._director;
    const target = d ? progressOf(d.wave, WAVES_PER_ROUND, d.phase === 'boss' || d.phase === 'results') : 0;
    setLookProgress(followProgress(lookProgress(), target, Math.min(delta, 50) / 1000));
    grade?.step(delta);
    coins.step();
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, step);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, step);
    grade?.destroy();
    coins.destroy();
  });
}
