/**
 * A level-up seen on Granny's launcher (`levelLiteral.data.ts`): as the power's badge dives into it the
 * launcher kicks, a gold ring bursts at its mouth and a gold glow breathes round her hands; then each of
 * the next few throws flies with a gold halo, sized to the bomb, so the change shows in the throw itself
 * (a bigger bomb is a bigger halo). Baked pictures only: one glow round the hands and a halo a throw,
 * never more than `LITERAL.echoThrows` at once; on a light device the glows are not added-light.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import type { Bolt } from '../controls/fire.types';
import type { ScenePieces } from '../sceneHosts';
import type { LevelGift } from './level.data';
import { LITERAL } from './levelLiteral.data';

interface Halo {
  readonly img: Phaser.GameObjects.Image;
  readonly bolt: Bolt;
}

export class LevelEcho {
  private readonly _aura: Phaser.GameObjects.Image;
  private _auraLeft = 0;
  private _age = 0;
  private _throwsLeft = 0;
  private _shots = 0;
  private _halos: Halo[] = [];
  private readonly _seen = new Set<Bolt>();

  constructor(private readonly _p: ScenePieces) {
    this._aura = this._glow(LITERAL.depth);
  }

  private _glow(depth: number): Phaser.GameObjects.Image {
    const img = this._p.scene.add
      .image(0, 0, ART.glow)
      .setDepth(depth)
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
    if (!lightFx()) img.setBlendMode(Phaser.BlendModes.ADD);
    return img;
  }

  private _mouth(): { x: number; y: number } {
    return this._p.fire().host.muzzle();
  }

  /** The power has reached the launcher. */
  arrive(gift: LevelGift): void {
    const p = this._p;
    const m = this._mouth();
    p.rig()?.kick();
    const fx = p.fx();
    fx.ring(m.x, m.y, 2.2, COLOUR.sunnyGold);
    fx.ring(m.x, m.y, 1.3, COLOUR.cloud);
    if (gift === 'size' || gift === 'reach') fx.splash(m.x, m.y, 8, 1.1, COLOUR.waterBlue);
    this._auraLeft = LITERAL.auraMs;
    this._throwsLeft = LITERAL.echoThrows;
    this._shots = p.state.ownShots;
  }

  /** Per frame (world ms): the glow round the hands, and a halo on each new throw while some are owed. */
  update(dtMs: number): void {
    this._age += dtMs / 1000;
    this._auraStep(dtMs);
    const shots = this._p.state.ownShots;
    if (shots > this._shots && this._throwsLeft > 0) {
      const b = this._newest();
      if (b) {
        this._seen.add(b);
        this._halos.push({ img: this._glow(b.img.depth - 0.1), bolt: b });
        this._throwsLeft--;
      }
    }
    this._shots = shots;
    this._halos = this._halos.filter((h) => {
      if (!h.bolt.alive) {
        h.img.destroy();
        this._seen.delete(h.bolt);
        return false;
      }
      const pulse = 1 + 0.1 * Math.sin(this._age * 22);
      h.img
        .setVisible(true)
        .setPosition(h.bolt.x, h.bolt.y)
        .setAlpha(LITERAL.haloAlpha)
        .setScale(BAKED_SCALE * LITERAL.haloScale * h.bolt.size * pulse);
      return true;
    });
  }

  private _auraStep(dtMs: number): void {
    if (this._auraLeft <= 0) {
      this._aura.setVisible(false);
      return;
    }
    this._auraLeft = Math.max(0, this._auraLeft - dtMs);
    const k = this._auraLeft / LITERAL.auraMs;
    const at = this._p.rig()?.hands() ?? this._mouth();
    const breathe = 1 + 0.14 * Math.sin(this._age * 9);
    this._aura
      .setVisible(true)
      .setPosition(at.x, at.y)
      .setAlpha(LITERAL.auraAlpha * Math.min(1, k * 2.5))
      .setScale(BAKED_SCALE * LITERAL.auraScale * breathe);
  }

  /** The throw just made: the live bomb nearest the launcher's mouth that has no halo yet. */
  private _newest(): Bolt | null {
    const m = this._mouth();
    let best: Bolt | null = null;
    let bestD = Infinity;
    for (const b of this._p.fire()._bolts) {
      if (!b.alive || this._seen.has(b)) continue;
      const d = Math.hypot(b.x - m.x, b.y - m.y);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return best;
  }

  destroy(): void {
    this._aura.destroy();
    for (const h of this._halos) h.img.destroy();
    this._halos = [];
  }
}
