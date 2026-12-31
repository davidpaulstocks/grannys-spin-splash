/**
 * Puts grounded creatures on for a Carnival scene (one line in `btHook.ts`): the lawn the creatures walk on,
 * the steps and landings they take, and the dust they kick. Nothing anywhere else.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { groundBits } from '../../../r3d/worlds/groundBits.data';
import { setDebugHook } from '../../../utils/debugHook';
import { depthFire } from '../depthfire/DepthFire';
import type { ScenePieces } from '../sceneHosts';
import { DUST } from './grounded.data';
import { groundedFor } from './groundedSwitch';
import { GroundFx } from './GroundFx';
import { setFloorLawn } from '../nearfloor/nearFloorRules';
import { classOf } from './groundedRules';
import { seam, stateOf, stepAll } from './groundedState';

interface Probe {
  _pieces(): ScenePieces;
}

export function attachGrounded(scene: Phaser.Scene): void {
  seam.on = false;
  seam.lawn = seam.lanes = null;
  setFloorLawn(null);
  const p = (scene as unknown as Probe)._pieces();
  if (!groundedFor(p.placeId) || !depthFire.live) return;
  const fx = LOW_POWER ? null : new GroundFx(scene, DUST.max, groundBits(p.placeId)?.[0]);
  seam.lawn = () => depthFire.live?.place.lawn ?? null;
  seam.lanes = () => p.field().lanes;
  setFloorLawn(seam.lawn);
  seam.on = true;
  const after = (_t: number, delta: number): void => {
    const dt = Math.min(delta, 50) / 1000;
    for (const e of stepAll(p.field().list, dt)) fx?.emit(e);
    fx?.update(dt);
  };
  scene.events.on('update', after);
  scene.events.once('shutdown', () => {
    scene.events.off('update', after);
    seam.on = false;
    seam.lawn = seam.lanes = null;
    setFloorLawn(null);
    fx?.destroy();
  });
  setDebugHook('__grounded', () => ({
    dust: fx?.live ?? 0,
    creatures: p
      .field()
      .list.filter((t) => t.alive && t.state === 'live')
      .map((t) => ({
        id: t.def.id,
        cls: classOf(t.def.id, t.def.behaviour),
        y: Math.round(t.y),
        my: Math.round(t.m.y),
        hop: Math.round(stateOf(t)?.hop ?? 0),
      })),
  }));
}
