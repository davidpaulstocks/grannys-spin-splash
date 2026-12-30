/**
 * The Garden diorama on the running Carnival: a real stage on a canvas under the game's, seen through
 * Phaser's own camera. It takes the painted backdrop's place once it is ready and gives it back when it
 * leaves (another place, a slow device, a lost context, an error). No rule, aim or hit passes through here.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { clarityEye } from '../../scenes/carnival/clarity/ClarityEye';
import { findBackdrop } from '../../scenes/carnival/depth/backdropLayers';
import { playBottom } from '../../scenes/carnival/playArea';
import type { TargetField } from '../../scenes/carnival/TargetField';
import { setDebugHook } from '../../utils/debugHook';
import { view } from '../../utils/view';
import { dollyNow, seenBy } from '../CamRig';
import { MID, eyeDistance } from '../project';
import { keepTier, probe, tierNow } from '../quality/tierNow';
import { LAYER } from '../r3d.data';
import { R3dPerf, SlowWatch } from '../r3dPerf';
import { deviceSays, sharpWanted } from '../sharpness';
import { StageDrama } from '../stage/StageDrama';
import { stage3dOn } from '../stage/stage3d.data';
import { Creatures3d } from '../creatures/Creatures3d';
import { creaturesAsked, creaturesGone } from '../creatures/creaturesFlag';
import { CameraLife } from '../look/air/cameraLife';
import { Life } from '../look/life/Life';
import { lifeOn } from '../look/life/life.data';
import { ActorDress } from './ActorDress';
import { DIORAMA_PLACE, EYE, STAGE_LAYER } from './diorama.data';
import { dioramaGone, stageShown } from './dioramaFlag';
import { eyeSlide, stageFor, type Stage } from './dioramaRules';
import { occludersFor, type Occluders } from './Occluders';
import { PushIn } from './PushIn';
import { takeStage, type ReadyStage } from '../backstage';
import { holdBodies, releaseBodies } from '../creatures/PendingBodies';
import { CreatureStock } from '../creatures/CreatureStock';
import { stageArt } from './stageArt';
import { StageLayer } from './StageLayer';
import { enterPlace } from '../worlds/placeStages';
import { aimStage } from './stageLens';

/** The longest a slow device keeps the villain's model before it gives the models up, ms. */
const DEFER_MS = 4000;

interface Inside {
  readonly _placeId?: string;
  readonly _field?: TargetField;
  readonly _fire?: { readonly aimX: number; readonly aimY: number } | null;
}

