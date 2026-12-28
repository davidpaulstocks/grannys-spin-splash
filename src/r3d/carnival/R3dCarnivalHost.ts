/**
 * The 3D launcher and bomb on the running Carnival: the only door between the two. After every frame of
 * the game it reads where the painted launcher, its pouch and its bolts are, stands the 3D ones there and
 * draws them on the canvas above. No rule, aim, hit or coin passes through here. Anything wrong (no
 * WebGL, a lost context, a slow device, an error) takes the overlay away and shows the paintings again.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import type { LauncherId } from '../../scenes/carnival/launchers/launcher.types';
import { drawRadius } from '../../scenes/carnival/projlook/lookRules';
import { pickOpen } from '../../scenes/carnival/pick/offerPick';
import { FEEL } from '../../scenes/carnival/rig/slingFeelRules';
import { setDebugHook } from '../../utils/debugHook';
import { view } from '../../utils/view';
import { Bomb3d } from '../bomb/Bomb3d';
import { CamRig } from '../CamRig';
import { HintHand3d } from '../HintHand3d';
import { Launcher3d } from '../launcher/Launcher3d';
import type { LauncherPose, Loosed, RigSnap } from '../launcher/launcherPose';
import { hasModel, loadModelFor } from '../models/loadModel';
import { eyeDistance, type P2, type P3 } from '../project';
import { projectileFor } from '../projectiles/projectileFor';
import { BAND, LAYER, LEAN } from '../r3d.data';
import { R3dLayer } from '../R3dLayer';
import { R3dPerf, SlowWatch } from '../r3dPerf';
import { BombsInAir } from './bombsInAir';
import { Hidden2d } from './Hidden2d';
import { SpareBackdrop, demoPull, mouseAim } from './readAim';
import { picturesIn, rigInside, sceneInside, slingOf, type RigInside } from './sceneProbe';

/** Once taken away for being slow or broken it stays away for the session. */
let gone = '';

/** A release with no pull flings the pouch from here. */
const TAP_FROM: P3 = { x: 0, y: BAND.rest.y - BAND.tapBack, z: BAND.rest.z + BAND.tapBack };

export class R3dCarnivalHost {
  private readonly _layer: R3dLayer;
  private readonly _launcher: Launcher3d;
  private readonly _bombs: Bomb3d;
  private readonly _air: BombsInAir;
  private readonly _hidden: Hidden2d;
  private readonly _cam: CamRig;
  private readonly _hand: HintHand3d;
  private readonly _back = new SpareBackdrop();
  readonly perf = new R3dPerf();
  private _loose: { at: number; from: P3 } = { at: -1e9, from: BAND.rest };
  private _drawnFrom: P3 = BAND.rest;
  private _shotAt = -1e9;
  private _drawnAt = -1e9;
  private _still = '';
  /** The painted launcher's turn and muzzle, to tell when it moved. */
  private _where: number[] = [];
  private _pose: LauncherPose | null = null;
  private _over = false;
  /** The blaster whose model and shots are in use. */
  private _worn = '';

  constructor(private readonly _scene: Phaser.Scene) {
    this._layer = new R3dLayer(_scene.game.canvas, () => this._leave('context lost'));
    this._launcher = new Launcher3d(this._layer.scene);
    this._bombs = new Bomb3d(this._layer.scene);
    this._hand = new HintHand3d(this._layer.scene);
    this._air = new BombsInAir(this._bombs);
    this._hidden = new Hidden2d(_scene.cameras.main);
    this._cam = new CamRig(_scene.cameras.main);
    this._layer.warm();
    const e = Phaser.Scenes.Events;
    _scene.events.on(e.POST_UPDATE, this._tick, this);
    _scene.events.on(e.PRE_UPDATE, this._reread, this);
    _scene.events.on(e.PAUSE, this._cover, this);
    _scene.events.on(e.SLEEP, this._cover, this);
    _scene.events.once(e.SHUTDOWN, this.destroy, this);
    this.perf.on = true;
    this.perf.why = 'playing';
    this._watch();
    setDebugHook('__r3dPerf', (o?: { reset?: boolean }) => this.perf.report(o));
    setDebugHook('__r3d', this);
  }

  /** Another screen is over the game: the canvas above must not cover it. */
  private _cover(): void {
    this._layer.shown = false;
  }

  /** The view leaned under a resting mouse: its place in the world is read again, from the camera as last drawn. */
  private _reread(): void {
    const pointer = this._scene.input.activePointer;
    if (!pointer.wasTouch) pointer.updateWorldPoint(this._scene.cameras.main);
  }

  private _leave(why: string): void {
    gone = why;
    this.perf.why = why;
    this.destroy();
  }

  private _tick(_time: number, dt: number): void {
    const t0 = performance.now();
    try {
      this._frame(dt);
    } catch (err) {
      console.error('[r3d]', err);
      return this._leave('error');
    }
    this.perf.frame(performance.now() - t0);
    if (!this.perf.watch.frame(this._scene.game.loop.rawDelta)) return;
    // Too slow: first with fewer pixels, then not at all.
    if (this._layer.soften()) this._watch();
    else this._leave('slow');
  }

