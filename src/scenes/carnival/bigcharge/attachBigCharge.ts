/**
 * Starts the big charge for a one-bomb scene (one line in `attachSuper`): the ring and glow while a full pull
 * is held, the super bomb's look in the air, the strike where it lands, the chain. The charge itself
 * (`superCharge`) is fed by the power meter as before; this only draws and sounds it.
 */

import Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import type { Bolt } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import type { ScenePieces } from '../sceneHosts';
import { warmChargeArt } from '../charge/chargeArt';
import { ChargeAudio } from '../charge/chargeAudio';
import { isSuperBolt, superCharge, superInFlight } from '../superbomb/superState';
import { BigChargeFx } from './BigChargeFx';
import { lastChain } from './BigChain';
import { BigStrike } from './BigStrike';
import { phaseOf } from './bigRules';
import { chainReset } from './chainSeam';
import { pouchSeam } from './pouchSeam';

type Pieces = Pick<ScenePieces, 'fx' | 'hits' | 'fire' | 'state'>;

/** Wires the big charge; returns the hook to call when a super bomb lands. */
export function attachBigCharge(
  scene: Phaser.Scene,
  p: Pieces,
  bolts: () => readonly Bolt[],
): (b: Bolt) => void {
  warmChargeArt(scene);
  chainReset();
  const fx = new BigChargeFx(scene);
  const strike = new BigStrike(scene, p);
  const whine = new ChargeAudio();
  let last = scene.time.now;
  let flying = false;
  let phase = 'idle';
  const after = (): void => {
    const now = scene.time.now;
    const dt = Math.min(100, now - last);
    last = now;
    const frame = scene.game.loop.frame;
    const held = pouchSeam.at !== null && pouchSeam.frame >= frame - 2;
    const share = held ? superCharge.share : 0;
    const charged = held && superCharge.charged;
    const m = p.fire().host.muzzle();
    const pouch = held && pouchSeam.at ? pouchSeam.at : m;
    // The ring rings the whole launcher (halfway from muzzle to pouch); the orb swells in the pouch.
    const ring = { x: (pouch.x + m.x) / 2, y: (pouch.y + m.y) / 2 };
    const ready = fx.update(dt, now, share, charged, ring, pouch);
    phase = phaseOf(share, charged);
    if (phase === 'build' || phase === 'ready') whine.set(share, charged);
    else whine.stop();
    if (ready) whine.ready();
    if (!held && !charged) fx.stop();
    const b = superInFlight() ? (bolts().find((q) => q.alive && isSuperBolt(q)) ?? null) : null;
    if (b && !flying) strike.launched(m);
    flying = !!b;
    strike.update(dt, now, b, b ? (depthFire.live?.scale(b) ?? 1) : 1);
  };
  const E = Phaser.Scenes.Events;
  scene.events.on(E.POST_UPDATE, after);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.POST_UPDATE, after);
    fx.destroy();
    strike.destroy();
    whine.stop();
    chainReset();
  });
  setDebugHook('__bigCharge', () => ({
    phase,
    share: superCharge.share,
    charged: superCharge.charged,
    chain: lastChain.hops,
    info: lastChain.info,
    flying,
  }));
  return (b) => strike.landed(b);
}
