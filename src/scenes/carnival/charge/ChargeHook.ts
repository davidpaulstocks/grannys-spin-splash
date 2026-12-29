/**
 * The charged blast as the sling sees it: one object the sling feeds while a pull is held and asks on
 * release. Pressure builds while the pull is held still (`ChargeMeter`), shown and heard all the way
 * (`ChargeFx`, `ChargeAudio`); a release with a charge becomes a blast (`BlastFx`, the scene's
 * `runBlast`) instead of a throw; then the launcher pumps back up for the cool-down. A quick pull is
 * never touched. Off during the first ten seconds' opening, and entirely with `CHARGE_ON = false`.
 */

import { oneBombNow } from '../onebomb/onebombRules';
import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import { notePouch, pouchSeam } from '../bigcharge/pouchSeam';
import { first10Live } from '../first10/first10State';
import { BlastFx } from './BlastFx';
import { ChargeAudio } from './chargeAudio';
import { warmChargeArt } from './chargeArt';
import { CHARGE, CHARGE_ON } from './charge.data';
import { ChargeFx } from './ChargeFx';
import { ChargeMeter, blastShape, type Pt } from './chargeRules';
import { ChargeTeach } from './ChargeTeach';
import { chargeHeld } from './chargeFunnel';
import { noteFullBlast, noteHoldStarted, noteHolding } from './lessonState';
import { notePressure } from './salvo/pressure';
import { SalvoHook } from './salvo/SalvoHook';

/** What the sling hands over at release: the aimed line (after the lock-on) and how far it reaches. */
export interface AimedLine {
  readonly angle: number;
  readonly dist: number;
}

export class ChargeHook {
  private readonly _meter = new ChargeMeter();
  private readonly _fx: ChargeFx | null;
  private readonly _blast: BlastFx | null;
  private readonly _salvo: SalvoHook | null;
  /** Where the pouch's balloon last hung (the salvo's lead bomb leaves from there). */
  private _pouch: Pt | null = null;
  private readonly _audio = new ChargeAudio();
  private readonly _teach: ChargeTeach | null;
  private _fedFrame = -10;
  private _wasFull = false;
  private _wasBuilding = false;
  private _pump = 0;
  private readonly _tick: () => void;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    if (CHARGE_ON) warmChargeArt(_scene);
    this._fx = CHARGE_ON ? new ChargeFx(_scene) : null;
    this._blast = CHARGE_ON ? new BlastFx(_scene) : null;
    this._salvo = CHARGE_ON ? new SalvoHook(_scene, _fire) : null;
    this._teach = CHARGE_ON ? new ChargeTeach(_scene) : null;
    this._tick = () => this._frame();
    _scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this._tick);
  }

  /** The share of a full charge now (read by the dev checks). */
  get share(): number {
    return this._meter.share;
  }

  /** One held frame: the finger at `finger`, the pull past its minimum (`active`), the pouch at `pouch`. */
  feed(finger: Pt, active: boolean, pouch: Pt): void {
    notePouch(pouch, this._scene.game.loop.frame);
    // One bomb a throw: a pull held is a pull, never a blast.
    if (!this._fx || oneBombNow()) return;
    const now = this._scene.time.now;
    const share = this._meter.feed(now, finger, active, !first10Live());
    this._fedFrame = this._scene.game.loop.frame;
    this._pouch = pouch;
    notePressure(share);
    const m = this._fire.host.muzzle();
    const full = share >= CHARGE.fullShare;
    noteHolding(true);
    if (this._meter.building && !this._wasBuilding) noteHoldStarted();
    this._wasBuilding = this._meter.building;
    // A pull held but no pressure yet: the ring waits faintly round the launcher, to be filled.
    if (!this._meter.building && !first10Live() && this._meter.cooldown(now) >= 1)
      this._fx.ghost(m, now);
    if (this._meter.building) {
      this._fx.charging(share, m, pouch, full, now);
      this._audio.set(share, full);
      if (full && !this._wasFull) this._fx.fullFlash(m);
    }
    this._wasFull = full;
    this._teach?.held(this._meter.stillFor(now), m, share);
    chargeHeld(this._meter.stillFor(now));
  }

  /** The band and ring shake with the pressure: `p` moved by this frame's jitter. */
  shake(p: Pt): Pt {
    const j = pouchSeam.jitter.x || pouchSeam.jitter.y ? pouchSeam.jitter : this._fx?.jitter;
    return j ? { x: p.x + j.x, y: p.y + j.y } : p;
  }

  /** The pull is let go along `line`: true when it became a blast (the sling throws nothing then). */
  release(line: AimedLine | null): boolean {
    if (!this._fx || !this._blast || oneBombNow()) return false;
    const now = this._scene.time.now;
    const share = this._meter.release(now);
    this._stopCharge();
    if (share <= 0 || !line) return false;
    const m = this._fire.host.muzzle();
    const shape = blastShape(share, line.dist, m.y - view.top, view.width, view.height);
    if (!shape) return false;
    const plan = this._salvo?.plan(m, this._pouch ?? m, line.angle, shape);
    this._blast.play(m, line.angle, shape, this._fire.bombTint, !!plan);
    this._audio.blast(shape.full ? 1 : 0.4 + 0.5 * share);
    if (shape.full) this._teach?.done();
    if (shape.full) noteFullBlast();
    const host = this._fire.host;
    host.blast?.({ muzzle: m, angle: line.angle, shape, things: host.hittables(), plan }, (g) =>
      this._blast?.popped(g),
    );
    const end = {
      x: m.x + Math.cos(line.angle) * shape.length,
      y: m.y + Math.sin(line.angle) * shape.length,
    };
    host.onShot(false, end.x, end.y, this._fire.touch);
    this._fire.reload.thrown(now);
    this._pump = 0;
    return true;
  }

  private _stopCharge(): void {
    this._audio.stop();
    notePressure(0);
    this._wasFull = false;
    this._wasBuilding = false;
    noteHolding(false);
    this._teach?.hide();
  }

  /** After every frame: a pull not fed this frame is over; the cool-down's ring and pumps. */
  private _frame(): void {
    if (!this._fx) return;
    const now = this._scene.time.now;
    const fed = this._fedFrame >= this._scene.game.loop.frame - 1;
    if (!fed && (this._meter.building || this._meter.stillFor(now) > 0)) {
      this._meter.reset();
      this._stopCharge();
    }
    const cool = this._meter.cooldown(now);
    if (cool < 1) {
      this._fx.cooling(cool, this._fire.host.muzzle());
      const pump = Math.floor(cool * 3);
      if (pump >= this._pump) {
        this._pump = pump + 1;
        this._audio.pump();
      }
      return;
    }
    if (this._pump > 0) {
      this._pump = 0;
      this._fx.cooling(1, this._fire.host.muzzle());
      this._audio.ready();
    }
    if (!fed || (!this._meter.building && first10Live())) this._fx.idle();
  }

  destroy(): void {
    this._scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this._tick);
    this._audio.stop();
    this._fx?.destroy();
    this._blast?.destroy();
    this._salvo?.destroy();
    notePressure(0);
    this._teach?.destroy();
  }
}
