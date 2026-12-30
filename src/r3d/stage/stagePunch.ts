/** A small mail box: the juice (and anything else) drops "punch" in it and the stage's eye takes it on its next frame. Nothing here reads or moves the game. */

import type { KickName } from './dramaRules';

interface Punch {
  readonly name: KickName;
  readonly strength: number;
}

const box: Punch[] = [];
const MAX = 8;

/** Asks the stage's eye for a kick. */
export function punchStage(name: KickName, strength = 1): void {
  if (box.length < MAX) box.push({ name, strength });
}

/** Hands over and empties the box. */
export function takePunches(): readonly Punch[] {
  return box.splice(0, box.length);
}
