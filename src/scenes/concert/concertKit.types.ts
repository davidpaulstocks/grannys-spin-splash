/** The shapes of what the Concert is built from and what it is made of. */

import type Phaser from 'phaser';

import type { Granny } from '../../entities/granny/Granny';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { Gun } from '../../entities/gun/Gun';
import type { GunDef } from '../../entities/gun/gun.types';
import type { WaterCannon } from '../../entities/waterParticle/WaterCannon';
import type { WaterJet } from '../../entities/waterParticle/WaterJet';
import type { WorldDef } from '../../entities/world/world.types';
import type { FrenzyMeter } from '../../systems/FrenzyMeter';
import type { InputManager } from '../../systems/InputManager';
import type { FireControl } from '../game/FireControl';
import type { FrenzyController } from '../game/FrenzyController';
import type { LevelUpFlair } from '../game/LevelUpFlair';
import type { LightShow } from '../game/LightShow';
import type { MusicReactions } from '../game/MusicReactions';
import type { TapBlast } from '../game/TapBlast';
import type { WaterCollisions } from '../game/WaterCollisions';
import type { EnemyPort } from './enemy/EnemyPort';
import type { GuestPort } from './guests/GuestPort';
import type { FlyerPort } from './motion/wave/FlyerPort';
import type { GhostPort } from './wallBuy/GhostPort';
import type { ColourBloom } from '../show/ColourBloom';
import type { ShowHelpers } from '../show/helpers/ShowHelpers';
import type { ShowJuice } from '../show/juice/ShowJuice';
import type { ShowMenace } from '../show/menace/ShowMenace';
import type { ShowDrylings } from '../show/ShowDrylings';
import type { ShowFx } from '../show/ShowFx';
import type { ShowLeader } from '../show/ShowLeader';
import type { ShowPay } from '../show/ShowPay';
import type { ShowVisitors } from '../show/ShowVisitors';
import type { ShowWall } from '../show/ShowWall';

/** What building the Concert needs to know. */
export interface ConcertKitConfig {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly grannyId: string;
  readonly talents: GrannyTalents;
  /** The blaster in hand, its coin boost already scaled for the place. */
  readonly gun: GunDef;
  /** The musicians on stage as the place opens, and the seats it has in all. */
  readonly seats: number;
  readonly totalSeats: number;
  /** Padlocks broken so far in this place, read live. */
  readonly padlocks: () => number;
  /** True when the place's bandleader is already free. */
  readonly complete: boolean;
  /** A player's first-ever launch: only treats visit. */
  readonly firstEver: boolean;
  readonly onPause: () => void;
}

/** The Concert's parts. */
export interface ConcertKit {
  readonly scene: Phaser.Scene;
  readonly wall: ShowWall;
  readonly granny: Granny;
  readonly gunSprite: Gun;
  readonly input: InputManager;
  readonly pool: Phaser.GameObjects.Group;
  readonly cannon: WaterCannon;
  readonly jet: WaterJet;
  readonly fire: FireControl;
  readonly collisions: WaterCollisions;
  /** Where water, presses and the aim meet a guest star (scenes/concert/guests). */
  readonly guests: GuestPort;
  /** Where water, presses and the aim meet a dirt splat or bloomers on the wall. */
  readonly enemies: EnemyPort;
  /** Where water, presses and the aim meet the musicians thrown across the wall (scenes/concert/motion/wave). */
  readonly flyers: FlyerPort;
  /** Where water, presses and the aim meet the ghost seat (scenes/concert/wallBuy). */
  readonly ghost: GhostPort;
  /** Where water, presses and the aim meet the blaster crate. */
  readonly crate: GhostPort;
  /** The golden gramophone's target port: water and presses that reach it pop it. */
  readonly gramophone: GhostPort;
  /** The paint droplet's target port: a shot or press that reaches it cycles the water's paint. */
  readonly paint: GhostPort;
  readonly bloom: ColourBloom | null;
  readonly pay: ShowPay;
  readonly music: MusicReactions;
  readonly lights: Pick<LightShow, 'update' | 'hintMissing' | 'fullPop' | 'rest'>;
  readonly flair: LevelUpFlair;
  readonly frenzy: FrenzyController;
  readonly meter: FrenzyMeter;
  readonly tapBlast: TapBlast;
  readonly visitors: ShowVisitors;
  readonly drylings: ShowDrylings;
  readonly menace: ShowMenace;
  readonly fx: ShowFx;
  /** The place's bandleader in its cage beside the stage (null when its picture is not loaded). */
  readonly leader: ShowLeader | null;
  readonly helpers: ShowHelpers;
  readonly juice: ShowJuice;
  /** The bank's number at the top (a plain readout until the Concert's HUD, B10, replaces it). */
  readonly counter: Phaser.GameObjects.Text;
}
