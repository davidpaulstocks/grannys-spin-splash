/**
 * The 3D launcher and bomb on the running Carnival: the only door between the two. After every frame it reads where the painted
 * launcher, pouch and bolts are and stands the 3D ones there; no rule, aim, hit or coin passes through here. A broken or lost
 * overlay shows the paintings again (a slow device never does, with the look lock: slowStep.ts).
 */

import Phaser from 'phaser';

import { drawRadius } from '../../scenes/carnival/projlook/lookRules';
import { recoiled } from '../../scenes/carnival/onebomb/recoil';
import { pickOpen } from '../../scenes/carnival/pick/offerPick';
import { wheelCovers } from '../../scenes/carnival/wheel/wheelCover';
import { setDebugHook } from '../../utils/debugHook';
import { view } from '../../utils/view';
import { Bomb3d } from '../bomb/Bomb3d';
import { CamRig } from '../CamRig';
import { HintHand3d } from '../HintHand3d';
import { Launcher3d } from '../launcher/Launcher3d';
import type { LauncherPose, RigSnap } from '../launcher/launcherPose';
import { PAINT_MIN_FPS } from '../paint/paint.data';
import { lightPlace, painted, paintUniforms } from '../paint/paintUniforms';
import { eyeDistance, type P2 } from '../project';
import { BAND, LAYER, LEAN } from '../r3d.data';
import { keepLayer, takeLayer } from '../keptLayer';
import type { R3dLayer } from '../R3dLayer';
import { R3dPerf, SlowWatch } from '../r3dPerf';
import { r3dLeft } from '../world3d/world3dFunnel';
import { launcher3d } from '../../look3d/look3d';
import { lookPhase, onPainted } from '../../looklock/lookLock';
import { lookHoldOn, modelOrWait } from '../../slowfight/lookHold';
import { BandLoose } from './BandLoose';
import { BombsInAir } from './bombsInAir';
import { Hidden2d } from './Hidden2d';
import { SpareBackdrop, demoPull, mouseAim } from './readAim';
import { paintedRig, picturesIn, rigInside, sceneInside, slingOf, type RigInside } from './sceneProbe';
import { slowStep } from './slowStep';
import { Wardrobe } from './Wardrobe';

