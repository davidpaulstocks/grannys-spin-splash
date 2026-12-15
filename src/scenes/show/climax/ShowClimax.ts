/**
 * The show's big moments. A padlock breaking (acts one and two): the star just earned swells and
 * flies as a golden comet to its padlock, the scene holds still for an instant, the padlock swells
 * several times its size, cracks and bursts into shards and a ring of light, pays a treat's worth
 * of coins to the counter and clangs, while the cage rattles, the bandleader leaps for joy and the
 * padlocks left glint in turn. The third star is the climax, in order: a flash and a hit-stop with
 * every instrument turning gold, the star smashing the last padlock, the cage shattering, the
 * bandleader leaping to the stage and dancing, the water turning to money, and, as the Frenzy ends,
 * a bow. Timings are in `climax.data.ts`; the order is `climaxTimeline` (pure, unit-tested).
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import type { GunDef } from '../../../entities/gun/gun.types';
import type { WorldDef } from '../../../entities/world/world.types';
import type { Pt } from '../cageRules';
import type { PadlockPicture } from '../ShowCage';
import type { ShowKit } from '../showKit';
import { ROW } from '../row/rescuedRules';
import type { ShowRescuedRow } from '../row/ShowRescuedRow';
import { buildRescuedRow } from '../row/buildRow';
import { shatterCage } from './CageShatter';
import { breakPadlock, panOf } from './padlockBreak';
import {
  HIT_STOP_MS,
  LEADER_STAGE,
  LOCK_BREAK,
  PADLOCK_STAR_SWELL,
  SHATTER,
  SKIP_UNLOCK_MS,
  THIRD_STAR_SWELL,
} from './climax.data';
import { CLIMAX_ART } from './climaxArt';
import { ClimaxFx } from './ClimaxFx';
import { ClimaxGold } from './ClimaxGold';
import { SkipTrigger } from './SkipTrigger';
import { ClimaxMoney, type PourPlan } from './ClimaxMoney';
import {
  LEAP_GAP_MS,
  canSkipClimax,
  PADLOCK_COMET_AT_MS,
  SHATTER_GAP_MS,
  climaxTimeline,
  type ClimaxBeat,
} from './climaxRules';

/** What the climax needs from the show. */
export interface ClimaxDeps {
  readonly scene: Phaser.Scene;
  readonly kit: ShowKit;
  readonly world: WorldDef;
  readonly gun: GunDef;
  /** The Grand Finale: no rescued row. */
  readonly celebration: boolean;
}

/** The third star. */
export interface ThirdStar {
  /** Where the star is (the HUD's third pip). */
  readonly from: Pt;
  /** The Grand Finale: no cage, no leader, no pour. */
  readonly finale: boolean;
  /** How long the Frenzy lasts, ms. */
  readonly frenzyMs: number;
  /** The water left and what it is worth, or null for none. */
  readonly pour: PourPlan | null;
}

/** The beats in the order they play. */
const BEAT_ORDER: readonly ClimaxBeat[] = [
  'idle',
  'star',
  'comet',
  'padlock',
  'shatter',
  'leap',
  'money',
  'bow',
  'done',
];

export class ShowClimax {
  private readonly _fx: ClimaxFx;
  private readonly _money: ClimaxMoney;
  private readonly _gold: ClimaxGold;
  private _freezeUntil = -Infinity;
  private _beat: ClimaxBeat = 'idle';
  private readonly _row: ShowRescuedRow | null;
  /** This show frees its bandleader: it joins the rescued row after the bow. */
  private _joinsRow = false;
  private _thirdAt = Infinity;
  private _skipped = false;
  private readonly _trigger: SkipTrigger;

  constructor(private readonly _d: ClimaxDeps) {
    this._trigger = new SkipTrigger(_d.scene, () => this.skip());
    this._fx = new ClimaxFx(_d.scene);
    this._money = new ClimaxMoney(_d.scene, this._fx, _d.kit, _d.gun);
    this._gold = new ClimaxGold(_d.scene, () => _d.kit.wall.spinners, !this._fx.lowPower);
    this._row = buildRescuedRow(_d.scene, _d.world.id, _d.kit.granny.x, _d.celebration);
  }

  /** True during a hit-stop: the scene holds still (the band, the water) while the picture's own effects play. */
  get frozen(): boolean {
    return this._d.scene.time.now < this._freezeUntil;
  }

  /** Which beat of the big moment is playing (for the dev tools). */
  get beat(): ClimaxBeat {
    return this._beat;
  }

  /** One frame (not called during a hit-stop, so particles hold still too). */
  update(time: number, delta: number): void {
    this._fx.update(delta);
    this._money.update(delta);
    this._gold.update(time);
    const { kit } = this._d;
    this._row?.update(time, kit.gestures.beatPhase(time));
    this._row?.watchMenace(kit.drylings.live.length + kit.visitors.menaceSources.length);
  }

  /** How many bandleaders stand in the rescued row (for the dev tools). */
  get rowCount(): number {
    return this._row?.shown ?? 0;
  }

  /** Act `act` (0 or 1) is won: its star swells and flies to its padlock, which breaks. Nothing but the swell when there is no cage. */
  actWon(act: number, from: Pt): void {
    const { scene, kit } = this._d;
    this._beat = 'star';
    kit.hud.pulseStar(act, PADLOCK_STAR_SWELL);
    const pic = kit.leader?.takePadlock(act) ?? null;
    if (!pic) return;
    scene.time.delayedCall(PADLOCK_COMET_AT_MS, () => {
      this._setBeat('comet');
      this._fx.comet(from, pic, false, () => this._breakLock(pic, false, () => undefined));
    });
  }

