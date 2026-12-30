/**
 * The chain's juice on the wall (`?arm=juice`; docs/CARNIVAL_JUICE_STRATEGY_2026-12-23.md): it listens
 * to Chain Splash and the blaster's misses and adds the chime that climbs each link and resolves at the
 * end, the thread between links, the counter that grows, the rainbow wave after a long chain, the splats
 * left on the wall, and the glint of a near miss. It pays nothing, freezes nothing and is pooled.
 */

import { oneBombNow } from '../onebomb/onebombRules';
import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { lowFeel } from '../../../systems/feelTier';
import { lightFx } from '../../../systems/lightFx';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ChainListener } from '../chain/ChainSplash';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import { softMiss } from '../hitfeel/miss/softMiss';
import { ChainThread } from './ChainThread';
import { NEAR_MISS, SPLATS, THREAD, WAVE } from './juice.data';
import { bakeJuiceArt } from './juiceArt';
import { juicePlayer, playJuice } from './juiceAudio';
import { counterLook, nearMiss, type MissSpot } from './juiceRules';
import { chimeLayers, flourishLayers, whiffLayers } from './juiceSoundPlan';
import { WallSplats } from './WallSplats';
import { SHOT } from '../../../r3d/stage/shot.data';
import { punchStage } from '../../../r3d/stage/stagePunch';

export interface JuiceHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
  pay?(gold: number, x: number, y: number): number;
}

/** A ring of the wave waiting for its moment. */
interface Pending {
  on: boolean;
  at: number;
  x: number;
  y: number;
  scale: number;
  tint: number;
}

const WAVE_SLOTS = 8;
const panOf = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / Math.max(1, view.width)) * 2 - 1));

export class Juice implements ChainListener {
  private readonly _low = lowFeel();
  private readonly _thread: ChainThread;
  private readonly _splats: WallSplats;
  private readonly _wave: Pending[] = Array.from({ length: WAVE_SLOTS }, () => ({
    on: false,
    at: 0,
    x: 0,
    y: 0,
    scale: 1,
    tint: 0,
  }));
  private _clock = 0;
  private _missAt = -Infinity;
  /** Near misses and wave endings shown (the debug read-out). */
  misses = 0;
  waves = 0;

  constructor(private readonly _h: JuiceHost) {
    bakeJuiceArt(_h.scene);
    this._thread = new ChainThread(_h.scene, this._low ? THREAD.capLow : THREAD.cap);
    this._splats = new WallSplats(
      _h.scene,
      this._low ? SPLATS.capLow : SPLATS.cap,
      this._low ? SPLATS.lifeLowS : SPLATS.lifeS,
    );
    juicePlayer().prime();
  }

  /** How link `link`'s counter looks. */
  linkLook(link: number): { colour: string; big: boolean; grow: number } {
    return counterLook(link);
  }

  /** A creature burst at (x, y) as link `link` of its chain: its splat on the wall, and from the second link the chime. */
  burst(x: number, y: number, size: number, link: number): void {
    if (!oneBombNow()) this._splats.leave(x, y, size, this._h.fire.bombTint);
    if (link >= 2)
      playJuice(chimeLayers(audioOrchestra.currentChordPitches(), link, lightFx()), panOf(x));
  }

  /** A splash at (x0, y0) soaked the creature at (x1, y1), which may become link `link`. */
  thread(x0: number, y0: number, x1: number, y1: number, link: number): void {
    this._thread.show(x0, y0, x1, y1, link);
  }

  /** A chain of `links` ended at (x, y); `capped` when it reached the most a chain may. */
  end(links: number, x: number, y: number, capped: boolean): void {
    playJuice(flourishLayers(audioOrchestra.currentChordPitches(), links, capped), panOf(x));
    if (links >= SHOT.chain.from) punchStage('chain', Math.min(1.3, links / SHOT.chain.links));
    if (links < WAVE.from) return;
    this.waves++;
    const n = lightFx() ? WAVE.ringsLow : WAVE.rings.length;
    for (let i = 0; i < n; i++)
      this._queue(i * WAVE.gapS, x, y, WAVE.scale + WAVE.scaleStep * i, WAVE.rings[i] ?? 0xffffff);
    if (capped) {
      this._queue(n * WAVE.gapS, x, y, WAVE.capScale, COLOUR.sunnyGold);
      this._queue(n * WAVE.gapS, x, y, WAVE.capScale * 0.7, COLOUR.sunnyGold);
    }
  }

  /** A bomb landed at (x, y) and hit nothing: a near miss throws a glint toward the creature it nearly had. */
  missed(x: number, y: number): void {
    // One bomb a throw: a miss is the plop on the lawn, and a creature it only just missed ducks.
    if (oneBombNow()) return softMiss(this._h, x, y, panOf(x));
    if (this._clock * 1000 - this._missAt < NEAR_MISS.gapMs) return;
    const spots: (MissSpot & { readonly ref: unknown })[] = [];
    for (const h of this._h.fire.host.hittables()) if (h.kind === 'target') spots.push(h);
    const near = nearMiss(x, y, spots);
    if (!near) return;
    // The creature it nearly had flinches ("phew!"), so the eye goes back to it.
    const t = near.spot.ref as { squash?: number } | null;
    if (t && typeof t.squash === 'number') t.squash = Math.max(t.squash, NEAR_MISS.flinch);
    this._missAt = this._clock * 1000;
    this.misses++;
    const fx = this._h.fx;
    const k = 0.5;
    const gx = x + (near.spot.x - x) * k;
    const gy = y + (near.spot.y - y) * k;
    fx.ring(gx, gy, NEAR_MISS.ringScale, COLOUR.sunnyGold);
    fx.splash(gx, gy, lightFx() ? NEAR_MISS.dropsLow : NEAR_MISS.drops, 0.5, COLOUR.sunnyGold);
    playJuice(whiffLayers(), panOf(x));
  }

  private _queue(delayS: number, x: number, y: number, scale: number, tint: number): void {
    const p = this._wave.find((w) => !w.on);
    if (!p) return;
    Object.assign(p, { on: true, at: this._clock + delayS, x, y, scale, tint });
  }

  /** One frame, `dt` seconds. */
  update(dt: number): void {
    this._clock += dt;
    this._thread.update(dt);
    this._splats.update(dt);
    for (const p of this._wave) {
      if (!p.on || p.at > this._clock) continue;
      p.on = false;
      this._h.fx.ring(p.x, p.y, p.scale, p.tint);
    }
  }

  destroy(): void {
    this._thread.destroy();
    this._splats.destroy();
  }
}
