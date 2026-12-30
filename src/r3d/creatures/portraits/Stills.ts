/**
 * One small picture a species, taken from its own 3D model the first time it stands on the stage: how it
 * goes about its day, and how it looks flat against the glass. Whatever needs a flat picture of a
 * creature that has a model wears this and never the 2D painting, which is another drawing of it
 * (docs/ALL3D_UNIFY_2026-12-30.md). One at a time, a few rows a frame, and only the place's own are kept.
 */

import type Phaser from 'phaser';
import type { WebGLRenderer } from 'three';

import type { CarnivalTarget } from '../../../scenes/carnival/CarnivalTarget';
import { feelTier } from '../../../systems/feelTier';
import { setDebugHook } from '../../../utils/debugHook';
import { rigallAsked } from '../../rigged/riggedFlag';
import { specOf } from '../../rigged/rigSpec';
import { RIGGED_KINDS, type RigId } from '../../rigged/rigged.data';
import type { CreatureId } from '../cast.data';
import type { Actor } from '../castList';
import type { CreatureStock } from '../CreatureStock';
import { bodyOf } from '../pictures';
import { unify3dOn } from '../unify3d';
import { Props3d } from '../../props3d/Props3d';
import { STILL } from './portraits.data';
import { Press } from './Press';
import { modelOnSheet, rigOnSheet, type OnSheet } from './stillBodies';
import { portraitsOn } from './portraitsFlag';
import { cutClose, rigsByPicture, whoOf, type Who } from './stillRules';
import { dropStills, setStills, type StillAnswer, type StillPose } from './stillSeam';
import type { Wear } from './Worn';

const POSES: readonly StillPose[] = ['still', 'splat'];
const keyOf = (w: Who): string => `r3d_still_${w}`;

/** Every still there is, and the place they were taken in. */
const kept = new Set<string>();
let keptIn = '';

export class Stills {
  private readonly _cell = feelTier() === 'full' ? STILL.cellPx : STILL.cellLitePx;
  private readonly _press: Press | null;
  private readonly _gang = rigallAsked();
  private readonly _rigOf: ReadonlyMap<string, RigId>;
  private readonly _asked = new Set<Who>();
  private readonly _queue: Who[] = [];
  private readonly _failed = new Set<Who>();
  /** The last one stood up: kept until the next is made, so its shaders are not made again. */
  private _last: OnSheet | null = null;
  /** The cage and the chest are printed as the creatures are. */
  private readonly _props: Props3d;
  private _busy = false;
  private _wait: number = STILL.every;

  constructor(
    private readonly _game: Phaser.Scene,
    gl: WebGLRenderer,
    private readonly _stock: CreatureStock,
    place: string,
  ) {
    this._rigOf = rigsByPicture(place, this._gang);
    this._props = new Props3d(_game, gl);
    this._press = portraitsOn()
      ? new Press(_game, gl, POSES.length, 1, this._cell, STILL.rowsAFrame)
      : null;
    if (!this._press) return;
    if (keptIn !== place) {
      // The last place's creatures are not coming back here.
      for (const key of kept) if (_game.textures.exists(key)) _game.textures.remove(key);
      kept.clear();
      keptIn = place;
    }
    setStills(this);
    setDebugHook('__stills', { kept: () => [...kept], queue: () => [...this._queue] });
  }

  /** Whose model `t` wears when it wears `key`; null when it has none here. */
  private _who(key: string, t: CarnivalTarget | null): Who | null {
    const body = bodyOf(key);
    const own = this._stock.rigs && specOf({ body, target: t }, this._gang)?.rig;
    const worn = this._stock.rigs && unify3dOn() ? this._rigOf.get(key) : undefined;
    const rig = own || worn || null;
    const who = whoOf(rig, body);
    if (who?.startsWith('rig:')) return who;
    return body && this._stock.has(body.id) ? who : null;
  }

