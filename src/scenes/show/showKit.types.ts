/** The shapes of what the Show is built from and what it is made of (split from showKit.ts to keep files short). */

import type Phaser from 'phaser';

import type { Granny } from '../../entities/granny/Granny';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { Gun } from '../../entities/gun/Gun';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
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
import type { ColourBloom } from './ColourBloom';
import type { DrylingHint } from './DrylingHint';
import type { GestureHints } from './GestureHints';
import type { ProgressWatch } from './hintRules';
import type { ShowMenace } from './menace/ShowMenace';
import type { ShowDrylings } from './ShowDrylings';
import type { ShowFx } from './ShowFx';
import type { ShowGestures } from './ShowGestures';
import type { ShowHud } from './ShowHud';
import type { ShowLeader } from './ShowLeader';
import type { ShowPay } from './ShowPay';
import type { ShowRings } from './ShowRings';
import type { ShowVisitors } from './ShowVisitors';
import type { ShowWall } from './ShowWall';
import type { StrikeFx } from './StrikeFx';
import type { TapHint } from './TapHint';
import type { ShowHelpers } from './helpers/ShowHelpers';
import type { DepthShadows } from './skill/DepthShadows';
import type { FireHint } from './pressure/FireHint';
import type { AimLine } from './pressure/AimLine';
import type { FireButton } from './pressure/FireButton';
import type { Pressure } from './pressure/Pressure';
import type { ShowJuice } from './juice/ShowJuice';

/** What building the show needs to know. */
export interface ShowKitConfig {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly grannyId: string;
  readonly talents: GrannyTalents;
  readonly gun: GunDef;
  /** The musicians on stage in the first act. */
  readonly firstAct: number;
  /** True while the water is live and blasts count. */
  readonly playing: () => boolean;
  readonly onPause: () => void;
  /** The act being played, 0-based. */
  readonly act: () => number;
  /** A player's first show: only treats visit. */
  readonly firstShow: boolean;
  /** The Grand Finale: Splash Frenzy lasts longer. */
  readonly celebration?: boolean;
}

/** The show's parts. */
export interface ShowKit {
  readonly wall: ShowWall;
  readonly granny: Granny;
  readonly gunSprite: Gun;
  readonly input: InputManager;
  readonly pool: Phaser.GameObjects.Group;
  readonly cannon: WaterCannon;
  readonly jet: WaterJet;
  readonly fire: FireControl;
  readonly collisions: WaterCollisions;
  readonly bloom: ColourBloom | null;
  readonly hud: ShowHud;
  readonly pay: ShowPay;
  readonly scene: Phaser.Scene;
  readonly music: MusicReactions;
  readonly lights: Pick<LightShow, 'update' | 'hintMissing' | 'fullPop' | 'rest'>;
  readonly flair: LevelUpFlair;
  readonly frenzy: FrenzyController;
  readonly meter: FrenzyMeter;
  readonly gestures: ShowGestures;
  readonly tapBlast: TapBlast;
  readonly rings: ShowRings;
  readonly fx: ShowFx;
  readonly visitors: ShowVisitors;
  readonly drylings: ShowDrylings;
  readonly hints: GestureHints;
  /** How long no instrument has risen: when a hint hand is due. */
  readonly progress: ProgressWatch<Spinner>;
  readonly drylingHint: DrylingHint;
  /** The red-flag treatment of whatever harms the band. */
  readonly menace: ShowMenace;
  readonly tapHint: TapHint;
  readonly strikes: StrikeFx;
  /** The place's bandleader beside the stage (null when its picture is not loaded). */
  readonly leader: ShowLeader | null;
  /** Pressure, the FIRE button, the aim line and the hit chain (report D1 and D3). */
  readonly pressure: Pressure;
  readonly fireButton: FireButton | null;
  readonly aimLine: AimLine;
  /** The painted hand that shows the FIRE button in a first show. */
  readonly fireHint: FireHint;
  /** Ground shadows and the lead markers of moving instruments. */
  readonly shadows: DepthShadows;
  /** How far free shots droop at idle strength, as a share of their distance (skill/skillRules.ts). */
  readonly dip: number;
  /** The rescued bandleaders, throwing water at the quietest instrument (report A). */
  readonly helpers: ShowHelpers;
  readonly juice: ShowJuice;
}
