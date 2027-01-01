/** Wires the mouse player's first throw to a carnival scene (one line in `btHook.ts`, before `attachNudge`); nothing at all for a finger, a later world or a returning player. */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { stageShown } from '../../../r3d/diorama/dioramaFlag';
import { setDebugHook } from '../../../utils/debugHook';
import { view } from '../../../utils/view';
import { playHeld } from '../carnivalPlay';
import { isFirstLaunch } from '../resume';
import type { ScenePieces } from '../sceneHosts';
import { otherHandUp } from '../soloHand';
import { DeskHand } from './DeskHand';
import { DESKFIRST } from './deskfirst.data';
import {
  assistDue,
  assistOn,
  deskOver,
  deskfirstWanted,
  handDue,
  keepSpot,
} from './deskfirstRules';
import { DESK_ASSIST, setDeskfirst } from './deskfirstState';

interface Parts {
  _placeId: string;
  _rigId?: string | null;
  _director: { approaching: boolean };
  _pieces(): ScenePieces;
}

const MAX_DT_MS = 100;

export function attachDeskfirst(scene: Phaser.Scene): void {
  setDeskfirst(false, null);
  const s = scene as unknown as Parts;
  const p = s._pieces();
  const first = isFirstLaunch(saveManager.load());
  if (s._rigId || !deskfirstWanted(s._placeId, first, p.fire()?.scheme.variant)) return;
  const hand = new DeskHand(scene);
  const assist = assistOn();
  let playMs = 0;
  let ownShots = p.state.ownShots;
  let lastShotMs = 0;
  let freeThrows = 0;
  let kept: number | null = null;
  let showing = false;
  setDeskfirst(true, null);

  const away = (): void => {
    if (!showing) return;
    showing = false;
    kept = null;
    hand.hide();
    setDeskfirst(true, null);
  };
  /** Nothing else has the stage: no boss or his coming, cage, warning, card or curtain. */
  const live = (): boolean =>
    p.state.mode === 'play' &&
    !p.state.coldOpenHolds &&
    !p.boss() &&
    !s._director.approaching &&
    !(p.cage()?.active ?? false) &&
    !playHeld() &&
    !stageShown.covered;
  const end = (): void => {
    scene.events.off('update', onUpdate);
    setDeskfirst(false, null);
    hand.destroy();
  };
  const onUpdate = (_time: number, delta: number): void => {
    const dt = Math.min(delta, MAX_DT_MS);
    if (p.state.ownShots !== ownShots) {
      ownShots = p.state.ownShots;
      lastShotMs = playMs;
      away();
    }
    if (!live()) return away();
    playMs += dt;
    const clock = { playMs, ownShots, lastShotMs };
    if (deskOver(clock)) return end();
    if (!handDue(clock) || otherHandUp(scene, hand.hand)) return away();
    const from = p.fire().host.muzzle();
    const { side, top, bottom } = DESKFIRST.box;
    const at = keepSpot(
      p
        .field()
        .list.filter((t) => t.solid && !t.isBoss)
        .map((t) => ({ id: t.id, x: t.x, y: t.y })),
      kept,
      from,
      {
        left: view.left + side,
        right: view.right - side,
        top: view.top + top,
        bottom: view.bottom - bottom,
      },
    );
    if (!at) return away();
    showing = true;
    kept = at.id;
    setDeskfirst(true, at);
    hand.step(dt, at, from);
    if (assist && assistDue(clock, freeThrows)) {
      freeThrows++;
      scene.events.emit(DESK_ASSIST, { x: at.x, y: at.y });
    }
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', end);
  setDebugHook('__deskfirst', () => ({ playMs: Math.round(playMs), showing, kept, freeThrows }));
}
