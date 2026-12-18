/**
 * The rescued bandleaders as helpers (report A): each throws a drop of water from its place in
 * the rescued row at the quietest instrument every 1.2 seconds, so each place won makes the next
 * easier. Drops are a pool of baked pictures flying a short arc; nothing is a Graphics object.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import { spawnSplash } from '../../../entities/waterParticle/splashVFX';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import {
  DROP_ARC_PX,
  DROP_MS,
  HELPER_EVERY_MS,
  HELPER_FILL,
  quietest,
  throwOffset,
} from './helperRules';

const KEY = 'helper-drop';
const DEPTH = 45;
const POOL = 12;

export interface ShowHelpersDeps {
  readonly scene: Phaser.Scene;
  readonly spinners: () => readonly Spinner[];
  /** Where each helper stands (the row's slots, nearest Granny first), already capped. */
  readonly spots: readonly { readonly x: number; readonly y: number }[];
  /** True while an instrument is held by a Dry-ling or a visitor and should be left alone. */
  readonly held: (spinner: Spinner) => boolean;
  /** The throw interval now, ms; the show's fixed one when absent (the Concert reads the saved helper level). */
  readonly intervalMs?: () => number;
  /** How many of the spots throw now (the Concert's grows when a bandleader is freed); all of them when absent. */
  readonly active?: () => number;
}

export class ShowHelpers {
  private readonly _drops: Phaser.GameObjects.Image[] = [];
  private readonly _next: number[];
  private readonly _flying = new Set<Spinner>();

  constructor(private readonly _d: ShowHelpersDeps) {
    bakeGraphics(_d.scene, KEY, 10, (g) => {
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, 7);
      g.fillStyle(0xffffff, 0.7).fillCircle(-2, -2, 2.5);
      g.lineStyle(2, COLOUR.ink, 0.8).strokeCircle(0, 0, 7);
    });
    for (let i = 0; i < POOL; i++) {
      this._drops.push(
        _d.scene.add.image(0, 0, KEY).setScale(BAKED_SCALE).setDepth(DEPTH).setVisible(false),
      );
    }
    this._next = _d.spots.map((_, i) => throwOffset(i, _d.spots.length));
  }

  /** How many helpers throw this show. */
  get count(): number {
    return Math.min(this._d.spots.length, this._d.active?.() ?? this._d.spots.length);
  }

  /** Call each frame while the band is being played (`acting`); `elapsed` is the time since the act began, ms. */
  update(delta: number, acting: boolean): void {
    if (!acting) return;
    const every = this._d.intervalMs?.() ?? HELPER_EVERY_MS;
    const live = this.count;
    for (let i = 0; i < live; i++) {
      // A shorter interval (the helper level bought) takes hold at once, not after the pending wait.
      this._next[i] = Math.min((this._next[i] ?? 0) - delta, every);
      if ((this._next[i] ?? 0) > 0) continue;
      this._next[i] = every;
      this._throw(i);
    }
  }

  destroy(): void {
    for (const d of this._drops) {
      this._d.scene.tweens.killTweensOf(d);
      d.destroy();
    }
  }

  private _throw(i: number): void {
    const from = this._d.spots[i];
    if (!from) return;
    const candidates = this._d
      .spinners()
      .filter((s) => !this._flying.has(s))
      .map((s) => ({ s, speed: s.playingSpeed, blocked: this._d.held(s) }));
    const pick = quietest(candidates, MAX_SPINNER_SPEED * 0.95)?.s;
    const drop = this._drops.find((d) => !d.visible);
    if (!pick || !drop) return;
    this._flying.add(pick);
    drop.setVisible(true).setPosition(from.x, from.y);
    const sx = from.x;
    const sy = from.y;
    this._d.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: DROP_MS,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        drop.setPosition(
          sx + (pick.x - sx) * t,
          sy + (pick.y - sy) * t - Math.sin(Math.PI * t) * DROP_ARC_PX,
        );
      },
      onComplete: () => {
        drop.setVisible(false);
        this._flying.delete(pick);
        pick.hit(HELPER_FILL);
        pick.pulse(0.6);
        spawnSplash(this._d.scene, pick.x, pick.y);
        waterSound.splash(0);
      },
    });
  }
}
