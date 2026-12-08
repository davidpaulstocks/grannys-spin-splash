/**
 * The Show's HUD, inside the scene: three act pips (the act being played is ringed in Water Blue
 * and breathes, a completed act is gold), the coin bank, and the wetness meter, a wide water bar
 * whose fill is Water Blue and which pulses Heat Orange when wetness is low. Everything on screen
 * is a baked picture (the bar's fill is cropped, not redrawn); only the number is text. Places
 * come from `showLayout`.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { drawCoinIcon, drawStarIcon } from '../../ui/icons';
import { addBaked, BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { pillRadius } from '../../utils/math';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { COIN_PLATE, PIP_RADIUS, type ShowLayout } from './showLayout';
import { ACT_COUNT, LOW_WETNESS, WETNESS_MAX } from './showRules';

const DEPTH = 200;
const OUTLINE_PX = 4;
const PLATE_ALPHA = 0.95;
const COIN_RADIUS = 20;
const COIN_RIM_SHADE = 0.72;
const PIP_OUTLINE_PX = 4;
/** The stars are a little bigger than the pips they replace, and empty ones are Cloud. */
const STAR_SCALE = 1.1;
const STAR_EMPTY = 0xf5f2e8;
/** A full-band bonus makes the filling star swell like this, then settle. */
const BONUS_PULSE = { scale: 1.28, ms: 160 } as const;
const BAR_INSET = 5;
const BAR_GLOSS_ALPHA = 0.3;
/** The orange pulse when wetness is low: its rate, and how bright it gets. */
const LOW_PULSE_HZ = 2.6;
const LOW_PULSE_MAX_ALPHA = 0.9;
const DROP_SIZE = 13;
/** The painted watering can's height at the bar's end, px. */
const CAN_HEIGHT = 52;
const COIN_POP_SCALE = 1.1;
const COIN_POP_MS = 110;
/** A new number may pop the text at most this often, ms. */
const COIN_POP_EVERY_MS = 140;

const KEY = {
  plate: 'show-hud-plate',
  coin: 'show-hud-coin',
  starOff: 'show-hud-star-off',
  starGold: 'show-hud-star-gold',
  track: 'show-hud-track',
  fill: 'show-hud-fill',
  fillLow: 'show-hud-fill-low',
  drop: 'show-hud-drop',
} as const;