  private _watch(): void {
    this.perf.sharp = this._layer.sharp;
    this.perf.watch = new SlowWatch(this._layer.sharp ? LAYER.sharpFps : LAYER.minFps);
  }

  private _frame(dt: number): void {
    const { _rig: rig, _fire: fire, _hand: lesson, state } = sceneInside(this._scene);
    const playing = !!rig && !!fire && state?.mode === 'play' && !pickOpen();
    this._layer.shown = playing;
    if (!rig || !fire) return;
    const now = this._scene.time.now;
    const r = rigInside(rig);
    const sling = slingOf(fire);
    this._hidden.add([r._image, ...picturesIn(r._frames)]);
    this._hidden.add(fire._bolts.map((b) => b.img));
    const bands = [sling?._band, lesson?._band].filter((b) => !!b);
    for (const { _look, _whip, _pouch } of bands)
      this._hidden.add([_pouch, ...picturesIn(_look), ...picturesIn(_whip)]);
    if (lesson?._hand) this._hidden.add([lesson._hand]);
    const dragging = !!sling?.dragging;
    if (!dragging) this._wear(fire.launcher);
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
    if (!playing) return this._air.clear();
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
    const lively =
      dragging || teaching || flying || now - this._loose.at < FEEL.snapMs || r._shown > 0.01;
    this._draw(lively, now);
  }

  /** Puts the blaster in play in her hands: its own model where it has one, and what it throws. */
  private _wear({ gunId, id }: { readonly gunId: string; readonly id: LauncherId }): void {
    if (gunId === this._worn) return;
    this._worn = gunId;
    this._air.shots?.destroy();
    this._air.shots = projectileFor(id).create(this._layer.scene, LOW_POWER);
    void loadModelFor(gunId).then((m) => {
      if (this._over || this._worn !== gunId) return;
      this._launcher.wear(m && { geometry: m.body, ink: m.ink, tip: m.ties?.right ?? null });
    });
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
    if (r._shotAt !== this._shotAt) {
      // A shot has just left: from a pull the band flies from where it was held, from a click from a short way back.
      if (this._shotAt > -1e9 || r._shotAt > 0)
        this._loose = { at: r._shotAt, from: r._snapAt === r._shotAt ? this._drawnFrom : TAP_FROM };
      this._shotAt = r._shotAt;
    }
    const since = now - this._loose.at;
    const loosed: Loosed | null =
      !pouch && since >= 0 && since < FEEL.snapMs ? { ms: since, from: this._loose.from } : null;
    const snap: RigSnap = {
      pivot: r._pivot,
      muzzle: { x: muzzle.x, y: muzzle.y },
      turn: r._turn,
      side: Phaser.Math.Clamp(r._turn / LEAN.sideAt, -1, 1),
      pull,
      stretch: r._stretch,
      pouch: pouch?.visible ? { x: pouch.x, y: pouch.y } : null,
      nowMs: now,
      held,
    };
    this._where = [r._turn, muzzle.x, muzzle.y];
    this._pose = this._launcher.pose(snap, loosed, view);
    if (snap.pouch) this._drawnFrom = this._pose.pouchOwn;
    this._layer.canvas.style.opacity = r._blink < 1 ? String(r._blink) : '';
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
    this._air.tint = hasModel(this._worn) ? undefined : fire.bombTint;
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
    this._cam.aim(this._layer.camera);
    const { calls, triangles } = this._layer.render();
    this.perf.drew(calls, triangles);
  }

  /** The pose last drawn (read by the dev checks). */
  get pose(): LauncherPose | null {
    return this._pose;
  }

  /** Takes the overlay away and shows the paintings again. */
  destroy(): void {
    if (this._over) return;
    this._over = true;
    this.perf.on = false;
    const e = Phaser.Scenes.Events;
    this._scene.events.off(e.POST_UPDATE, this._tick, this);
    this._scene.events.off(e.PRE_UPDATE, this._reread, this);
    this._scene.events.off(e.PAUSE, this._cover, this);
    this._scene.events.off(e.SLEEP, this._cover, this);
    this._scene.events.off(e.SHUTDOWN, this.destroy, this);
    if (this._scene.cameras?.main) {
      this._hidden.restore();
      this._cam.release();
      this._back.restore();
    }
    this._launcher.destroy();
    this._bombs.destroy();
    this._air.shots?.destroy();
    this._hand.destroy();
    this._layer.destroy();
  }
}

/** Puts the overlay on a Carnival scene that has just been built (nothing happens where it cannot run). */
export function attachR3d(scene: Phaser.Scene): void {
  if (gone || !scene.sys.isActive()) return;
  try {
    new R3dCarnivalHost(scene);
  } catch (err) {
    gone = 'no WebGL';
    console.warn('[r3d] stays off:', err);
  }
}
