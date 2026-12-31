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
import { planNow } from '../quality/tierNow';
import { R3dPerf } from '../r3dPerf';
import { deviceSays, sharpWanted } from '../sharpness';
import { StageDrama } from '../stage/StageDrama';
import { stage3dOn } from '../stage/stage3d.data';
import { Creatures3d } from '../creatures/Creatures3d';
import { creaturesAsked, creaturesGone } from '../creatures/creaturesFlag';
import { CameraLife } from '../look/air/cameraLife';
import { Life } from '../look/life/Life';
import { lifeOn } from '../look/life/life.data';
import { ActorDress } from './ActorDress';
import { TierGovernor } from './TierGovernor';
import { WheelGate } from './WheelGate';
import { StageGateClock } from '../../phone1/StageGateClock';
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
import { stageGlows } from './stageGlows';
import { lookPhase, onPainted, settleLook, stageOpened } from '../../looklock/lookLock';
import { holdsLook } from '../../slowfight/lookHold';
import { revealAtOnce } from '../../looklock/lookLockRules';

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
  private readonly _wheel = new WheelGate();
  /** Frames Phaser has drawn with this host and how long it has been (the stage shows only once the HUD is up: phone1). */
  private readonly _gate = new StageGateClock();
  private readonly _tiers = new TierGovernor(
    {
      unstand: (why) => this._unstand(why),
      soften: () => this._layer?.soften() ?? false,
      changed: () => {
        this._layer?.rescale();
        this._shape = '';
      },
      villain: () => !!this._cast?.villain,
      leave: (why) => this._leave(why),
    },
    this.perf,
  );

  constructor(private readonly _scene: Phaser.Scene) {
    const e = Phaser.Scenes.Events;
    this._pushIn = new PushIn(_scene);
    this._drama = stage3dOn() ? new StageDrama(_scene) : null;
    _scene.events.on(e.POST_UPDATE, this._tick, this);
    _scene.events.once(e.SHUTDOWN, this.destroy, this);
    onPainted(() => this.destroy()); // the world settled on the paintings: this stage goes, for this world only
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
        const sharp = planNow().sharp && sharpWanted(LOW_POWER, deviceSays());
        // A weak phone keeps the stickers: bodies would cost it more than it has.
        const bodies = planNow().bodies && creaturesAsked();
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
    stageGlows(this._scene.game, true);
    this._watch();
  }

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
      this._place,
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
    this._tiers.reset();
  }

  private _leave(why: string): void {
    // A stage that fails before the world's look is decided takes the launcher's 3D with it: the world is the painted one throughout.
    if (lookPhase() === 'pending') settleLook('painted');
    dioramaGone(why);
    this.perf.why = why;
    this.destroy();
  }

  private _tick(_time: number, dt: number): void {
    const layer = this._layer;
    if (!layer || this._wheel.hides(layer, this._back)) return;
    const t0 = performance.now();
    try {
      this._frame(layer, dt);
    } catch (err) {
      console.error('[diorama]', err);
      return this._leave('error');
    }
    this.perf.frame(performance.now() - t0);
    this._tiers.frame(this._scene.game.loop.rawDelta, dt);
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
  /** The painting fades off the stage (a camera filled with a colour would paint over it); the phone gate holds it until the stage is up. */
  private _hideBackdrop(dt: number): void {
    const cam = this._scene.cameras.main;
    if (!cam.transparent) {
      this._fill = cam.backgroundColor;
      cam.setBackgroundColor();
    }
    // While the world's look is being decided the stage shows at once, under the loading curtain, never faded in over a painting.
    const atOnce = revealAtOnce(lookPhase());
    const drawn = this._layer?.drawn ?? false;
    const open = atOnce || holdsLook() ? drawn : this._gate.step(Math.min(dt, STAGE_LAYER.fadeMs), drawn);
    this._layer?.show(open);
    if (!open) {
      stageShown.share = 0;
      this._back = findBackdrop(this._scene)?.setAlpha(1) ?? null;
      return;
    }
    this._shown = stageShown.share = Math.min(1, this._shown + (stageShown.covered || atOnce || holdsLook() ? 1 : dt / STAGE_LAYER.fadeMs));
    if (atOnce && stageShown.bodies) stageOpened();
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
    if (this._layer) stageGlows(this._scene.game, false);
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
  if (scene.sys.isActive() && lookPhase() !== 'painted') new DioramaHost(scene);
}