/** The pip and bar pictures are baked once per scene run and removed with the HUD. */
function bakeAll(scene: Phaser.Scene, layout: ShowLayout): void {
  const { width: plateW, height: plateH } = COIN_PLATE;
  bakeGraphicsRect(scene, KEY.plate, plateW / 2 + OUTLINE_PX, plateH / 2 + OUTLINE_PX, (g) => {
    g.fillStyle(COLOUR.cloud, PLATE_ALPHA);
    g.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, pillRadius(plateW, plateH));
    g.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
    g.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, pillRadius(plateW, plateH));
  });
  bakeGraphics(scene, KEY.coin, COIN_RADIUS + OUTLINE_PX, (g) => {
    drawCoinIcon(g, COIN_RADIUS + 2, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(g, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  });
  // The three act stars: an empty outlined one, and a solid gold one that is cropped from the bottom as the act fills.
  const half = PIP_RADIUS * STAR_SCALE + PIP_OUTLINE_PX * 2;
  bakeGraphics(scene, KEY.starOff, half, (g) => {
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE + PIP_OUTLINE_PX, COLOUR.ink);
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE - PIP_OUTLINE_PX / 2, STAR_EMPTY);
  });
  bakeGraphics(scene, KEY.starGold, half, (g) => {
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE + PIP_OUTLINE_PX, COLOUR.ink);
    drawStarIcon(g, PIP_RADIUS * STAR_SCALE - PIP_OUTLINE_PX / 2, COLOUR.sunnyGold);
  });

  const { width: barW, height: barH } = layout.bar;
  const radius = pillRadius(barW, barH);
  bakeGraphicsRect(scene, KEY.track, barW / 2 + OUTLINE_PX, barH / 2 + OUTLINE_PX, (g) => {
    g.fillStyle(COLOUR.cloud, PLATE_ALPHA);
    g.fillRoundedRect(-barW / 2, -barH / 2, barW, barH, radius);
    g.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
    g.strokeRoundedRect(-barW / 2, -barH / 2, barW, barH, radius);
  });
  const fillW = barW - BAR_INSET * 2;
  const fillH = barH - BAR_INSET * 2;
  const fill = (face: number): ((g: Phaser.GameObjects.Graphics) => void) => {
    return (g) => {
      g.fillStyle(face, 1);
      g.fillRoundedRect(-fillW / 2, -fillH / 2, fillW, fillH, pillRadius(fillW, fillH));
      g.fillStyle(0xffffff, BAR_GLOSS_ALPHA);
      g.fillRoundedRect(-fillW / 2 + 8, -fillH / 2 + 4, fillW - 16, fillH * 0.32, fillH * 0.16);
    };
  };
  bakeGraphicsRect(scene, KEY.fill, fillW / 2, fillH / 2, fill(COLOUR.waterBlue));
  bakeGraphicsRect(scene, KEY.fillLow, fillW / 2, fillH / 2, fill(COLOUR.heatOrange));
  bakeGraphics(scene, KEY.drop, DROP_SIZE * 1.6, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillTriangle(
      0,
      -DROP_SIZE * 1.4,
      -DROP_SIZE * 0.95,
      DROP_SIZE * 0.1,
      DROP_SIZE * 0.95,
      DROP_SIZE * 0.1,
    );
    g.fillCircle(0, DROP_SIZE * 0.35, DROP_SIZE * 1.05);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillTriangle(
      0,
      -DROP_SIZE * 1.05,
      -DROP_SIZE * 0.7,
      DROP_SIZE * 0.1,
      DROP_SIZE * 0.7,
      DROP_SIZE * 0.1,
    );
    g.fillCircle(0, DROP_SIZE * 0.35, DROP_SIZE * 0.78);
  });
}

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
  private _act = 0;
  private _done = 0;
  private _shown = -1;
  private _lastPopAt = -Infinity;

  constructor(
    private readonly _scene: Phaser.Scene,
    layout: ShowLayout,
  ) {
    bakeAll(_scene, layout);
    const plate = layout.coinPlate;
    addBaked(_scene, KEY.plate)
      .setPosition(plate.x + plate.width / 2, plate.y + plate.height / 2)
      .setDepth(DEPTH);
    addBaked(_scene, KEY.coin).setPosition(layout.coinPoint.x, layout.coinPoint.y).setDepth(DEPTH);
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
      this._stars.push(addBaked(_scene, KEY.starOff).setPosition(spot.x, spot.y).setDepth(DEPTH));
      this._golds.push(
        addBaked(_scene, KEY.starGold)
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
    addBaked(_scene, KEY.track).setPosition(cx, cy).setDepth(DEPTH);
    const place = (key: string): Phaser.GameObjects.Image =>
      _scene.add
        .image(bar.x + BAR_INSET, cy, key)
        .setOrigin(0, 0.5)
        .setScale(BAKED_SCALE)
        .setDepth(DEPTH + 1);
    this._fill = place(KEY.fill);
    this._fillLow = place(KEY.fillLow).setAlpha(0);
    this._fillTexW = this._fill.width;
    this._fillTexH = this._fill.height;
    const canKey = SPRITE_KEYS.mapObject('watering_can');
    if (_scene.textures.exists(canKey)) {
      // The painted watering can stands on the bar's left end, a little taller than the bar.
      const can = _scene.add.image(bar.x + bar.height / 2 + 6, cy, canKey).setDepth(DEPTH + 2);
      can.setScale(CAN_HEIGHT / can.height);
    } else {
      addBaked(_scene, KEY.drop)
        .setPosition(bar.x + bar.height / 2 + 6, cy)
        .setDepth(DEPTH + 2);
    }
    this.setAct(0, 0);
    this.update(0, 0, 0);
  }

  /** The act now being played (0-based) and how many have been completed: finished acts are solid gold. */
  setAct(act: number, completed: number): void {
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
      const share = i < this._done ? 1 : i === this._act ? this._progress : 0;
      const height = this._goldH * share;
      gold.setVisible(share > 0);
      gold.setCrop(0, this._goldH - height, this._goldW, height);
    });
  }

  /** The act and completed count the pips show now. */
  get state(): { act: number; completed: number } {
    return { act: this._act, completed: this._done };
  }

  /** One frame: the wetness bar and the coin bank's number (`coins` is the bank plus this show's coins; it never drops). */
  update(time: number, wetness: number, coins: number): void {
    const share = Math.min(1, Math.max(0, wetness / WETNESS_MAX));
    const cropW = Math.max(1, this._fillTexW * share);
    this._fill.setCrop(0, 0, cropW, this._fillTexH);
    this._fillLow.setCrop(0, 0, cropW, this._fillTexH);
    const low = wetness < LOW_WETNESS;
    const pulse = 0.5 + 0.5 * Math.sin((time / 1000) * LOW_PULSE_HZ * Math.PI * 2);
    this._fillLow.setAlpha(low ? LOW_PULSE_MAX_ALPHA * pulse : 0);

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

  /** The number the bank shows now. */
  get shownCoins(): number {
    return Math.max(0, this._shown);
  }

  /** Takes the baked pictures off the scene (the objects themselves go with it). */
  destroy(): void {
    for (const key of Object.values(KEY)) {
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    }
  }
}
