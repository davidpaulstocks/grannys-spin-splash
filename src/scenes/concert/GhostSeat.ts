/**
 * The ghost seat: the next musician's empty chair on the wall, drawn as an archery target (five
 * concentric rings, a chair faintly over them, a gold bullseye; wallBuy/TargetArt), the price below
 * and a gold arc filling round its rim as the bank nears the price. A real water target
 * (wallBuy/GhostPort) whose zone decides the reward (wallBuy/bullseyeRules); after a purchase it
 * reappears elsewhere (ghostSlot.ts). All baked.
 */

import Phaser from 'phaser';

import type { InstrumentIconId } from '../../audio/orchestra/icons';
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import {
  GHOST_GLOW_SPAN,
  GHOST_ARC_PX,
  GHOST_ARC_STEPS,
  GHOST_DEPTH,
  GHOST_FADE_IN_MS,
  GHOST_REAPPEAR_MS,
  GHOST_PRICE_GAP,
  PURCHASE_POP_MS,
  PURCHASE_POP_SCALE,
} from './buyBar.data';
import { fillStep, ghostSpot, type GhostSpot } from './ghostSeatRules';
import { nudgeOffVisitor } from './keepOut';
import { setTextSafe } from '../../utils/safeText';
import { warmGlow } from './teach/teachArt';
import { TARGET_LOOK } from './wallBuy/bullseye.data';
import { GhostLook } from './wallBuy/GhostLook';
import { bakeTarget } from './wallBuy/TargetArt';
import { TargetPulse } from './wallBuy/TargetPulse';

const [TWO_PI, TOP] = [Math.PI * 2, -Math.PI / 2];
const BAKE_PAD = 4;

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
  private _target: Phaser.GameObjects.Image | null = null;
  private _targetKey = '';
  private _arc: Phaser.GameObjects.Image | null = null;
  private _overlay: Phaser.GameObjects.GameObject | null = null;
  private _spot: GhostSpot | null = null;
  /** Where the layout puts it, before a visitor's nudge. */
  private _base: GhostSpot | null = null;
  /** Where a visitor stands, or null: the chair steps one radius aside from it. */
  public visitorProbe: () => { x: number; y: number; radius: number } | null = () => null;
  private _seated = -1;
  private _waiting = false;
  private _open = false;
  private _step = -1;
  private _priceShown = -1;
  private readonly _price: Phaser.GameObjects.Text;
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _look: GhostLook;
  private readonly _pulse: TargetPulse;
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
    this._pulse = new TargetPulse(scene, this);
    scene.add.existing(this);
  }

  /** The baked target's key (the transform spins a copy of it). */
  get targetKey(): string {
    return this._targetKey;
  }

  /** Where it is (coins fly here). */
  get point(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  /** Its centre and ring radius (null before the first refresh). */
  get home(): { x: number; y: number; radius: number } | null {
    return this._spot;
  }

  /** True just after a purchase: hidden, not touchable. */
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

  /** Mouse mode: the ghost reads as a button. */
  setButtonLook(mouse: boolean, ready: boolean): void {
    this._look.setMode(mouse, ready);
    this._pulse.setReady(ready);
  }

  /** One refresh: where it stands, its picture, the arc's fill and the price. */
  refresh(s: GhostState): void {
    this._open = s.open;
    this.setVisible(s.open && !this._waiting);
    if (!s.open) return;
    if (s.seated !== this._seated) {
      this._moveTo(ghostSpot(this._area, s.seated, this._slotOf(s.seated)), s.seated);
    }
    this._stepAside();
    const spot = this._spot;
    if (!spot) return;
    const step = fillStep(s.coins, s.price, GHOST_ARC_STEPS);
    if (step !== this._step) {
      this._step = step;
      this._setArc(spot.radius, step);
    }
    if (s.price !== this._priceShown) {
      this._priceShown = s.price;
      setTextSafe(this._price, formatCount(s.price, 7));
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

  /** A visitor standing on the chair moves it one radius aside until it leaves (keepOut.nudgeOffVisitor). */
  private _stepAside(): void {
    const base = this._base;
    if (!base || !this._spot) return;
    const at = nudgeOffVisitor(base, this.visitorProbe());
    if (at.x === this._spot.x && at.y === this._spot.y) return;
    this._spot = { ...base, x: at.x, y: at.y };
    if (!this._waiting) this.setPosition(at.x, at.y);
  }

  private _moveTo(spot: GhostSpot, seated: number): void {
    const first = this._spot === null;
    const rebuilt = !this._spot || this._spot.radius !== spot.radius;
    this._spot = spot;
    this._base = spot;
    this._seated = seated;
    this._step = -1;
    if (rebuilt) {
      this._buildRing(spot.radius);
    }
    this._price.setPosition(0, spot.radius + GHOST_PRICE_GAP);
    const zone = this._look.zoneRadius(spot.radius);
    this._look.reset();
    this._zone.setSize(zone * 2, zone * 2);
    this.scene.tweens.killTweensOf(this);
    this.setScale(1).setPosition(spot.x, spot.y);
    if (first) return;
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
    this._target?.destroy();
    this._glow = warmGlow(this.scene, radius * GHOST_GLOW_SPAN, radius).setVisible(false);
    this._look.attachGlow(this._glow);
    this._targetKey = bakeTarget(this.scene, radius);
    this._target = addBaked(this.scene, this._targetKey);
    this._pulse.build(radius);
    this.add([this._glow, this._target]);
    this._stack();
  }

  /** Puts the parts in drawing order: backing, ring, arc, picture, then the price and the tap zone. */
  private _stack(): void {
    const order = [
      this._glow,
      this._target,
      this._arc,
      this._pulse.spark,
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
    const rim = radius + TARGET_LOOK.arcGap;
    const key = `ghost-arc|${Math.round(rim)}|${step}`;
    bakeGraphics(this.scene, key, rim + GHOST_ARC_PX + BAKE_PAD, (g) => {
      g.lineStyle(GHOST_ARC_PX, step >= GHOST_ARC_STEPS ? COLOUR.mintGreen : COLOUR.sunnyGold, 1);
      g.beginPath();
      g.arc(0, 0, rim, TOP, TOP + (TWO_PI * step) / GHOST_ARC_STEPS);
      g.strokePath();
    });
    this._arc = addBaked(this.scene, key);
    this.add(this._arc);
    this._stack();
  }
}
