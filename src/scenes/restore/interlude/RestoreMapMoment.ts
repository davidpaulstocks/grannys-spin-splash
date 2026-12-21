/**
 * The map moment: once per save, as the bus leaves the third place, the painted map opens for about
 * six seconds as a reward. The places done are in colour, the rest are pencil sketches, and the
 * bus drives the road to the next place with the rescued bandleaders on its roof while the view
 * zooms out to show how many places there are (no words, no numbers) and in again. It never waits
 * for a press (a press only speeds it up) and always ends in the next place: the scene restarts
 * `RestoreScene` with the data the bus was going to use, which tells Poki play has started again.
 * The map, road and bus are the Concert's tour bus pieces (`concert/bus/BusMapStage`), reused.
 * No timers: every wait is a tween.
 */

import Phaser from 'phaser';

import { fitCameraToLogicalSize } from '../../../config';
import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { saveManager } from '../../../systems/SaveManager';
import { COLOUR } from '../../../utils/colour';
import { holdForPictures } from '../../../utils/artGate';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import { bakeBusArt } from '../../concert/busArt';
import { BusMapStage } from '../../concert/bus/BusMapStage';
import { FLAG, MAP_DEPTH } from '../../concert/bus/busMap.data';
import { ensureMapProps } from '../../map/placeArt';
import { RESTORE_SCENE, type RestoreSceneData } from '../restoreRouting';
import { MAP_MOMENT_SCENE, MOMENT, MOMENT_ART_WAIT_MS, RIDERS } from './mapMoment.data';
import { addSideFades } from './momentFade';
import { momentPlan, type MomentPlan } from './mapMomentLoad';
import { momentSave, zoomAt } from './mapMomentRules';

/** What the scene is started with. */
export interface MapMomentData {
  readonly fromId: string;
  readonly toId: string;
  /** What `RestoreScene` is started with when the moment is over. */
  readonly next: RestoreSceneData;
}

export class RestoreMapMoment extends Phaser.Scene {
  private _data: MapMomentData | null = null;
  private _stage: BusMapStage | null = null;
  private _riders: Phaser.GameObjects.Image[] = [];
  private _baseZoom = 1;
  private _dt = 0;
  private _openedAt = 0;
  private _sped = false;
  private _left = false;

  constructor() {
    super(MAP_MOMENT_SCENE);
  }

  /** Remembers where the bus is going and what comes after. */
  init(data: MapMomentData): void {
    this._data = data;
    this._stage = null;
    this._riders = [];
    this._sped = false;
    this._left = false;
    this._dt = 0;
  }

  /** Waits (behind the loading picture, if slow) for the map's pictures; without them the moment is dropped. */
  create(): void {
    fitCameraToLogicalSize(this);
    this.cameras.main.setBackgroundColor(COLOUR.cloud);
    this._baseZoom = this.cameras.main.zoom;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
    const data = this._data;
    const plan = data ? momentPlan(saveManager.load(), data.fromId, data.toId) : null;
    if (!data || !plan) {
      this._leave();
      return;
    }
    holdForPictures(
      this,
      plan.pictures,
      () => {
        const ready = plan.pictures.every((p) => this.textures.exists(p.key));
        if (ready) this._play(plan);
        else this._leave();
      },
      MOMENT_ART_WAIT_MS,
    );
  }

  override update(time: number, delta: number): void {
    this._dt = delta;
    this._stage?.update(time, delta);
    const bus = this._stage?.bus.position;
    if (!bus) return;
    this._riders.forEach((rider, i) => {
      const centre = i - (this._riders.length - 1) / 2;
      rider.setPosition(
        bus.x + centre * RIDERS.gap,
        bus.y - RIDERS.lift + Math.sin(time / 180 + i * 1.3) * RIDERS.bob,
      );
    });
  }

