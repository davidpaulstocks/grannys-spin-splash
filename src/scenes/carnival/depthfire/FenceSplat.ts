/** The big wet splat a full pull leaves on the back fence, in the launcher's own colour: baked pictures from one small pool, with water running down the boards. */

import type Phaser from 'phaser';

import { gardenSound } from '../../../audio/garden/gardenSound';
import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { shade } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { zoomKick } from '../feel/zoomKick';
import { FENCE_SPLAT as F, SPLAT_KEY } from './fenceSplat.data';
import { dripShare, dripsFor, slotFor, splatCap, splatLook } from './fenceSplatRules';

type Img = Phaser.GameObjects.Image;

const DRIP = { half: 11, tall: 100 } as const;

interface Splat {
  readonly img: Img;
  readonly drips: Img[];
  /** Each run's place across and length, px, and its thickness. */
  runs: { x: number; y: number; len: number; k: number }[];
  ms: number | null;
  size: number;
}

/** Its paints, from the water's colour: an outline, the shaded lip, the body, the thin wet middle. */
const paints = (tint: number): { line: number; dark: number; body: number; pale: number } => ({
  line: shade(tint, 0.38),
  dark: shade(tint, 0.74),
  body: tint,
  pale: shade(tint, 1.28),
});

/** A splat: a blob thrown out in uneven tongues, loose drops past them, a shaded lip and a wet shine. */
function bakeSplat(scene: Phaser.Scene, i: number, tint: number): string {
  const key = `${SPLAT_KEY}_${i}_${tint.toString(16)}`;
  const R = F.bakePx;
  const c = paints(tint);
  bakeGraphics(scene, key, R, (g) => {
    let seed = 11 + i * 37;
    const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = 9 + i;
    const tongues = Array.from({ length: n }, (_, k) => ({
      a: ((k + rnd() * 0.7) / n) * Math.PI * 2,
      len: R * (0.1 + 0.34 * rnd() ** 1.4),
      w: 0.1 + rnd() * 0.12,
    }));
    const edge = (grow: number, dx: number, dy: number): Phaser.Types.Math.Vector2Like[] =>
      Array.from({ length: 140 }, (_, k) => {
        const a = (k / 140) * Math.PI * 2;
        let r = R * (0.46 + 0.03 * Math.sin(a * 3 + i) + 0.02 * Math.sin(a * 7));
        for (const t of tongues) {
          const d = Math.atan2(Math.sin(a - t.a), Math.cos(a - t.a));
          r += t.len * Math.exp(-((d / t.w) ** 2));
        }
        return { x: dx + Math.cos(a) * (r + grow), y: dy + Math.sin(a) * (r + grow) };
      });
    const drops = tongues
      .filter((t) => t.len > R * 0.14)
      .map((t) => ({ a: t.a, d: R * 0.55 + t.len + R * 0.05, r: R * (0.02 + rnd() * 0.035) }))
      .filter((d) => d.d + d.r < R * 0.97);
    const lay = (grow: number, colour: number, alpha = 1, dx = 0, dy = 0): void => {
      g.fillStyle(colour, alpha).fillPoints(edge(grow, dx, dy), true);
      for (const d of drops)
        g.fillCircle(dx + Math.cos(d.a) * d.d, dy + Math.sin(d.a) * d.d, Math.max(1, d.r + grow));
    };
    lay(R * 0.022, c.line);
    lay(0, c.dark);
    lay(-R * 0.022, c.body, 1, -R * 0.008, -R * 0.016);
    g.fillStyle(c.pale, 0.55).fillEllipse(-R * 0.05, -R * 0.06, R * 0.56, R * 0.46);
    g.fillStyle(0xffffff, 0.92)
      .fillEllipse(-R * 0.22, -R * 0.24, R * 0.22, R * 0.1)
      .fillCircle(-R * 0.04, -R * 0.31, R * 0.035)
      .fillEllipse(R * 0.24, R * 0.2, R * 0.1, R * 0.045);
  });
  return key;
}

