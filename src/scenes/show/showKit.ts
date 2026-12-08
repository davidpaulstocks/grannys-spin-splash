/**
 * Everything the Show is made of, built once per scene run: the band on the wall, Granny and her
 * blaster, the water and what it hits, aim and tap-to-blast, the colour returning to the picture,
 * the HUD and the pay clock, and the light and music reactions. These are the same pieces a gig
 * composes; the scene wires them to the show's rules.
 */

import type Phaser from 'phaser';

import {
  GAME_HEIGHT,
  GAME_WIDTH,
  GRANNY_Y_FROM_BOTTOM,
  LOW_POWER,
  WATER_PARTICLE_MAX_POOL,
} from '../../config';
import { FRENZY_DURATION_MS } from '../../config';
import { Granny } from '../../entities/granny/Granny';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import { Gun } from '../../entities/gun/Gun';
import type { GunDef } from '../../entities/gun/gun.types';
import { WaterCannon } from '../../entities/waterParticle/WaterCannon';
import { WaterJet } from '../../entities/waterParticle/WaterJet';
import { WaterParticle } from '../../entities/waterParticle/WaterParticle';
import { GIGS_PER_VENUE, gigFor } from '../../entities/world/gigs.data';
import type { WorldDef } from '../../entities/world/world.types';
import { FrenzyMeter } from '../../systems/FrenzyMeter';
import { InputManager } from '../../systems/InputManager';
import { createPauseButton } from '../../ui/PauseButton';
import { fromBottom } from '../../utils/view';
import { FireControl } from '../game/FireControl';
import { FrenzyController } from '../game/FrenzyController';
import { LevelUpFlair } from '../game/LevelUpFlair';
import { lightShowFor, NO_LIGHT_SHOW, type LightShow } from '../game/LightShow';
import { MusicReactions } from '../game/MusicReactions';
import { TapBlast } from '../game/TapBlast';
import { WaterCollisions } from '../game/WaterCollisions';
import { ColourBloom } from './ColourBloom';
import { GestureHints, TEACH_UNTIL_RESTORED } from './GestureHints';
import { ShowDrylings } from './ShowDrylings';
import { ShowFx } from './ShowFx';
import { ShowLeader } from './ShowLeader';
import { ShowGestures } from './ShowGestures';
import { ShowHud } from './ShowHud';
import { ShowRings } from './ShowRings';
import { StrikeFx } from './StrikeFx';
import { TapHint } from './TapHint';
import type { Spinner } from '../../entities/spinner/Spinner';
import { DrylingHint } from './DrylingHint';
import { ShowMenace } from './menace/ShowMenace';
import { ProgressWatch, gestureHintDue } from './hintRules';
import { ShowVisitors } from './ShowVisitors';
import { isFreed, restoredCount } from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import { showLayout } from './showLayout';
import { CELEBRATION_FRENZY_MS, FINALE_FRENZY_MS, fullBand, visitorScale } from './showRules';
import { ShowPay } from './ShowPay';
import { ShowWall } from './ShowWall';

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
}

