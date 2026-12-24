/**
 * What an engine shows when it lets go, under the `eng` arm (`ENGINE_FX`, numbers in
 * `engineFx.data.ts`): a pump's puff ring at the nozzle; dust at a ballista's, catapult's or
 * trebuchet's feet; a cannon's flash in the launcher's own colour (never white) and its smoke ring;
 * a colossus's screen edges glowing in its tier's colour. Baked pictures from one small pool, moved by
 * tweens: nothing is drawn each frame and nothing stays on screen. Thinned on a slow phone (no edge
 * glow, fewer puffs). It registers its player with `engineRelease.ts` when the rig loads it.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { lightFx } from '../../../systems/lightFx';
import { rarityColour } from '../../../ui/gunRarity';
import { bakeGraphics, BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { rowOf } from '../launchers/catalogRules';
import { mixColour } from '../projlook/palette';
import type { ReleaseFx } from '../launchers/engineMotion.data';
import { FX_ART, FX_DEPTH, FX_LOOK, POOL_SIZE } from './engineFx.data';
import { setEngineFxPlayer } from './engineRelease';

type Img = Phaser.GameObjects.Image;
interface Pt {
  readonly x: number;
  readonly y: number;
}

/** Bakes the four pictures once: a soft ring, a soft puff, a flash, an edge strip. */
function bakeArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, FX_ART.ring, 34, (g) => {
    for (let i = 0; i < 6; i++)
      g.lineStyle(10 - i, 0xffffff, 0.12 + i * 0.05).strokeCircle(0, 0, 26);
  });
  bakeGraphics(scene, FX_ART.puff, 30, (g) => {
    for (let r = 28; r > 2; r -= 3) g.fillStyle(0xffffff, 0.07).fillCircle(0, 0, r);
  });
  bakeGraphics(scene, FX_ART.flash, 40, (g) => {
    for (let r = 38; r > 2; r -= 4) g.fillStyle(0xffffff, 0.1).fillCircle(0, 0, r);
  });
  // The edge strip is brightest at its left side and fades to nothing at its right (squared).
  bakeGraphics(scene, FX_ART.edge, 40, (g) => {
    for (let x = -40; x < 40; x += 2) {
      const k = 1 - (x + 41) / 80;
      g.fillStyle(0xffffff, 0.9 * k * k).fillRect(x, -40, 2, 80);
    }
  });
}

/** A cannon's flash: the launcher's own colour, lit up but never white (`FX_LOOK.flashLift` of the way to white). */
function flashTint(c: number): number {
  return mixColour(c, 0xffffff, FX_LOOK.flashLift);
}

class EngineFx {
  private readonly _pool: Img[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakeArt(_scene);
    for (let i = 0; i < POOL_SIZE; i++)
      this._pool.push(_scene.add.image(0, 0, FX_ART.puff).setVisible(false).setDepth(FX_DEPTH));
  }

  private _take(): Img | null {
    const img = this._pool.find((p) => !p.visible);
    if (img) this._scene.tweens.killTweensOf(img);
    return img ?? null;
  }

  /** One picture from `from` to `to` (scale, alpha, position) over `ms`, then put away. */
  private _one(
    key: string,
    at: Pt,
    tint: number,
    from: number,
    to: number,
    ms: number,
    alpha: number,
    drift?: Pt,
  ): void {
    const img = this._take();
    if (!img) return;
    img
      .setTexture(key)
      // Light adds (a flash brightens what is behind it); smoke and dust cover.
      .setBlendMode(key === FX_ART.flash ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
      .setTint(tint)
      .setPosition(at.x, at.y)
      .setAlpha(alpha)
      .setScale(BAKED_SCALE * from)
      .setVisible(true);
    this._scene.tweens.add({
      targets: img,
      scale: BAKED_SCALE * to,
      alpha: 0,
      x: at.x + (drift?.x ?? 0),
      y: at.y + (drift?.y ?? 0),
      duration: ms,
      ease: 'Quad.Out',
      onComplete: () => img.setVisible(false),
    });
  }

  /** Engine release effect `fx` at the muzzle `at`, the machine's feet at `feet`, in the launcher's colour `tint` and its tier's `tier`. */
  play(fx: ReleaseFx, at: Pt, feet: Pt, tint: number, tier: number): void {
    const L = FX_LOOK;
    const puffs = LOW_POWER ? 1 : L.puffs;
    if (fx === 'puff') {
      this._one(FX_ART.ring, at, L.mist, 0.5, 2.2, L.ringMs, 0.85);
      for (let i = 0; i < puffs; i++)
        this._one(FX_ART.puff, at, L.mist, 0.5, 1.6, L.puffMs, 0.6, { x: (i - 1) * 22, y: -20 });
    }
    if (fx === 'dust' || fx === 'glow')
      for (let i = 0; i < puffs + 1; i++)
        this._one(FX_ART.puff, feet, L.dust, 0.7, 2.3, L.dustMs, 0.7, {
          x: (i - puffs / 2) * 46,
          y: -10,
        });
    if (fx === 'cannon') {
      this._one(FX_ART.flash, at, flashTint(tint), 0.8, 2.4, L.flashMs, 1);
      this._one(FX_ART.ring, at, L.smoke, 0.7, 3.2, L.smokeMs, 0.8, { x: 0, y: -30 });
      for (let i = 0; i < puffs; i++)
        this._one(FX_ART.puff, at, L.smoke, 0.8, 2.2, L.smokeMs, 0.55, { x: (i - 1) * 30, y: -40 });
    }
    if (fx === 'glow' && !lightFx()) this._edges(tier);
  }

  /** The screen's left and right edges glow in the tier's colour and fade. */
  private _edges(tier: number): void {
    const wide = view.width * FX_LOOK.edgeShare;
    for (const side of [-1, 1]) {
      const img = this._take();
      if (!img) return;
      // Bright side out: the left strip as baked, the right one mirrored.
      const x = side < 0 ? view.left + wide / 2 : view.right - wide / 2;
      img
        .setTexture(FX_ART.edge)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(tier)
        .setPosition(x, view.centreY)
        .setAlpha(FX_LOOK.edgeAlpha);
      img
        .setScale((BAKED_SCALE * wide * -side) / 80, (BAKED_SCALE * view.height) / 80)
        .setVisible(true);
      this._scene.tweens.add({
        targets: img,
        alpha: 0,
        duration: FX_LOOK.edgeMs,
        onComplete: () => img.setVisible(false),
      });
    }
  }

  destroy(): void {
    for (const img of this._pool) img.destroy();
  }
}

const perScene = new WeakMap<Phaser.Scene, EngineFx>();

/** The effects of a release (engineRelease.ts calls this): one pool a scene, put away at shutdown. */
setEngineFxPlayer((released, fx, gunId, at, feet, tint) => {
  const scene = released as Phaser.Scene;
  let one = perScene.get(scene);
  if (!one) {
    one = new EngineFx(scene);
    perScene.set(scene, one);
    const made = one;
    scene.events.once('shutdown', () => {
      made.destroy();
      perScene.delete(scene);
    });
  }
  const row = rowOf(gunId);
  one.play(
    fx,
    at,
    { x: feet.x, y: feet.y - FX_LOOK.feetPx },
    tint,
    row ? rarityColour(row.rarity) : tint,
  );
});
