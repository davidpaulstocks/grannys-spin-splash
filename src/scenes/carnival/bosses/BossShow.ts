/**
 * The theatre around a place villain (owner: bosses should be the most dramatic characters): his
 * name on a plate under his feet as he lands, in the very pose his warning at the start of the
 * world used (so the fight opens on "you again!"), and a flock of henchmen that circle him and
 * scatter when he falls. One thing at a time: no card across his face, no bubbles, no second copy
 * of him flying in. Pure looks over the boss's target; it never decides damage.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { NamePlate } from './NamePlate';
import { asVisitorId, villainOf, type Villain } from './villains.data';

export const BOSS_SHOW = {
  /** The name plate: how long it stays, ms, and the share of the intro at which he lands and it comes up. */
  cardMs: 1000,
  cardAt: 0.55,
  /** How long an idle taunt (his laughing pose) lasts, ms, and the gap between them, ms. */
  tauntMs: 1300,
  tauntEveryMs: 6500,
  /** Henchmen: bob height px and orbit speed rad/s. */
  bobPx: 14,
  orbitSpeed: 1.1,
  scatterMs: 900,
  /** The plate's gap under his feet, px, and how fast it pops in and out (shares of its stay). */
  plateGapPx: 26,
  platePop: 0.16,
} as const;

const DEPTH_FLOCK = 14;
const DEPTH_PLATE = 46;
const key = (file: string): string => SPRITE_KEYS.visitor(asVisitorId(file));

export class BossShow {
  private readonly _v: Villain | undefined;
  private readonly _flock: Phaser.GameObjects.Image[] = [];
  private readonly _plate: NamePlate;
  private _t = 0;
  private _plateLeft = 0;
  private _landed = false;
  private _taunt = BOSS_SHOW.tauntEveryMs;
  private _scatter = -1;

  /** `_onTaunt` shows his laughing pose for a while; `_onLand` his threatening one, as he lands. */
  constructor(
    _scene: Phaser.Scene,
    placeId: string,
    private readonly _target: CarnivalTarget,
    _name: string,
    private readonly _onTaunt: (ms: number) => void = () => undefined,
    private readonly _onLand: (ms: number) => void = () => undefined,
  ) {
    this._v = villainOf(placeId);
    this._plate = new NamePlate(_scene, _name, DEPTH_PLATE);
    const r = this._v?.retinue;
    if (r) {
      for (let i = 0; i < r.count; i++) {
        const f = r.files[i % r.files.length];
        const k = f ? key(f) : '';
        if (!k || !_scene.textures.exists(k)) continue;
        this._flock.push(
          _scene.add.image(0, 0, k).setDepth(DEPTH_FLOCK).setDisplaySize(r.sizePx, r.sizePx),
        );
      }
    }
  }

  /** Per intro frame: `k` is how far through the intro it is (0 to 1). He lands at `cardAt`: the plate comes up and he threatens. */
  intro(k: number): void {
    if (this._landed || k < BOSS_SHOW.cardAt) return;
    this._landed = true;
    this._plateLeft = BOSS_SHOW.cardMs;
    this._onLand(BOSS_SHOW.cardMs);
  }

  /** Per frame (world seconds) while the fight or its end runs. */
  update(dt: number, fighting: boolean): void {
    this._t += dt;
    this._plateFrame(dt);
    if (fighting) {
      this._taunt -= dt * 1000;
      if (this._taunt <= 0 && !this._target.tell) {
        this._taunt = BOSS_SHOW.tauntEveryMs;
        this._onTaunt(BOSS_SHOW.tauntMs);
      }
    }
    this._flockFrame(dt);
  }

  private _plateFrame(dt: number): void {
    if (this._plateLeft <= 0) return this._plate.hide();
    this._plateLeft -= dt * 1000;
    const k = 1 - Math.max(0, this._plateLeft) / BOSS_SHOW.cardMs;
    const size = Math.min(1, k / BOSS_SHOW.platePop, (1 - k) / BOSS_SHOW.platePop);
    const t = this._target;
    this._plate.show(
      t.x,
      t.y + t.size / 2 + BOSS_SHOW.plateGapPx,
      Math.max(0, size),
      view.left,
      view.right,
    );
  }

  private _flockFrame(dt: number): void {
    const r = this._v?.retinue;
    if (!r) return;
    const t = this._target;
    if (this._scatter >= 0) this._scatter += dt * 1000;
    this._flock.forEach((c, i) => {
      if (this._scatter >= 0) {
        const s = this._scatter / BOSS_SHOW.scatterMs;
        const side = i % 2 === 0 ? -1 : 1;
        c.x += side * 520 * dt;
        c.y -= (240 + 90 * i) * dt;
        c.setAlpha(Math.max(0, 1 - s)).setVisible(s < 1);
        return;
      }
      const a = this._t * BOSS_SHOW.orbitSpeed + (i / this._flock.length) * Math.PI * 2;
      const rad = t.size * r.orbit;
      c.setPosition(
        t.x + Math.cos(a) * rad,
        t.y -
          t.size * 0.12 +
          Math.sin(a) * rad * 0.45 +
          Math.sin(this._t * 5 + i) * BOSS_SHOW.bobPx,
      ).setFlipX(Math.sin(a) < 0);
    });
  }

  /** The villain falls: the henchmen scatter. */
  defeat(): void {
    this._scatter = 0;
    this._plateLeft = 0;
  }

  destroy(): void {
    this._plate.destroy();
    for (const c of this._flock) c.destroy();
  }
}
