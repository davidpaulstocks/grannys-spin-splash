/**
 * Everything the Show is made of, built once per scene run: the band, Granny and her blaster, the
 * water and what it hits, aim and tap-to-blast, the returning colour, the HUD and pay clock, and
 * the light and music reactions; the scene wires them to the show's rules.
 */

import {
  GAME_HEIGHT,
  GAME_WIDTH,
  GRANNY_Y_FROM_BOTTOM,
  LOW_POWER,
  WATER_PARTICLE_MAX_POOL,
} from '../../config';
import { FRENZY_DURATION_MS } from '../../config';
import { Granny } from '../../entities/granny/Granny';
import { Gun } from '../../entities/gun/Gun';
import { WaterCannon } from '../../entities/waterParticle/WaterCannon';
import { WaterJet } from '../../entities/waterParticle/WaterJet';
import { WaterParticle } from '../../entities/waterParticle/WaterParticle';
import { GIGS_PER_VENUE, gigFor } from '../../entities/world/gigs.data';
import { FrenzyMeter } from '../../systems/FrenzyMeter';
import { InputManager } from '../../systems/InputManager';
import { createPauseButton } from '../../ui/PauseButton';
import { fromBottom } from '../../utils/view';
import { FireControl } from '../game/FireControl';
import { FrenzyController } from '../game/FrenzyController';
import { LevelUpFlair } from '../game/LevelUpFlair';
import { lightShowFor, NO_LIGHT_SHOW } from '../game/LightShow';
import { MusicReactions } from '../game/MusicReactions';
import { TapBlast } from '../game/TapBlast';
import { WaterCollisions } from '../game/WaterCollisions';
import { ColourBloom } from './ColourBloom';
import { applyFirstShowWarmup } from './firstShowWarmup';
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
import type { ShowKit, ShowKitConfig } from './showKit.types';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { BarrelRig } from './rig/BarrelRig';
import { rigKindFor } from './rig/rigRules';
import { assistFor, barrelViewFor, dipFor } from './skill/skillRules';
import { DepthShadows } from './skill/DepthShadows';
import { buildHelpers } from './helpers/buildHelpers';
import { buildControls } from './pressure/buildControls';
import { stickShown } from './pressure/pressureRules';

/** Above the spinners (depth 0) and their shadows, below the rig and the HUD. */
const JET_DEPTH = 20;

export type { ShowKit, ShowKitConfig } from './showKit.types';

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
  // The jet is drawn over the instruments so the player always sees where the water lands.
  jet.setDepth(JET_DEPTH);
  jet.drawBehind(gunSprite);
  const bloom = ColourBloom.create(scene, world.id, () => wall.spinners);
  applyFirstShowWarmup(wall.spinners, c.firstShow === true, bloom);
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
    fillScale: (spinner) =>
      gestures.fillScale(spinner) * pressure.strength * (spinner.def.depthFill ?? 1),
    onHit: (spinner, x, y) => juice.hit(spinner, scene.time.now, { x, y }),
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
    blastScale: (spinner, time) => gestures.blastScale(spinner, time) * pressure.strength,
    takeTap: (point) => drylings.tapAt(point),
    onHit: (spinner, time) => {
      if (frenzy.active) pay.frenzyTap(spinner);
      gestures.onBlast(spinner, time);
      juice.hit(spinner, time);
    },
  });
  /** Closures that must follow a blaster swapped mid-show read the kit through this. */
  const live: { kit?: ShowKit } = {};
  const shadows = new DepthShadows(scene, () => wall.spinners);
  const placeIndex = MAP_PLACES.findIndex((p) => p.id === world.id);
  const { pressure, juice, fireButton, aimLine, fireHint } = buildControls({
    placeIndex,
    scene,
    input,
    pay,
    world,
    gun,
    spinners: () => wall.spinners,
    hand: () => (input.hasAimed() ? fire.hand : null),
    visitorPoints: () => [...visitors.aimPoints, ...drylings.aimPoints],
    firing: () => fire.fireHeld,
    firstShow: c.firstShow,
    kick: () => (live.kit?.gunSprite ?? gunSprite).kick(),
    nozzle: () => (live.kit?.gunSprite ?? gunSprite).getNozzleWorldPosition(),
    blast: () => tapBlast.blast(),
  });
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
  fire.assist = assistFor(placeIndex);
  fire.holdToFire = false;
  fire.noStick = !stickShown(placeIndex);
  const kind = rigKindFor(gun.rarity);
  if (barrelViewFor(placeIndex) && BarrelRig.ready(scene, kind, gun.id)) {
    const rig = new BarrelRig(scene, kind, gun.id);
    gunSprite.useRig(rig);
    fire.aimFloor = () => rig.floor();
    granny.setVisible(false);
  }
  createPauseButton(scene, input, c.onPause);
  const progress = new ProgressWatch<Spinner>();
  const kit: ShowKit = {
    scene,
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
    pressure,
    fireButton,
    aimLine,
    fireHint,
    dip: dipFor(
      MAP_PLACES.findIndex((p) => p.id === world.id),
      LOW_POWER,
    ),
    juice,
    shadows,
    helpers: buildHelpers(scene, world.id, c.celebration === true, () => wall.spinners),
  };
  live.kit = kit;
  return kit;
}
