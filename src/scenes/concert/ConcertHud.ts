/**
 * The Concert's HUD: the bank at the top middle (the kit's counter text, moved here) with "+N/s"
 * under it, the place's caged bandleader with three padlocks at the top left and a prize-path
 * strip (a chest and the bandleaders still to free) beside them. Everything but the two numbers is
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
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';
import { cageKeys } from '../show/cageArt';
import { CounterCoin } from './CounterCoin';
import { paintedFit, uiKey } from './uiArt';
import { HUD_CHEST_SIZE, HUD_DEPTH, PRIZE_REFRESH_MS, RATE_TEXT_EVERY_MS } from './concertHud.data';
import { concertHudLayout, type ConcertHudLayout } from './concertHudLayout';
import { IncomeMeter, prizeText, rateText } from './concertHudRules';
import { pacingAllows } from './surprise/pacing';
import { stepsToNextPrize } from './prizePath';

const CHEST_KEY = 'concert-hud-chest';
/** The painted prize chest is drawn this many times the drawn one's size (its lid and ribbon read small). */
const PAINTED_CHEST_SHARE = 1;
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
  private readonly _prize: Phaser.GameObjects.Text;
  private readonly _meter = new IncomeMeter();
  private readonly _bankCoin: CounterCoin;
  private _shown = -1;
  private _chest!: Phaser.GameObjects.Image;
  private _rateOn = false;
  private _prizeOn = false;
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
    at(keys.back);
    this._addFace();
    at(keys.front).setDepth(HUD_DEPTH + 2);
    for (const p of l.padlocks) {
      this._padlocks.push(
        scene.add
          .image(p.x, p.y, keys.padlock)
          .setDisplaySize(l.padlockSize.width, l.padlockSize.height)
          .setDepth(HUD_DEPTH),
      );
    }
    this._rate = scene.add
      .text(l.rate.x, l.rate.y, '', textStyle('bodyL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(HUD_DEPTH);
    const chest = paintedFit(scene, 'chest_prize', HUD_CHEST_SIZE * PAINTED_CHEST_SHARE);
    if (!chest) bakeChest(scene);
    this._chest = (chest ?? addBaked(scene, CHEST_KEY))
      .setPosition(l.chest.x, l.chest.y)
      .setDepth(HUD_DEPTH);
    this._prize = scene.add
      .text(l.prizeText.x, l.prizeText.y, '', textStyle('bodyL', COLOUR_HEX.cloud, COLOUR_HEX.ink))
      .setOrigin(0, 0.5)
      .setDepth(HUD_DEPTH);
    this._chest.setVisible(false);
    this._prize.setVisible(false);
    this.refresh(_c.padlocks);
    this._refreshPrize();
  }

  /** One frame: `coins` is the bank now, `padlocks` those broken so far. */
  update(deltaMs: number, coins: number, padlocks: number): void {
    this._meter.feed(coins, deltaMs);
    this._bankCoin.update(deltaMs, coins);
    this._sinceRate += deltaMs;
    if (this._sinceRate >= RATE_TEXT_EVERY_MS) {
      this._sinceRate = 0;
      const text = rateText(this._meter.rate);
      // The rate and the prize strip each come in on their own turn (the disclosure gate).
      if (text && !this._rateOn) this._rateOn = pacingAllows('rate');
      const shown = this._rateOn ? text : '';
      if (this._rate.text !== shown) this._rate.setText(shown);
    }
    if (!this._prizeOn && pacingAllows('prize')) {
      this._prizeOn = true;
      this._chest.setVisible(true);
      this._prize.setVisible(true);
    }
    this._sincePrize += deltaMs;
    if (padlocks !== this._shown) this.refresh(padlocks);
    if (this._sincePrize >= PRIZE_REFRESH_MS) this._refreshPrize();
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
    if (padlocks >= this._padlocks.length) this._refreshPrize();
  }

  private _refreshPrize(): void {
    this._sincePrize = 0;
    const text = prizeText(stepsToNextPrize(saveManager.load()));
    if (this._prize.text !== text) this._prize.setText(text);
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

/** Bakes the prize strip's small chest once. */
function bakeChest(scene: Phaser.Scene): void {
  const half = HUD_CHEST_SIZE / 2;
  bakeGraphics(scene, CHEST_KEY, half, (g) => {
    const w = HUD_CHEST_SIZE - 4;
    const h = HUD_CHEST_SIZE * 0.7;
    g.fillStyle(shade(COLOUR.heatOrange, 0.8), 1).fillRoundedRect(-w / 2, -h / 2 + 2, w, h, 4);
    g.fillStyle(COLOUR.heatOrange, 1).fillRoundedRect(-w / 2, -h / 2 - 2, w, h * 0.5, 5);
    g.fillStyle(COLOUR.sunnyGold, 1).fillRect(-3, -h / 2 + 2, 6, h * 0.45);
    g.lineStyle(2, COLOUR.ink, 1).strokeRoundedRect(-w / 2, -h / 2 - 2, w, h + 4, 5);
  });
}