export class R3dCarnivalHost {
  private readonly _layer: R3dLayer;
  private readonly _settled: () => void; // the canvas came from the last world: this lets that world's things go
  private readonly _launcher: Launcher3d;
  private readonly _bombs: Bomb3d;
  private readonly _air: BombsInAir;
  private readonly _hidden: Hidden2d;
  private readonly _cam: CamRig;
  private readonly _hand: HintHand3d;
  private readonly _back = new SpareBackdrop();
  readonly perf = new R3dPerf();
  private readonly _loose = new BandLoose();
  private _drawnAt = -1e9;
  private _still = '';
  private _where: number[] = [];
  private _pose: LauncherPose | null = null;
  private _over = false;
  private _broken = false; // its canvas is not fit for the next world
  private _ready: boolean | null = null; // its shaders are made (null: not asked for yet); painted until then
  private readonly _wardrobe: Wardrobe;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _up: () => void, // called once it has drawn (and after every frame since)
  ) {
    lightPlace(sceneInside(_scene)._placeId);
    const l = takeLayer(_scene.game.canvas, () => this._leave('context lost'));
    this._layer = l.layer;
    this._settled = l.settled;
    this._launcher = new Launcher3d(this._layer.scene, null, this._layer.sharp && painted());
    this._bombs = new Bomb3d(this._layer.scene);
    this._hand = new HintHand3d(this._layer.scene);
    this._air = new BombsInAir(this._bombs);
    this._wardrobe = new Wardrobe(this._layer.scene, this._launcher, this._air);
    this._hidden = new Hidden2d(_scene.cameras.main);
    this._cam = new CamRig(_scene.cameras.main);
    this._heard().forEach(([name, then]) => _scene.events.on(name, then, this));
    this.perf.on = true;
    this.perf.why = 'playing';
    this._watch();
    onPainted(() => this.destroy()); // the world settled on the paintings
    setDebugHook('__r3dPerf', (o?: { reset?: boolean }) => this.perf.report(o));
    setDebugHook('__r3d', this);
  }

  /** What it listens for on the scene. */
  private _heard(): [string, (...a: never[]) => void][] {
    const e = Phaser.Scenes.Events;
    return [
      [e.POST_UPDATE, this._tick],
      [e.PRE_UPDATE, this._reread],
      [e.PAUSE, this._cover],
      [e.SLEEP, this._cover],
      [e.SHUTDOWN, this.destroy],
    ];
  }

  /** Another screen is over the game: this canvas must not cover it. */
  private _cover(): void {
    this._layer.shown = false;
  }

  /** The view leaned under a resting mouse: its place in the world is read again, from the camera as last drawn. */
  private _reread(): void {
    const p = this._scene.input.activePointer;
    if (!p.wasTouch) p.updateWorldPoint(this._scene.cameras.main);
  }

  private _leave(why: string): void {
    r3dLeft(why);
    launcher3d.left(this._scene, why);
    this.perf.why = why;
    this._broken = true;
    this.destroy();
  }

  private _tick(_time: number, dt: number): void {
    if (!this._ready) return this._prepare();
    const t0 = performance.now();
    try {
      this._frame(dt);
    } catch (err) {
      console.error('[r3d]', err);
      return this._leave('error');
    }
    this.perf.frame(performance.now() - t0);
    this._up(); // only now is it on screen
    if (!this.perf.watch.frame(this._scene.game.loop.rawDelta)) return;
    if (slowStep(this.perf, this._layer) === 'leave') return this._leave('slow');
    this._watch();
  }

  /** Everything it draws with is made before it takes over, so its first frame is no longer than any other. */
  private _prepare(): void {
    const { _fire, _rig } = sceneInside(this._scene);
    if (_rig && lookHoldOn()) this._hidden.add(paintedRig(_rig)); // never the painted one first
    if (!_fire || this._ready !== null) return;
    this._ready = false;
    const worn = modelOrWait(this._wardrobe.wear(_fire.launcher));
    void worn.then(() => this._layer.warm()).finally(() => {
      this._ready = true;
      this._settled();
    });
  }

  private _watch(): void {
    this.perf.sharp = this._layer.sharp;
    const bare = this._layer.sharp ? LAYER.sharpFps : LAYER.minFps;
    this.perf.watch = new SlowWatch(painted() ? PAINT_MIN_FPS : bare);
  }

  private _frame(dt: number): void {
    const { _rig: rig, _fire: fire, _hand: lesson, state } = sceneInside(this._scene);
    const clear = !!rig && !pickOpen() && !wheelCovers(), playing = clear && !!fire && state?.mode === 'play'; // the wheel's flight fills the screen
    this._layer.shown = playing || (clear && state?.mode === 'results'); // held through the win and into the next world
    if (!rig || !fire) return;
    const now = this._scene.time.now;
    const r = rigInside(rig);
    const sling = slingOf(fire);
    this._hidden.add(paintedRig(rig));
    this._hidden.add(fire._bolts.map((b) => b.img));
    const bands = [sling?._band, lesson?._band].filter((b) => !!b);
    for (const { _look, _whip, _pouch } of bands)
      this._hidden.add([_pouch, ...picturesIn(_look), ...picturesIn(_whip)]);
    if (lesson?._hand) this._hidden.add([lesson._hand]);
    const dragging = !!sling?.dragging;
    if (!dragging) void this._wardrobe.wear(fire.launcher);
    const pointer = this._scene.input.activePointer;
    this._cam.step(
      {
        aim: playing ? mouseAim(this._scene) : null,
        charge: dragging ? r._shown : 0,
        // Nor while a click waits for the pouch or a bomb flies, so it lands on the very pixel it was aimed at.
        held: dragging || pointer.isDown || fire.reload.waiting || fire._bolts.some((b) => b.alive),
        spare: this._back.keep(this._scene),
      },
      dt,
    );
    if (!this._layer.shown) return this._air.clear();
    // A real pull, or the lesson's demonstration of one: the 3D band follows either.
    const demo = !dragging && lesson?._band?._pouch.visible ? lesson._band : null;
    const pull = demo ? demoPull(demo._back, rig.muzzle().y) : r._shown;
    const band = dragging ? sling?._band : demo;
    const full = fire.reload.share(now);
    const held =
      dragging || full > 0.05
        ? drawRadius(1) *
          (BAND.balloonFrom + (BAND.balloonTo - BAND.balloonFrom) * pull) *
          (dragging ? 1 : full)
        : 0;
    this._stand(r, rig.muzzle(), band?._pouch ?? null, pull, held, now);
    const teaching = this._hand.show(lesson?._hand);
    const flying = this._throw(fire, held, full, dt);
    const lively = dragging || teaching || flying || this._loose.lively(now) || r._shown > 0.01;
    this._draw(lively, now);
  }

  /** Stands the launcher where the painted one is. */
  private _stand(
    r: RigInside,
    muzzle: P2,
    pouch: Phaser.GameObjects.Image | null,
    pull: number,
    held: number,
    now: number,
  ): void {
    const loosed = this._loose.step(r, !pouch, now);
    const snap: RigSnap = {
      pivot: recoiled(r._pivot),
      muzzle: { x: muzzle.x, y: muzzle.y },
      turn: r._turn,
      side: Phaser.Math.Clamp(r._turn / LEAN.sideAt, -1, 1),
      pull,
      stretch: r._stretch,
      pouch: pouch?.visible ? { x: pouch.x, y: pouch.y } : null,
      nowMs: now,
      held,
    };
    this._where = [r._turn, muzzle.x, muzzle.y, snap.pivot.y];
    this._pose = this._launcher.pose(snap, loosed, view);
    if (snap.pouch) this._loose.drawnFrom = this._pose.pouchOwn;
    this._layer.fade = r._blink;
  }

  /** The bomb in the pouch and those in the air; true while anything flies. */
  private _throw(
    fire: NonNullable<ReturnType<typeof sceneInside>['_fire']>,
    held: number,
    full: number,
    dt: number,
  ): boolean {
    const p = this._pose;
    if (!p) return false;
    const d = eyeDistance(view.height);
    this._bombs.begin();
    const { shots } = this._air;
    // A blaster with no model of its own colours its shots, as the game does.
    this._air.tint = this._wardrobe.tint(fire.bombTint);
    shots?.begin(dt / 1000, view);
    if (held > 0)
      shots?.shot({
        id: 0,
        at: p.balloon,
        r: held,
        dir: p.opens,
        tint: this._air.tint,
        held: true,
      });
    const flying = this._air.draw(fire._bolts, p.balloon, fire.bombTint, d);
    const bits = shots?.end() ?? false;
    return this._bombs.end(dt / 1000) || bits || flying || full < 1;
  }

  /** Draws when something moved, and at rest only often enough for the idle breath. */
  private _draw(lively: boolean, now: number): void {
    const v = this._cam.seen();
    // The idle breath is left out: it is what the slower rate is for.
    const still = [v.midX, v.midY, v.zoom, v.roll, ...this._where].map((n) => n.toFixed(2)).join();
    const fitted = this._layer.fit();
    const due = now - this._drawnAt >= 1000 / LAYER.idleFps;
    if (!lively && !fitted && !due && still === this._still) return;
    this._still = still;
    this._drawnAt = now;
    paintUniforms.uTime.value = now;
    this._cam.aim(this._layer.camera);
    const { calls, triangles } = this._layer.render();
    this.perf.drew(calls, triangles);
  }

  get pose(): LauncherPose | null {
    return this._pose;
  }

  destroy(): void {
    if (this._over) return;
    this._over = true;
    this.perf.on = false;
    this._heard().forEach(([name, then]) => this._scene.events.off(name, then, this));
    if (this._scene.cameras?.main) {
      this._hidden.restore();
      this._cam.release();
      this._back.restore();
    }
    if (!this._ready) this._settled();
    this._wardrobe.stop();
    const drop = (): void => {
      for (const o of [this._launcher, this._bombs, this._wardrobe, this._hand]) o.destroy();
    };
    if (!this._broken) return keepLayer(this._layer, drop);
    drop();
    this._layer.destroy();
  }
}

/** Puts the overlay on a Carnival scene just built (nothing happens where it cannot run); settles when it takes over. */
export function attachR3d(scene: Phaser.Scene): Promise<void> {
  if (launcher3d.gone || lookPhase() === 'painted' || !scene.sys.isActive()) return Promise.resolve();
  return new Promise<void>((up) => new R3dCarnivalHost(scene, up)).catch((err: unknown) => {
    launcher3d.failed('no WebGL');
    console.warn('[r3d] stays off:', err);
  });
}
