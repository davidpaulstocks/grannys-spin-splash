/** One body's place in the baked clips: which clip, how far into it, and the one it is leaving while they cross-fade. The clip choice is `clipRules`; this only keeps time. */

import {
  START,
  resolveClip,
  startFor,
  stepClip,
  type ClipOut,
  type ClipState,
  type DriveIn,
} from '../clipRules';
import { CLIPS, type ClipName } from '../rigged.data';
import type { BakedClip, BakedRig } from './bakeRig';
import { BAKE } from './baked.data';

/** What a body reads each frame: both clips as the shader wants them (`bakedMaterial`), and the fade. */
export interface AnimOut {
  readonly a: [number, number, number, number];
  readonly b: [number, number, number, number];
  mix: number;
  /** The clip playing, seconds into it, and how far through it (0 to 1). */
  clip: ClipName;
  clipS: number;
  phase: number;
}

interface Playing {
  clip: ClipName;
  def: BakedClip;
  t: number;
}

export class BakedAnim {
  private _state: ClipState;
  private _cur: Playing | null = null;
  private _prev: Playing | null = null;
  private _fade = 0;
  readonly out: AnimOut = {
    a: [0, 1, 0, 1],
    b: [0, 1, 0, 1],
    mix: 0,
    clip: 'idle',
    clipS: 0,
    phase: 0,
  };

  constructor(private readonly _rig: BakedRig) {
    this._state = this._rig.clips.has('pop') ? startFor(true) : START;
  }

  private _play(clip: ClipName, phase: number): Playing | null {
    const got = resolveClip(clip, (c) => this._rig.clips.has(c));
    const def = got && this._rig.clips.get(got);
    if (!got || !def) return null;
    return { clip: got, def, t: def.loop ? phase * def.duration : 0 };
  }

  /** One frame on: `phase` (0 to 1) puts a body out of step with the rest of a crowd when a looping clip starts. */
  step(i: DriveIn, dtS: number, phase: number): AnimOut {
    return this.play(stepClip(this._state, i, dtS), dtS, phase);
  }

  /** One frame on, the clip already chosen (a villain chooses by his own rules, `rigged/boss/`). */
  play(r: ClipOut, dtS: number, phase: number): AnimOut {
    this._state = r.state;
    if (r.started || !this._cur) {
      const next = this._play(r.state.clip, phase);
      if (next && (r.again || next.clip !== this._cur?.clip)) {
        next.t += r.from ?? 0;
        this._prev = this._cur;
        this._fade = this._prev ? 1 : 0;
        this._cur = next;
      }
    }
    const cur = this._cur;
    if (!cur) return this.out;
    const step = (p: Playing, rate: number): void => {
      p.t += dtS * rate;
      if (p.def.loop) p.t %= p.def.duration;
      else p.t = Math.min(p.t, p.def.duration);
    };
    step(cur, r.rate);
    if (this._prev) {
      step(this._prev, 1);
      this._fade -= dtS / CLIPS.fade;
      if (this._fade <= 0) this._prev = null;
    }
    this._write(this.out.a, cur);
    this._write(this.out.b, this._prev ?? cur);
    this.out.mix = this._prev ? Math.max(0, this._fade) : 0;
    this.out.clip = cur.clip;
    this.out.clipS = this._state.ageS;
    this.out.phase = cur.def.duration > 0 ? cur.t / cur.def.duration : 0;
    return this.out;
  }

  private _write(o: [number, number, number, number], p: Playing): void {
    o[0] = p.def.start;
    o[1] = p.def.len;
    o[2] = p.t * BAKE.fps;
    o[3] = p.def.loop ? 1 : 0;
  }
}
