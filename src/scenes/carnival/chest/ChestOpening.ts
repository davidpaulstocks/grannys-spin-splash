/**
 * The villain's chest opening (docs/UPLIFT2_2026-12-25.md bet 2), drawn: the spilled chest snaps shut,
 * shakes three times (each throw and note bigger, light of the launcher's rarity leaking from the lid),
 * then bursts: a white flash, a hit-stop, the lid flies off and it stands open. What rises out of it
 * (the launcher, or PICK's two cards) is the caller's (`Chest.ts`). Painted chest states where they are
 * in, the baked hoard chest otherwise; every shape is an image (nothing traced per frame). No words.
 */

import Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../../utils/view';
import { LAUNCHER_RAYS, bakeLauncherRays } from '../prize/prizeArt';
import { HOARD_ART, bakeHoardArt } from '../progress/hoard/hoardArt';
import { PURSE_ART } from '../purse/purseArt.data';
import type { ScenePieces } from '../sceneHosts';
import { CHEST_LOOK, OPENING } from './chest.data';
import { BURST_AT_MS, openingBeat, shakeOffset, skipOpening } from './chestRules';
import { LID_MS, lidSwings, wearLid, wearTurn } from '../../../r3d/props3d/propSeam';
import type { Pt } from './chestSeam';

/** The closed chest's lid on its canvas: the rows above the band (`PURSE_CHEST_BODY` starts at 113). */
const LID_ROWS = 128;
const FADE_MS = 260;

