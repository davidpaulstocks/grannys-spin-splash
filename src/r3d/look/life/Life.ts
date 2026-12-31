/** The Garden's life on the diorama's stage: ambient creatures, the world's answer to a splash, and the bloom behind a freed bandleader. Added to the stage's own scene; drawn after the stage and under Phaser's canvas, so nothing here can cover a creature, the bomb, the reticle or a cue. */

import type { StageLayer } from '../../diorama/StageLayer';
import type { Stage } from '../../diorama/dioramaRules';
import { LOW_POWER } from '../../../config';
import { setDebugHook } from '../../../utils/debugHook';
import { groundBits } from '../../worlds/groundBits.data';
import { placeStage } from '../../worlds/placeStages';
import { Ambient } from './Ambient';
import { BITS } from './life.data';
import { setLifeListener, type SplashEvent } from './lifeBus';
import { Juice } from './Juice';
import { Sparks } from './Sparks';
import { EnvLife } from './env/EnvLife';

/** The least time between two full splashes' worth of bits (a long chain must not eat the pool). */
const SPLASH_GAP_S = 0.04;

/** A place with no small friends of its own has none (the Garden's butterflies, bee, sparrows, sprinkler and sleeping cat are the Garden's). */
const NO_AMBIENT = { scare: (): void => undefined, step: (): void => undefined, destroy: (): void => undefined };

export class Life {
  private readonly _sparks: Sparks;
  private readonly _ambient: {
    scare(s: Stage, x: number, y: number): void;
    step(s: Stage, dt: number, t: number): void;
    destroy(): void;
  };
  private readonly _juice: Juice;
  private readonly _env: EnvLife;
  private _stage: Stage | null = null;
  private _age = 0;
  private _since = 9;

  constructor(
    private readonly _layer: StageLayer,
    _low: boolean = LOW_POWER,
    place = 'garden',
  ) {
    const amb = _low ? BITS.ambientLow : BITS.ambient;
    this._sparks = new Sparks(_low ? BITS.maxLow : BITS.max, amb);
    this._layer.world.add(this._sparks.points);
    const own = placeStage(place)?.life;
    this._ambient = own
      ? own(_layer.world, this._sparks, _low)
      : place === 'garden'
        ? new Ambient(_layer.world, this._sparks, _low)
        : NO_AMBIENT;
    this._juice = new Juice(_layer.world, this._sparks, _low, groundBits(place));
    this._env = new EnvLife(_layer.world, place, _low, () => this._layer.renderer.getPixelRatio());
    setLifeListener({
      splash: (e) => this.splash(e),
      freed: (x, y) => this.freed(x, y),
    });
    setDebugHook('__life', {
      splash: (x = 640, y = 360, chain = 1) => this.splash({ x, y, chain, size: 1 }),
      freed: (x = 640, y = 360) => this.freed(x, y),
      live: () => this._sparks.live,
    });
  }

  splash(e: SplashEvent): void {
    const s = this._stage;
    if (!s) return;
    this._ambient.scare(s, e.x, e.y);
    if (this._since < SPLASH_GAP_S) return;
    this._since = 0;
    this._juice.splash(s, e.x, e.y, e.chain, e.size);
  }

  freed(x: number, y: number): void {
    this._juice.freed(x, y);
  }

  /** Once a frame, after the stage is aimed and before it is drawn. */
  step(s: Stage, dtMs: number): void {
    const dt = Math.min(dtMs, 50) / 1000;
    this._stage = s;
    this._age += dt;
    this._since += dt;
    this._sparks.setView(this._layer.renderer.getPixelRatio(), s.d);
    this._ambient.step(s, dt, this._age);
    this._env.step(s, dtMs);
    this._juice.step(s, dt);
    this._sparks.step(dt, (x, z) => this._juice.landed(s, x, z));
  }

  destroy(): void {
    setLifeListener(null);
    this._env.destroy();
    this._ambient.destroy();
    this._juice.destroy();
    this._layer.world.remove(this._sparks.points);
    this._sparks.destroy();
  }
}
