/**
 * The tour bus (reports/Breakthrough strategy.md, B7, and the owner's prize path): a quick overlay
 * between two places. A strip of round place pictures stands along a dotted road, one node a
 * place, with a chest after every fifth; a bus carrying Granny and the newest freed bandleaders
 * drives from the place just restored to the next, one node further each ride. When the place just
 * left earns a big prize the bus stops at the chest, which bursts open, before driving on. The
 * next place's Concert starts under the overlay (its pictures fetched since the first padlock), so
 * no blank frame is seen; if it is not ready when the bus arrives, the loading screen stands in.
 * Poki: gameplay was stopped as the bus was called; a commercial break is asked for from a
 * session's second ride; gameplay starts again as the overlay clears.
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { adManager } from '../../systems/AdManager';
import { saveManager } from '../../systems/SaveManager';
import type { SaveData } from '../../types/save';
import { LoadingScreen } from '../../ui/LoadingScreen';
import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { COLOUR_HEX } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';
import { ClimaxFx } from '../show/climax/ClimaxFx';
import {
  BUS,
  BUS_CHEST_MS,
  BUS_DEPTH,
  BUS_DRIVE_MS,
  BUS_FADE_IN_MS,
  BUS_FADE_OUT_MS,
  BUS_FROM_CHEST_MS,
  BUS_GRASS,
  BUS_SKY,
  BUS_TO_CHEST_MS,
  BUS_WAIT_MAX_MS,
  CHEST,
  STRIP,
  TO_GO_PILL,
  TOUR_BUS_SCENE,
} from './bus.data';
import { BUS_ART, bakeBusArt, chestKey, roundThumbKey } from './busArt';
import type { TourBusData } from './busDeparture';
import { buildBus } from './busBody';
import { openBusPrize } from './BusPrize';
import { busBreakDue, busStrip, collectPrizes, type BusStrip } from './busRules';
import { CONCERT_SCENE } from './concertRouting';
import { nextPlaceId } from './concertRules';

/** Rides taken in this session (the page's life): the first never asks for a commercial break. */
let ridesThisSession = 0;

/** The loading screen, if needed, stands over the whole overlay. */
const LOADING_DEPTH = 2000;
const READY_POLL_MS = 60;

export class TourBus extends Phaser.Scene {
  private _fromId = '';
  private _bus!: Phaser.GameObjects.Container;
  private _pill: Phaser.GameObjects.GameObject[] = [];
  private _chests = new Map<number, Phaser.GameObjects.Image>();
  private _nextReady = false;

  constructor() {
    super(TOUR_BUS_SCENE);
  }

  init(data: Partial<TourBusData>): void {
    this._fromId = data.fromId ?? MAP_PLACES[0]?.id ?? '';
    this._nextReady = false;
    this._pill = [];
    this._chests = new Map();
  }

  create(): void {
    this.scene.bringToTop();
    const save = saveManager.load();
    const strip = busStrip(save, view.left, view.width, view.portrait);
    const roadY = view.centreY + STRIP.roadBelowCentre;
    bakeBusArt(this, strip.radius);
    this._drawGround(roadY);
    this._drawStrip(strip, roadY);
    const busY = roadY - strip.radius - BUS.height / 2 + BUS.overNode;
    this._bus = buildBus(this, save, strip.fromX, busY);
    if (strip.prizeX === null) this._showToGo(strip.toGo);
    this.cameras.main.setAlpha(0);
    void this._ride(strip, save);
  }

  /** The whole ride, start to finish. */
  private async _ride(strip: BusStrip, save: SaveData): Promise<void> {
    await this._fade(1, BUS_FADE_IN_MS);
    ridesThisSession += 1;
    if (busBreakDue(ridesThisSession)) await adManager.playCommercialBreak(AD_MUTE_HOOKS);
    if (strip.prizeX !== null) {
      await this._drive(strip.prizeX, BUS_TO_CHEST_MS);
      await this._openPrize(strip, save);
      this._showToGo(strip.toGo);
      this._startNext();
      await this._drive(strip.toX, BUS_FROM_CHEST_MS);
    } else {
      this._startNext();
      await this._drive(strip.toX, BUS_DRIVE_MS);
    }
    await this._waitForNext();
    // The player never stopped playing: Poki is told gameplay is on again as the overlay clears.
    if (nextPlaceId(this._fromId) !== null) {
      (this.scene.get(CONCERT_SCENE) as { begin?: () => void }).begin?.();
    }
    await this._fade(0, BUS_FADE_OUT_MS);
    this.scene.stop();
  }

  /** The next place's Concert starts under the overlay (the map after the last place). */
  private _startNext(): void {
    const next = nextPlaceId(this._fromId);
    const concert = this.scene.get(CONCERT_SCENE);
    const key = next === null ? 'MapScene' : CONCERT_SCENE;
    this.scene.get(key).events.once(Phaser.Scenes.Events.CREATE, () => {
      this._nextReady = true;
    });
    if (next === null) concert.scene.start('MapScene');
    else concert.scene.restart({ worldId: next });
    this.scene.bringToTop();
  }

