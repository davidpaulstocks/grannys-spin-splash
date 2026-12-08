/**
 * The advance after a show: the player sees themselves move on, the same way every time and
 * quickly. For a place restored for the first time (about four seconds): the colour spreads from it
 * with a ring, the road to the next place lights dot by dot, the next place unlocks with a pop, the
 * camera glides ahead to look at the world beyond (its peek opens for a moment), then glides back
 * and Granny walks along the road to the new place, the mist rolling back ahead of her. For a place
 * played again (about one and a half seconds): the stars land in its pill, then she walks on to the
 * next place to play. Touching the screen skips the look ahead. The scene hands over what it has;
 * this plays the beats and says when it is done.
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { placeAfter, placeStars } from '../../systems/Journey';
import type { SaveData } from '../../types/save';
import type { MapCamera } from './MapCamera';
import type { MapColour } from './MapColour';
import type { MapMist } from './MapMist';
import { along, type MapModel, type MapPoint } from './mapModel';
import type { MapPeek } from './MapPeek';
import type { MapParade } from './MapParade';
import type { MapPlace } from './MapPlace';
import { roadPoint } from './mapRules';
import type { MapRoad } from './MapRoad';
import type { MapWalker } from './MapWalker';
import { mistLine, standSpot } from './walkRules';

/** The beats, ms: the colour spreads, the road lights, the camera glides ahead, the peek stays open, the stars land, and the pause after. */
const GROW_MS = 900;
const LIGHT_MS = 500;
const GLIDE_MS = 350;
const PEEK_AHEAD_MS = 1200;
const STARS_LAND_MS = 500;
const STARS_HOLD_MS = 700;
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
  readonly mist: MapMist;
  readonly walker: MapWalker;
  readonly camera: MapCamera;
  readonly peek: MapPeek;
  readonly places: ReadonlyMap<string, MapPlace>;
  /** The place just restored for the first time and the one it opened (null at the end of the journey). */
  readonly restoredId: string | null;
  readonly openedId: string | null;
  /** A place played again and the stars that show added to it (when nothing was restored). */
  readonly playedId: string | null;
  readonly newStars: number;
  /** True once the player has touched the screen. */
  readonly touched: () => boolean;
  /** The mist over the locked places has changed (one has opened). */
  readonly refreshFog: () => void;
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
      const next = d.model.places.find((p) => p.id === d.openedId);
      const onward = (): void => {
        if (!here || !next || !d.openedId) d.onDone();
        else openRoad(d, here, next, d.openedId);
      };
      // The place's bandleader hops out and takes its spot behind Granny before she walks on.
      if (!here) onward();
      else {
        d.parade.hopOut(restoredId, { x: here.x, y: here.y }, d.walker.position, () => {
          d.onBand(count, restoredId);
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
      opened?.setLook('open', 0);
      opened?.pop();
      d.refreshFog();
      lookAhead(d, openedId, () => walkOn(d, here, next, openedId));
    },
  });
}

/** The camera glides ahead to the world beyond the one just unlocked and its peek opens; skipped on a touch. */
function lookAhead(d: MapAdvanceDeps, openedId: string, then: () => void): void {
  const beyondId = placeAfter(openedId);
  const beyond = beyondId ? d.model.places.find((p) => p.id === beyondId) : null;
  if (!beyondId || !beyond || d.touched()) {
    then();
    return;
  }
  d.camera.glideTo(d.camera.centreOn(beyond));
  d.scene.time.delayedCall(GLIDE_MS, () => {
    d.peek.open(beyondId, beyond, PEEK_AHEAD_MS);
    wait(d, PEEK_AHEAD_MS, () => {
      d.peek.close();
      d.camera.glideTo(null);
      then();
    });
  });
}

/** Granny walks the road to the new place, the mist line moving on ahead of her. */
function walkOn(d: MapAdvanceDeps, here: MapPoint, next: MapPoint, openedId: string): void {
  d.mist.setLine(mistLine(d.model, along(d.model, next)), true);
  const path = Array.from({ length: PATH_STEPS }, (_, i) =>
    roadPoint(here, next, (i + 1) / (PATH_STEPS + 1)),
  );
  d.walker.followPath([...path, standSpot(d.model, next)], () => {
    d.onOpened(openedId);
    d.onDone();
  });
}
