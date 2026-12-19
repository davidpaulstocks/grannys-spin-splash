/**
 * The next place, started under the ride (kept out of `TourBus`): its Concert is restarted as the
 * ride opens, built hidden beneath the overlay with the chest's blaster already in Granny's hands,
 * its band humming from the first frame, and its first seats play as the last leg of the road
 * begins, so the player never meets silence or a blank screen. After the last place the map
 * starts instead, at the end of the ride.
 */

import Phaser from 'phaser';

import { LoadingScreen } from '../../../ui/LoadingScreen';
import { BUS_WAIT_MAX_MS } from '../bus.data';
import { concertBuilds } from '../concertLoad';
import { CONCERT_SCENE } from '../concertRouting';
import { nextPlaceId } from '../concertRules';
import { skipNextPlaceCard } from '../playCarry';
import { MAP_DEPTH } from './busMap.data';

const READY_POLL_MS = 60;
/** The loading screen only shows if the next place is still not ready after this long. */
const LOADING_AFTER_MS = 250;

/** Which scene the road ends in, and how it is started and waited for. */
export class NextPlace {
  private _ready = false;
  private _started = false;
  private readonly _nextId: string | null;

  constructor(
    private readonly _scene: Phaser.Scene,
    fromId: string,
  ) {
    this._nextId = nextPlaceId(fromId);
  }

  /** There is a next place (the Concert goes on); false after the last place (the map follows). */
  get isPlace(): boolean {
    return this._nextId !== null;
  }

  /** The id of the next place, or null after the last one. */
  get nextId(): string | null {
    return this._nextId;
  }

  /** True once the next place has been built. */
  get ready(): boolean {
    return this._ready;
  }

  /** Starts it (once), hidden under the overlay. */
  start(): void {
    if (this._started) return;
    this._started = true;
    const manager = this._scene.scene;
    const concert = manager.get(CONCERT_SCENE);
    if (this._nextId === null) {
      manager.get('MapScene').events.once(Phaser.Scenes.Events.CREATE, () => (this._ready = true));
      concert.sys.setVisible(true);
      concert.scene.start('MapScene');
    } else {
      const builtBefore = concertBuilds();
      skipNextPlaceCard();
      concert.events.once(Phaser.Scenes.Events.CREATE, () => {
        concert.sys.setVisible(false);
        const poll = this._scene.time.addEvent({
          delay: READY_POLL_MS,
          loop: true,
          callback: () => {
            if (concertBuilds() <= builtBefore) return;
            this._ready = true;
            poll.remove();
          },
        });
      });
      concert.scene.restart({ worldId: this._nextId });
    }
    manager.bringToTop();
  }

  /** The overlay is about to clear: the next place is drawn. */
  show(): void {
    this._scene.scene.get(CONCERT_SCENE).sys.setVisible(true);
  }

  /** Resolves when the next place has been built; the loading screen shows if that takes a moment. */
  wait(): Promise<void> {
    const started = this._scene.time.now;
    let screen: LoadingScreen | null = null;
    return new Promise((resolve) => {
      const poll = this._scene.time.addEvent({
        delay: READY_POLL_MS,
        loop: true,
        callback: () => {
          const waited = this._scene.time.now - started;
          if (this._ready || waited >= BUS_WAIT_MAX_MS) {
            poll.remove();
            screen?.destroy();
            resolve();
          } else if (!screen && waited >= LOADING_AFTER_MS) {
            screen = new LoadingScreen(this._scene, MAP_DEPTH.loading);
          }
        },
      });
    });
  }
}