  /** Resolves when the next scene has been built; the loading screen shows meanwhile. */
  private _waitForNext(): Promise<void> {
    if (this._nextReady) return Promise.resolve();
    const screen = new LoadingScreen(this, LOADING_DEPTH);
    const started = this.time.now;
    return new Promise((resolve) => {
      const poll = this.time.addEvent({
        delay: READY_POLL_MS,
        loop: true,
        callback: () => {
          if (!this._nextReady && this.time.now - started < BUS_WAIT_MAX_MS) return;
          poll.remove();
          screen.destroy();
          resolve();
        },
      });
    });
  }

  /** The bus has stopped at the chest: it bursts open, and its blaster (if any) is revealed. */
  private _openPrize(strip: BusStrip, save: SaveData): Promise<void> {
    const chest = this._chests.get(strip.nodes[0]?.step ?? -1);
    const haul = collectPrizes(save);
    if (!chest) {
      saveManager.save(haul.save);
      return this._wait(BUS_CHEST_MS / 2);
    }
    const fx = new ClimaxFx(this);
    const tick = (_time: number, delta: number): void => fx.update(delta);
    this.events.on(Phaser.Scenes.Events.UPDATE, tick);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.UPDATE, tick);
      fx.destroy();
    });
    return new Promise((resolve) =>
      openBusPrize({ scene: this, fx, chest, haul, onDone: resolve }),
    );
  }

  private _wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  private _fade(alpha: number, ms: number): Promise<void> {
    return new Promise((resolve) =>
      this.tweens.add({
        targets: this.cameras.main,
        alpha,
        duration: ms,
        onComplete: () => resolve(),
      }),
    );
  }

  private _drive(x: number, ms: number): Promise<void> {
    return new Promise((resolve) =>
      this.tweens.add({
        targets: this._bus,
        x,
        duration: ms,
        ease: 'Sine.InOut',
        onComplete: () => resolve(),
      }),
    );
  }

  /** A soft sky over grass. */
  private _drawGround(roadY: number): void {
    this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, BUS_SKY)
      .setOrigin(0)
      .setDepth(BUS_DEPTH.back);
    this.add
      .rectangle(COVER_LEFT, roadY - STRIP.radius, COVER_WIDTH, COVER_HEIGHT, BUS_GRASS)
      .setOrigin(0)
      .setDepth(BUS_DEPTH.back);
  }

  /** The dotted road, the places' round pictures and the chests. */
  private _drawStrip(strip: BusStrip, roadY: number): void {
    for (let x = view.left + STRIP.dotGap / 2; x < view.right; x += STRIP.dotGap) {
      addBaked(this, BUS_ART.dot).setPosition(x, roadY).setDepth(BUS_DEPTH.road);
    }
    for (const node of strip.nodes) {
      const key = roundThumbKey(this, node.placeId, strip.radius);
      const picture = this.add
        .image(node.x, roadY, key)
        .setScale(BAKED_SCALE)
        .setDepth(BUS_DEPTH.node);
      if (node.state === 'future') picture.setAlpha(STRIP.futureAlpha);
      if (node.state === 'current') {
        addBaked(this, `${BUS_ART.ringGold}-${strip.radius}`)
          .setPosition(node.x, roadY)
          .setDepth(BUS_DEPTH.badge);
      }
      if (node.state === 'done') {
        addBaked(this, BUS_ART.tick)
          .setPosition(node.x + strip.radius * 0.7, roadY - strip.radius * 0.7)
          .setDepth(BUS_DEPTH.badge);
      }
      if (node.chestX === null) continue;
      const chest = this.add
        .image(node.chestX, roadY + CHEST.drop + CHEST.height, chestKey(this, node.chestOpen))
        .setOrigin(0.5, 1)
        .setDepth(BUS_DEPTH.chest);
      chest.setScale(CHEST.height / chest.height);
      this._chests.set(node.step, chest);
    }
  }

  /** The "N more" pill at the top: a chest and the places still to free before the next big prize. */
  private _showToGo(toGo: number): void {
    for (const part of this._pill) part.destroy();
    this._pill = [];
    if (toGo <= 0) return;
    const x = view.centreX;
    const y = view.top + TO_GO_PILL.fromTop;
    const plate = addBaked(this, BUS_ART.pill).setPosition(x, y).setDepth(BUS_DEPTH.pill);
    const chest = this.add
      .image(x - TO_GO_PILL.width / 4, y, chestKey(this, false))
      .setDepth(BUS_DEPTH.pill);
    chest.setScale(TO_GO_PILL.chestHeight / chest.height);
    const count = this.add
      .text(
        x + TO_GO_PILL.width / 5,
        y,
        String(toGo),
        textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(BUS_DEPTH.pill);
    this._pill = [plate, chest, count];
    this.tweens.add({
      targets: chest,
      scale: { from: chest.scaleX * TO_GO_PILL.pop, to: chest.scaleX },
      duration: 260,
      ease: EASE.bouncy,
    });
  }
}
