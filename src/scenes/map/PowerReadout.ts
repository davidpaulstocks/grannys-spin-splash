/**
 * The power readout on the map's plate (owner, 2026-12-08: the need for a stronger blaster must be
 * shown): a row of lightning bolts, one for each rung of the blaster this place's climb asks for.
 * A rung the player's best blaster has reached is a gold bolt; one still missing is a red bolt that
 * pulses; when the blaster is enough, every bolt is green. Baked once per state, never redrawn.
 */

import type Phaser from 'phaser';

import { drawBoltIcon } from '../../ui/icons';
import { BAKED_SCALE, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import type { PowerNeed } from '../../systems/blasterNeed';

/** One bolt's size, the gap between bolts, and its outline, px. */
const BOLT_PX = 34;
const BOLT_GAP_PX = 6;
const OUTLINE_PX = 3;
const GREEN = 0x4fbf86;
const RED = 0xe03c3c;
/** The row's height, so a plate can leave room for it. */
export const POWER_ROW_HEIGHT = BOLT_PX + OUTLINE_PX * 2 + 6;
/** The pulse of the missing bolts: alpha low to high, ms a breath. */
export const POWER_PULSE = { low: 0.35, ms: 520 } as const;

/** Where the row stands on the plate: just above the name's top (`plateHeightPad` is the plate's padding), nudged down a little. */
export function powerRowY(nameY: number, plateHeightPad: number): number {
  return nameY - plateHeightPad / 2 - POWER_ROW_HEIGHT / 2 + POWER_ROW_NUDGE;
}
const POWER_ROW_NUDGE = 8;

/** The key of the picture for a need. */
export function powerKey(need: PowerNeed): string {
  return `map-power-${need.stride}-${need.have}-${need.enough ? 1 : 0}`;
}

/** Bakes (once) the row for `need` and returns its key. A row of `stride` bolts, `have` of them held. */
export function ensurePowerTexture(scene: Phaser.Scene, need: PowerNeed): string {
  const key = powerKey(need);
  if (scene.textures.exists(key)) return key;
  const step = BOLT_PX + BOLT_GAP_PX;
  const width = need.stride * step - BOLT_GAP_PX;
  bakeGraphicsRect(scene, key, width / 2 + OUTLINE_PX, POWER_ROW_HEIGHT / 2, (g) => {
    for (let i = 0; i < need.stride; i++) {
      const x = -width / 2 + BOLT_PX / 2 + i * step;
      const held = need.enough || i < need.have;
      const face = need.enough ? GREEN : held ? COLOUR.sunnyGold : RED;
      g.save();
      g.translateCanvas(x, 0);
      drawBoltIcon(g, BOLT_PX + OUTLINE_PX * 2, COLOUR.ink);
      drawBoltIcon(g, BOLT_PX - OUTLINE_PX, face);
      g.restore();
    }
  });
  return key;
}

/** Whether the missing bolts of this need pulse (it is too weak). */
export function pulses(need: PowerNeed): boolean {
  return !need.enough;
}

/** Takes the baked rows off the scene. */
export function removePowerTextures(scene: Phaser.Scene): void {
  for (const key of scene.textures.getTextureKeys()) {
    if (key.startsWith('map-power-')) scene.textures.remove(key);
  }
}

/** The BLASTER card bounces this high, this slowly, while the selected place needs a stronger blaster. */
const BOUNCE_PX = 14;
const BOUNCE_MS = 380;
/** A texture to hold the readout's image until the first row is baked. */
const PLACEHOLDER = '__DEFAULT';

/** The readout on the plate and the bounce of the BLASTER card: one place says what the selected place needs. */
export class PowerPlate {
  readonly image: Phaser.GameObjects.Image;
  private _pulse: Phaser.Tweens.Tween | null = null;
  private _bounce: Phaser.Tweens.Tween | null = null;
  private _card: Phaser.GameObjects.Container | null = null;
  private _cardY = 0;
  private _short = false;
  private _affordable = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
    depth: number,
  ) {
    this.image = _scene.add
      .image(x, y, PLACEHOLDER)
      .setScale(BAKED_SCALE)
      .setDepth(depth)
      .setVisible(false);
  }

  /** The BLASTER card (in its holder, standing at `y`) that bounces while the blaster is too weak. */
  alertCard(card: Phaser.GameObjects.Container, y: number): void {
    this._card = card;
    this._cardY = y;
  }

  /** Shows the need (or nothing): bolts green when enough, red and pulsing when too weak, and the card bounces. */
  show(need: PowerNeed | null): void {
    this._pulse?.stop();
    this._pulse = null;
    this.image.setAlpha(1).setVisible(need !== null);
    this._short = need !== null && !need.enough;
    this._setAlert();
    if (!need) return;
    this.image.setTexture(ensurePowerTexture(this._scene, need));
    if (!pulses(need)) return;
    this._pulse = this._scene.tweens.add({
      targets: this.image,
      alpha: POWER_PULSE.low,
      duration: POWER_PULSE.ms,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** The next blaster can be bought: the card bounces for that too. */
  setAffordable(affordable: boolean): void {
    this._affordable = affordable;
    this._setAlert();
  }

  private _setAlert(): void {
    const on = this._short || this._affordable;
    const card = this._card;
    if (!card) return;
    this._bounce?.stop();
    this._bounce = null;
    card.setY(this._cardY);
    if (!on) return;
    this._bounce = this._scene.tweens.add({
      targets: card,
      y: this._cardY - BOUNCE_PX,
      duration: BOUNCE_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.Out',
    });
  }

  destroy(): void {
    this._pulse?.stop();
    this._bounce?.stop();
  }
}
