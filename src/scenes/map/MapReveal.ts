/**
 * The advance after a show: the player sees themselves move on, the same way every time and
 * quickly. For a place restored for the first time (about four seconds): the colour spreads from it
 * with a ring, the road to the next place lights dot by dot, the next place wakes with a pop (its
 * padlock gone, the gold ring on) and Granny walks along the road to it. For a place played again
 * (about one and a half seconds): the stars land in its pill, then she walks on to the next place to
 * play. Touching the screen skips the waits. The scene hands over what it has; this plays the beats
 * and says when it is done.
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { MAX_SHOW_STARS, isFreed, placeStars } from '../../systems/Journey';
import type { SaveData } from '../../types/save';
import type { MapColour } from './MapColour';
import type { MapModel, MapPoint } from './mapModel';
import type { MapParade } from './MapParade';
import type { MapPlace } from './MapPlace';
import { roadPoint } from './mapRules';
import type { MapRoad } from './MapRoad';
import type { MapWalker } from './MapWalker';
import { standSpot } from './walkRules';

/** The beats, ms: the colour spreads, the road lights, the stars land, and the pause after. */
const GROW_MS = 700;
const LIGHT_MS = 500;
const STARS_LAND_MS = 500;
const STARS_HOLD_MS = 400;
/** Granny follows the road through this many points between the two places. */
const PATH_STEPS = 8;
/** The touch check while waiting, ms. */
const TOUCH_POLL_MS = 40;

export interface MapAdvanceDeps {
  readonly scene: Phaser.Scene;
  readonly model: MapModel;
  readonly save: SaveData;
  readonly colour: MapColour | null;
  readonly road: MapRoad;
  readonly walker: MapWalker;
  readonly places: ReadonlyMap<string, MapPlace>;
  /** The place just restored for the first time and the one it opened (null at the end of the journey). */
  readonly restoredId: string | null;
  readonly openedId: string | null;
  /** A place played again and the stars that show added to it (when nothing was restored). */
  readonly playedId: string | null;
  readonly newStars: number;
  /** True once the player has touched the screen. */
  readonly touched: () => boolean;
  readonly parade: MapParade;
  /** The band counter in the HUD: how many are rescued and the newest, once the bandleader has joined. */
  readonly onBand: (count: number, newest: string) => void;
  /** The restored count in the HUD, once the colour has spread. */
  readonly onCounted: (restored: number) => void;
  /** The next place is now this one (Granny has reached it). */
  readonly onOpened: (id: string) => void;
  readonly onDone: () => void;
}

/** Plays the advance for whichever kind of show just ended. */
export function playAdvance(d: MapAdvanceDeps): void {
  if (d.restoredId) restore(d, d.restoredId);
  else if (d.playedId) replay(d, d.playedId);
  else d.onDone();
}

/** Waits `ms`, or less if the player touches the screen, then `then`. */
function wait(d: MapAdvanceDeps, ms: number, then: () => void): void {
  let left = ms;
  const timer = d.scene.time.addEvent({
    delay: TOUCH_POLL_MS,
    loop: true,
    callback: () => {
      left -= TOUCH_POLL_MS;
      if (left > 0 && !d.touched()) return;
      timer.remove();
      then();
    },
  });
}

/** A place played again: the stars land in its pill, then she walks on to the next place to play. */
function replay(d: MapAdvanceDeps, id: string): void {
  const place = d.places.get(id);
  const stars = placeStars(d.save, id);
  place?.setLook('done', Math.max(0, stars - d.newStars));
  d.scene.time.delayedCall(STARS_LAND_MS, () => {
    place?.setLook('done', stars);
    place?.pop();
    if (stars >= MAX_SHOW_STARS && d.newStars > 0) {
      d.onBand(MAP_PLACES.filter((p) => isFreed(d.save, p.id)).length, id);
    }
    wait(d, STARS_HOLD_MS, () => d.onDone());
  });
}

/** A place restored for the first time: colour, road, unlock, a look ahead, a walk. */
function restore(d: MapAdvanceDeps, restoredId: string): void {
  const { scene, save, colour } = d;
  const stars = placeStars(save, restoredId);
  const here = d.model.places.find((p) => p.id === restoredId);
  const place = d.places.get(restoredId);
  place?.setLook('done', stars);
  place?.pop();
  colour?.setRestored(
    MAP_PLACES.filter((p) => p.id === restoredId || placeStars(save, p.id) > 0).map((p) => ({
      id: p.id,
      stars: p.id === restoredId ? stars : placeStars(save, p.id),
    })),
  );
  colour?.setGrow(restoredId, 0);
  const grow = { v: 0 };
  scene.tweens.add({
    targets: grow,
    v: 1,
    duration: GROW_MS,
    ease: 'Sine.Out',
    onUpdate: () => {
      colour?.setGrow(restoredId, grow.v);
      colour?.setRing(restoredId, grow.v);
    },
    onComplete: () => {
      colour?.setRing(null);
      const count = MAP_PLACES.filter((p) => placeStars(save, p.id) > 0).length;
      d.onCounted(count);
      const freed = stars >= MAX_SHOW_STARS;
      const next = d.model.places.find((p) => p.id === d.openedId);
      const onward = (): void => {
        if (!here || !next || !d.openedId) d.onDone();
        else openRoad(d, here, next, d.openedId);
      };
      // The place's bandleader hops out and takes its spot behind Granny before she walks on.
      if (!here || !freed) onward();
      else {
        d.parade.hopOut(restoredId, { x: here.x, y: here.y }, d.walker.position, () => {
          d.onBand(MAP_PLACES.filter((p) => isFreed(save, p.id)).length, restoredId);
          onward();
        });
      }
    },
  });
}

/** Lights the road, unlocks the next place, looks ahead, then walks Granny there. */
function openRoad(d: MapAdvanceDeps, here: MapPoint, next: MapPoint, openedId: string): void {
  d.road.show(here, next, 0);
  const light = { v: 0 };
  d.scene.tweens.add({
    targets: light,
    v: 1,
    duration: LIGHT_MS,
    onUpdate: () => d.road.light(light.v),
    onComplete: () => {
      const opened = d.places.get(openedId);
      opened?.setLook('next', 0);
      opened?.pop();
      walkOn(d, here, next, openedId);
    },
  });
}

/** Granny walks the road to the new place. */
function walkOn(d: MapAdvanceDeps, here: MapPoint, next: MapPoint, openedId: string): void {
  const path = Array.from({ length: PATH_STEPS }, (_, i) =>
    roadPoint(here, next, (i + 1) / (PATH_STEPS + 1)),
  );
  d.walker.followPath([...path, standSpot(d.model, next)], () => {
    d.onOpened(openedId);
    d.onDone();
  });
}
