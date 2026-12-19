/**
 * Everything the Concert is made of, built once per scene run from the Show's own building blocks:
 * the band, Granny and her blaster (the barrel view), the water and what it hits, tap-to-blast, the
 * returning colour, the pay clock, Splash Frenzy, visitors, Dry-lings and their menace, the
 * bandleader, the helpers and the light and music reactions. There is no clock, no acts, no
 * gestures, no pressure and no FIRE button here: the water simply flows to the pointer.
 */

import {
  FRENZY_DURATION_MS,
  GAME_HEIGHT,
  GAME_WIDTH,
  GRANNY_Y_FROM_BOTTOM,
  LOW_POWER,
  WATER_PARTICLE_MAX_POOL,
} from '../../config';
import { Granny } from '../../entities/granny/Granny';
import { Gun } from '../../entities/gun/Gun';
import { WaterCannon } from '../../entities/waterParticle/WaterCannon';
import { WaterJet } from '../../entities/waterParticle/WaterJet';
import { WaterParticle, setShotFlight } from '../../entities/waterParticle/WaterParticle';
import { isDucked } from '../../entities/spinner/spinnerLead';
import { GIGS_PER_VENUE, gigFor } from '../../entities/world/gigs.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { wallAreaFor } from '../../entities/world/wallBuilder';
import { FrenzyMeter } from '../../systems/FrenzyMeter';
import { InputManager } from '../../systems/InputManager';
import { createPauseButton } from '../../ui/PauseButton';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { fromBottom, view } from '../../utils/view';
import { FireControl } from '../game/FireControl';
import { FrenzyController } from '../game/FrenzyController';
import { LevelUpFlair } from '../game/LevelUpFlair';
import { lightShowFor, NO_LIGHT_SHOW } from '../game/LightShow';
import { MusicReactions } from '../game/MusicReactions';
import { TapBlast } from '../game/TapBlast';
import { WaterCollisions } from '../game/WaterCollisions';
import { ColourBloom } from '../show/ColourBloom';
import { colourFirst } from '../../systems/experiments';
import { saveManager } from '../../systems/SaveManager';
import { buildHelpers } from '../show/helpers/buildHelpers';
import { ShowJuice } from '../show/juice/ShowJuice';
import { ShowMenace } from '../show/menace/ShowMenace';
import { BarrelRig } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { ShowDrylings } from '../show/ShowDrylings';
import { ShowFx } from '../show/ShowFx';
import { showLayout } from '../show/showLayout';
import { ShowLeader } from '../show/ShowLeader';
import { concertLeaderSpotFor } from './concertLeaderSpot';
import { ShowPay } from '../show/ShowPay';
import { coinTargetPoint } from './coinTarget';
import { visitorScale } from '../show/showRules';
import { ShowVisitors } from '../show/ShowVisitors';
import { ShowWall } from '../show/ShowWall';
import { calmHelpers } from './calm/calmRules';
import { assistFor, barrelViewFor } from '../show/skill/skillRules';
import { ghostReserve } from './concertBand';
import { turretHandScale, turretViewOn } from './touch/turretView';
import { CONCERT_GROOVE_CAP } from './concertEconomy.data';
import { ghostSlotFor } from './ghostSlot';
import { depthProfileFor } from './depthProfile';
import { helperIntervalFor, helperSpots, helpersNow } from './concertHelpers';
import type { ConcertKit, ConcertKitConfig } from './concertKit.types';
import { EnemyPort } from './enemy/EnemyPort';
import { GuestPort } from './guests/GuestPort';
import { FlyerPort } from './motion/wave/FlyerPort';
import { CRATE_CHARGE } from './wallBuy/crate.data';
import { GRAMOPHONE_CHARGE } from './gramophone.data';
import { PAINT_CHARGE } from './paint.data';
import { GhostPort } from './wallBuy/GhostPort';
import { CONCERT_FRENZY_MS, CONCERT_WALL_ACT, COUNTER_DEPTH } from './concertPlay.data';