export class DioramaHost {
  readonly perf = new R3dPerf();
  private _layer: StageLayer | null = null;
  private _dress: ActorDress | null = null;
  private _stage: Stage | null = null;
  private _covers: Occluders | null = null;
  private _cast: Creatures3d | null = null;
  private _life: Life | null = null;
  private readonly _pushIn: PushIn;
  private readonly _camLife = new CameraLife();
  private readonly _drama: StageDrama | null;
  private _shape = '';
  private _slide = { x: 0, y: 0 };
  private _ageS = 0;
  private _shown = 0;
  private _back: Phaser.GameObjects.Image | null = null;
  private _fill: Phaser.Display.Color | null = null;
  private _over = false;
  private _deferMs = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    const e = Phaser.Scenes.Events;
    this._pushIn = new PushIn(_scene);
    this._drama = stage3dOn() ? new StageDrama(_scene) : null;
    _scene.events.on(e.POST_UPDATE, this._tick, this);
    _scene.events.once(e.SHUTDOWN, this.destroy, this);
    setDebugHook('__dioramaPerf', (o?: { reset?: boolean }) => this.perf.report(o));
    setDebugHook('__diorama', this);
    // Made ready behind the loading screen it is there at once, with nothing to fade in.
    enterPlace(this._place);
    const ready = takeStage(this._place);
    if (ready) {
      this._shown = 1;
      this._set(ready);
      return;
    }
    const place = this._place;
    holdBodies(_scene);
    stageArt(place).then(
      (a) => {
        if (this._over) return;
        const sharp = tierNow() === 'full' && sharpWanted(LOW_POWER, deviceSays());
        // A weak phone keeps the stickers: bodies would cost it more than it has.
        const bodies = sharp && creaturesAsked();
        const layer = new StageLayer(_scene.game.canvas, a, sharp, () => undefined, bodies, place);
        this._set({
          place,
          layer,
          stock: bodies ? new CreatureStock(layer.world, sharp, place) : null,
        });
      },
      (err: unknown) => {
        console.warn('[diorama] stays off:', err);
        this._leave('no art');
      },
    );
  }

  /** Takes a stage up: from here on this scene plays on it. */
  private _set({ layer, stock }: ReadyStage): void {
    releaseBodies(this._scene);
    layer.onLost = () => this._leave('context lost');
    this._layer = layer;
    this._dress = new ActorDress(this._scene, layer, () => this._in._field);
    this._covers = occludersFor(this._scene, this._place);
    if (stock) this._cast = this._stand(layer, stock);
    if (lifeOn()) this._life = new Life(layer, undefined, this._place);
    this._glows(true);
    this._watch();
  }

  /** The place this scene plays in. */
  private get _place(): string {
    return this._in._placeId ?? DIORAMA_PLACE;
  }

  private get _in(): Inside {
    return this._scene as unknown as Inside;
  }

  /** The modelled creatures (`?creatures3d=1`). */
  private _stand(layer: StageLayer, stock: CreatureStock): Creatures3d {
    return new Creatures3d(
      this._scene,
      layer.world,
      layer.renderer,
      stock,
      layer.sharp,
      () => this._in._field,
      () => this._covers?.pictures ?? [],
      () => void layer.warm(),
    );
  }

  /** Back to the stickers: the first thing a slow device gives up. False when they are already. */
  private _unstand(why: string): boolean {
    if (!this._cast) return false;
    creaturesGone(why);
    this._cast.destroy();
    this._cast = null;
    return true;
  }

  private _watch(): void {
    this.perf.on = true;
    this.perf.why = 'playing';
    this.perf.sharp = !!this._layer?.sharp;
    this.perf.watch = new SlowWatch(LAYER.minFps);
  }

  /** On a clear canvas an added glow must add and nothing more: Phaser's own sum also wipes out what is half clear under it. */
  private _glows(clear: boolean): void {
    const r = this._scene.game.renderer;
    if (!(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
    const { ONE, ZERO, DST_ALPHA } = r.gl;
    // Phaser types the pair of factors as a function; it is a list.
    const sum = (clear ? [ONE, ONE, ZERO, ONE] : [ONE, DST_ALPHA]) as unknown as () => void;
    r.updateBlendMode(Phaser.BlendModes.ADD, sum, r.gl.FUNC_ADD as unknown as () => void);
  }

  private _leave(why: string): void {
    dioramaGone(why);
    this.perf.why = why;
    this.destroy();
  }

  private _tick(_time: number, dt: number): void {
    const layer = this._layer;
    if (!layer) return;
    const t0 = performance.now();
    try {
      this._frame(layer, dt);
    } catch (err) {
      console.error('[diorama]', err);
      return this._leave('error');
    }
    this.perf.frame(performance.now() - t0);
    const slow = this.perf.watch.frame(this._scene.game.loop.rawDelta);
    // The first window is the probe: it goes straight to the picture this device can carry.
    const said = this.perf.watch.fps > 0 ? probe(this.perf.watch.fps) : null;
    if (!slow) return;
    // Never swap a villain from his model to his sticker in front of the player: wait until he is gone (a few seconds at most).
    if (this._cast?.villain && (this._deferMs += dt) < DEFER_MS) return;
    this._deferMs = 0;
    if (this.perf.watch.crawling || said === 'flat') return this._tooSlow();
    const stood = this._unstand('slow');
    if (stood && said !== 'reduced') return this._watch();
    if (!layer.soften() && !stood) return this._tooSlow();
    keepTier('reduced');
    this._shape = '';
    this._watch();
  }

  private _tooSlow(): void {
    keepTier('flat');
    this._leave('slow');
  }

  private _frame(layer: StageLayer, dt: number): void {
    this._ageS += Math.min(dt, 50) / 1000;
    const play = playBottom();
    const shape = [view.width, view.height, play].join();
    if (shape !== this._shape || !this._stage) {
      this._shape = shape;
      this._stage = stageFor(view.width, view.height, eyeDistance(view.height), MID.y - play);
      layer.build(this._stage);
    }
    layer.fit();
    const f = this._in._fire;
    const want = eyeSlide(
      f ? (f.aimX - view.centreX) / (view.width / 2) : 0,
      f ? (f.aimY - view.centreY) / (view.height / 2) : 0,
      this._ageS,
    );
    const k = 1 - Math.exp(-dt / EYE.tauMs);
    this._slide = {
      x: this._slide.x + (want.x - this._slide.x) * k,
      y: this._slide.y + (want.y - this._slide.y) * k,
    };
    const lean = clarityEye.lean;
    const life = this._camLife.step(this._ageS, dt, dollyNow());
    const slide = { x: this._slide.x + lean.x + life.x, y: this._slide.y + lean.y + life.y };
    let dolly = dollyNow() + this._pushIn.step(dt) + lean.dolly;
    const more = this._drama?.step(dt, { x: slide.x, y: slide.y, dolly });
    if (more) {
      slide.x += more.x;
      slide.y += more.y;
      dolly += more.dolly;
    }
    aimStage(layer.camera, this._stage, seenBy(this._scene.cameras.main), dolly, slide);
    this._covers?.step(this._stage, layer.camera.position, dt);
    this._dress?.step(this._stage, dt);
    this._life?.step(this._stage, dt);
    this._cast?.step(layer.camera.position, f ?? null, dt);
    const { calls, triangles } = layer.render(this._ageS);
    this.perf.drew(calls, triangles);
    this._hideBackdrop(dt);
  }

  /** The painting fades off the stage, and a new one the scene puts up is hidden as well. */
  private _hideBackdrop(dt: number): void {
    // A camera filled with a colour (a scene come back to) would paint over the stage.
    const cam = this._scene.cameras.main;
    if (!cam.transparent) {
      this._fill = cam.backgroundColor;
      cam.setBackgroundColor();
    }
    this._shown = stageShown.share = Math.min(1, this._shown + dt / STAGE_LAYER.fadeMs);
    const back = findBackdrop(this._scene);
    if (back !== this._back) this._giveBack();
    this._back = back;
    back?.setAlpha(1 - this._shown);
  }

  private _giveBack(): void {
    if (this._back?.active) this._back.setAlpha(1);
    this._back = null;
  }

  private _giveFill(): void {
    if (this._fill) this._scene.cameras.main?.setBackgroundColor(this._fill.rgba);
    this._fill = null;
  }

  destroy(): void {
    if (this._over) return;
    this._over = true;
    stageShown.share = 0;
    this.perf.on = false;
    const e = Phaser.Scenes.Events;
    this._scene.events.off(e.POST_UPDATE, this._tick, this);
    this._scene.events.off(e.SHUTDOWN, this.destroy, this);
    this._giveBack();
    this._giveFill();
    if (this._layer) this._glows(false);
    releaseBodies(this._scene);
    this._life?.destroy();
    this._cast?.destroy();
    this._covers?.destroy();
    this._dress?.destroy();
    this._layer?.destroy();
    this._layer = this._dress = this._covers = this._cast = this._life = null;
  }
}

export function attachDiorama(scene: Phaser.Scene): void {
  if (scene.sys.isActive()) new DioramaHost(scene);
}
