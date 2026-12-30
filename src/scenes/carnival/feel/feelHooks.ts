/**
 * The feel pass's one-line hooks, called from the game's own code: a pop (`CarnivalHits`), a combo link
 * (`chain/chainFlair.ts`), a held charge and a blast (`charge/chargeAudio.ts`). Each does nothing with
 * `FEEL_ON` off or with no carnival scene attached.
 */

import { firstHitPop } from '../firstmin/firstminState';
import { buzzBlast, buzzCharge, buzzPop } from './buzz';
import { FEEL_ON } from './feel.data';
import type { Feel } from './Feel';
import { tierAt } from './feelRules';
import { blastChord, popNote } from './feelSong';
import { momentChain, momentPop } from '../moments/momentSeam';

let active: Feel | null = null;

/** The scene's feel (`attachFeel`), or null when it has gone. */
export function setActiveFeel(f: Feel | null): void {
  active = f;
}

/** A creature popped at (x, y) while the combo is `chain` long: its note and the phone's tick. */
export function feelPop(chain: number, x: number, y: number): void {
  firstHitPop(x, y);
  momentPop(x, y);
  if (!FEEL_ON) return;
  if (active) {
    active.lastX = x;
    active.lastY = y;
  }
  popNote(chain);
  buzzPop(chain);
}

/** The combo has just reached `chain`: a step's extras when it is one. */
export function feelCombo(chain: number): void {
  momentChain(chain);
  if (!FEEL_ON) return;
  const t = tierAt(chain);
  if (t) active?.combo(t);
}

/** A charge is held at `share` (0 to 1), every frame of the pull. */
export function feelCharge(share: number): void {
  if (FEEL_ON) buzzCharge(share);
}

/** A blast left the launcher with `power` (1 for a full charge). */
export function feelBlast(power: number): void {
  if (!FEEL_ON) return;
  const full = power >= 1;
  buzzBlast(full);
  if (full) blastChord();
}
