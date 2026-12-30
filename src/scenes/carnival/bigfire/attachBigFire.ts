/**
 * Teaches the charged blast in the one-bomb Garden (one line in `attachSuper`): the painted hand of the charge lesson
 * (`ChargeDemo`) pulls the pouch down, holds while the ring fills and lets go, twice, to a player who is tapping and has
 * never charged. A hold of the player's own stops it. The first charged bomb ever counts as a full blast in the save, so
 * the Kitchen's lesson knows the gesture is learned.
 */

import type Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import { ChargeDemo } from '../charge/ChargeDemo';
import { fullBlastsEver, noteFullBlast } from '../charge/lessonState';
import { pouchSeam } from '../bigcharge/pouchSeam';
import type { ScenePieces } from '../sceneHosts';
import { superInFlight } from '../superbomb/superState';
import { BIGFIRE } from './bigfire.data';
import { bigFireOn, bigFireWanted } from './bigFireRules';

type Pieces = Pick<ScenePieces, 'fx' | 'fire' | 'state' | 'boss'>;

export function attachBigFire(scene: Phaser.Scene, p: Pieces): void {
  if (!bigFireOn() || fullBlastsEver() >= BIGFIRE.learnedAfter) return;
  const demo = new ChargeDemo(scene, {
    muzzle: () => p.fire().host.muzzle(),
    forks: () => p.fire().host.forks?.() ?? null,
    tint: () => p.fire().bombTint,
    pack: () => [],
    splash: () => undefined,
  });
  let playMs = 0;
  let sinceThrow = Infinity;
  let sinceHold = Infinity;
  let sinceShowing = Infinity;
  let showings = 0;
  let shots = p.fire().shots;
  let flying = false;
  const onUpdate = (_t: number, delta: number): void => {
    const dt = Math.min(delta, 100);
    const play = p.state.mode === 'play' && !p.state.coldOpenHolds;
    if (play) playMs += dt;
    const n = p.fire().shots;
    sinceThrow = n > shots ? 0 : sinceThrow + dt;
    shots = n;
    const held = pouchSeam.at !== null && pouchSeam.frame >= scene.game.loop.frame - 2;
    sinceHold = held ? 0 : sinceHold + dt;
    sinceShowing += dt;
    // The first charged bomb ever: learned for good (the save counts it, the Kitchen's lesson reads it).
    const up = superInFlight();
    if (up && !flying) noteFullBlast();
    flying = up;
    const learned = fullBlastsEver() >= BIGFIRE.learnedAfter;
    const busy = !play || p.boss() != null;
    if (demo.playing) {
      if (held || learned || busy || demo.loops >= BIGFIRE.loopsPerShowing) {
        demo.stop();
        showings++;
        sinceShowing = 0;
      }
    } else if (
      bigFireWanted({
        playMs,
        shots: n,
        sinceThrowMs: sinceThrow,
        holding: held,
        sinceHoldMs: sinceHold,
        blasts: fullBlastsEver(),
        showings,
        sinceShowingMs: sinceShowing,
        busy,
      })
    )
      demo.start();
    demo.update(dt);
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => {
    scene.events.off('update', onUpdate);
    demo.destroy();
  });
  setDebugHook('__bigFire', () => ({
    playing: demo.playing,
    loops: demo.loops,
    showings,
    playMs,
    shots,
  }));
}
