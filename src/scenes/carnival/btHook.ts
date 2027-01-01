/** Wires the Breakthrough session meter to a Carnival scene's first inputs, phases and idle gaps (lane M, PFT P0). */

import { attachOneBomb } from './onebomb/attachOneBomb';
import { attachLastShot } from './hitfeel/miss/LastShot';
import { attachThrowFeel } from './hitfeel/throw/attachThrowFeel';
import { attachRapid } from './rapidfire/attachRapid';
import { attachGrounded } from './grounded/attachGrounded';
import { attachGang } from './gang/attachGang';
import { attachTapfirst } from './tapfirst/attachTapfirst';
import type Phaser from 'phaser';
import { breakthroughSession, type BreakthroughSession } from '../../systems/btSession';
import { stillMark } from '../../systems/funnelBreakthrough';
import {
  LeaveWatch,
  StillWatch,
  phaseFor,
  setCurrentPhase,
  type PhaseSnapshot,
} from '../../systems/phaseWatch';
import { attachReward } from './reward/access/attachReward';
import { winHeld } from './reward/winPlay';
import { attachBandPower } from './bandpower/attachBandPower';
import { attachJeopardy } from './jeopardy/attachJeopardy';
import { attachRush } from './rush/attachRush';
import { attachShooters } from './shooters/attachShooters';
import { attachHold, dealHoldArm } from './hold/attachHold';
import { attachBossClear } from './bossread2/attachBossClear';
import { attachBossFinish } from './jeopardy/mercy/BossFinishLook';
import { attachFirst10 } from './first10/attachFirst10';
import { attachFirst30 } from './first30/attachFirst30';
import { attachFirstmin } from './firstmin/attachFirstmin';
import { attachGardenLen } from './gardenlen/attachGardenLen';
import { attachFeel } from './feel/attachFeel';
import { attachChargeLesson } from './charge/attachChargeLesson';
import { attachGolden } from './golden/attachGolden';
import { attachDeskfirst } from './deskfirst/attachDeskfirst';
import { attachNudge } from './nudge/attachNudge';
import { attachPulse } from './pulse/attachPulse';
import { attachSurprise } from './surprise/attachSurprise';
import { attachEarned } from './earned/attachEarned';
import { attachDepth } from './depth/attachDepth';
import { attachWorld3d } from './world3d/attachWorld3d';
import { attachLook } from '../../r3d/look/glow/attachLook';
import { attachDepthFire } from './depthfire/attachDepthFire';
import { attachClarity } from './clarity/attachClarity';
import { attachHudLean } from './hud/attachHudLean';
import { attachPeek } from './peek/attachPeek';
import { attachMoments } from './moments/attachMoments';

/** One watch for the page: each kind of phase is named once a session, not once a world. */
const still = new StillWatch();
/** One for the page too: a win runs on into the next world's opening. */
const leave = new LeaveWatch();

/** The scene's fields the phase is read from (protected on the scene, so reached through a cast). */
interface PhaseProbe {
  state: { mode: 'play' | 'results'; lendTier: number; coldOpenHolds: boolean; ownShots: number };
  _boss: unknown;
  _director: { stage: { phase: string } };
  _freed: { active: boolean } | null;
}

function snapshotOf(p: PhaseProbe): PhaseSnapshot {
  return {
    mode: p.state.mode,
    winActive: p._freed?.active ?? false,
    lent: p.state.lendTier > 0,
    open: p.state.coldOpenHolds,
    boss: p._boss != null,
    wavePhase: p._director.stage.phase,
  };
}

/** Reports the first pointer input by kind and feeds the phase and stillness watch; returns the page's one session. */
export function attachBreakthrough(scene: Phaser.Scene): BreakthroughSession {
  const session = breakthroughSession();
  const kindOf = (p: Phaser.Input.Pointer, down: boolean) =>
    p.wasTouch ? 'touch' : down ? 'press' : 'move';
  scene.input.on('pointermove', (p: Phaser.Input.Pointer) => session.input(kindOf(p, false)));
  scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => session.input(kindOf(p, true)));
  const probe = scene as unknown as PhaseProbe;
  const onUpdate = (_time: number, delta: number): void => {
    if (document.hidden) return;
    const phase = phaseFor(snapshotOf(probe));
    setCurrentPhase(leave.frame(phase, winHeld()));
    const named = still.frame(Math.min(delta, 1000), phase, probe.state.ownShots);
    if (named) stillMark(named);
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => scene.events.off('update', onUpdate));
  dealHoldArm();
  attachBandPower(scene, attachJeopardy(scene));
  attachRush(scene);
  attachShooters(scene);
  attachHold(scene);
  attachBossFinish(scene);
  attachBossClear(scene);
  attachFirst10(scene);
  attachFirst30(scene);
  attachFirstmin(scene);
  attachGardenLen(scene);
  attachFeel(scene);
  attachChargeLesson(scene);
  attachGolden(scene);
  attachDeskfirst(scene);
  attachNudge(scene);
  attachPulse(scene);
  attachSurprise(scene);
  attachEarned(scene);
  attachWorld3d(scene);
  attachDepth(scene);
  attachLook(scene);
  attachDepthFire(scene);
  attachClarity(scene);
  attachHudLean(scene);
  attachMoments(scene);
  attachPeek(scene);
  attachOneBomb(scene);
  attachLastShot(scene);
  attachThrowFeel(scene);
  attachRapid(scene);
  attachGrounded(scene);
  attachGang(scene);
  attachTapfirst(scene);
  attachReward(scene);
  return session;
}