/** Builds the show's parts, the first act already on the wall. */
export function buildShowKit(c: ShowKitConfig): ShowKit {
  const { scene, world, talents, gun } = c;
  const wall = new ShowWall(scene, world, talents);
  wall.layOut(c.firstAct, 0);
  const granny = new Granny(
    scene,
    GAME_WIDTH / 2,
    fromBottom(GAME_HEIGHT - GRANNY_Y_FROM_BOTTOM),
    c.grannyId,
  );
  const gunSprite = new Gun(scene, gun.id, gun.handScale);
  const input = new InputManager(scene);
  const pool = scene.add.group({
    classType: WaterParticle,
    maxSize: WATER_PARTICLE_MAX_POOL,
    runChildUpdate: true,
  });
  const cannon = new WaterCannon(scene, gun, pool);
  const jet = new WaterJet(scene, pool);
  jet.drawBehind(gunSprite);
  const bloom = ColourBloom.create(scene, world.id, () => wall.spinners);
  const hud = new ShowHud(scene, showLayout());
  const pay = new ShowPay({
    scene,
    gun,
    spinners: () => wall.spinners,
    frenzyActive: () => frenzy.active,
    coinPoint: () => showLayout().coinPoint,
  });
  // The finale's Splash Frenzy is eight seconds (twelve in the Grand Finale), not the gig's five.
  const frenzy = new FrenzyController(
    scene,
    () => wall.spinners,
    () => pay.jackpotStarted(),
    () => ({
      ...talents,
      frenzyLength:
        talents.frenzyLength *
        ((c.celebration ? CELEBRATION_FRENZY_MS : FINALE_FRENZY_MS) / FRENZY_DURATION_MS),
    }),
  );
  const menace = new ShowMenace({
    scene,
    pay,
    spinners: () => wall.spinners,
    third: visitorScale(fullBand(world), gun.coinBoost),
    counter: () => hud.coinText,
  });
  const visitors = new ShowVisitors({
    scene,
    world,
    gun,
    talents,
    pay,
    spinners: () => wall.spinners,
    frenzyActive: () => frenzy.active,
    act: c.act,
    firstShow: c.firstShow,
    menace,
  });
  const fx = new ShowFx({ scene, spinners: () => wall.spinners, bloom: () => bloom });
  const drylings = new ShowDrylings({
    scene,
    world,
    gun,
    pay,
    fx,
    spinners: () => wall.spinners,
    firstShow: c.firstShow,
    menace,
  });
  const strikes = new StrikeFx(scene);
  const gestures = new ShowGestures({
    scene,
    world,
    spinners: () => wall.spinners,
    hand: () => (input.hasAimed() ? fire.hand : null),
    pay,
    act: c.act,
    strike: (spinner) => tapBlast.landOn(spinner),
    fx: strikes,
  });
  const collisions = new WaterCollisions({
    scene,
    pool,
    visitors: {
      tryBlock: (particle) => drylings.tryBlock(particle) || visitors.tryBlock(particle),
    },
    fillScale: (spinner) => gestures.fillScale(spinner),
    spinners: wall.spinners,
    activeSpinners: () => wall.spinners,
    gun,
    frenzy,
    talents,
  });
  const tapBlast = new TapBlast({
    scene,
    input,
    spinners: () => wall.spinners,
    seatOf: (spinner) => wall.spinners.indexOf(spinner),
    gun: () => gun,
    live: c.playing,
    blastScale: (spinner, time) => gestures.blastScale(spinner, time),
    takeTap: (point) => drylings.tapAt(point),
    onHit: (spinner, time) => {
      if (frenzy.active) pay.frenzyTap(spinner);
      gestures.onBlast(spinner, time);
    },
  });
  input.on('blast', () => tapBlast.blast());
  // A new touch lands somewhere new: the aim's path is not carried over to it.
  input.on('press', () => input.isTouchAim() && gestures.reset());
  // A real tap (a press and release in place, or a click) counts toward teaching tapping.
  input.on('tap', () => gestures.registerTap(fire.hand));
  const fire = new FireControl({
    scene,
    input,
    granny,
    gunSprite,
    cannon,
    jet,
    gun,
    activeSpinners: () => wall.spinners,
    visitorPoints: () => [...visitors.aimPoints, ...drylings.aimPoints],
  });
  createPauseButton(scene, input, c.onPause);
  const progress = new ProgressWatch<Spinner>();
  return {
    wall,
    granny,
    gunSprite,
    input,
    pool,
    cannon,
    jet,
    fire,
    collisions,
    bloom,
    hud,
    pay,
    music: new MusicReactions(scene, world, gigFor(world, GIGS_PER_VENUE - 1)),
    lights: LOW_POWER ? NO_LIGHT_SHOW : lightShowFor(scene, world.id, () => wall.spinners, granny),
    flair: new LevelUpFlair(scene, world),
    frenzy,
    meter: new FrenzyMeter(),
    gestures,
    tapBlast,
    visitors,
    drylings,
    strikes,
    tapHint: new TapHint({
      scene,
      teaching: gestures.teaching,
      fx: strikes,
      nearestTap: (hand, margin) => gestures.nearestTap(hand, margin),
      spinners: () => wall.spinners,
    }),
    rings: new ShowRings({
      scene,
      spinners: () => wall.spinners,
      gestureOf: (spinner) => gestures.gestureOf(spinner),
    }),
    fx,
    leader: ShowLeader.create(scene, world.id, isFreed(saveManager.load(), world.id)),
    hints: new GestureHints({
      scene,
      spinners: () => wall.spinners,
      gestureOf: (spinner) => gestures.gestureOf(spinner),
      isDone: (gesture) => gestures.isDone(gesture),
      enabled: restoredCount(saveManager.load()) < TEACH_UNTIL_RESTORED,
      due: () =>
        gestureHintDue({
          idleMs: progress.idleMs,
          firstShow: c.firstShow,
          risen: progress.risen,
        }),
    }),
    progress,
    drylingHint: new DrylingHint(scene),
    menace,
  };
}
