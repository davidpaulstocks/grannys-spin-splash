/**
 * The ghost seat: the next musician's place on the wall, drawn as a dashed ring holding the next
 * instrument's picture faintly, with an arc that fills as the bank nears the seat's price and the
 * price under it. Tapping it buys the seat. It stands where the newcomer will appear (the last
 * place of the next band layout) and moves there after each purchase. The ring and each arc step
 * are baked textures, swapped as the bank grows; nothing is drawn by a live Graphics object.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import type { InstrumentIconId } from '../../audio/orchestra/icons';
import type { InputManager } from '../../systems/InputManager';
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import {
  GHOST_ALPHA,
  GHOST_BACKING_ALPHA,
  GHOST_BACKING_OUTLINE,
  GHOST_ARC_PX,
  GHOST_ARC_STEPS,
  GHOST_DASHES,
  GHOST_DASH_SHARE,
  GHOST_DEPTH,
  GHOST_MOVE_MS,
  GHOST_PICTURE_SHARE,
  GHOST_PRICE_GAP,
  GHOST_RING_PX,
  PURCHASE_POP_MS,
  PURCHASE_POP_SCALE,
} from './buyBar.data';
import { uiKey } from './uiArt';
import { fillStep, ghostSpot, type GhostSpot } from './ghostSeatRules';
import { GhostLook } from './wallBuy/GhostLook';

const TWO_PI = Math.PI * 2;
const TOP = -Math.PI / 2;
const BAKE_PAD = 4;
/** The painted ring's picture is this many radii across (its studs lie just outside the radius) and this opaque. */
const GHOST_PAINTED_SPAN = 2.25;
const GHOST_PAINTED_ALPHA = 1;

/** What the ghost needs to show once per refresh. */
export interface GhostState {
  /** Musicians already on stage; the ghost stands at the next seat. */
  readonly seated: number;
  /** False once the band is full: the ghost goes. */
  readonly open: boolean;
  readonly price: number;
  readonly coins: number;
  /** The next musician's painted instrument. */
  readonly icon: InstrumentIconId | undefined;
}

export class GhostSeat extends Phaser.GameObjects.Container {
  private _backing: Phaser.GameObjects.Image | null = null;
  private _ring: Phaser.GameObjects.Image | null = null;
  private _arc: Phaser.GameObjects.Image | null = null;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _spot: GhostSpot | null = null;
  private _seated = -1;
  private _step = -1;
  private _pictureKey = '';
  private _priceShown = -1;
  private readonly _price: Phaser.GameObjects.Text;
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _look: GhostLook;

