/** Each rig the stage has asked for: fetched on demand (about 40 KB), then baked into its bone texture and its instanced draw when the crowd's turn comes. */

import type { Scene } from 'three';

import { bakeRig, type BakedRig } from './baked/bakeRig';
import { BakedBatch } from './baked/BakedBatch';
import { loadRig, type RigTemplate } from './loadRig';
import { RIG_KINDS } from './rigArt.data';
import type { RigId } from './rigged.data';
import { riggedGone } from './riggedFlag';

export interface RigState {
  tpl: RigTemplate | null;
  baked: BakedRig | null;
  batch: BakedBatch | null;
  failed: boolean;
  /** Its line's width as a share of the creatures' (a villain wears a bolder one). */
  readonly ink: number;
}

export class RigAssets {
  private readonly _by = new Map<RigId, RigState>();
  private _over = false;

  constructor(
    private readonly _scene: Scene,
    private readonly _bake: boolean,
  ) {}

  /** Asks for a rig once; its state fills in as it arrives. */
  want(id: RigId): RigState {
    const held = this._by.get(id);
    if (held) return held;
    const st: RigState = { tpl: null, baked: null, batch: null, failed: false, ink: RIG_KINDS[id].ink ?? 1 };
    this._by.set(id, st);
    void loadRig(id).then((t) => {
      if (this._over) return;
      if (t) st.tpl = t;
      else {
        st.failed = true;
        if (this._by.size === 1) riggedGone('no rig');
      }
    });
    return st;
  }

  /** Bakes one arrived rig a frame (the work is a few ms); true when it did, so its shaders can be made. */
  step(): boolean {
    for (const st of this._by.values()) {
      if (!this._bake || !st.tpl || st.baked || st.failed) continue;
      st.baked = bakeRig(st.tpl);
      if (!st.baked) {
        st.failed = true;
        continue;
      }
      st.batch = new BakedBatch(st.baked, this._scene);
      return true;
    }
    return false;
  }

  /** Everyone asked for is ready to be drawn, or never will be. */
  get settled(): boolean {
    for (const st of this._by.values())
      if (!st.failed && !(this._bake ? st.baked : st.tpl)) return false;
    return true;
  }

  /** Every arrived rig. */
  all(): IterableIterator<RigState> {
    return this._by.values();
  }

  destroy(): void {
    this._over = true;
    for (const st of this._by.values()) st.batch?.destroy();
    this._by.clear();
  }
}
