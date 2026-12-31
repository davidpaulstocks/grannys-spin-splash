/** Runs the clear Garden's features for one scene: reads the throws once a frame and hands them round. */

import type Phaser from 'phaser';

import { loadPictures } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import { activeMoments } from '../moments/momentSeam';
import { PURSE_ART } from '../purse/purseArt.data';
import type { ScenePieces } from '../sceneHosts';
import { activeGolden } from '../golden/attachGolden';
import { ClarityEye, clarityEye } from './ClarityEye';
import { LEDGE } from './clarity.data';
import { clear } from './clarityFlag';
import { clarityGate } from './claritySeam';
import { HOME } from './eyeRules';
import { FenceRunner, PIGEON } from './FenceRunner';
import { runnerKey } from '../cast2/goldenRunner';
import { FlightWatch } from './flightWatch';
import { LedgeChest } from './LedgeChest';
import { NearSlow } from './NearSlow';
import { PlantPlay } from './PlantPlay';
import { PostPrize, postPrize } from './PostPrize';
import { session } from './previewFade';
import { RunnerClock } from './propRules';
import type { Body } from './slowRules';
import { Spotlight } from './Spotlight';

/** What the scene is doing, as far as this cares. */
export interface Now {
  /** Open play: no villain, no card, no opening, nothing else on the stage. */
  readonly open: boolean;
  /** A wave is on, whatever else is. */
  readonly playing: boolean;
  readonly wave: number;
  readonly inRound: number;
  /** How far the sling is drawn, 0 to 1. */
  readonly pull: number;
}

/** Places whose shelf has been emptied this session. */
const emptied = new Set<string>();

export class ClarityDirector {
  readonly watch = new FlightWatch();
  readonly slow = clear('nearslow') ? new NearSlow() : null;
  readonly spot: Spotlight | null;
  runner: FenceRunner | null = null;
  ledge: LedgeChest | null = null;
  readonly runs = { sent: 0, paid: 0, doubled: 0 };
  private readonly _eye = new ClarityEye();
  private readonly _plants: PlantPlay;
  private readonly _clock = new RunnerClock();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
    private readonly _now: () => Now,
    private readonly _place: string,
  ) {
    this.spot = clear('spot') ? new Spotlight(_scene) : null;
    this._plants = new PlantPlay(_scene, _place);
    postPrize.made = clear('postprize') ? new PostPrize(_scene) : null;
    if (!clear('fencerun') && !clear('ledge')) return;
    _scene.time.delayedCall(2_500, () =>
      loadPictures(_scene, [PIGEON, PURSE_ART.chest1, PURSE_ART.chest3], () => undefined),
    );
  }

  /** What the water can reach. */
  things(): Hittable[] {
    const out: Hittable[] = this.runner?.inPlay ? [this.runner.hit] : [];
    if (this.ledge?.inPlay) out.push(this.ledge.hit);
    return out;
  }

  /** Before the world moves this frame. */
  update(dt: number): void {
    const p = this._p();
    const n = this._now();
    this.watch.step(p.fire(), view.top);
    session.shots += this.watch.fresh;
    if (p.state.freezeMs <= 0)
      this.slow?.step(dt, p.state, this.watch.coming, () => this._bodies(p));
    const world =
      p.state.freezeMs > 0 ? 0 : dt * (p.state.slowMs > 0 ? p.state.slowScale || 0.3 : 1);
    this._plants.step(
      world,
      n.wave,
      this.watch.coming,
      this.watch.landed,
      depthFire.live?.place.lawn ?? null,
    );
    this._run(world, n);
    this._shelf(world, n);
  }

  /** After the game has put everyone in place, before anything is drawn. */
  after(dt: number): void {
    const p = this._p();
    const n = this._now();
    const fire = p.fire();
    this._eye.step(dt, this.watch.coming, n.pull, fire?.aimX ?? view.centreX);
    if (fire) this.spot?.step(dt, n.playing, p.field().list, { x: fire.aimX, y: fire.aimY });
  }

  /** Everything a bomb may nearly miss. */
  private _bodies(p: ScenePieces): Body[] {
    const out: Body[] = p
      .field()
      .list.filter((t) => t.solid && !t.isBoss)
      .map((t) => ({ x: t.x, y: t.y, r: t.hitRadius }));
    const boss = p.boss();
    if (boss) out.unshift({ ...boss.weakNow(), boss: true });
    const gold = [activeGolden()?.live, ...(activeMoments()?.hittables() ?? []), ...this.things()];
    for (const g of gold)
      if (g && 'x' in g) out.push({ x: g.x, y: g.y, r: 'r' in g ? g.r : 40, big: true });
    return out;
  }

  /** The worth of a creature of the wave being played. */
  private _worth(): number {
    const seen = this._p()
      .field()
      .list.find((t) => !t.isBoss && t.def.kind !== 'singer');
    return Math.max(8, seen?.def.gold ?? 0);
  }

  private _run(dt: number, n: Now): void {
    const r = this.runner;
    if (r) {
      r.update(dt);
      if (!r.gone) return;
      if (r.paid) this.runs[r.paid.double ? 'doubled' : 'paid']++;
      r.destroy();
      this.runner = null;
      this._clock.sent();
      return;
    }
    if (!clear('fencerun') || !n.open || !this._clock.step(dt)) return;
    if (!clarityGate.may() || !this.sendRunner()) this._clock.wait();
  }

  /** Sends the pigeon now (due, or the debug hook); false when its picture is not in yet. */
  sendRunner(): boolean {
    if (this.runner || !this._scene.textures.exists(runnerKey(this._scene, this._place, 'pigeon')))
      return false;
    const line = depthFire.live?.place.span.backY ?? view.top + view.height * 0.26;
    this.runner = new FenceRunner(this._p, this._worth(), line, this.runs.sent % 2 === 0);
    this.runs.sent++;
    clarityGate.began();
    return true;
  }

  private _shelf(dt: number, n: Now): void {
    if (!clear('ledge')) return;
    if (!this.ledge) {
      if (n.open && n.inRound >= LEDGE.fromWave) this.putChest();
      return;
    }
    this.ledge.update(dt, this.watch.coming, n.open || (n.playing && clear('chest')));
    if (this.ledge.done) emptied.add(this._place);
  }

  /** Puts the chest on its shelf (due, or the debug hook). */
  putChest(again = false): boolean {
    if (this.ledge || (!again && emptied.has(this._place))) return false;
    if (!this._scene.textures.exists(PURSE_ART.chest1.key)) return false;
    this.ledge = new LedgeChest(this._p, () => this._worth());
    return true;
  }

  destroy(): void {
    this.spot?.destroy();
    this._plants.destroy();
    this.runner?.destroy();
    this.ledge?.destroy();
    postPrize.made?.destroy();
    postPrize.made = null;
    clarityEye.lean = HOME;
  }
}
