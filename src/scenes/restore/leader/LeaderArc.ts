/**
 * leader/ (lane 5): the bandleader's arc. The caged, sad bandleader (half in colour) stands on the
 * ground line, left of centre, with a painted cage and three padlocks. Each padlock beat flies a
 * gold spark from the musician who has just come back to its padlock, which swells, cracks and
 * bursts; the leader hops and gains colour. After the third the cage's doors swing open and the
 * leader is the last thing to soak; at full it puts on its happy picture, the cage bursts, it leaps
 * out, lands (the whole picture floods to colour) and dances on the beat. Wraps `ShowLeader` and
 * `ShowCage`; keeps no clock of its own (tweens only).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { view } from '../../../utils/view';
import { HIT_STOP_MS } from '../../show/climax/climax.data';
import { LEAP_GAP_MS } from '../../show/climax/climaxRules';
import { ShowCage, type PadlockPicture } from '../../show/ShowCage';
import { ShowLeader } from '../../show/ShowLeader';
import type { LeaderSpot } from '../../show/leaderRules';
import {
  FLASH_MAX_ALPHA,
  FLOOD_MS,
  LEADER_SOAK_S,
  RESTORE_DEPTH,
  SHAKE_MAX_PX,
  SOAK_REACH,
} from '../restore.data';
import type {
  Landing,
  LeaderPort,
  LeaderState,
  Point,
  Rect,
  RestoreContext,
} from '../restore.types';
import {
  BOARD,
  LOCKED_RATTLE,
  LOCKED_RATTLE_GAP_MS,
  SNIFFLE,
  SOAK_WOBBLE_DEG,
} from './leader.data';
import {
  arcSpot,
  beatPhaseOf,
  cageBoxOf,
  colourActs,
  crossedStep,
  inside,
  isBigPadlock,
  landingPoint,
  nextSoak,
  shouldRattleLocked,
  soakZone,
  sparkOrigin,
  standPointOf,
} from './leaderArcRules';
import { LeaderFx } from './LeaderFx';

export class LeaderArc implements LeaderPort {
  private readonly _spot: LeaderSpot;
  private readonly _box: Rect;
  private readonly _zone: Rect;
  private readonly _leader: ShowLeader | null;
  /** Only when the leader's picture did not load: the bare cage still takes its padlocks. */
  private readonly _bareCage: ShowCage | null;
  private readonly _fx: LeaderFx;
  private _soak = 0;
  private _lastRattleAt = -Infinity;
  private _popping = 0;
  private _doorsDue = false;
  private _gone = false;
  private _boarding = false;

  constructor(private readonly _ctx: RestoreContext) {
    const { scene, world } = _ctx;
    const portrait = view.portrait;
    this._spot = arcSpot({ centreX: view.centreX, bottom: view.bottom, portrait });
    this._box = cageBoxOf(this._spot);
    this._zone = soakZone(this._box, SOAK_REACH);
    this._leader = ShowLeader.create(scene, world.id, false, this._spot);
    this._leader?.setDepth(RESTORE_DEPTH.leader);
    this._bareCage = this._leader
      ? null
      : new ShowCage(scene, {
          x: this._spot.x,
          footY: this._spot.footY,
          width: this._spot.cageWidth,
          height: this._spot.cageHeight,
        });
    this._bareCage?.setDepth(RESTORE_DEPTH.leader);
    this._fx = new LeaderFx(scene, RESTORE_DEPTH.leader);
  }

  get state(): LeaderState {
    return this._ctx.run.leader;
  }

  get soak(): number {
    return this._soak;
  }

  start(): void {
    this._leader?.opening(() => undefined);
    this._ctx.bus.on('busLeaving', this._onBusLeaving);
  }

  update(time: number, delta: number): void {
    this._fx.update(delta);
    this._leader?.update(beatPhaseOf(audioOrchestra.beatPhase(), time));
  }

  destroy(): void {
    this._gone = true;
    this._ctx.bus.off('busLeaving', this._onBusLeaving);
    this._leader?.destroy();
    this._bareCage?.destroy();
    this._fx.destroy();
  }

  /** The spark flies from `from` to padlock `index`; it swells, cracks and bursts; the leader hops and gains colour. */
  padlockBeat(index: number, from: Point | null): void {
    const pic = this._takePadlock(index);
    if (!pic || this._gone) return;
    const big = isBigPadlock(index);
    const { calm } = this._ctx.ports;
    this._popping += 1;
    const swell = (): void => {
      calm.release('spark');
      if (this._gone) return;
      calm.hitStop(HIT_STOP_MS);
      this._fx.swell(pic, big, () => this._burst(pic, big));
    };
    if (calm.request('spark')) this._fx.comet(sparkOrigin(from, this._spot), pic, big, swell);
    else swell();
  }

  /** The cage is unlocked: its doors open once the last padlock has burst, and the leader may be soaked. */
  openCage(): void {
    const run = this._ctx.run;
    if (run.leader !== 'caged') return;
    run.leader = 'open';
    if (this._popping > 0) this._doorsDue = true;
    else this._openDoors();
    this._ctx.bus.emit('cageOpen');
  }

  hop(): void {
    this._leader?.hop();
  }

  sniffle(): void {
    const run = this._ctx.run;
    if (run.leader === 'back' || this._gone) return;
    this._leader?.panic(SNIFFLE.times, SNIFFLE.degrees);
    this._fx.tear(this._spot);
  }

  board(feet: Point, onAboard?: () => void): void {
    if (this._gone || this._boarding) return;
    this._boarding = true;
    this._leader?.setDancing(false);
    if (this._leader?.staged)
      this._leader.runTo(feet, BOARD.heightPx, BOARD.ms, () => onAboard?.());
    else onAboard?.(); // never leapt out (or no picture): nothing to run, the bus just shows its rider
  }

  cageBox(): Rect {
    return this._box;
  }

  standPoint(): Point {
    return standPointOf(this._spot);
  }

  takeWater(landing: Landing, soakSeconds: number): boolean {
    const run = this._ctx.run;
    const here = inside(this._zone, landing);
    if (run.leader === 'caged') {
      const now = this._ctx.scene.time.now;
      if (here && shouldRattleLocked(run.leader, now, this._lastRattleAt, LOCKED_RATTLE_GAP_MS)) {
        this._lastRattleAt = now;
        this._leader?.panic(LOCKED_RATTLE.times, LOCKED_RATTLE.degrees);
      }
      return false;
    }
    if (run.leader === 'back' || !here) return false;
    const before = this._soak;
    run.leader = 'soaking';
    run.lastSoakAt = this._ctx.scene.time.now;
    this._soak = nextSoak(before, soakSeconds, LEADER_SOAK_S);
    this._leader?.setActs(colourActs(run.padlocks, this._soak));
    if (crossedStep(before, this._soak)) this._wobble();
    if (this._soak >= 1) this._back();
    return true;
  }

  /** The padlock's picture, taken off the cage (null once gone). The third gives no extra colour: the last stretch is the water's. */
  private _takePadlock(index: number): PadlockPicture | null {
    if (!this._leader) return this._bareCage?.takePadlock(index) ?? null;
    const pic = this._leader.takePadlock(index);
    this._leader.setActs(colourActs(Math.min(index + 1, 2), 0));
    return pic;
  }

  /** The padlock has burst: shards, a ring, a clang; the cage rattles, the leader hops. */
  private _burst(pic: PadlockPicture, big: boolean): void {
    const { calm } = this._ctx.ports;
    this._fx.burst(pic, big);
    this._leader?.lockBroken(() => undefined);
    if (calm.request('pop')) calm.shake(big ? SHAKE_MAX_PX : SHAKE_MAX_PX / 2);
    calm.release('pop');
    this._popping = Math.max(0, this._popping - 1);
    if (this._doorsDue && this._popping === 0) this._openDoors();
  }

  private _openDoors(): void {
    this._doorsDue = false;
    this._leader?.openCage();
    this._bareCage?.openDoors();
  }

  /** A new tenth of colour has soaked in: a small wobble. */
  private _wobble(): void {
    this._leader?.panic(1, SOAK_WOBBLE_DEG);
  }

  /** The leader is soaked through: the happy picture, the cage bursts, it leaps out and lands, and the picture floods with colour. */
  private _back(): void {
    const { run, bus, ports } = this._ctx;
    run.leader = 'back';
    this._soak = 1;
    ports.calm.hitStop(HIT_STOP_MS);
    ports.calm.flash(FLASH_MAX_ALPHA);
    ports.calm.shake(SHAKE_MAX_PX);
    bus.emit('leaderBack');
    this._leader?.shatterCage((info) => this._fx.shatter(info));
    this._bareCage?.shatter((info) => this._fx.shatter(info));
    this._later(LEAP_GAP_MS, () => this._leap());
  }

  private _leap(): void {
    if (this._gone) return;
    const at = landingPoint(
      { centreX: view.centreX, bottom: view.bottom, portrait: view.portrait },
      this._spot,
    );
    this._leader?.leapToStage(
      view.centreX,
      (feet) => {
        this._fx.landing(feet);
        this._ctx.ports.calm.shake(SHAKE_MAX_PX / 2);
        this._ctx.ports.wash.floodAll(FLOOD_MS);
        this._leader?.setDancing(true);
      },
      at,
    );
    if (!this._leader) this._ctx.ports.wash.floodAll(FLOOD_MS);
  }

  /** The bus is leaving: a last bow. */
  private readonly _onBusLeaving = (): void => {
    if (this._boarding) return; // already aboard (or running to the door): no bow
    this._leader?.setDancing(false);
    this._leader?.bow();
  };

  /** Runs `then` after `ms` through a tween (not a timer). */
  private _later(ms: number, then: () => void): void {
    const scene: Phaser.Scene = this._ctx.scene;
    scene.tweens.addCounter({ from: 0, to: 1, duration: ms, onComplete: then });
  }
}
