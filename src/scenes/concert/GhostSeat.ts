/**
 * The ghost seat: the next musician's empty chair on the wall (a dimmed disc with the next
 * instrument, a dashed rim, a plus badge, the price below, a gold arc filling as the bank nears the
 * price). A real water target (wallBuy/GhostPort). After a purchase it hides for a moment and
 * reappears in a different free place (ghostSlot.ts). All baked textures.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import type { InstrumentIconId } from '../../audio/orchestra/icons';
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import {
  GHOST_ALPHA,
  GHOST_FILL_ALPHA,
  GHOST_GLOW_SPAN,
  GHOST_PLUS_REACH,
  GHOST_PLUS_SHARE,
  GHOST_RIM_ALPHA,
  GHOST_ARC_PX,
  GHOST_ARC_STEPS,
  GHOST_DASHES,
  GHOST_DASH_SHARE,
  GHOST_DEPTH,
  GHOST_FADE_IN_MS,
  GHOST_REAPPEAR_MS,
  GHOST_PICTURE_SHARE,
  GHOST_PRICE_GAP,
  GHOST_RING_PX,
  PURCHASE_POP_MS,
  PURCHASE_POP_SCALE,
} from './buyBar.data';
import { fillStep, ghostSpot, type GhostSpot } from './ghostSeatRules';
import { GhostLook } from './wallBuy/GhostLook';
import { warmGlow } from './teach/teachArt';

const TWO_PI = Math.PI * 2;
const TOP = -Math.PI / 2;
const [BAKE_PAD, RIM_SHADOW_EXTRA, PLUS_ANGLE, PLUS_STROKE, PLUS_OUTLINE] = [
  4,
  3,
  -Math.PI / 4,
  0.26,
  4,
];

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
  private _glow: Phaser.GameObjects.Image | null = null;
  private _plus: Phaser.GameObjects.Image | null = null;
  private _backing: Phaser.GameObjects.Image | null = null;
  private _ring: Phaser.GameObjects.Image | null = null;
  private _arc: Phaser.GameObjects.Image | null = null;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _overlay: Phaser.GameObjects.GameObject | null = null;
  private _spot: GhostSpot | null = null;
  private _seated = -1;
  private _waiting = false;
  private _open = false;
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
    onTap: () => void,
    private readonly _slotOf: (seated: number) => number | undefined = () => undefined,
  ) {
    super(scene, 0, 0);
    this.setDepth(GHOST_DEPTH).setVisible(false);
    this._price = scene.add
      .text(0, 0, '', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5, 0);
    this._zone = scene.add.zone(0, 0, 10, 10).setInteractive({ useHandCursor: true });
    // The press is not claimed: the aim follows the finger onto the ghost, and the press is also a blast on it.
    this._zone.on('pointerup', onTap);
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

  /** True for a moment after a purchase: the next ghost seat is hidden and cannot be touched or bought. */
  get waiting(): boolean {
    return this._waiting;
  }

  /** The price pill's text (the water target flashes it when the seat cannot be bought). */
  get priceLabel(): Phaser.GameObjects.Text {
    return this._price;
  }

  /** Puts a layer on top of the ring and picture (and under the price), kept there as the ring is rebuilt. */
  setOverlay(layer: Phaser.GameObjects.GameObject): void {
    this._overlay = layer;
    this.add(layer);
    this._stack();
  }

  /** Mouse mode: the ghost reads as a button (price pill, hover lift, pulse when affordable, a snug hit area). */
  setButtonLook(mouse: boolean, ready: boolean): void {
    this._look.setMode(mouse, ready);
  }

  /** One refresh: where it stands, its picture, the arc's fill and the price. */
  refresh(s: GhostState): void {
    this._open = s.open;
    this.setVisible(s.open && !this._waiting);
    if (!s.open) return;
    if (s.seated !== this._seated) {
      this._moveTo(ghostSpot(this._area, s.seated, this._slotOf(s.seated)), s.seated);
    }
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
    this.setScale(1).setPosition(spot.x, spot.y);
    if (first) return;
    // After a purchase the next chair waits out the celebration, then appears in its own place.
    this._waiting = true;
    this.setVisible(false);
    this.scene.time.delayedCall(GHOST_REAPPEAR_MS, () => {
      this._waiting = false;
      if (!this.scene || !this.active) return;
      this.setVisible(this._open).setScale(0.6);
      this.scene.tweens.add({
        targets: this,
        scale: 1,
        duration: GHOST_FADE_IN_MS,
        ease: 'Back.easeOut',
      });
    });
  }

  private _buildRing(radius: number): void {
    this._glow?.destroy();
    this._backing?.destroy();
    this._ring?.destroy();
    this._plus?.destroy();
    this._glow = warmGlow(this.scene, radius * GHOST_GLOW_SPAN, radius).setVisible(false);
    this._look.attachGlow(this._glow);
    const backKey = `ghost-chair|${Math.round(radius)}`;
    bakeGraphics(this.scene, backKey, radius + BAKE_PAD, (g) => {
      g.fillStyle(COLOUR.cloud, GHOST_FILL_ALPHA).fillCircle(0, 0, radius);
    });
    this._backing = addBaked(this.scene, backKey);
    const rimKey = `ghost-rim|${Math.round(radius)}`;
    bakeGraphics(this.scene, rimKey, radius + GHOST_RING_PX + BAKE_PAD, (g) => {
      const step = TWO_PI / GHOST_DASHES;
      for (const [width, colour, alpha] of [
        [GHOST_RING_PX + RIM_SHADOW_EXTRA, COLOUR.ink, 0.35],
        [GHOST_RING_PX, COLOUR.cloud, GHOST_RIM_ALPHA],
      ] as const) {
        g.lineStyle(width, colour, alpha);
        for (let i = 0; i < GHOST_DASHES; i++) {
          g.beginPath();
          g.arc(0, 0, radius, i * step, i * step + step * GHOST_DASH_SHARE);
          g.strokePath();
        }
      }
    });
    this._ring = addBaked(this.scene, rimKey);
    this._plus = this._buildPlus(radius);
    this.add([this._glow, this._backing, this._ring, this._plus]);
    this._stack();
  }

  /** The bold plus badge on the rim's upper right: a gold disc with an ink outline and a thick ink plus. */
  private _buildPlus(radius: number): Phaser.GameObjects.Image {
    const r = Math.round(radius * GHOST_PLUS_SHARE);
    const key = `ghost-plus|${r}`;
    bakeGraphics(this.scene, key, r + BAKE_PAD, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, r);
      g.lineStyle(PLUS_OUTLINE, COLOUR.ink, 1).strokeCircle(0, 0, r);
      g.lineStyle(r * PLUS_STROKE, COLOUR.ink, 1);
      g.lineBetween(-r * 0.5, 0, r * 0.5, 0).lineBetween(0, -r * 0.5, 0, r * 0.5);
    });
    const reach = radius * GHOST_PLUS_REACH;
    return addBaked(this.scene, key).setPosition(
      Math.cos(PLUS_ANGLE) * reach,
      Math.sin(PLUS_ANGLE) * reach,
    );
  }

  /** Puts the parts in drawing order: backing, ring, arc, picture, then the price and the tap zone. */
  private _stack(): void {
    const order = [
      this._glow,
      this._backing,
      this._ring,
      this._arc,
      this._picture,
      this._plus,
      this._overlay,
      this._price,
      this._zone,
    ];
    for (const part of order) if (part) this.bringToTop(part);
  }

  private _setArc(radius: number, step: number): void {
    this._arc?.destroy();
    this._arc = null;
    // A full arc would hide the dashed rim: once the seat can be bought the glow says so instead.
    if (step <= 0 || step >= GHOST_ARC_STEPS) return;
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
