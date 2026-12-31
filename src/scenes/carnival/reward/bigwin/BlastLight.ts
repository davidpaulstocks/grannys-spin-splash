/**
 * The light of the cage's explosion: the stage dims behind the cage as it arrives, a glow swells through the
 * bars, then the sequence's one flash, two shockwave rings and splinters of gold, and rays behind the friend
 * while it has the stage. All baked pictures placed from the win's time.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { ART } from '../../carnivalArt';
import { LAUNCHER_RAYS } from '../../prize/prizeArt';
import { WIN_ART } from '../../win/winArt';
import { rewardFlash, type FlashLook } from '../access/flashGuard';
import type { RewardMode } from '../rewardRules';
import { BLAST, shardPose, type CageSpot } from './blastRules';
import { BIG_WIN_ART, BIG_WIN_DEPTH, SHOCK_R } from './bigwinArt';
import { easeOut, popAt, through } from './bigwinRules';

const DIM = { alpha: 0.5, inMs: 200, outMs: 220 } as const;
const SHARDS = { full: 22, lite: 8 } as const;
/** The rings: when each starts after the explosion, how long it runs and how wide it gets, in cage heights. */
const RINGS = [
  { from: 0, ms: 380, wide: 2.1 },
  { from: 90, ms: 460, wide: 3 },
] as const;
const RAYS_PX = 440;

export class BlastLight {
  private readonly _dim: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _rings: Phaser.GameObjects.Image[];
  private readonly _shards: Phaser.GameObjects.Image[];
  private _look: FlashLook | null = null;
  private _asked = false;

  constructor(
    scene: Phaser.Scene,
    private readonly _at: CageSpot,
    private readonly _mode: RewardMode,
  ) {
    const image = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(_at.x, _at.y, key).setDepth(depth).setVisible(false);
    const whole = (img: Phaser.GameObjects.Image): Phaser.GameObjects.Image =>
      img
        .setPosition(view.centreX, view.centreY)
        .setDisplaySize(view.width * 1.1, view.height * 1.1);
    this._dim = whole(image(ART.dim, BIG_WIN_DEPTH.dim));
    this._flash = whole(image(ART.white, BIG_WIN_DEPTH.flash));
    this._glow = image(WIN_ART.bigStar, BIG_WIN_DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD);
    this._rays = image(LAUNCHER_RAYS, BIG_WIN_DEPTH.glow)
      .setTint(COLOUR.sunnyGold)
      .setBlendMode(Phaser.BlendModes.ADD);
    this._rings = (_mode.lite ? RINGS.slice(0, 1) : RINGS).map(() =>
      image(BIG_WIN_ART.shock, BIG_WIN_DEPTH.pieces - 0.1),
    );
    this._shards = Array.from({ length: _mode.lite ? SHARDS.lite : SHARDS.full }, () =>
      image(BIG_WIN_ART.shard, BIG_WIN_DEPTH.pieces),
    );
  }

  /** One frame at the win's time `t`, `blast` ms since the explosion with its hit-stop taken out (under 0: not yet). */
  update(t: number, blast: number): void {
    const { h } = this._at;
    const leaving = through(t, BLAST.tadaEndMs, DIM.outMs);
    const dim = through(t, BLAST.fromMs, DIM.inMs) * (1 - leaving);
    this._dim.setVisible(dim > 0).setAlpha(DIM.alpha * dim);
    this._flashAt(t);
    // Through the bars, then out behind the friend.
    const tell = through(t, BLAST.bigMs, BLAST.atMs - BLAST.bigMs);
    const open = through(t, BLAST.atMs, 420);
    const wide = blast < 0 ? 0.5 + 0.7 * tell : 1.5 + 1.1 * easeOut(open);
    this._glow
      .setVisible(tell > 0 && open < 1)
      .setAlpha(blast < 0 ? tell : 1 - open * open)
      .setRotation(t / 500)
      .setScale((h * wide) / this._glow.width);
    const rays = popAt(through(t, BLAST.atMs + BLAST.stopMs, 260));
    this._rays
      .setVisible(blast >= 0 && leaving < 1)
      .setAlpha(0.6 * (1 - leaving))
      .setRotation(t / 1100)
      .setScale((BAKED_SCALE * h * 2.5 * rays) / RAYS_PX);
    this._rings.forEach((ring, i) => {
      const r = RINGS[i] ?? RINGS[0];
      const k = through(t, BLAST.atMs + r.from, r.ms);
      ring
        .setVisible(k > 0 && k < 1)
        .setAlpha(1 - k * k)
        .setScale((BAKED_SCALE * h * mixUp(r.wide, k)) / (SHOCK_R * 2));
    });
    this._shards.forEach((img, i) => {
      const p = shardPose(i, this._shards.length, Math.max(0, blast), h);
      img
        .setVisible(blast >= 0 && p.alpha > 0)
        .setPosition(this._at.x + p.dx, this._at.y + p.dy)
        .setRotation(p.rot)
        .setScale(BAKED_SCALE * p.scale)
        .setAlpha(p.alpha);
    });
  }

  /** The sequence's one flash is the explosion's (with reduced motion a soft warm tint). */
  private _flashAt(t: number): void {
    if (!this._asked && t >= BLAST.atMs) {
      this._asked = true;
      if (t < BLAST.atMs + BLAST.piecesMs) this._look = rewardFlash.flash(t, this._mode.reduced);
      if (this._look) this._flash.setTint(this._look.colour);
    }
    const f = this._look;
    const k = f ? through(t, BLAST.atMs, f.ms) : 1;
    this._flash.setVisible(k < 1).setAlpha((f?.alpha ?? 0) * (1 - k));
  }

  destroy(): void {
    for (const o of [this._dim, this._glow, this._rays, this._flash]) o.destroy();
    for (const o of [...this._rings, ...this._shards]) o.destroy();
  }
}

/** From a third of the cage to `wide` times it, fast then slowing. */
const mixUp = (wide: number, k: number): number => 0.3 + (wide - 0.3) * easeOut(k);
