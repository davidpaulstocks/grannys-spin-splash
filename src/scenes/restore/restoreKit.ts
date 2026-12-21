/**
 * What the Colour-In Tour's scene is made of (LEAD ONLY): the input, the barrel rig, the event bus,
 * the pause button and the twelve modules, each built through its folder's factory. Lanes replace
 * what is behind a factory and never this file.
 */

import type Phaser from 'phaser';

import type { GunDef } from '../../entities/gun/gun.types';
import type { WorldDef } from '../../entities/world/world.types';
import { InputManager } from '../../systems/InputManager';
import { createPauseButton } from '../../ui/PauseButton';
import { BarrelRig } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { createCalm } from './calm';
import { createCast } from './cast';
import { createGifts } from './gifts';
import { createGuide } from './guide';
import { createHose } from './hose';
import { createLeader } from './leader';
import { createOpening } from './opening';
import type { RestoreContext, RestorePorts, RestoreRun, RigSlot } from './restore.types';
import { RestoreBus } from './restoreBus';
import { destroyRestorePorts, routeWater, startRestorePorts } from './restoreFrame';
import { createRow } from './row';
import { createScript } from './script';
import { createSound } from './sound';
import { createTravel } from './travel';
import { createTwists } from './twists';
import { createWash } from './wash';

export interface RestoreKitConfig {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly run: RestoreRun;
  readonly grannyId: string;
  readonly onPause: () => void;
  readonly goTo: (placeId: string) => void;
}

export interface RestoreKit {
  readonly ctx: RestoreContext;
  readonly ports: RestorePorts;
  readonly bus: RestoreBus;
  readonly input: InputManager;
  readonly rigSlot: RigSlot;
}

/** The barrel rig for `gun`, or null when its picture has not arrived (the hose then aims with no rig). */
export function rigFor(scene: Phaser.Scene, gun: GunDef): BarrelRig | null {
  const kind = rigKindFor(gun.rarity);
  return BarrelRig.ready(scene, kind, gun.id) ? new BarrelRig(scene, kind, gun.id) : null;
}

/** Builds every part; nothing runs until `startRestoreKit`. */
export function buildRestoreKit(c: RestoreKitConfig): RestoreKit {
  const bus = new RestoreBus();
  const input = new InputManager(c.scene);
  const rigSlot: RigSlot = { rig: rigFor(c.scene, c.run.blaster) };
  let built: RestorePorts | null = null;
  const ctx: RestoreContext = {
    scene: c.scene,
    world: c.world,
    run: c.run,
    bus,
    input,
    rigSlot,
    grannyId: c.grannyId,
    goTo: c.goTo,
    get ports(): RestorePorts {
      if (!built) throw new Error('restore: ctx.ports read before start()');
      return built;
    },
  };
  built = {
    calm: createCalm(ctx),
    wash: createWash(ctx),
    cast: createCast(ctx),
    leader: createLeader(ctx),
    gifts: createGifts(ctx),
    travel: createTravel(ctx),
    twists: createTwists(ctx),
    sound: createSound(ctx),
    guide: createGuide(ctx),
    script: createScript(ctx),
    hose: createHose(ctx),
    opening: createOpening(ctx),
    row: createRow(ctx),
  };
  createPauseButton(c.scene, input, c.onPause);
  return { ctx, ports: built, bus, input, rigSlot };
}

/** Wires the water to the modules, keeps the stillness clock, and starts every module in order. */
export function startRestoreKit(kit: RestoreKit): void {
  const { bus, ports, ctx, input } = kit;
  bus.on('land', (landing) => routeWater(ports, ctx.run, landing));
  bus.on('blaster', ({ gun }) => {
    ctx.run.blaster = gun;
    ports.hose.setBlaster(gun);
  });
  const touched = (): void => {
    ctx.run.lastInputAt = ctx.scene.time.now;
  };
  input.on('press', touched);
  ctx.scene.input.on('pointermove', touched);
  startRestorePorts(ports);
}

/** Takes everything down (the scene's shutdown). */
export function destroyRestoreKit(kit: RestoreKit): void {
  destroyRestorePorts(kit.ports);
  kit.bus.clear();
  kit.rigSlot.rig?.destroy();
  kit.rigSlot.rig = null;
  kit.input.destroy();
}
