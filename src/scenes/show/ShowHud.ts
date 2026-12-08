/**
 * The Show's HUD, inside the scene: three act pips (the act being played is ringed in Water Blue
 * and breathes, a completed act is gold), the coin bank, and the wetness meter, a wide water bar
 * whose fill is Water Blue and which pulses Heat Orange when wetness is low. Everything on screen
 * is baked (the bar's fill is cropped, not redrawn); only the number is text. Places: `showLayout`.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import type { ShowLayout } from './showLayout';
import { ACT_COUNT } from './showRules';
import { starShare } from './showHudRules';
import { BAR_INSET, COIN_RADIUS, HUD_KEY, bakeHudArt } from './showHudArt';

const DEPTH = 200;
/** A full-band bonus makes the filling star swell like this, then settle. */
const BONUS_PULSE = { scale: 1.28, ms: 160 } as const;
/** The orange pulse in the last seconds: how bright it gets at the start of each second. */
const LOW_PULSE_MAX_ALPHA = 1;
/** How orange the bar stays between pulses in the last seconds, and at the floor. */
const URGENT_BASE_ALPHA = 0.7;
const FLOOR_BASE_ALPHA = 0.3;
/** A bar waiting at the first show's floor pulses once a second on its own clock. */
const FLOOR_PULSE_HZ = 1;
/** The bar's splash when it refills: how many drops fly, how high, and how long they take. */
const SPLASH = { drops: 7, rise: 70, ms: 520, scale: 0.9 } as const;
/** The painted watering can's height at the bar's end, px; the water's colour as it pours out as money. */
const CAN_HEIGHT = 52;
const GOLD_WATER = 0xffd23c;
const COIN_POP_SCALE = 1.1;
const COIN_POP_MS = 110;
/** A new number may pop the text at most this often, ms. */
const COIN_POP_EVERY_MS = 140;

