/**
 * The Concert's HUD: the bank at the top middle (the kit's counter text, moved here) with "+N/s"
 * under it, the place's caged bandleader with three padlocks at the top left and the path
 * strip (`path/PathStrip`: five pips and the Gold Record) beside them. Everything but the two numbers is
 * a baked picture; the numbers change only when their words do. It stays inside the top 12% of the
 * screen. The pause button is the gig's own (`createPauseButton`).
 */

import Phaser from 'phaser';

import {
  bandleaderFor,
  CAGE_FIT,
  leaderPictureKey,
} from '../../entities/bandleader/bandleader.data';
import { saveManager } from '../../systems/SaveManager';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { cageKeys } from '../show/cageArt';
import { uiKey } from './uiArt';
import { HUD_DEPTH, PRIZE_REFRESH_MS, RATE_TEXT_EVERY_MS } from './concertHud.data';
import { concertHudLayout, type ConcertHudLayout } from './concertHudLayout';
import { IncomeMeter, rateText } from './concertHudRules';
import { CounterCoin } from './CounterCoin';
import { pacingAllows } from './surprise/pacing';
import { PathStrip } from './path/PathStrip';
import { pathStripLayout } from './path/pathStripLayout';
import { setTextSafe } from '../../utils/safeText';
/** A broken padlock stays as a faint grey ghost. */
const BROKEN_ALPHA = 0.3;

/** What the HUD is built from. */
export interface ConcertHudConfig {
  readonly scene: Phaser.Scene;
  readonly worldId: string;
  /** The kit's bank number: moved to the HUD's place and kept there. */
  readonly counter: Phaser.GameObjects.Text;
  /** Padlocks broken in this place when the scene opens. */
  readonly padlocks: number;
}

export class ConcertHud {
  readonly layout: ConcertHudLayout;
  private readonly _padlocks: Phaser.GameObjects.Image[] = [];
  private readonly _rate: Phaser.GameObjects.Text;
  private readonly _bankCoin: CounterCoin;
  /** The prize path strip: it joins the HUD on its own turn (the disclosure gate). */
  private _strip: PathStrip | null = null;
  private _rateOn = false;
  private readonly _meter = new IncomeMeter();
  private _shown = -1;
  private _sinceRate = 0;
  private _sincePrize = 0;

  constructor(private readonly _c: ConcertHudConfig) {
    const { scene } = _c;
    this.layout = concertHudLayout(view);
    const l = this.layout;
    _c.counter.setPosition(l.bank.x, l.bank.y).setDepth(HUD_DEPTH);
    this._bankCoin = new CounterCoin(scene, _c.counter, HUD_DEPTH);
    const keys = cageKeys(scene);
    const { cage } = l;
    const mid = cage.x + cage.width / 2;
    const at = (key: string): Phaser.GameObjects.Image =>
      scene.add
        .image(mid, cage.y + cage.height / 2, key)
        .setDisplaySize(cage.width, cage.height)
        .setDepth(HUD_DEPTH);
    // The stage's own cage (bottom left) is the one friend to free; a second cage up here only
    // confused players (owner, 2026-12-18), so this one is built but never shown.
    at(keys.back).setVisible(false);
    this._addFace()?.setVisible(false);
    at(keys.front)
      .setDepth(HUD_DEPTH + 2)
      .setVisible(false);
    for (const p of l.padlocks) {
      this._padlocks.push(
        scene.add
          .image(p.x, p.y, keys.padlock)
          .setDisplaySize(l.padlockSize.width, l.padlockSize.height)
          .setDepth(HUD_DEPTH)
          .setVisible(false),
      );
    }
    this._rate = scene.add
      .text(l.rate.x, l.rate.y, '', textStyle('bodyL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(HUD_DEPTH);
    this.refresh(_c.padlocks);
  }

  /** One frame: `coins` is the bank now, `padlocks` those broken so far. */
  update(deltaMs: number, coins: number, padlocks: number): void {
    this._meter.feed(coins, deltaMs);
    this._sinceRate += deltaMs;
    if (this._sinceRate >= RATE_TEXT_EVERY_MS) {
      this._sinceRate = 0;
      const text = rateText(this._meter.rate);
      // The rate and the prize strip each come in on their own turn (the disclosure gate).
      if (text && !this._rateOn) this._rateOn = pacingAllows('rate');
      const shown = this._rateOn ? text : '';
      setTextSafe(this._rate, shown);
    }
    this._sincePrize += deltaMs;
    this._bankCoin.update(deltaMs, coins);
    if (!this._strip && pacingAllows('prize')) {
      this._strip = new PathStrip(
        this._c.scene,
        pathStripLayout(this.layout, view),
        this._c.worldId,
        saveManager.load(),
      );
    }
    if (padlocks !== this._shown) this.refresh(padlocks);
    if (this._sincePrize >= PRIZE_REFRESH_MS) this._refreshPrize(null);
  }

  /** Shows `padlocks` broken: the rest are gold, the broken ones faint. */
  refresh(padlocks: number): void {
    this._shown = padlocks;
    this._padlocks.forEach((image, i) => {
      const broken = i < padlocks;
      const open = broken ? uiKey(this._c.scene, 'lock_open') : null;
      if (open) {
        // A broken padlock is the painted open one (still faint and slate-tinted, as before).
        image
          .setTexture(open)
          .setDisplaySize(this.layout.padlockSize.width, this.layout.padlockSize.height);
      }
      image.setAlpha(broken ? BROKEN_ALPHA : 1);
      if (broken) image.setTint(COLOUR.softSlate);
      else image.clearTint();
    });
    // The first read (the scene opening) sets the strip as it stands; later ones fly a spark from the padlock just broken.
    const spark = null;
    this._refreshPrize(spark);
  }

  private _refreshPrize(spark: { readonly x: number; readonly y: number } | null): void {
    this._sincePrize = 0;
    this._strip?.refresh(saveManager.load(), spark);
  }

  /** Takes the strip off the scene. */
  destroy(): void {
    this._strip?.destroy();
  }

  /** The bandleader's face inside the cage, when its picture is loaded. */
  private _addFace(): Phaser.GameObjects.Image | null {
    const { scene, worldId } = this._c;
    const def = bandleaderFor(worldId);
    if (!def) return null;
    const key = leaderPictureKey(def, true, (k) => scene.textures.exists(k));
    if (!key) return null;
    const { cage } = this.layout;
    const image = scene.add
      .image(cage.x + cage.width * CAGE_FIT.feetX, cage.y + cage.height * CAGE_FIT.feetY, key)
      .setOrigin(0.5, 1)
      .setDepth(HUD_DEPTH + 1);
    const frame = scene.textures.getFrame(key);
    const fit = Math.min(
      (CAGE_FIT.innerWidth * cage.width) / frame.width,
      (CAGE_FIT.innerHeight * cage.height) / frame.height,
    );
    return image.setScale(fit);
  }
}