export class ChestOpening {
  private readonly _chest: Phaser.GameObjects.Image;
  private readonly _leak: Phaser.GameObjects.Image;
  private readonly _lid: Phaser.GameObjects.Image | null;
  private readonly _flash: Phaser.GameObjects.Rectangle;
  private readonly _painted: boolean;
  private readonly _base: number;
  private _t = 0;
  private _shook = -1;
  private _burst = false;
  private _fadeAt = -1;
  /** Runs once, the frame it bursts open. */
  onBurst: (() => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly _p: ScenePieces,
    readonly at: Pt,
    readonly height: number,
    private readonly _colour: number,
    private readonly _light: boolean,
  ) {
    const s = scene;
    bakeHoardArt(s);
    bakeLauncherRays(s);
    const has = (k: string): boolean => s.textures.exists(k);
    this._painted = [PURSE_ART.chest1, PURSE_ART.chest2, PURSE_ART.chest3, PURSE_ART.chest5].every(
      (f) => has(f.key),
    );
    const d = CHEST_LOOK.depth;
    this._leak = s.add
      .image(at.x, at.y - height * 0.2, LAUNCHER_RAYS)
      .setDepth(d - 1)
      .setTint(_colour)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0);
    const first = this._painted ? PURSE_ART.chest5.key : HOARD_ART.chest;
    this._chest = s.add.image(at.x, at.y, first).setDepth(d);
    this._base = height / Math.max(1, this._chest.height);
    this._chest.setScale(this._base);
    // A modelled chest's lid swings up on its hinge; a painted one's flies off.
    this._lid =
      this._painted && !lidSwings(s)
        ? s.add
            .image(at.x, at.y, PURSE_ART.chest1.key)
            .setDepth(d + 1)
            .setCrop(0, 0, PURSE_ART.chest1.w, LID_ROWS)
            .setScale(this._base)
            .setVisible(false)
        : null;
    this._flash = s.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud, 1)
      .setOrigin(0, 0)
      .setDepth(CHEST_LOOK.flashDepth)
      .setAlpha(0);
  }

  /** Ms since the snap. */
  get t(): number {
    return this._t;
  }

  get burst(): boolean {
    return this._burst;
  }

  /** The chest's mouth, where what it holds rises from. */
  get mouth(): Pt {
    return { x: this.at.x, y: this.at.y - this.height * 0.3 };
  }

  /** A press: jumps to the burst (from a moment after the snap). */
  skip(): void {
    this._t = skipOpening(this._t);
  }

  /** It has done its work: it fades away. */
  fade(): void {
    if (this._fadeAt < 0) this._fadeAt = this._t;
  }

  /** Per frame (real ms); true once it has faded out. */
  update(dtMs: number): boolean {
    this._t += dtMs;
    const b = openingBeat(this._t);
    const c = this._chest;
    if (b.phase === 'snap') this._snap(b.k);
    else if (b.phase === 'shake') this._shake(b.shake, b.k);
    else if (!this._burst) this._doBurst();
    if (this._burst) this._afterBurst();
    this._flash.setAlpha(this._flashAlpha());
    if (this._fadeAt >= 0) {
      const k = Math.min(1, (this._t - this._fadeAt) / FADE_MS);
      c.setAlpha(1 - k);
      if (k >= 1) return true;
    }
    return false;
  }

  /** Open to shut with a squash, then a little settle. */
  private _snap(k: number): void {
    const c = this._chest;
    if (k > 0.45 && this._painted && c.texture.key !== PURSE_ART.chest1.key) {
      c.setTexture(PURSE_ART.chest1.key);
      waterSound.impact('wood', 0, 0.8);
    }
    const sq = Math.sin(k * Math.PI);
    c.setScale(this._base * (1 + 0.1 * sq), this._base * (1 - 0.12 * sq));
    c.setPosition(this.at.x, this.at.y);
  }

  private _shake(i: number, k: number): void {
    const c = this._chest;
    if (i !== this._shook) {
      this._shook = i;
      this._p.audio.accent('combo', OPENING.shakeNotes[i] ?? 1);
      waterSound.impact('wood', 0, 0.6 + 0.2 * i);
      if (!this._light) this._p.fx().kick(i === OPENING.shakes - 1);
    }
    const x = shakeOffset(i, k, view.width);
    const hop = Math.sin(Math.min(1, k * 2) * Math.PI) * (4 + 4 * i);
    c.setPosition(this.at.x + x, this.at.y - hop).setRotation(x * 0.006);
    const pump = 1 + 0.04 * (i + 1) * Math.sin(k * Math.PI);
    c.setScale(this._base * pump, this._base * (2 - pump));
    // The lid lifts at each throw's peak: light of the launcher's colour leaks out.
    const ajar = this._painted && k > 0.15 && k < 0.55;
    if (this._painted && ajar) c.setTexture(PURSE_ART.chest2.key);
    else if (this._painted) wearTurn(c, PURSE_ART.chest1.key, 'chest', x / 12);
    const leak = CHEST_LOOK.leak[i] ?? 1;
    this._leak
      .setPosition(this.at.x + x, this.at.y - this.height * 0.25)
      .setAlpha((ajar ? 0.95 : 0.45) * (0.5 + 0.25 * i))
      .setScale((BAKED_SCALE * this.height * leak * (ajar ? 1.15 : 1)) / 440)
      .setRotation(this._t / 900);
  }

  private _doBurst(): void {
    this._burst = true;
    this._t = Math.max(this._t, BURST_AT_MS);
    const c = this._chest;
    const fx = this._p.fx();
    c.setPosition(this.at.x, this.at.y).setRotation(0).setScale(this._base);
    if (this._painted) c.setTexture(PURSE_ART.chest3.key);
    this._lid?.setVisible(true).setPosition(this.at.x, this.at.y);
    this._p.state.freezeMs = Math.max(this._p.state.freezeMs, OPENING.hitStopMs);
    const m = this.mouth;
    fx.ring(m.x, m.y, 3.2, this._colour);
    fx.ring(m.x, m.y, 2, COLOUR.sunnyGold);
    fx.splash(m.x, m.y, this._light ? 8 : 16, 1.4, COLOUR.sunnyGold);
    if (!this._light) fx.confetti(m.x, m.y, 30);
    fx.kick(true);
    waterSound.impact('metal', 0, 1);
    this._p.audio.accent('full', 5);
    this.onBurst?.();
  }

  private _afterBurst(): void {
    const k = Math.min(1, (this._t - BURST_AT_MS) / OPENING.lidMs);
    const lid = this._lid;
    if (lid) {
      const e = 1 - (1 - k) * (1 - k);
      lid
        .setPosition(
          this.at.x + e * this.height * 1.1,
          this.at.y - e * this.height * 1.4 + k * k * this.height * 1.2,
        )
        .setRotation(e * 2.4)
        .setAlpha(1 - k)
        .setVisible(k < 1);
    }
    this._leak
      .setAlpha(Math.max(0, 1 - k * 1.6))
      .setScale((BAKED_SCALE * this.height * (1.7 + k * 1.4)) / 440)
      .setPosition(this.mouth.x, this.mouth.y);
    if (this._painted) wearLid(this._chest, PURSE_ART.chest3.key, (this._t - BURST_AT_MS) / LID_MS);
    // The open chest breathes once as it lands back.
    const sq = k < 0.4 ? Math.sin((k / 0.4) * Math.PI) : 0;
    this._chest.setScale(this._base * (1 + 0.08 * sq), this._base * (1 - 0.08 * sq));
  }

  private _flashAlpha(): number {
    if (!this._burst) return 0;
    const into = this._t - BURST_AT_MS;
    const peak = this._light ? 0.45 : 0.85;
    return into < OPENING.flashMs ? peak * (1 - into / OPENING.flashMs) : 0;
  }

  destroy(): void {
    this._chest.destroy();
    this._leak.destroy();
    this._lid?.destroy();
    this._flash.destroy();
  }
}
