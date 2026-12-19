/** The blaster crate as the buy bar drives it: where the crate stands, and what it says each refresh (plus the coin counter's one-second gold glow). */

import type Phaser from 'phaser';

import { wallAreaFor } from '../../../entities/world/wallBuilder';
import type { WorldDef } from '../../../entities/world/world.types';
import { readDeviceFacts } from '../../../ui/touchControls';
import { isPaused, pauseShare, sinceBlasterBought } from '../blasterPause';
import { rigFootprint } from '../buyBarLayout';
import { CrateBuy } from './CrateBuy';
import { crateFeed } from './crateFeed';
import { CounterGlow } from './CounterGlow';
import { crateSearchFor } from './crateLayout';
import { crateSpot } from './crateRules';
import type { GhostPort } from './GhostPort';
import { usingMouse } from './wallBuyRules';

/** What one refresh knows. */
export interface CrateDrive {
  readonly seated: number;
  readonly ghostOpen: boolean;
  readonly finger: boolean;
  /** The disclosure rules let the blaster show. */
  readonly shown: boolean;
  readonly gunId: string | null;
  readonly price: number | null;
  readonly coins: number;
  readonly busy: boolean;
  /** The place is complete, a climax or the bus is on, or the scene is leaving. */
  readonly placeEnd: boolean;
  readonly counter: { x: number; y: number };
}

export class CrateDriver {
  private readonly _crate: CrateBuy;
  private readonly _glow: CounterGlow;
  private _key = '';

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _world: WorldDef,
    port: GhostPort,
    onBuy: () => void,
  ) {
    this._crate = new CrateBuy(_scene, port, onBuy, () => {
      const r = rigFootprint();
      return { x: r.x + r.width / 2, y: r.y + r.height * 0.35 };
    });
    this._glow = new CounterGlow(_scene);
  }

  /** Where the crate stands (null before it is placed). */
  get point(): { x: number; y: number } | null {
    return this._crate.point;
  }

  /** The crate is searched for a spot again at the next refresh (the window turned). */
  relayout(): void {
    this._key = '';
  }

  /** One frame. */
  update(deltaMs: number): void {
    this._crate.update(deltaMs);
  }

  /** The blaster was bought: the crate bursts. */
  burst(): void {
    this._crate.burst();
  }

  /** Places the crate when the band or the window changed, then tells the crate and the icon what to show. */
  refresh(d: CrateDrive): void {
    const key = `${d.seated}|${d.ghostOpen}|${d.finger}`;
    if (key !== this._key) {
      this._key = key;
      const area = wallAreaFor(this._world);
      this._crate.place(crateSpot(crateSearchFor(area, d.seated, d.ghostOpen, d.finger)));
    }
    const since = sinceBlasterBought(Date.now());
    const feed = crateFeed({
      gunId: d.gunId,
      price: d.price,
      coins: d.coins,
      shown: d.shown,
      paused: isPaused(since),
      pauseShare: pauseShare(since),
      busy: d.busy,
      placeEnd: d.placeEnd,
      mouse: usingMouse(readDeviceFacts(this._scene.game), d.finger),
    });
    this._glow.update(feed.gate, d.counter);
    this._crate.refresh(feed.state);
  }

  /** Takes it all away. */
  destroy(): void {
    this._crate.destroy();
    this._glow.destroy();
  }
}
