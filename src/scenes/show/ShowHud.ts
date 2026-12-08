/**
 * The Show's HUD, inside the scene: three act pips (the act being played is ringed in Water Blue
 * and breathes, a completed act is gold), the coin bank, and the wetness meter, a wide water bar
 * whose fill is Water Blue and which pulses Heat Orange when wetness is low. Everything on screen
 * is a baked picture (the bar's fill is cropped, not redrawn); only the number is text. Places
 * come from `showLayout`.
 */

import Phaser from 'phaser';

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
const PIP_STAR_SHARE = 0.62;
/** The act being played is a little larger and breathes. */
const NOW_SCALE = 1.14;
const NOW_BREATH = 1.08;
const NOW_BREATH_MS = 520;
const BAR_INSET = 5;
const BAR_GLOSS_ALPHA = 0.3;
/** The orange pulse when wetness is low: its rate, and how bright it gets. */
const LOW_PULSE_HZ = 2.6;
const LOW_PULSE_MAX_ALPHA = 0.9;
const DROP_SIZE = 13;
const COIN_POP_SCALE = 1.1;
const COIN_POP_MS = 110;
/** A new number may pop the text at most this often, ms. */
const COIN_POP_EVERY_MS = 140;

const KEY = {
  plate: 'show-hud-plate',
  coin: 'show-hud-coin',
  pipOff: 'show-hud-pip-off',
  pipNow: 'show-hud-pip-now',
  pipDone: 'show-hud-pip-done',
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
  const half = PIP_RADIUS * NOW_SCALE + PIP_OUTLINE_PX * 2;
  const disc = (
    face: number,
    ring: number,
    ringPx: number,
  ): ((g: Phaser.GameObjects.Graphics) => void) => {
    return (g) => {
      g.fillStyle(ring, 1);
      g.fillCircle(0, 0, PIP_RADIUS + ringPx);
      g.fillStyle(face, 1);
      g.fillCircle(0, 0, PIP_RADIUS - PIP_OUTLINE_PX / 2);
    };
  };
  bakeGraphics(scene, KEY.pipOff, half, (g) => {
    disc(COLOUR.cloud, COLOUR.ink, PIP_OUTLINE_PX / 2)(g);
    drawStarIcon(g, PIP_RADIUS * PIP_STAR_SHARE, 0xd8d4c6);
  });
  bakeGraphics(scene, KEY.pipNow, half, (g) => {
    disc(COLOUR.cloud, COLOUR.waterBlue, PIP_OUTLINE_PX)(g);
    drawStarIcon(g, PIP_RADIUS * PIP_STAR_SHARE, COLOUR.waterBlue);
  });
  bakeGraphics(scene, KEY.pipDone, half, (g) => {
    disc(COLOUR.sunnyGold, COLOUR.ink, PIP_OUTLINE_PX / 2)(g);
    drawStarIcon(g, PIP_RADIUS * PIP_STAR_SHARE, COLOUR.ink);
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
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _fillLow: Phaser.GameObjects.Image;
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _fillTexW: number;
  private readonly _fillTexH: number;
  private _act = 0;
  private _done = 0;
  private _shown = -1;
  private _lastPopAt = -Infinity;
  private _breath: Phaser.Tweens.Tween | null = null;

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
      this._pips.push(addBaked(_scene, KEY.pipOff).setPosition(spot.x, spot.y).setDepth(DEPTH));
    }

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
    addBaked(_scene, KEY.drop)
      .setPosition(bar.x + bar.height / 2 + 6, cy)
      .setDepth(DEPTH + 2);
    this.setAct(0, 0);
    this.update(0, 0, 0);
  }

  /** The act now being played (0-based) and how many have been completed. */
  setAct(act: number, completed: number): void {
    this._act = act;
    this._done = completed;
    this._breath?.stop();
    this._breath = null;
    this._pips.forEach((pip, i) => {
      const done = i < completed;
      const now = i === act && !done;
      pip.setTexture(done ? KEY.pipDone : now ? KEY.pipNow : KEY.pipOff);
      pip.setScale(BAKED_SCALE * (now ? NOW_SCALE : 1));
      if (now) {
        this._breath = this._scene.tweens.add({
          targets: pip,
          scale: BAKED_SCALE * NOW_SCALE * NOW_BREATH,
          duration: NOW_BREATH_MS,
          yoyo: true,
          repeat: -1,
          ease: EASE.standardOut,
        });
      }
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
    this._breath?.stop();
    for (const key of Object.values(KEY)) {
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    }
  }
}
