/**
 * gifts/: blasters and the brush (lane 9). The Garden's first padlock and every place's finale each
 * offer the next blaster on the ladder in a wrapped box; water opens it; the blaster is in Granny's
 * hands at once; the stand beside the cage shows the next sketch. The brush and soak power grow with
 * the blaster in hand (`brushRules`).
 */

import { GUN_DEFS, DEFAULT_GUN_ID } from '../../../entities/gun/gun.data';
import type { GunDef } from '../../../entities/gun/gun.types';
import { saveManager } from '../../../systems/SaveManager';
import type { GiftReason, GiftsPort, Landing, Point, RestoreContext } from '../restore.types';
import { BlasterStand } from './BlasterStand';
import { GiftMoment } from './GiftMoment';
import { brushRadiusFor, rungOf, soakPowerFor } from './brushRules';
import { equipGift, prefetchBlaster } from './giftEquip';
import { nextGiftId } from './giftRules';
import { giftSpots, type GiftSpots } from './giftLayout';
import { view } from '../../../utils/view';

const LADDER: readonly string[] = GUN_DEFS.map((g) => g.id);

export class Gifts implements GiftsPort {
  private _stand: BlasterStand | null = null;
  private _spots: GiftSpots | null = null;
  private _moment: GiftMoment | null = null;
  private _queued: GiftReason[] = [];
  private readonly _onPress = (): void => this._moment?.press();

  constructor(private readonly _ctx: RestoreContext) {}

  /** True while a box is on stage, unopened, or its card is up. */
  get waiting(): boolean {
    return this._moment !== null;
  }

  start(): void {
    const { scene, ports } = this._ctx;
    this._spots = giftSpots(ports.leader.standPoint(), ports.leader.cageBox(), view.portrait);
    this._stand = new BlasterStand(scene, this._spots.stand);
    this._showNext();
    this._ctx.input.on('press', this._onPress);
  }

  update(_time: number, delta: number): void {
    const moment = this._moment;
    if (!moment) return;
    moment.update(delta);
    if (moment.phase === 'done') {
      this._moment = null;
      const next = this._queued.shift();
      if (next) this.offer(next);
    }
  }

  destroy(): void {
    this._ctx.input.off('press', this._onPress);
    this._moment?.destroy();
    this._moment = null;
    this._stand?.destroy();
    this._stand = null;
  }

  offer(reason: GiftReason): void {
    if (this._moment) {
      this._queued.push(reason);
      return;
    }
    const gun = this._nextGun();
    if (!gun || !this._stand) {
      // The ladder is complete: nothing to give, and nothing may wait for it.
      this._ctx.bus.emit('giftOpened', { gunId: this._ctx.run.blaster.id });
      return;
    }
    if (this._ctx.run.leaving) return;
    this._ctx.bus.emit('giftOffered', { reason });
    const at: Point = this._spots?.box ?? this._stand.point;
    this._moment = new GiftMoment(this._ctx.scene, at, gun, {
      onOpened: () => {
        this._stand?.colourUp();
        this._ctx.ports.calm.flash(0.3);
        this._ctx.ports.calm.shake(2.5);
        equipGift(this._ctx, gun);
        this._ctx.bus.emit('giftOpened', { gunId: gun.id });
      },
      onClosed: () => this._showNext(),
    });
  }

  brushRadius(): number {
    return brushRadiusFor(this._rung());
  }

  soakPower(): number {
    return soakPowerFor(this._rung());
  }

  takeWater(landing: Landing): boolean {
    return this._moment?.takeWater(landing) ?? false;
  }

  /** Debug: opens the waiting box now (`__restoreDebug.openGift`). */
  openNow(): void {
    this._moment?.openNow();
  }

  private _rung(): number {
    return rungOf(LADDER, DEFAULT_GUN_ID, this._ctx.run.blaster.id);
  }

  private _nextGun(): GunDef | null {
    const id = nextGiftId(LADDER, saveManager.load().unlockedGuns);
    return GUN_DEFS.find((g) => g.id === id) ?? null;
  }

  /** The stand shows the sketch of the next blaster to come, and its pictures are fetched ahead. */
  private _showNext(): void {
    const next = this._nextGun();
    this._stand?.showSketch(next?.id ?? null);
    if (next) prefetchBlaster(this._ctx.scene, next);
  }
}