  private _answer(who: Who | null, pose: StillPose): StillAnswer {
    if (!this._press || !who || this._failed.has(who)) return 'none';
    const key = keyOf(who);
    if (kept.has(key)) return { key, frame: `${pose}_close`, whole: pose };
    if (!this._asked.has(who)) {
      this._asked.add(who);
      this._queue.push(who);
    }
    return 'late';
  }

  of(t: CarnivalTarget, pose: StillPose): StillAnswer {
    return this._answer(this._who(t.image.texture.key, t), pose);
  }

  ofPicture(key: string, pose: StillPose): StillAnswer {
    const rig = this._stock.rigs && this._rigOf.get(key);
    return this._answer(rig ? `rig:${rig}` : this._who(key, null), pose);
  }

  /** What a loose picture of a skeleton's creature (a conga dancer, one diving at Granny) wears; null leaves it as it is. */
  wearOf(key: string): Wear | null {
    // The crows fly about the stage as bodies wherever their picture is.
    const body = bodyOf(key);
    if (!this._rigOf.has(key) || (body && RIGGED_KINDS[body.id])) return null;
    const s = this.ofPicture(key, 'still');
    return typeof s === 'string'
      ? null
      : { key: s.key, frame: s.whole, cell: this._cell, room: STILL.room };
  }

  /** The whole square of its still, for one the stage draws no body for. */
  frameOf(a: Actor): Phaser.Textures.Frame | null {
    if (!a.target) return null;
    const s = this.of(a.target, 'still');
    return typeof s === 'string' ? null : this._game.textures.getFrame(s.key, s.whole);
  }

  /** Once a frame: asks for everyone on the stage, and takes the next that can be taken. */
  step(actors: readonly Actor[]): void {
    this._props.step();
    const press = this._press;
    if (!press) return;
    for (const a of actors) if (a.target && !a.target.isBoss) this.of(a.target, 'still');
    if (this._wait > 0) this._wait--;
    if (this._busy || this._wait > 0 || this._stock.ageMs < STILL.afterMs) return;
    for (let i = 0; i < this._queue.length; i++) {
      const who = this._queue[i] as Who;
      const on = this._stand(who, press);
      if (on === 'later') continue;
      this._queue.splice(i, 1);
      if (!on) {
        this._failed.add(who);
        return;
      }
      this._busy = true;
      void this._take(who, on, press).finally(() => {
        this._busy = false;
        this._wait = STILL.every;
      });
      return;
    }
  }

  private _stand(who: Who, press: Press): OnSheet | null | 'later' {
    if (who.startsWith('rig:')) {
      const st = this._stock.rigs?.assetsOf(who.slice(4) as RigId);
      if (!st || st.failed) return null;
      return st.baked ? rigOnSheet(st.baked, press.scene) : 'later';
    }
    const id = who.slice(6) as CreatureId;
    const shape = this._stock.shapes.get(id);
    if (shape) return modelOnSheet(id, shape, press.scene);
    return this._stock.pending(id) ? 'later' : null;
  }

  private async _take(who: Who, on: OnSheet, press: Press): Promise<void> {
    const key = keyOf(who);
    try {
      const made = await press.print(key, () => {
        on.hide();
        this._last?.destroy();
        this._last = on;
        if (press.over) this._forget();
      });
      if (!made) return;
      const { tex, px } = made;
      const [c, wide] = [this._cell, this._cell * POSES.length];
      POSES.forEach((pose, i) => {
        tex.add(pose, 0, i * c, 0, c, c);
        const cut = cutClose(px, wide, i * c, c);
        if (!cut) throw new Error('an empty picture');
        tex.add(`${pose}_close`, 0, cut.x, cut.y, cut.w, cut.h);
      });
      tex.refresh();
      kept.add(key);
    } catch (err) {
      console.warn('[portraits] no still of', who, err);
      this._failed.add(who);
      if (this._game.textures.exists(key)) this._game.textures.remove(key);
    }
  }

  private _forget(): void {
    this._last?.destroy();
    this._last = null;
  }

  destroy(): void {
    dropStills(this);
    this._props.destroy();
    this._press?.destroy();
    if (!this._busy) this._forget();
  }
}
