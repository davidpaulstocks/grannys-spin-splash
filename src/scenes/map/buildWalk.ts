/**
 * Builds what walking Granny about the map needs: Granny herself, the camera that follows her, the
 * input that moves her, the coins to find and the arrow at the screen's edge. The scene gives it
 * the few things only the scene knows (what a tap means, where the map is on the screen) and gets
 * the pieces back in one bundle that it updates each frame and takes down at shutdown.
 */

import type Phaser from 'phaser';

import type { SaveData } from '../../types/save';
import type { BuiltMap } from './buildMap';
import { MapArrow } from './MapArrow';
import { MapCamera } from './MapCamera';
import { MapCoins } from './MapCoins';
import { MapInput } from './MapInput';
import type { MapLayout } from './mapLayout';
import type { MapModel } from './mapModel';
import type { Point } from './mapRules';
import { MapParade } from './MapParade';
import { MapWalker } from './MapWalker';
import { type Bounds } from './walkRules';
import { coinAnchors, MAP_COINS_PER_PLACE, passedIds } from './mapCoinRules';
import { coinSpots, type CoinSpot } from './walkExtras';

/** Map coins are switched off; the code stays in case they come back with a clear reason. */
const MAP_COINS_ON = false;

export interface WalkRig {
  readonly walker: MapWalker;
  readonly camera: MapCamera;
  readonly input: MapInput;
  readonly coins: MapCoins;
  readonly arrow: MapArrow;
  readonly parade: MapParade;
  destroy(): void;
}

export interface WalkRigConfig {
  readonly model: MapModel;
  readonly layout: MapLayout;
  readonly built: BuiltMap;
  readonly save: SaveData;
  /** Where Granny starts, and the bounds she may walk in. */
  readonly start: Point;
  readonly bounds: Bounds;
  readonly windowLength: number;
  readonly onScroll: (offset: number) => void;
  readonly toMap: (worldX: number, worldY: number) => Point;
  readonly toScreen: (map: Point) => Point;
  readonly enabled: () => boolean;
  readonly onTap: (map: Point) => void;
  readonly onHold: (map: Point | null) => void;
  readonly onTouch: () => void;
  readonly onCollect: (spot: CoinSpot) => void;
  readonly onArrive: () => void;
  /** The places whose bandleaders are rescued (not counting one about to hop out), in journey order. */
  readonly rescued: readonly string[];
}

/** The coins are kept this far above the controls' band on the wide map, where it is a fixed part of the map's height. */
const COIN_BAND_MARGIN = 40;

/** Makes the walking pieces. */
export function buildWalk(scene: Phaser.Scene, c: WalkRigConfig): WalkRig {
  const walker = new MapWalker(scene, c.built.container, c.save.selectedGrannyId, c.start);
  walker.setBounds(c.bounds);
  const camera = new MapCamera(c.model, c.windowLength, c.layout.pad, c.onScroll);
  camera.snapTo(c.start);
  const input = new MapInput(scene, {
    toMap: c.toMap,
    enabled: c.enabled,
    onTap: c.onTap,
    onHold: c.onHold,
    onKeys: (dir) => walker.setKeys(dir),
    onTouch: c.onTouch,
  });
  const band = c.model.wide ? c.toMap(0, c.layout.fade.y).y - COIN_BAND_MARGIN : null;
  // Coins lie only by the last places passed: none in the pencil-sketch world ahead, none before a place is passed.
  const set = c.save.mapCoins;
  // No scattered coins on the map (owner, 2026-12-14: "pointless... unclear why they're there").
  const anchors = MAP_COINS_ON && set.count > 0 ? coinAnchors(passedIds(c.save)) : [];
  const spots = coinSpots(
    c.model.places,
    anchors,
    MAP_COINS_PER_PLACE,
    set.serial,
    set.value,
    set.taken,
    c.bounds,
    band,
  );
  const coins = new MapCoins(scene, c.built.container, spots, {
    toScreen: c.toScreen,
    pill: c.layout.coins,
    onCollect: c.onCollect,
    onArrive: c.onArrive,
  });
  const arrow = new MapArrow(scene);
  // They stand in a line behind her: down the tall map, to the left on the wide one.
  const behind = c.model.wide ? { x: -1, y: 0 } : { x: 0, y: 1 };
  const parade = new MapParade(
    scene,
    c.built.container,
    walker.display,
    c.start,
    behind,
    c.rescued,
  );
  return {
    walker,
    camera,
    input,
    coins,
    arrow,
    parade,
    destroy: () => {
      parade.destroy();
      input.destroy();
      walker.destroy();
      coins.destroy();
      arrow.destroy();
    },
  };
}
