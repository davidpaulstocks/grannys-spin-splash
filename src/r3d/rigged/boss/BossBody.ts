/** One villain's body on the stage: which clip he plays, how he stands on top of it, and the glow of a wind-up about to end. */

import type { Rgb } from '../../creatures/cast.data';
import type { Actor } from '../../creatures/castList';
import type { CreatureView } from '../../creatures/CreatureBatch';
import type { Life } from '../../creatures/creatureLife';
import { BakedAnim, type AnimOut } from '../baked/BakedAnim';
import type { BakedRig } from '../baked/bakeRig';
import type { RigTemplate } from '../loadRig';
import { BOSS_CLIPS as B, type BossRig } from './boss3d.data';
import { readBossPicture } from './bossRig';
import { BOSS_START, stepBoss, type BossState } from './bossClips';
import { bodySays, isWorn, loadLeft, stillTaunts, wasStruck } from './bossSeam';
import { HeadTrack } from './HeadTrack';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** `tint` warmed as the last of a wind-up pulses. */
export function glowing(tint: Rgb, leftMs: number, ageS: number): Rgb {
  // Below 0 it is gold all over, above 4 it flashes white: both are left as they are.
  if (leftMs > B.load.ms || tint[0] < 0 || tint[0] > 4) return tint;
  const k = 0.5 + 0.5 * Math.sin(ageS * B.load.hz * Math.PI * 2);
  const [r, g, b] = B.load.glow;
  return [tint[0] * (1 + r * k), tint[1] * (1 + g * k), tint[2] * (1 + b * k)];
}

export class BossBody {
  private readonly _anim: BakedAnim;
  private readonly _head: HeadTrack;
  private _state: BossState = BOSS_START;

  constructor(
    rig: BakedRig,
    tpl: RigTemplate,
    private readonly _row: BossRig,
  ) {
    this._anim = new BakedAnim(rig);
    this._head = new HeadTrack(rig, tpl);
  }

  /** What he is playing. */
  get clip(): string {
    return this._state.clip;
  }

  /** One frame on: his clips for the baked draw. */
  step(a: Actor, l: Life, dtS: number): AnimOut {
    const pose = readBossPicture(a.img.texture.key.replace(/^visitor_/, ''))?.pose ?? 'idle';
    const laughing = !!a.target && stillTaunts(a.target, dtS * 1000);
    const squash = a.target && wasStruck(a.target) ? 1 : a.squash;
    const r = stepBoss(
      this._state,
      { pose, squash, speed: Math.abs(l.vx), laughing, worn: !!a.target && isWorn(a.target) },
      dtS,
      this._row,
    );
    this._state = r.state;
    return this._anim.play(r, dtS, l.phase);
  }

  /** The stage's view of him with his own bearing: he faces the player, and a hit swells him at the eye. Tells the fight where his head is. */
  view(v: CreatureView, a: Actor, l: Life, dtS: number): CreatureView {
    const hit = 1 + B.hitSwell * clamp(a.squash, 0, 1);
    const winding = this._state.clip === 'wind' && a.target;
    const own = {
      ...v,
      wide: v.wide * hit,
      tall: v.tall * hit,
      deep: v.deep * hit,
      yaw: clamp(v.yaw, -B.maxYaw, B.maxYaw),
      tint: winding ? glowing(v.tint, loadLeft(winding), l.ageS) : v.tint,
    };
    if (a.target)
      bodySays(a.target, {
        carries: this._state.clip === 'wind',
        dazed: this._state.clip === 'dizzy',
        head: this._head.step(this._anim.out, own, a.size, dtS),
      });
    return own;
  }
}