  private _play(plan: MomentPlan): void {
    const data = this._data;
    if (!data) return;
    const save = saveManager.load();
    saveManager.save({ ...save, restoreMapSeen: true }); // once per save, even if the player leaves mid-way
    this._openedAt = this.time.now;
    this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud)
      .setOrigin(0)
      .setDepth(MAP_DEPTH.sky);
    this.cameras.main.setAlpha(0);
    bakeBusArt(this);
    ensureMapProps(this);
    const stage = new BusMapStage(
      this,
      momentSave(save, data.fromId),
      plan.route,
      data.fromId,
      data.toId,
    );
    this._stage = stage;
    addSideFades(this, plan.route.model, (o) => stage.addToMap(o));
    stage.teaseNext();
    this._addRiders(plan, stage, data.fromId);
    this.input.on('pointerdown', () => this._speedUp());
    this.input.keyboard?.on('keydown', () => this._speedUp());
    void this._run(plan, stage).catch(() => this._leave());
  }

  /** The rescued bandleaders on the bus's roof; the one just freed joins when it hops aboard. */
  private _addRiders(plan: MomentPlan, stage: BusMapStage, fromId: string): void {
    plan.riders.forEach((id) => {
      const key = bandleaderFor(id)?.spriteKey;
      if (!key || !this.textures.exists(key)) return;
      const rider = this.add
        .image(0, 0, key)
        .setOrigin(0.5, 1)
        .setScale(0)
        .setDepth(MAP_DEPTH.pill);
      rider.setData('size', RIDERS.height / rider.height);
      stage.addToMap(rider);
      this._riders.push(rider);
      if (id !== fromId) this._popRider(rider, 0);
      else rider.setData('fresh', true);
    });
  }

  private _popRider(rider: Phaser.GameObjects.Image, delay: number): void {
    this.tweens.add({
      targets: rider,
      scale: rider.getData('size') as number,
      duration: RIDERS.popMs,
      delay,
      ease: 'Back.Out',
    });
  }

  private async _run(plan: MomentPlan, stage: BusMapStage): Promise<void> {
    await this._tween(this.cameras.main, { alpha: 1 }, MOMENT.fadeInMs);
    stage.begin();
    for (const rider of this._riders) if (rider.getData('fresh')) this._popRider(rider, 360);
    stage.hopAboard();
    await this._wait(MOMENT.lingerMs);
    const run = { p: 0 };
    await this._tween(run, { p: 1 }, MOMENT.driveMs, 'Sine.InOut', () => {
      stage.bus.setProgress(run.p, this._dt);
      stage.follow(run.p);
      this.cameras.main.setZoom(this._baseZoom * zoomAt(run.p));
    });
    this.cameras.main.setZoom(this._baseZoom);
    const at = stage.toScreen(plan.route.toLandmark);
    stage.fx.ringAt(at.x, at.y, FLAG.ringReach);
    stage.fx.glowAt(at.x, at.y, FLAG.ringReach);
    await this._wait(MOMENT.arriveMs);
    await this._tween(this.cameras.main, { alpha: 0 }, MOMENT.fadeOutMs);
    this._leave();
  }

  /** A press (from a moment after it opened) runs the rest of the moment fast. */
  private _speedUp(): void {
    if (this._sped || this.time.now - this._openedAt < MOMENT.skipFromMs) return;
    this._sped = true;
    this.tweens.timeScale = MOMENT.skipSpeed;
    this.time.timeScale = MOMENT.skipSpeed;
  }

  /** Goes on to the next place, once. */
  private _leave(): void {
    const data = this._data;
    if (this._left || !data) return;
    this._left = true;
    this.scene.start(RESTORE_SCENE, data.next);
  }

  private _wait(ms: number): Promise<void> {
    return this._tween({ v: 0 }, { v: 1 }, ms);
  }

  private _tween(
    target: object,
    props: Record<string, number>,
    ms: number,
    ease = 'Linear',
    onUpdate?: () => void,
  ): Promise<void> {
    return new Promise((resolve) =>
      this.tweens.add({
        targets: target,
        ...props,
        duration: ms,
        ease,
        ...(onUpdate ? { onUpdate } : {}),
        onComplete: () => resolve(),
      }),
    );
  }

  private _shutdown(): void {
    this.tweens.timeScale = 1;
    this.time.timeScale = 1;
    this._stage?.destroy(true);
    this._stage = null;
    this._riders = [];
  }
}
