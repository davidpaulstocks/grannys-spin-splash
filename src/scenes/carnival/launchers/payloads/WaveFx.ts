/**
 * A wave on screen (phase 3; rules in `wave.ts`): where its shot lands a wave rises and its two crests run
 * out along the aimed height to the field's sides at `WAVE.speedPxS`, a band of water stretching behind
 * each; whatever stands in its band as a crest passes is hit once and pushed along. Baked crests and
 * bands in a small pool (no bands on a slow phone); nothing is left on screen once both crests are out.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { cleanOff, laterBolt, livePlain, type HitAt } from './areaHit';
import { WAVE } from './payload4.data';
import { playPaySound } from './paySound';
import { P3_ART, P3_SIZE, bakePhase3Art } from './phase3Art';
import { crestMeets, crestsAt, waveDone } from './wave';

const DEPTH = 29;
/** The band behind a crest fades to this alpha toward where the wave rose. */
const BAND_ALPHA = 0.45;
/** The band texture's half width, px (`phase3Art.ts`). */
const BAND_HALF_W = 32;

interface Wave {
  crests: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  bands: [Phaser.GameObjects.Image, Phaser.GameObjects.Image] | null;
  on: boolean;
  x0: number;
  y: number;
  band: number;
  t: number;
  last: { l: number; r: number };
  met: Set<number>;
  bolt: Bolt | null;
}

export class WaveFx {
  private readonly _waves: Wave[];

  constructor(
    scene: Phaser.Scene,
    private readonly _hit: HitAt,
  ) {
    bakePhase3Art(scene);
    const img = (key: string): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(DEPTH).setVisible(false);
    this._waves = Array.from({ length: WAVE.pool }, () => ({
      crests: [img(P3_ART.crest).setFlipX(true), img(P3_ART.crest)],
      bands: LOW_POWER
        ? null
        : [img(P3_ART.band).setOrigin(1, 0.5), img(P3_ART.band).setOrigin(0, 0.5)],
      on: false,
      x0: 0,
      y: 0,
      band: 0,
      t: 0,
      last: { l: 0, r: 0 },
      met: new Set<number>(),
      bolt: null,
    }));
  }

  /** A wave shot `b` landed at (x, y): the wave rises there. */
  waveAt(b: Bolt, x: number, y: number, tint: number): void {
    const load = b.landing;
    if (!load || load.kind !== 'wave') return;
    b.landing = null;
    const w = this._waves.find((q) => !q.on) ?? this._waves[0];
    if (!w) return;
    Object.assign(w, { on: true, x0: x, y, band: load.r, t: 0, last: { l: x, r: x } });
    w.bolt = laterBolt(b);
    w.met.clear();
    for (const c of w.crests) c.setTint(tint).setVisible(true);
    for (const band of w.bands ?? []) band.setTint(tint).setVisible(true);
    playPaySound('waveSurf', x);
  }

  /** One frame: crests run out, hitting what stands in the band as they pass; done when both are out. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const w of this._waves) {
      if (!w.on) continue;
      w.t += dt;
      const c = crestsAt(w.x0, w.t, view.left, view.right);
      const k = BAKED_SCALE * (w.band / P3_SIZE.crestH);
      w.crests[0].setPosition(c.l, w.y).setScale(k);
      w.crests[1].setPosition(c.r, w.y).setScale(k);
      if (w.bands) {
        const sy = BAKED_SCALE * (w.band / P3_SIZE.bandH);
        w.bands[0]
          .setPosition(w.x0, w.y)
          .setScale((BAKED_SCALE * (w.x0 - c.l)) / (BAND_HALF_W * 2), sy);
        w.bands[1]
          .setPosition(w.x0, w.y)
          .setScale((BAKED_SCALE * (c.r - w.x0)) / (BAND_HALF_W * 2), sy);
        for (const band of w.bands) band.setAlpha(BAND_ALPHA);
      }
      if (w.bolt)
        for (const t of things) {
          if (!livePlain(t) || w.met.has(t.id)) continue;
          const left = crestMeets(t.x, t.y, t.r, w.y, w.band, w.last.l, c.l);
          const right = crestMeets(t.x, t.y, t.r, w.y, w.band, w.last.r, c.r);
          if (!left && !right) continue;
          w.met.add(t.id);
          w.bolt.angle = left ? Math.PI : 0;
          this._hit(t, w.bolt, cleanOff(t.r), t.x, t.y);
        }
      w.last = c;
      if (waveDone(w.x0, w.t, view.left, view.right)) this._off(w);
    }
  }

  private _off(w: Wave): void {
    w.on = false;
    w.bolt = null;
    for (const c of w.crests) c.setVisible(false);
    for (const band of w.bands ?? []) band.setVisible(false);
  }

  clear(): void {
    for (const w of this._waves) this._off(w);
  }

  destroy(): void {
    for (const w of this._waves) {
      for (const c of w.crests) c.destroy();
      for (const band of w.bands ?? []) band.destroy();
    }
  }
}