function bakeDrip(scene: Phaser.Scene, tint: number): string {
  const key = `${SPLAT_KEY}_drip_${tint.toString(16)}`;
  const { half: w, tall: h } = DRIP;
  const c = paints(tint);
  bakeGraphicsRect(scene, key, w + 3, h / 2, (g) => {
    const run = (grow: number, colour: number): void => {
      g.fillStyle(colour, 1);
      g.fillRect(-w * 0.5 - grow, -h / 2, w + grow * 2, h - w - 4);
      g.fillCircle(0, h / 2 - w - 4, w * 0.92 + grow);
    };
    run(2, c.line);
    run(0, c.body);
    g.fillStyle(0xffffff, 0.9).fillCircle(-w * 0.3, h / 2 - w - 7, w * 0.26);
  });
  return key;
}

export class FenceSplat {
  private readonly _all: Splat[] = [];
  private readonly _keys = new Set<string>();
  private _n = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: () => CarnivalFx | undefined,
    tint: number,
  ) {
    // One of each made now, in the usual water, so the first full pull makes nothing.
    for (let i = 0; i < F.shapes; i++) this._keys.add(bakeSplat(_scene, i, tint));
    const drip = bakeDrip(_scene, tint);
    this._keys.add(drip);
    const mk = (key: string, under = 0): Img =>
      _scene.add
        .image(0, 0, key)
        .setDepth(F.depth - under)
        .setVisible(false);
    for (let i = 0; i < splatCap(lightFx()); i++)
      this._all.push({
        img: mk(drip),
        drips: Array.from({ length: dripsFor(lightFx()) }, () => mk(drip, 0.01)),
        runs: [],
        ms: null,
        size: 1,
      });
  }

  /** How many are on the fence (the read-out). */
  get showing(): number {
    return this._all.filter((s) => s.ms !== null).length;
  }

  get thrown(): number {
    return this._n;
  }

  /** A full pull has landed at (x, y) in water of colour `tint`. */
  hit(x: number, landedY: number, tint: number): void {
    const s = this._all[slotFor(this._all.map((o) => o.ms))];
    if (!s) return;
    const light = lightFx();
    s.ms = 0;
    s.size = Math.min(view.width, view.height) * F.widthShare;
    // Wholly on the boards that show, whatever the shape of the screen.
    const y = Math.max(landedY, view.top + s.size * F.topRoom);
    const key = bakeSplat(this._scene, this._n++ % F.shapes, tint);
    const drip = bakeDrip(this._scene, tint);
    this._keys.add(key).add(drip);
    s.img
      .setTexture(key)
      .setPosition(x, y)
      .setRotation((this._n % 2) * 0.5 - 0.25);
    s.runs = s.drips.map((d, i) => {
      d.setTexture(drip);
      const across = ((i + 0.5) / s.drips.length - 0.5) * 0.62 + (Math.random() - 0.5) * 0.06;
      const [lo, hi] = F.dripLen;
      return {
        x: x + across * s.size,
        y: y + s.size * 0.12,
        len: s.size * (lo + (hi - lo) * Math.random()),
        k: 0.75 + Math.random() * 0.6,
      };
    });
    const fx = this._fx();
    fx?.ring(x, y, F.ring, tint);
    fx?.splash(x, y, F.spray, F.sprayPower, tint);
    if (!light) zoomKick(this._scene, x, y, F.nudge);
    gardenSound.fence();
    this._draw(s);
  }

  update(dtMs: number): void {
    for (const s of this._all) {
      if (s.ms === null) continue;
      s.ms += dtMs;
      this._draw(s);
    }
  }

  private _draw(s: Splat): void {
    const look = s.ms === null ? null : splatLook(s.ms);
    s.img.setVisible(!!look);
    if (!look) {
      s.ms = null;
      for (const d of s.drips) d.setVisible(false);
      return;
    }
    s.img.setAlpha(look.alpha).setScale((s.size / (F.bakePx * 2)) * look.scale * BAKED_SCALE);
    s.drips.forEach((d, i) => {
      const r = s.runs[i];
      const len = r ? r.len * dripShare(s.ms ?? 0, i) : 0;
      d.setVisible(len > 8);
      if (!r || len <= 8) return;
      d.setPosition(r.x, r.y + len / 2)
        .setScale(r.k * BAKED_SCALE, (len / DRIP.tall) * BAKED_SCALE)
        .setAlpha(look.alpha);
    });
  }

  destroy(): void {
    for (const s of this._all) {
      s.img.destroy();
      for (const d of s.drips) d.destroy();
    }
    this._all.length = 0;
    for (const k of this._keys) if (this._scene.textures.exists(k)) this._scene.textures.remove(k);
  }
}
