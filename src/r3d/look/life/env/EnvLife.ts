/** A place's scenery life, composed: its landmark, its weather and its drifters, each only if the place has a row. Added to the stage's own world, behind the play plane. Off with `?v5env=0`. */

import type { Scene } from 'three';

import type { Stage } from '../../../diorama/dioramaRules';
import { setDebugHook } from '../../../../utils/debugHook';
import { planNow } from '../../../quality/tierNow';
import { DRIFT, WEATHER, envOn } from './env.data';
import { Drifters } from './Drifters';
import { Landmark } from './Landmark';
import { LANDMARKS } from './landmark.data';
import { Weather } from './Weather';

export class EnvLife {
  private readonly _landmark: Landmark | null;
  private readonly _weather: Weather | null;
  private readonly _drift: Drifters | null;

  constructor(scene: Scene, place: string, low: boolean, private readonly _px: () => number) {
    const on = envOn();
    this._landmark = on && LANDMARKS[place] ? new Landmark(scene, place) : null;
    this._weather = on && WEATHER[place] ? new Weather(scene, place, low) : null;
    this._drift = on && DRIFT[place] ? new Drifters(scene, place, low) : null;
    setDebugHook('__env', {
      place,
      landmark: () => this._landmark?.info ?? null,
      weather: () => this._weather?.live ?? 0,
    });
  }

  /** Once a frame, after the stage is aimed. */
  step(s: Stage, dtMs: number): void {
    const dt = Math.min(dtMs, 50) / 1000;
    this._landmark?.step(s, dt);
    const more = planNow().env;
    this._weather?.show(more);
    this._drift?.show(more);
    if (!more) return;
    this._weather?.step(s, dt, this._px());
    this._drift?.step(s, dt);
  }

  destroy(): void {
    this._landmark?.destroy();
    this._weather?.destroy();
    this._drift?.destroy();
  }
}