  /** The third star is won: the climax. Call as the Frenzy starts. */
  third(c: ThirdStar): void {
    const { scene, kit } = this._d;
    const pic = c.finale ? null : (kit.leader?.takePadlock(2) ?? null);
    const timeline = climaxTimeline({
      caged: pic !== null,
      finale: c.finale,
      frenzyMs: c.frenzyMs,
    });
    const at = (beat: ClimaxBeat): number => timeline.find((b) => b.beat === beat)?.at ?? 0;
    const play = (beat: ClimaxBeat, run: () => void): void => {
      scene.time.delayedCall(at(beat), () => {
        this._setBeat(beat);
        run();
      });
    };
    this._beat = 'star';
    this._thirdAt = scene.time.now;
    this._trigger.arm();
    this._freeze();
    this._fx.flash();
    this._gold.on();
    kit.hud.pulseStar(2, THIRD_STAR_SWELL);
    kit.leader?.setDancing(true);
    this._row?.setDancing(true);
    this._row?.cheer();
    this._joinsRow = pic !== null;
    if (!c.finale) {
      if (pic) {
        play('comet', () =>
          this._fx.comet(c.from, pic, true, () =>
            this._breakLock(pic, true, () =>
              scene.time.delayedCall(SHATTER_GAP_MS, () => this._shatter()),
            ),
          ),
        );
      } else {
        play('leap', () => this._leap());
      }
    }
    play('money', () => this._money.start(c.pour, c.frenzyMs - at('money')));
  }

  /** The Frenzy is over: the bow, and the gold goes. */
  bow(): void {
    this._beat = 'bow';
    this._trigger.disarm();
    this._d.kit.leader?.setDancing(false);
    if (!this._skipped) this._d.kit.leader?.bow();
    this._row?.setDancing(false);
    this._gold.off();
    this._money.stop();
    if (this._joinsRow)
      this._d.scene.time.delayedCall(this._skipped ? 80 : LEADER_STAGE.bowMs + 80, () =>
        this._joinRow(),
      );
  }

  /** The freed leader runs to the rescued row and takes the spot nearest Granny (under the band's bow and the introduction). */
  private _joinRow(): void {
    const { kit, world } = this._d;
    const row = this._row;
    if (!row || !kit.leader) return;
    kit.leader.runTo(row.entryPoint(), ROW.height, LEADER_STAGE.runMs, () => row.join(world.id));
  }

  /** The end card is up. */
  finish(): void {
    this._beat = 'done';
  }

  /** True once a press has fast-forwarded the climax. */
  get skipped(): boolean {
    return this._skipped;
  }

  /**
   * A press during the climax (after the payoff has been seen) goes to the end card: the pour is paid
   * in full at once, the rest of the Frenzy's pay is paid as if it had run, and the Frenzy ends, so
   * the same coins are banked. The bow is skipped.
   */
  skip(): void {
    const { scene, kit } = this._d;
    if (!canSkipClimax(scene.time.now - this._thirdAt, SKIP_UNLOCK_MS, this._skipped)) return;
    this._skipped = true;
    this._trigger.disarm();
    this._money.finishNow();
    const left = kit.frenzy.remainingMs(scene.time.now);
    if (left > 0) kit.pay.update(scene.time.now, left);
    kit.frenzy.cutShort();
  }

  destroy(): void {
    this._trigger.disarm();
    this._gold.off();
    this._money.stop();
    this._row?.destroy();
    this._fx.destroy();
  }

  /** The beat moves forward only (a slow frame never takes it back). */
  private _setBeat(beat: ClimaxBeat): void {
    if (BEAT_ORDER.indexOf(beat) >= BEAT_ORDER.indexOf(this._beat)) this._beat = beat;
  }

  private _freeze(): void {
    this._freezeUntil = this._d.scene.time.now + HIT_STOP_MS;
  }

  /** The comet has hit: a hit-stop, then the padlock swells, cracks and bursts. */
  private _breakLock(pic: PadlockPicture, big: boolean, onBurst: () => void): void {
    this._setBeat('padlock');
    this._freeze();
    breakPadlock({ ...this._d, fx: this._fx, row: this._row }, pic, big, onBurst);
  }

  /** The cage shatters: pieces fly, a shockwave rings out, the camera shakes, and the leader leaps. */
  private _shatter(): void {
    const { scene, kit } = this._d;
    this._setBeat('shatter');
    kit.leader?.shatterCage((info) => {
      const cx = info.box.x;
      const cy = info.box.footY - info.box.height / 2;
      shatterCage(scene, this._fx.particles, info, this._fx.lowPower);
      this._fx.shardsAt(cx, cy, LOCK_BREAK.shards, SHATTER.speed, CLIMAX_ART.iron);
      this._fx.ringAt(cx, cy, SHATTER.ringReach);
      this._fx.glowAt(cx, cy, SHATTER.ringReach);
      this._fx.shake(SHATTER.shakeMs, SHATTER.shakeIntensity);
      waterSound.impact('metal', panOf(cx), 1);
    });
    scene.time.delayedCall(LEAP_GAP_MS, () => {
      this._setBeat('leap');
      this._leap();
    });
  }

  /** The leader leaps to the stage and lands with a shockwave. */
  private _leap(): void {
    const { kit } = this._d;
    kit.leader?.leapToStage(kit.granny.x, (feet) => {
      this._fx.ringAt(feet.x, feet.y, SHATTER.ringReach * 0.6);
      this._fx.shardsAt(feet.x, feet.y - 20, LOCK_BREAK.shards / 2, LOCK_BREAK.shardSpeed * 0.6);
      this._fx.shake(SHATTER.shakeMs / 2, SHATTER.shakeIntensity / 2);
      waterSound.impact('skin', panOf(feet.x), 0.8);
    });
  }
}
