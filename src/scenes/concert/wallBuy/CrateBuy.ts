/**
 * The blaster crate as a water target, built as the ghost seat is: a port takes the water, the
 * presses and the aim (the kit makes it, so the shots find it), this class shows it on the wall and
 * buys the blaster when the ring is full or the crate is tapped. While the blaster is on offer it
 * is blasted open: held water or three blasts fill a gold ring, the aim locks on only while the
 * blaster can be bought, short of coins the crate wobbles and never buys, and in the pause after a
 * purchase it is dimmed and is no target at all. The buy bar hands it the state a few times a second.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { fetchGunArt } from '../../../entities/gun/gunArtLoader';
import { burstCrate } from './crateBurst';
import {
  CRATE_ARRIVE,
  CRATE_DEPTH,
  CRATE_MIN_TOUCH_RADIUS,
  CRATE_MOUSE_ZONE_SHARE,
  CRATE_PUFF,
} from './crate.data';
import { playArrive, playPuff } from './crateMoment';
import { crateOffset } from '../motion/crateDrift';
import type { CrateSpot } from './crateRules';
import { CrateView } from './CrateView';
import type { GhostPort } from './GhostPort';

/** What one refresh says about the crate. */
export interface CrateState {
  /** The blaster is on offer (disclosed and not all owned). */
  readonly open: boolean;
  /** The blaster can be bought now (coins held, no purchase under way, not charging). */
  readonly ready: boolean;
  readonly paused: boolean;
  readonly pauseShare: number;
  readonly gunId: string | null;
  readonly price: number;
  readonly held: number;
  /** A mouse is in use: a snug tap zone. */
  readonly mouse: boolean;
}

export class CrateBuy {
  private readonly _view: CrateView;
  private _zone: Phaser.GameObjects.Zone | null = null;
  private _ready = false;
  private _open = false;
  private _fetched = '';
  private _state: CrateState | null = null;
  private _hasSpot = false;
  /** Where the layout put the crate, and the seconds it has drifted about it in a figure-8 (a fairground prize). */
  private _home: { x: number; y: number; room: number } | null = null;
  private _driftS = 0;
  private _puffing = false;
  /** Ms since the crate dropped in (it falls from above while this is under the drop time). */
  private _dropMs: number = CRATE_ARRIVE.dropMs;

  /**
   * @param port where the kit's water, presses and aim meet the crate
   * @param onBuy the ring filled, or the crate was tapped with the coins in hand: buy the blaster
   * @param rigPoint Granny's hands (the blaster flies there)
   */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _port: GhostPort,
    private readonly _onBuy: () => void,
    private readonly _rigPoint: () => { x: number; y: number },
  ) {
    this._view = new CrateView(_scene);
    _port.onFull = _onBuy;
    _port.onSplash = (x, y) => this._view.splash(x, y);
    _port.onShort = () => this._view.wobble();
  }

  /** Where the crate stands (a pour or a hand flies here); null before it is placed. */
  get point(): { x: number; y: number } | null {
    const spot = this._view.spot;
    return spot ? { x: spot.x, y: spot.y } : null;
  }

  /** Stands the crate in `spot` (and its tap zone over it). */
  place(spot: CrateSpot): void {
    this._view.place(spot);
    this._home = { x: spot.x, y: spot.y, room: spot.room ?? 0 };
    this._zone?.destroy();
    this._zone = this._scene.add
      .zone(spot.x, spot.y, spot.radius * 2, spot.radius * 2)
      .setDepth(CRATE_DEPTH + 1);
    this._zone.on('pointerup', () => this._tapped());
    this._hasSpot = true;
    if (this._state) this.refresh(this._state);
  }

  /** The state a few times a second. */
  refresh(s: CrateState): void {
    this._state = s;
    if (!this._hasSpot) return;
    const arriving = s.open && !this._open;
    const leaving = !s.open && this._open;
    this._open = s.open;
    this._ready = s.open && s.ready && !s.paused;
    if (
      s.gunId &&
      s.gunId !== this._fetched &&
      !this._scene.textures.exists(SPRITE_KEYS.gun(s.gunId))
    ) {
      this._fetched = s.gunId;
      fetchGunArt(this._scene, [s.gunId]);
    }
    const spot = this._view.spot;
    // Paused or hidden: no target, no aim lock, no tap.
    const live = s.open && !s.paused;
    this._port.set(live && spot ? spot : null, this._ready);
    this._setZone(live, spot, s.mouse);
    if (!s.open) {
      if (leaving && spot && this._view.container?.visible) {
        playPuff(this._scene, this._view.container, spot);
        this._puffing = true;
        this._scene.time.delayedCall(CRATE_PUFF.ms, () => {
          this._puffing = false;
          if (!this._open) this._view.hide();
        });
      } else if (!this._puffing) this._view.hide();
      return;
    }
    this._view.show({
      gunId: s.gunId,
      price: s.price,
      held: s.held,
      pauseShare: s.pauseShare,
      paused: s.paused,
      ready: this._ready,
    });
    if (arriving && spot && this._view.container) {
      this._dropMs = 0;
      playArrive(this._scene, this._view.container, spot);
    }
  }

  /** One frame. */
  update(deltaMs: number): void {
    this._port.update(deltaMs);
    this._drift(deltaMs);
    this._view.update(this._port.share, this._port.locked);
  }

  /** The blaster was bought: the crate bursts and its picture flies to Granny. */
  burst(): void {
    const spot = this._view.spot;
    if (!spot) return;
    this._port.reset();
    this._open = false;
    burstCrate(this._scene, { ...spot, pictureKey: this._view.pictureKey, to: this._rigPoint() });
    this._view.hide();
  }

  /** Takes it away. */
  destroy(): void {
    this._view.destroy();
    this._zone?.destroy();
    this._zone = null;
  }

  /** The crate drifts slowly about its spot, inside the room the spot has. */
  private _drift(deltaMs: number): void {
    const home = this._home;
    if (!home) return;
    const dropping = this._dropMs < CRATE_ARRIVE.dropMs;
    if (home.room <= 0 && !dropping) return;
    this._driftS += deltaMs / 1000;
    this._dropMs += deltaMs;
    const o = home.room > 0 ? crateOffset(this._driftS, home.room) : { dx: 0, dy: 0 };
    const t = Math.min(1, this._dropMs / CRATE_ARRIVE.dropMs);
    const fall = CRATE_ARRIVE.dropPx * (1 - t) * (1 - t);
    this._view.moveTo(home.x + o.dx, home.y + o.dy - fall);
    this._zone?.setPosition(home.x + o.dx, home.y + o.dy);
  }

  private _tapped(): void {
    if (this._ready) this._onBuy();
    else if (this._open) this._view.wobble();
  }

  private _setZone(live: boolean, spot: CrateSpot | null, mouse: boolean): void {
    const zone = this._zone;
    if (!zone || !spot) return;
    const radius = mouse
      ? spot.radius * CRATE_MOUSE_ZONE_SHARE
      : Math.max(spot.radius, CRATE_MIN_TOUCH_RADIUS);
    zone.setSize(radius * 2, radius * 2);
    if (live && !zone.input) zone.setInteractive({ useHandCursor: true });
    else if (!live && zone.input) zone.disableInteractive();
  }
}
