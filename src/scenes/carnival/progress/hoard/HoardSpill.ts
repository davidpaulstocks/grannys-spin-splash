/**
 * The spill at the villain's fall (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 3), inside the
 * 2.6 s he already takes to fall: his chest drops from the bar to the middle of the wall, lands with a
 * bounce, its lid springs open, and the gold he had left flies out as coins, bars and bags that hang
 * over the wall. A splash near one bursts it and its gold flies to the purse. At 2.4 s whatever is
 * left flies there by itself: nothing is lost by not splashing. The pieces sum to the owed gold exactly.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../../config';
import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import type { ExtrasHost } from '../../CarnivalExtras';
import { bakeCarnivalCoins } from '../../coins/carnCoinArt';
import { PURSE_ART as BAKED } from '../../purse/goldArt';
import { bossBarLayout } from '../../bossBarRules';
import { CHEST_STATES } from '../../purse/purseArtLoad';
import { PURSE_ART as PAINTED } from '../../purse/purseArt.data';
import { SPILL, HOARD_DEPTH } from './hoard.data';
import { HOARD_ART } from './hoardArt';
import {
  archSpots,
  lidState,
  pieceAt,
  spillPhase,
  spillPieces,
  type Pt,
  type SpillKind,
} from './hoardRules';

type StepFn = (x0: number, y0: number, x1: number, y1: number, a: number, s: number) => void;

interface Piece {
  readonly img: Phaser.GameObjects.Image;
  readonly gold: number;
  readonly to: Pt;
  readonly kind: SpillKind;
  taken: boolean;
}

export class HoardSpill {
  private readonly _chest: Phaser.GameObjects.Image;
  private readonly _pieces: Piece[] = [];
  private readonly _land: Pt;
  private readonly _chestH: number;
  private readonly _painted: boolean;
  private _t = 0;
  private _lid = -1;
  private _opened = false;
  private _splashed = 0;
  /** The blaster's throws so far: a new one aimed at the gold bursts it (the falling villain may soak the bomb itself). */
  private _shots: number;
  private readonly _prevLand: ((x: number, y: number) => void) | null;
  private readonly _onLand = (x: number, y: number): void => {
    this._prevLand?.(x, y);
    this._catch(x, y, SPILL.catchPx);
  };
  private readonly _prevStep: StepFn | null;
  /** A bomb passing through the gold bursts what it brushes, too (a child's throw is never wasted). */
  private readonly _onStep: StepFn = (x0, y0, x1, y1, a, s) => {
    this._prevStep?.(x0, y0, x1, y1, a, s);
    this._catch(x1, y1, SPILL.pathPx);
  };

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _from: Pt,
    owed: number,
    paintedIcon: boolean,
    private readonly _paid: (gold: number) => void,
  ) {
    const scene = _h.scene;
    const b = _h.pieces.bounds();
    const k = view.portrait ? 'portrait' : 'landscape';
    this._chestH = SPILL.chestPx[k];
    this._land = { x: (b.left + b.right) / 2, y: b.top + (b.bottom - b.top) * SPILL.chestAt };
    this._painted = CHEST_STATES.every((f) => scene.textures.exists(f.key));
    const first = this._painted ? (CHEST_STATES[0]?.key ?? HOARD_ART.chest) : HOARD_ART.chest;
    this._chest = scene.add
      .image(_from.x, _from.y, paintedIcon && !this._painted ? PAINTED.chestIcon.key : first)
      .setDepth(HOARD_DEPTH.spill)
      .setVisible(true);
    this._fit(0.35);
    const golds = spillPieces(owed, LOW_POWER ? SPILL.piecesLow : SPILL.pieces);
    // The arch keeps under the boss's bar (the lowest of the HUD over the middle while he falls) and inside the stage's sides.
    const ceiling = bossBarLayout(view.left, view.right, view.top, view.portrait).rimBottom;
    const top = this._land.y - this._chestH * 0.2 - (ceiling + SPILL.hudClearPx);
    const side = (b.right - b.left) / 2 / 1.25 - SPILL.hudClearPx;
    const radius = Math.max(
      SPILL.minArchPx,
      Math.min((b.bottom - b.top) * SPILL.archShare, top, side),
    );
    const spots = archSpots(
      golds.length,
      { x: this._land.x, y: this._land.y - this._chestH * 0.2 },
      radius,
    );
    const coins = bakeCarnivalCoins(scene);
    golds.forEach((piece, i) => {
      const key = this._pieceKey(piece.kind, coins.frames[0] ?? coins.stack);
      const img = scene.add.image(this._land.x, this._land.y, key).setDepth(HOARD_DEPTH.spill + 1);
      img.setVisible(false).setScale(SPILL.piecePx[piece.kind] / Math.max(1, img.height));
      const to = spots[i] ?? this._land;
      this._pieces.push({ img, gold: piece.gold, to, kind: piece.kind, taken: false });
    });
    this._shots = _h.fire.shots;
    this._prevLand = _h.fire.onLand;
    _h.fire.onLand = this._onLand;
    this._prevStep = _h.fire.onStep;
    _h.fire.onStep = this._onStep;
  }

  private _pieceKey(kind: SpillKind, coin: string): string {
    const scene = this._h.scene;
    if (kind === 'coin') return coin;
    const art = kind === 'bar' ? PAINTED.goldBar : PAINTED.moneyBag;
    return scene.textures.exists(art.key) ? art.key : BAKED[kind];
  }

  /** The chest at `share` of its full height (a baked texture's height is in texture px, as a painted one's). */
  private _fit(share: number): void {
    this._chest.setScale((this._chestH * share) / Math.max(1, this._chest.height));
  }

  /** For the dev checks: the clock, the phase, the pieces still hanging (and where), how many were splashed. */
  get debug(): { t: number; phase: string; left: number; splashed: number; spots: Pt[] } {
    const hanging = this._pieces.filter((p) => !p.taken);
    return {
      t: Math.round(this._t),
      phase: spillPhase(this._t),
      left: hanging.length,
      splashed: this._splashed,
      spots: hanging.map((p) => ({ x: Math.round(p.img.x), y: Math.round(p.img.y) })),
    };
  }

  /** The count-up's pace (`payout/CountUp.ts`): pieces go to the purse until `share` of them have gone. */
  release(share: number): void {
    const n = Math.ceil(Math.max(0, Math.min(1, share)) * this._pieces.length);
    for (const p of this._pieces.slice(0, n)) this._take(p, false);
  }

  /** Where the big chest lands. */
  get land(): Pt {
    return this._land;
  }

  /** A bomb landed at (or passed) (x, y): a hanging piece within `reach` bursts and pays. */
  private _catch(x: number, y: number, reach: number): void {
    if (spillPhase(this._t) !== 'hang') return;
    const spots = this._pieces.map((p) => (p.taken ? null : { x: p.img.x, y: p.img.y }));
    const i = pieceAt(x, y, spots, reach);
    const p = i >= 0 ? this._pieces[i] : undefined;
    if (!p) return;
    this._splashed++;
    this._take(p, true);
  }

  /** A piece's gold goes into the purse: into the bank at once, and its picture flies home. */
  private _take(p: Piece, splashed: boolean): void {
    if (p.taken) return;
    p.taken = true;
    const s = this._h.pieces.state;
    s.gold += p.gold;
    s.roundGold += p.gold;
    this._paid(p.gold);
    p.img.setVisible(false);
    const fx = this._h.fx;
    fx.coins(p.img.x, p.img.y, 1, p.gold);
    if (splashed) {
      fx.ring(p.img.x, p.img.y, 1.2, COLOUR.sunnyGold);
      fx.splash(p.img.x, p.img.y, 6, 0.8, COLOUR.sunnyGold);
    }
  }

  /** Per frame (`dtMs` real ms); true when the spill is over. */
  update(dtMs: number): boolean {
    this._t += dtMs;
    const t = this._t;
    const phase = spillPhase(t);
    this._moveChest(t);
    const fire = this._h.fire;
    if (fire.shots > this._shots) {
      this._shots = fire.shots;
      this._catch(fire.aimX, fire.aimY, SPILL.catchPx);
    }
    if (phase === 'open' || phase === 'hang') this._open();
    this._movePieces(t);
    if ((phase === 'collect' || phase === 'done') && this._pieces.some((p) => !p.taken)) {
      for (const p of this._pieces) this._take(p, false);
      console.info(`[progress] spill splashed=${this._splashed}/${this._pieces.length}`);
    }
    if (phase === 'collect') {
      const k = (t - SPILL.collectAtMs) / SPILL.fadeMs;
      this._chest.setAlpha(1 - k).setRotation(k * 0.5);
    }
    return phase === 'done';
  }

  private _moveChest(t: number): void {
    const c = this._chest;
    if (t < SPILL.dropAtMs) return;
    const k = Math.min(1, (t - SPILL.dropAtMs) / (SPILL.landAtMs - SPILL.dropAtMs));
    const fall = k * k;
    c.setPosition(
      this._from.x + (this._land.x - this._from.x) * k,
      this._from.y + (this._land.y - this._from.y) * fall,
    );
    const after = t - SPILL.landAtMs;
    const bounce = after > 0 && after < 220 ? Math.sin((after / 220) * Math.PI) : 0;
    this._fit(0.35 + 0.65 * k);
    c.setScale(c.scaleX * (1 + 0.12 * bounce), c.scaleY * (1 - 0.1 * bounce));
    if (after >= 0 && !this._opened) {
      this._opened = true;
      this._h.fx.splash(this._land.x, this._land.y + this._chestH * 0.3, 10, 1.1, COLOUR.sunnyGold);
      this._h.fx.kick(true);
      audioOrchestra.accent('golden');
    }
    const lid = this._painted ? lidState(t, LOW_POWER) : -1;
    if (lid !== this._lid && lid >= 0) {
      this._lid = lid;
      const key = CHEST_STATES[lid]?.key;
      if (key) c.setTexture(key);
    }
  }

  private _open(): void {
    // The baked stand-in has no lid: a burst of gold says it is open.
    if (this._painted || this._lid === 99) return;
    this._lid = 99;
    this._h.fx.confetti(this._land.x, this._land.y - this._chestH * 0.3, 14);
  }

  private _movePieces(t: number): void {
    const k = Math.min(1, Math.max(0, (t - SPILL.outAtMs) / SPILL.flyMs));
    const from = { x: this._land.x, y: this._land.y - this._chestH * 0.25 };
    this._pieces.forEach((p, i) => {
      if (p.taken) return;
      const on = t >= SPILL.outAtMs;
      const e = 1 - (1 - k) * (1 - k);
      const arc = Math.sin(k * Math.PI) * 60;
      const bob = k >= 1 ? Math.sin(t / 260 + i) * SPILL.bobPx : 0;
      p.img
        .setVisible(on)
        .setPosition(from.x + (p.to.x - from.x) * e, from.y + (p.to.y - from.y) * e - arc + bob)
        .setRotation(Math.sin(t / 400 + i) * 0.15);
    });
  }

  destroy(): void {
    // Whatever was still hanging is the player's anyway.
    for (const p of this._pieces) if (!p.taken) this._take(p, false);
    if (this._h.fire.onLand === this._onLand) this._h.fire.onLand = this._prevLand;
    if (this._h.fire.onStep === this._onStep) this._h.fire.onStep = this._prevStep;
    for (const p of this._pieces) p.img.destroy();
    this._chest.destroy();
  }
}