  /**
   * @param area the wall's rectangle the band is laid out in
   * @param onTap a tap on the ghost seat (buys the seat)
   */
  constructor(
    scene: Phaser.Scene,
    private readonly _area: { x: number; y: number; width: number; height: number },
    input: InputManager,
    onTap: () => void,
  ) {
    super(scene, 0, 0);
    this.setDepth(GHOST_DEPTH).setVisible(false);
    this._price = scene.add
      .text(0, 0, '', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5, 0);
    this._zone = scene.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
    this._zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => input.claimPointer(pointer.id));
    this._zone.on('pointerup', onTap);
    this._zone.on('pointerout', (pointer: Phaser.Input.Pointer) =>
      input.releasePointer(pointer.id),
    );
    this.add([this._price, this._zone]);
    this._look = new GhostLook(scene, this, this._zone, this._price);
    scene.add.existing(this);
  }

  /** The ghost's place on screen (a pour flies its coins here). */
  get point(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  /** The ghost's centre and ring radius as it will stand (null before the first refresh). */
  get home(): { x: number; y: number; radius: number } | null {
    return this._spot;
  }

  /** Mouse mode: the ghost reads as a button (price pill, hover lift, pulse when affordable, a snug hit area). */
  setButtonLook(mouse: boolean, ready: boolean): void {
    this._look.setMode(mouse, ready);
  }

  /** One refresh: where it stands, its picture, the arc's fill and the price. */
  refresh(s: GhostState): void {
    this.setVisible(s.open);
    if (!s.open) return;
    if (s.seated !== this._seated) this._moveTo(ghostSpot(this._area, s.seated), s.seated);
    const spot = this._spot;
    if (!spot) return;
    this._setPicture(s.icon, spot.radius);
    const step = fillStep(s.coins, s.price, GHOST_ARC_STEPS);
    if (step !== this._step) {
      this._step = step;
      this._setArc(spot.radius, step);
    }
    if (s.price !== this._priceShown) {
      this._priceShown = s.price;
      this._price.setText(formatCount(s.price, 7));
      this._look.pill();
    }
  }

  /** The seat was bought: a quick pop (the newcomer appears in its place at the same moment). */
  pop(): void {
    this.scene.tweens.killTweensOf(this);
    this._look.reset();
    this.scene.tweens.add({
      targets: this,
      scale: PURCHASE_POP_SCALE,
      duration: PURCHASE_POP_MS,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => this._look.settle(),
    });
  }

  private _moveTo(spot: GhostSpot, seated: number): void {
    const first = this._spot === null;
    const rebuilt = !this._spot || this._spot.radius !== spot.radius;
    this._spot = spot;
    this._seated = seated;
    this._step = -1;
    if (rebuilt) {
      this._buildRing(spot.radius);
      this._pictureKey = '';
    }
    this._price.setPosition(0, spot.radius + GHOST_PRICE_GAP);
    const zone = this._look.zoneRadius(spot.radius);
    this._look.reset();
    this._zone.setSize(zone * 2, zone * 2);
    this.scene.tweens.killTweensOf(this);
    this.setScale(1);
    if (first) {
      this.setPosition(spot.x, spot.y);
      return;
    }
    this.scene.tweens.add({
      targets: this,
      x: spot.x,
      y: spot.y,
      duration: GHOST_MOVE_MS,
      ease: 'Quad.easeOut',
    });
  }

  private _buildRing(radius: number): void {
    this._backing?.destroy();
    const backKey = `ghost-back|${Math.round(radius)}`;
    bakeGraphics(this.scene, backKey, radius + BAKE_PAD, (g) => {
      g.fillStyle(COLOUR.cloud, GHOST_BACKING_ALPHA).fillCircle(0, 0, radius);
      g.lineStyle(GHOST_BACKING_OUTLINE, COLOUR.ink, 0.85).strokeCircle(0, 0, radius);
    });
    this._backing = addBaked(this.scene, backKey);
    this.add(this._backing);
    this._stack();
    const painted = uiKey(this.scene, 'ghost_ring');
    if (painted) {
      this._ring?.destroy();
      const ring = this.scene.add.image(0, 0, painted).setAlpha(GHOST_PAINTED_ALPHA);
      this._ring = ring.setScale((radius * GHOST_PAINTED_SPAN) / ring.width);
      this.add(this._ring);
      this._stack();
      return;
    }
    const key = `ghost-ring|${Math.round(radius)}`;
    const half = radius + GHOST_RING_PX + BAKE_PAD;
    bakeGraphics(this.scene, key, half, (g) => {
      const step = TWO_PI / GHOST_DASHES;
      g.lineStyle(GHOST_RING_PX, COLOUR.ink, 0.95);
      for (let i = 0; i < GHOST_DASHES; i++) {
        g.beginPath();
        g.arc(0, 0, radius, i * step, i * step + step * GHOST_DASH_SHARE);
        g.strokePath();
      }
    });
    this._ring?.destroy();
    this._ring = addBaked(this.scene, key);
    this.add(this._ring);
    this._stack();
  }

  /** Puts the parts in drawing order: backing, ring, arc, picture, then the price and the tap zone. */
  private _stack(): void {
    const order = [this._backing, this._ring, this._arc, this._picture, this._price, this._zone];
    for (const part of order) if (part) this.bringToTop(part);
  }

  private _setArc(radius: number, step: number): void {
    this._arc?.destroy();
    this._arc = null;
    if (step <= 0) return;
    const key = `ghost-arc|${Math.round(radius)}|${step}`;
    bakeGraphics(this.scene, key, radius + GHOST_ARC_PX + BAKE_PAD, (g) => {
      g.lineStyle(GHOST_ARC_PX, step >= GHOST_ARC_STEPS ? COLOUR.mintGreen : COLOUR.sunnyGold, 1);
      g.beginPath();
      g.arc(0, 0, radius, TOP, TOP + (TWO_PI * step) / GHOST_ARC_STEPS);
      g.strokePath();
    });
    this._arc = addBaked(this.scene, key);
    this.add(this._arc);
    this._stack();
  }

  private _setPicture(icon: InstrumentIconId | undefined, radius: number): void {
    const key = icon ? SPRITE_KEYS.instrumentIcon(icon) : '';
    if (key === this._pictureKey && this._picture) return;
    if (!key || !this.scene.textures.exists(key)) return;
    this._pictureKey = key;
    this._picture?.destroy();
    const image = this.scene.add.image(0, 0, key).setAlpha(GHOST_ALPHA);
    const size = radius * GHOST_PICTURE_SHARE;
    image.setScale(Math.min(size / image.width, size / image.height));
    this._picture = image;
    this.add(image);
    this._stack();
  }
}
