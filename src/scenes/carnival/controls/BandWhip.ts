/**
 * The sling band's release (controls/SlingBand.ts hands it over): the band whipping past rest and
 * wobbling out, the empty pouch riding the whip to where the slack band will hold it, and the launch
 * streak. The slack band steps aside in the scene's update; the whip is laid after that update (its
 * own hook, `afterUpdate.ts`), from the frame the rig shows then, so a release's first frame is tied
 * where the released frame ties it, not where the drawn frame did a moment ago.
 */

import { oneBombNow } from '../onebomb/onebombRules';
import type Phaser from 'phaser';

import { BAND_ART, CUP_SCALE, bandImage } from '../rig/bandArt';
import type { BandLook } from '../rig/band/BandLook';
import { emptyCupAt } from '../rig/band/bandShape';
import { takeBand } from '../rig/RestBand';
import { FEEL, snapBack, streak } from '../rig/slingFeelRules';
import { eachFrameAfterUpdate } from './afterUpdate';
import { CTL } from './controls.data';
import type { BandTies } from './SlingBand';
import type { Pt } from './slingRules';

/** What the whip reads of the launcher each frame: its muzzle and where its band is tied. */
export interface WhipHost {
  muzzle(): Pt;
  forks?(): BandTies | null;
}

/** The point `k` of the way from `a` to `b`. */
export const lerp = (a: Pt, b: Pt, k: number): Pt => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

/** Where the two bands start: the launcher's fork tips, or a little either side of the muzzle. */
export function bandEnds(muzzle: Pt, forks: BandTies | null, angle: number): [Pt, Pt] {
  if (forks) return [forks.l, forks.r];
  const sx = -Math.sin(angle) * CTL.bandSpreadPx;
  const sy = Math.cos(angle) * CTL.bandSpreadPx;
  return [
    { x: muzzle.x + sx, y: muzzle.y + sy },
    { x: muzzle.x - sx, y: muzzle.y - sy },
  ];
}

export class BandWhip {
  private readonly _streak: Phaser.GameObjects.Image;
  /** The release under way: when, which way, how far back the pouch was, the colour. */
  private _snap: { at: number; angle: number; back: number; tint: number } | null = null;
  /** A whip to lay after this frame's update (`idle`), and the hook that lays it. */
  private _idleFor: WhipHost | null = null;
  private readonly _offAfter: () => void;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _look: BandLook,
    depth: number,
  ) {
    this._streak = bandImage(_scene, BAND_ART.bar, depth).setOrigin(0, 0.5);
    this._offAfter = eachFrameAfterUpdate(_scene, () => {
      const h = this._idleFor;
      this._idleFor = null;
      if (h) this._lay(h.muzzle(), h.forks?.() ?? null, _scene.time.now);
    });
  }

  /** A release is whipping now. */
  get active(): boolean {
    return this._snap !== null;
  }

  /** A shot was let go at `ms`, the pouch `back` px behind the muzzle, along `angle`, in `tint`. */
  release(angle: number, tint: number, ms: number, back: number): void {
    this._snap = { at: ms, angle, back, tint };
  }

  /** A new pull takes the band back: the whip stops. */
  cancel(): void {
    this._snap = null;
  }

  /** A frame with no pull: the slack band steps aside now; the whip is laid after the scene's update. */
  idle(host: WhipHost): void {
    const sn = this._snap;
    if (!sn) return;
    if (snapBack(this._scene.time.now - sn.at, sn.back) !== null) takeBand(this._scene);
    this._idleFor = host;
  }

  private _lay(muzzle: Pt, forks: BandTies | null, ms: number): void {
    const sn = this._snap;
    if (!sn) return;
    const t = ms - sn.at;
    const back = snapBack(t, sn.back);
    if (back === null) {
      this._snap = null;
      this._streak.setVisible(false);
      this._look.hide();
      return;
    }
    const ux = Math.cos(sn.angle);
    const uy = Math.sin(sn.angle);
    const rest = back + (forks?.restPx ?? CTL.pouchRestPx);
    let mid = { x: muzzle.x - ux * rest, y: muzzle.y - uy * rest };
    // The empty pouch rides the whip and comes to hang where the slack band will hold it.
    if (forks?.rest) mid = lerp(mid, forks.rest, (t / FEEL.snapMs) ** 2);
    // No band to whip: only the streak leaves the cup.
    const behind = forks?.seat ? 0 : sn.back * 0.5;
    if (forks?.seat) this._look.hide();
    else
      this._look.lay({
        ties: bandEnds(muzzle, forks, sn.angle),
        cup: emptyCupAt(mid, sn.angle, CUP_SCALE),
        angle: sn.angle,
        cupScale: CUP_SCALE,
        strain: 0,
        release: t,
        loaded: false,
        ms,
      });
    const st = oneBombNow() ? null : streak(t);
    this._streak.setVisible(!!st);
    if (st)
      this._streak
        .setPosition(muzzle.x - ux * behind, muzzle.y - uy * behind)
        .setRotation(sn.angle)
        .setDisplaySize(behind + CTL.streakPx * st.len * (sn.back / CTL.pouchBackPx), 34)
        .setTint(sn.tint)
        .setAlpha(st.alpha);
  }

  destroy(): void {
    this._offAfter();
    this._streak.destroy();
  }
}
