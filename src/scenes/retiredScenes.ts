/** The scenes of the retired games, in one module so that a Carnival launch never loads them (WP4). */

import type Phaser from 'phaser';

import { ConcertScene } from './ConcertScene';
import { GameScene } from './GameScene';
import { GranniesScene } from './GranniesScene';
import { HomeScene } from './HomeScene';
import { HUDScene } from './HUDScene';
import { ListenScene } from './ListenScene';
import { MapScene } from './MapScene';
import { RestoreScene } from './RestoreScene';
import { ResultsScene } from './ResultsScene';
import { ShopScene } from './ShopScene';
import { ShowScene } from './ShowScene';
import { TourScene } from './TourScene';
import { TourBus } from './concert/TourBus';
import { LiveHandover } from './concert/live/LiveHandover';

/** Scene classes in the order they were registered when they were all in the main script. */
export const RETIRED_SCENES: (new () => Phaser.Scene)[] = [
  HomeScene,
  TourScene,
  ShopScene,
  GranniesScene,
  GameScene,
  ShowScene,
  ConcertScene,
  RestoreScene,
  TourBus,
  LiveHandover,
  MapScene,
  ListenScene,
  HUDScene,
  ResultsScene,
];