export class ShowHud {
  private readonly _stars: Phaser.GameObjects.Image[] = [];
  private readonly _golds: Phaser.GameObjects.Image[] = [];
  private readonly _goldW: number;
  private readonly _goldH: number;
  private _progress = 0;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _fillLow: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _fillTexW: number;
  private readonly _fillTexH: number;
  private readonly _barBox: ShowLayout['bar'];
  private _act = 0;
  private _done = 0;
  private _shown = -1;
  private _lastPopAt = -Infinity;
  /** While set, the bar shows this share instead of the clock's (the pour at a win, the refill, an Encore's water). */
  private _held: number | null = null;
  private readonly _slide = { v: 0 };
  private readonly _drops: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    layout: ShowLayout,
  ) {
    bakeHudArt(_scene, layout);
    const plate = layout.coinPlate;
    addBaked(_scene, HUD_KEY.plate)
      .setPosition(plate.x + plate.width / 2, plate.y + plate.height / 2)
      .setDepth(DEPTH);
    addBaked(_scene, HUD_KEY.coin)
      .setPosition(layout.coinPoint.x, layout.coinPoint.y)
      .setDepth(DEPTH);
    this._text = _scene.add
      .text(
        plate.x + (plate.width + COIN_RADIUS * 2) / 2 + 8,
        plate.y + plate.height / 2,
        '0',
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5)
      .setDepth(DEPTH);

    for (let i = 0; i < ACT_COUNT; i++) {
      const spot = layout.pips[i];
      if (!spot) continue;
      this._stars.push(
        addBaked(_scene, HUD_KEY.starOff).setPosition(spot.x, spot.y).setDepth(DEPTH),
      );
      this._golds.push(
        addBaked(_scene, HUD_KEY.starGold)
          .setPosition(spot.x, spot.y)
          .setDepth(DEPTH + 1),
      );
    }
    const gold = this._golds[0];
    this._goldW = gold?.width ?? 1;
    this._goldH = gold?.height ?? 1;

    const bar = layout.bar;
    const cx = bar.x + bar.width / 2;
    const cy = bar.y + bar.height / 2;
    addBaked(_scene, HUD_KEY.track).setPosition(cx, cy).setDepth(DEPTH);
    const place = (key: string): Phaser.GameObjects.Image =>
      _scene.add
        .image(bar.x + BAR_INSET, cy, key)
        .setOrigin(0, 0.5)
        .setScale(BAKED_SCALE)
        .setDepth(DEPTH + 1);
    this._fill = place(HUD_KEY.fill);
    this._fillLow = place(HUD_KEY.fillLow).setAlpha(0);
    this._fillTexW = this._fill.width;
    this._fillTexH = this._fill.height;
    const canKey = SPRITE_KEYS.mapObject('watering_can');
    if (_scene.textures.exists(canKey)) {
      const can = _scene.add.image(bar.x + bar.height / 2 + 6, cy, canKey).setDepth(DEPTH + 2);
      can.setScale(CAN_HEIGHT / can.height);
    } else {
      addBaked(_scene, HUD_KEY.drop)
        .setPosition(bar.x + bar.height / 2 + 6, cy)
        .setDepth(DEPTH + 2);
    }
    for (let i = 0; i < SPLASH.drops; i++) {
      this._drops.push(
        addBaked(_scene, HUD_KEY.drop)
          .setDepth(DEPTH + 3)
          .setVisible(false),
      );
    }
    this._barBox = bar;
    this.setAct(0, 0);
    this.update(0, 1, 0, -1);
  }

  /** The act now being played (0-based) and how many have been completed: finished acts are solid gold. */
  setAct(act: number, completed: number): void {
    // The next act's star starts empty: the progress of the act just won must not carry over.
    if (completed !== this._done) this._progress = 0;
    this._act = act;
    this._done = completed;
    this._cropStars();
  }

  /** How far the act being played is from won, 0 to 1: its star fills with gold from the bottom. */
  setProgress(progress: number): void {
    const next = Math.min(1, Math.max(0, progress));
    if (next === this._progress) return;
    this._progress = next;
    this._cropStars();
  }

  /** Star `i` (0-based) swells (by `scale`) and settles once (the cage's padlocks glint in the same order as the stars pulse). */
  pulseStar(i: number, scale: number = BONUS_PULSE.scale): void {
    const star = this._stars[i];
    if (!star) return;
    this._scene.tweens.killTweensOf(star);
    star.setScale(BAKED_SCALE);
    this._scene.tweens.add({
      targets: star,
      scale: BAKED_SCALE * scale,
      duration: BONUS_PULSE.ms,
      yoyo: true,
      ease: EASE.standardOut,
    });
  }

  /** The water turns to gold for the pour at a win (the show is over by then, so it stays gold). */
  goldWater(): void {
    this._fill.setTintFill(GOLD_WATER);
  }

  /** The filling star swells and settles: the whole band was at full speed at once. */
  bonusPulse(): void {
    const star = this._golds[this._act];
    const base = BAKED_SCALE;
    if (!star) return;
    this._scene.tweens.killTweensOf(star);
    star.setScale(base);
    this._scene.tweens.add({
      targets: star,
      scale: base * BONUS_PULSE.scale,
      duration: BONUS_PULSE.ms,
      yoyo: true,
      ease: EASE.standardOut,
    });
  }

  private _cropStars(): void {
    this._golds.forEach((gold, i) => {
      const share = starShare(i, this._done, this._progress);
      const height = this._goldH * share;
      gold.setVisible(share > 0);
      gold.setCrop(0, this._goldH - height, this._goldW, height);
    });
  }

  /** The act and completed count the pips show now. */
  get state(): { act: number; completed: number } {
    return { act: this._act, completed: this._done };
  }

  /** The bar's end of the water at `share` (0 to 1): where coins pour from. */
  waterPoint(share: number): { x: number; y: number } {
    const bar = this._barBox;
    return {
      x: bar.x + BAR_INSET + (bar.width - BAR_INSET * 2) * Math.min(1, Math.max(0, share)),
      y: bar.y + bar.height / 2,
    };
  }

  /** The bar slides from `from` to `to` (shares) over `ms`, ignoring the clock while it does; `hold` keeps it at `to` for good (the show is won), else it goes back to showing the clock. */
  slideTo(from: number, to: number, ms: number, hold: boolean): void {
    this._scene.tweens.killTweensOf(this._slide);
    this._slide.v = from;
    this._held = from;
    this._scene.tweens.add({
      targets: this._slide,
      v: to,
      duration: ms,
      ease: EASE.standardOut,
      onUpdate: () => (this._held = this._slide.v),
      onComplete: () => {
        if (!hold) this._held = null;
      },
    });
  }

  /** A splash of drops from the bar's full end, as an Encore's water pours in. */
  splash(): void {
    const from = this.waterPoint(1);
    this._drops.forEach((drop, i) => {
      const dx = (i / (SPLASH.drops - 1) - 0.5) * 2 * SPLASH.rise * 1.4;
      this._scene.tweens.killTweensOf(drop);
      drop.setPosition(from.x - SPLASH.rise * 1.6 + (i / SPLASH.drops) * SPLASH.rise * 3.2, from.y);
      drop
        .setVisible(true)
        .setAlpha(1)
        .setScale(BAKED_SCALE * SPLASH.scale);
      this._scene.tweens.add({
        targets: drop,
        x: drop.x + dx * 0.3,
        y: from.y - SPLASH.rise * (0.6 + ((i * 3) % 4) / 5),
        alpha: 0,
        duration: SPLASH.ms,
        delay: i * 30,
        ease: EASE.standardOut,
        onComplete: () => drop.setVisible(false),
      });
    });
  }

  /**
   * One frame: the water bar at `share` (the clock's) and the coin counter's number (`coins` is this
   * show's haul, from 0; it falls only when a thief takes some). `pulse` is where the last-seconds pulse is in its
   * second (0 to 1), or -1 for none; a bar waiting at the floor passes `waiting` to pulse on its own.
   */
  update(time: number, share: number, coins: number, pulse: number, waiting = false): void {
    const shown = Math.min(1, Math.max(0, this._held ?? share));
    const cropW = Math.max(1, this._fillTexW * shown);
    this._fill.setCrop(0, 0, cropW, this._fillTexH);
    this._fillLow.setCrop(0, 0, cropW, this._fillTexH);
    // The last seconds: Heat Orange throughout, brightest as each second begins. At the floor: it breathes.
    const beat = 0.5 + 0.5 * Math.sin((time / 1000) * FLOOR_PULSE_HZ * Math.PI * 2);
    const alpha =
      pulse >= 0
        ? URGENT_BASE_ALPHA + (1 - URGENT_BASE_ALPHA) * (1 - pulse) * (1 - pulse)
        : waiting
          ? FLOOR_BASE_ALPHA + (1 - FLOOR_BASE_ALPHA) * beat
          : 0;
    this._fillLow.setAlpha(this._held === null ? LOW_PULSE_MAX_ALPHA * alpha : 0);

    const whole = Math.floor(coins);
    if (whole !== this._shown) {
      this._shown = whole;
      this._text.setText(formatCount(whole));
      if (time - this._lastPopAt > COIN_POP_EVERY_MS) {
        this._lastPopAt = time;
        this._scene.tweens.add({
          targets: this._text,
          scale: { from: COIN_POP_SCALE, to: 1 },
          duration: COIN_POP_MS,
        });
      }
    }
  }

  /** The coin counter's number, so a flash can be put on it. */
  get coinText(): Phaser.GameObjects.Text {
    return this._text;
  }

  /** The number the bank shows now. */
  get shownCoins(): number {
    return Math.max(0, this._shown);
  }

  /** Takes the baked pictures off the scene (the objects themselves go with it). */
  destroy(): void {
    for (const key of Object.values(HUD_KEY)) {
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    }
  }
}
