/**
 * The small Dry-ling (lane 12). In a place from the Kitchen on it is sitting on the first faded
 * musician as the place opens: water on that musician (or on it) sends it off. On its return visits
 * it lands on a musician who is back and drains that musician's soak toward `DRY_FLOOR` over
 * `DRY_FADE_MS`; water sends it off and the musician springs back to full. It takes the water that
 * lands on its musician, so the player has one new thing to do: shoo it.
 */

import { drylingPicture } from '../../../entities/dryling/dryling.data';
import { smallDrylingFor } from '../../../entities/dryling/drylingRules';
import { Dryling } from '../../show/Dryling';
import { DRY_FADE_MS, DRY_FLOOR, DRY_SHOO_S, RESTORE_DEPTH, SOAK_REACH } from '../restore.data';
import type { CastMember, Landing, RestoreContext } from '../restore.types';
import type { TwistHost } from './twistHost';
import { DRYLING_SIT, REFILL_SECONDS } from './twists.data';

/** Opening: it sits on a faded musician. Visit: it dries one who is back. */
export type SitMode = 'opening' | 'visit';

export class DryVisit {
  private _d: Dryling | null = null;
  private _member: CastMember | null = null;
  private _mode: SitMode = 'opening';

  constructor(
    private readonly _ctx: RestoreContext,
    private readonly _host: TwistHost,
  ) {}

  /** True while one is on stage. */
  get live(): boolean {
    return this._d !== null && !this._d.gone;
  }

  /** Lands on `member`; false when its picture has not arrived. */
  sit(member: CastMember, mode: SitMode): boolean {
    const { scene, world } = this._ctx;
    const picture = drylingPicture(smallDrylingFor(world.id));
    if (this.live || !scene.textures.exists(picture.key)) return false;
    const spec = {
      pictureKey: picture.key,
      heightPx: DRYLING_SIT.heightPx,
      health: DRY_SHOO_S,
      warm: false,
      spacing: 0,
    };
    const x = member.x + member.r * DRYLING_SIT.shiftShare;
    const y = member.y - member.r * DRYLING_SIT.liftShare;
    this._d = new Dryling(scene, spec, x, y);
    this._d.container.setDepth(RESTORE_DEPTH.dryling);
    this._d.arrive(y - DRYLING_SIT.dropPx);
    this._member = member;
    this._mode = mode;
    this._host.began('dry');
    return true;
  }

  /** Water on the musician it sits on (or on it) is water on it; true when taken. */
  takeWater(landing: Landing, soakSeconds: number): boolean {
    const d = this._d;
    const m = this._member;
    if (!d || d.gone || !m) return false;
    const onMember = Math.hypot(landing.x - m.x, landing.y - m.y) <= m.r * SOAK_REACH;
    if (!onMember && !d.hits(landing.x, landing.y)) return false;
    d.tap(soakSeconds);
    return true;
  }

  /** One frame: drains a returned musician while it sits, and sends it off when its water is spent. */
  update(delta: number): void {
    const d = this._d;
    const m = this._member;
    if (!d || d.gone || !m) return;
    if (this._mode === 'visit') {
      const rate = (1 - DRY_FLOOR) / DRY_FADE_MS;
      this._ctx.ports.cast.drain(m.seat, rate * delta, DRY_FLOOR);
    }
    if (d.update(delta)) this._leave(true);
  }

  /** Sends it away at once (the cage has opened and the boss comes), giving the musician back. */
  dismiss(): void {
    if (this.live) this._leave(true);
  }

  destroy(): void {
    this._d?.destroy();
    this._d = null;
    this._member = null;
  }

  private _leave(refill: boolean): void {
    const member = this._member;
    this._d?.soakedAway(() => undefined);
    if (refill && this._mode === 'visit' && member) {
      this._ctx.ports.cast.soakSeat(member.seat, REFILL_SECONDS);
    }
    this._member = null;
    this._host.ended('dry');
  }
}
