/**
 * Starts the HUD arm for a carnival scene (one line in `btHook.ts`): its two events, and in the lean arm the
 * one "do this now" cue, an arrow over the easiest creature when the player has stopped throwing.
 */

import Phaser from 'phaser';

import { breakthroughSession } from '../../../systems/btSession';
import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import type { CarnivalState } from '../carnivalState';
import type { CarnivalTarget } from '../CarnivalTarget';
import { playHeld } from '../carnivalPlay';
import { lessonPackOut } from '../charge/packGuard';
import { holdingPull } from '../charge/lessonState';
import { lingering } from '../earned/lingerState';
import { first10Live } from '../first10/first10State';
import { NUDGE } from '../nudge/nudge.data';
import { pickOpen } from '../pick/offerPick';
import { playBottom } from '../playArea';
import { isFirstLaunch } from '../resume';
import type { TargetField } from '../TargetField';
import { AimCue } from './AimCue';
import { HUD_ALIVE_S } from './hudLean.data';
import { hudArm } from './hudLeanArm';
import { hudAlive, hudDealt } from './hudLeanFunnel';
import { cueDue, easiest, inside, type CueBox } from './hudLeanRules';

interface Parts {
  state: CarnivalState;
  _field: TargetField;
  _boss: unknown;
  _cage: { active: boolean } | null;
  _rigId?: string | null;
  _bounds: CueBox;
}

const MAX_STEP_MS = 100;

const live = (t: CarnivalTarget): boolean =>
  t.alive && t.state === 'live' && !t.isBoss && t.def.kind !== 'singer';

export function attachHudLean(scene: Phaser.Scene): void {
  const s = scene as unknown as Parts;
  const arm = hudArm();
  if (s._rigId) return;
  hudDealt(arm);
  const session = breakthroughSession();
  const cue = arm === 'lean' ? new AimCue(scene) : null;
  // A first-ever player's first half minute belongs to the teaching hands.
  let taughtMs = isFirstLaunch(saveManager.load()) ? NUDGE.windowMs : 0;
  let idle = 0;
  let shots = s.state.ownShots;
  let on: CarnivalTarget | null = null;

  const box = (): CueBox => ({ ...s._bounds, bottom: playBottom() });
  const step = (dt: number): void => {
    taughtMs -= dt;
    const playing =
      s.state.mode === 'play' &&
      !s.state.coldOpenHolds &&
      s._boss === null &&
      !(s._cage?.active ?? false);
    if (s.state.ownShots !== shots || !playing) idle = 0;
    else idle += dt;
    shots = s.state.ownShots;
    const busy =
      taughtMs > 0 ||
      first10Live() ||
      holdingPull() ||
      lessonPackOut() ||
      lingering() ||
      pickOpen() ||
      playHeld();
    const due = cueDue({ idleMs: idle, playing, busy });
    if (!due) on = null;
    else if (!on || !live(on) || !inside(box(), on.x, on.y)) on = pick();
    cue?.update(dt, on ? { x: on.x, y: on.y, size: on.size } : null);
  };
  const pick = (): CarnivalTarget | null => {
    const list = s._field.list
      .filter(live)
      .map((t) => ({ t, x: t.x, y: t.y, need: t.hp + t.shield }));
    return easiest(list, { x: view.centreX, y: view.bottom }, box())?.t ?? null;
  };

  const onUpdate = (_time: number, delta: number): void => {
    if (session.liveMs >= HUD_ALIVE_S * 1000) hudAlive(arm);
    if (cue) step(Math.min(delta, MAX_STEP_MS));
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    cue?.destroy();
  });
  setDebugHook('__hudLean', { state: () => ({ arm, idle, cue: cue?.showing ?? false }) });
}