/** Above the spinners (depth 0) and their shadows, below the rig and the readout. */
const JET_DEPTH = 20;

export type { ConcertKit, ConcertKitConfig } from './concertKit.types';

/** Builds the Concert's parts, the opening band already on the wall. */
export function buildConcertKit(c: ConcertKitConfig): ConcertKit {
  const { scene, world, talents, gun } = c;
  const wall = new ShowWall(scene, world, talents);
  // The Concert moves its own musicians (concert/motion): the wall adds no random drift.
  wall.ownMotion = true;
  wall.ghostSlotOf = (count) => ghostSlotFor(world.id, count);
  wall.layOut(c.seats, CONCERT_WALL_ACT, ghostReserve(c.seats, c.totalSeats));
  const band = (): typeof wall.spinners => wall.spinners;
  // What the water, the aim and a press can reach: not a pop-up that is down or a belt seat at its wrap.
  const targets = (): typeof wall.spinners => wall.spinners.filter((s) => !isDucked(s));
  // The same distance feel on every screen shape: the water's flight time follows the wall's depth.
  setShotFlight(depthProfileFor(view, wallAreaFor(world)));
  const granny = new Granny(
    scene,
    GAME_WIDTH / 2,
    fromBottom(GAME_HEIGHT - GRANNY_Y_FROM_BOTTOM),
    c.grannyId,
  );
  // Variant B (a prototype): the side-on blaster on a turret mount, big; otherwise the rear view with hands.
  const turret = turretViewOn(scene.game);
  const gunSprite = new Gun(scene, gun.id, turret ? turretHandScale() : gun.handScale);
  const input = new InputManager(scene);
  const pool = scene.add.group({
    classType: WaterParticle,
    maxSize: WATER_PARTICLE_MAX_POOL,
    runChildUpdate: true,
  });
  const cannon = new WaterCannon(scene, gun, pool);
  const jet = new WaterJet(scene, pool);
  jet.setDepth(JET_DEPTH);
  jet.drawBehind(gunSprite);
  const bloom = colourFirst() ? null : ColourBloom.create(scene, world.id, band);
  const layout = showLayout();
  const counter = scene.add
    .text(
      layout.coinPlate.x + layout.coinPlate.width / 2,
      layout.coinPlate.y + layout.coinPlate.height / 2,
      '0',
      textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setDepth(COUNTER_DEPTH);
  const pay = new ShowPay({
    scene,
    gun,
    spinners: band,
    frenzyActive: () => frenzy.active,
    coinPoint: () => coinTargetPoint() ?? { x: counter.x, y: counter.y },
  });
  const frenzy = new FrenzyController(
    scene,
    band,
    () => pay.jackpotStarted(),
    () => ({
      ...talents,
      frenzyLength: talents.frenzyLength * (CONCERT_FRENZY_MS / FRENZY_DURATION_MS),
    }),
  );
  const third = visitorScale(c.totalSeats, gun.coinBoost);
  pay.grooveCap = CONCERT_GROOVE_CAP;
  const menace = new ShowMenace({ scene, pay, spinners: band, third, counter: () => counter });
  const visitors = new ShowVisitors({
    scene,
    world,
    gun,
    talents,
    pay,
    spinners: band,
    frenzyActive: () => frenzy.active,
    act: c.padlocks,
    firstShow: c.firstEver,
    menace,
  });
  const fx = new ShowFx({ scene, spinners: band, bloom: () => bloom });
  const drylings = new ShowDrylings({
    scene,
    world,
    gun,
    pay,
    fx,
    spinners: band,
    firstShow: c.firstEver,
    menace,
  });
  const guests = new GuestPort();
  const flyers = new FlyerPort();
  const enemies = new EnemyPort();
  const ghost = new GhostPort();
  ghost.visitorAt = () => enemies.at;
  const crate = new GhostPort(CRATE_CHARGE);
  const gramophone = new GhostPort(GRAMOPHONE_CHARGE);
  const paint = new GhostPort(PAINT_CHARGE);
  const dropPorts = [ghost, crate, gramophone, paint];
  const aimPoints = (): typeof visitors.aimPoints => [
    ...visitors.aimPoints,
    ...drylings.aimPoints,
    ...guests.aimPoints,
    ...flyers.aimPoints,
    ...enemies.aimPoints,
    ...dropPorts.flatMap((port) => port.aimPoints),
  ];
  const juice = new ShowJuice({
    scene,
    pay,
    third,
    seatOf: (spinner) => wall.spinners.indexOf(spinner),
    hand: () => (input.hasAimed() ? fire.hand : null),
    visitorPoints: aimPoints,
    firing: () => true,
  });
  scene.events.once('shutdown', () => juice.destroy());
  // One fill for every instrument: the Concert has no gestures and no pressure.
  const collisions = new WaterCollisions({
    scene,
    pool,
    visitors: {
      tryBlock: (particle) =>
        drylings.tryBlock(particle) ||
        enemies.tryBlock(particle) ||
        guests.tryBlock(particle) ||
        flyers.tryBlock(particle) ||
        dropPorts.some((port) => port.tryBlock(particle)) ||
        visitors.tryBlock(particle),
    },
    onHit: (spinner, x, y) => juice.hit(spinner, scene.time.now, { x, y }),
    spinners: wall.spinners,
    activeSpinners: targets,
    gun,
    frenzy,
    talents,
  });
  const tapBlast = new TapBlast({
    scene,
    input,
    spinners: targets,
    seatOf: (spinner) => wall.spinners.indexOf(spinner),
    gun: () => gun,
    live: () => true,
    takeTap: (point) =>
      drylings.tapAt(point) ||
      enemies.tapAt(point) ||
      guests.tapAt(point) ||
      flyers.tapAt(point) ||
      dropPorts.some((port) => port.tapAt(point)),
    onHit: (spinner, time) => {
      if (frenzy.active) pay.frenzyTap(spinner);
      juice.hit(spinner, time);
    },
  });
  // Every press (click, finger, Space) is a blast at the aim, with a kick of the blaster.
  input.on('blast', () => {
    gunSprite.kick();
    tapBlast.blast();
  });
  const fire = new FireControl({
    scene,
    input,
    granny,
    gunSprite,
    cannon,
    jet,
    gun,
    activeSpinners: targets,
    visitorPoints: aimPoints,
  });
  const placeIndex = MAP_PLACES.findIndex((p) => p.id === world.id);
  fire.assist = assistFor(placeIndex);
  dropPorts.forEach((port) => (port.hand = () => fire.hand));
  const kind = rigKindFor(gun.rarity);
  if (!turret && barrelViewFor(placeIndex) && BarrelRig.ready(scene, kind, gun.id)) {
    const rig = new BarrelRig(scene, kind, gun.id);
    gunSprite.useRig(rig);
    fire.aimFloor = () => rig.floor();
    granny.setVisible(false);
  }
  createPauseButton(scene, input, c.onPause);
  return {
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
    guests,
    flyers,
    enemies,
    ghost,
    crate,
    gramophone,
    paint,
    bloom,
    pay,
    music: new MusicReactions(scene, world, gigFor(world, GIGS_PER_VENUE - 1)),
    lights: LOW_POWER ? NO_LIGHT_SHOW : lightShowFor(scene, world.id, band, granny),
    flair: new LevelUpFlair(scene, world),
    frenzy,
    meter: new FrenzyMeter(),
    tapBlast,
    visitors,
    drylings,
    menace,
    fx,
    leader: ShowLeader.create(scene, world.id, c.complete, concertLeaderSpotFor(world.id)),
    helpers: buildHelpers(scene, world.id, false, band, {
      count: helperSpots(saveManager.load(), world.id),
      active: () => calmHelpers(helpersNow(saveManager.load()), placeIndex),
      intervalMs: () => helperIntervalFor(saveManager.load()),
    }),
    juice,
    counter,
  };
}
