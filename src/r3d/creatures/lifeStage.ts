/** The one crowd mood of the stage and its probe, with the kill switch (`?v3life=0` in a test-link build). */

import { LOW_POWER } from '../../config';
import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { isAiming } from '../rigged/aimSeam';
import { RIG_KINDS } from '../rigged/rigArt.data';
import type { CreatureKind } from './cast.data';
import type { Actor } from './castList';
import { CrowdMood, MotionProbe, type Watched } from './lifeMood';
import { IDLE_OF_RIG, V3LIFE_ON, V3LIFE_PARAM, type IdleStyle } from './lifeMood.data';

export const lifeOn: boolean =
  V3LIFE_ON && !(TEST_LINKS_ENABLED && new URLSearchParams(pageSearch()).get(V3LIFE_PARAM) === '0');

export const crowd = new CrowdMood(LOW_POWER);
export const probe = new MotionProbe();

const STYLES = new WeakMap<CreatureKind, IdleStyle>();

/** The idle a species has (the sway for a modelled creature that has none of its own). Looked up once a species: the table of rigs grows as places are played. */
export function styleOf(kind: CreatureKind): IdleStyle {
  let style = STYLES.get(kind);
  if (!style) {
    const rig = Object.entries(RIG_KINDS).find(([, k]) => k === kind)?.[0];
    style = (rig && IDLE_OF_RIG[rig]) || 'sway';
    STYLES.set(kind, style);
  }
  return style;
}

const list: Watched[] = [];

/** Once a frame, before anybody is posed: the crowd looks over who was hit and who is winding up. */
export function watch(actors: readonly Actor[], dt: number): void {
  if (!lifeOn) return;
  list.length = 0;
  for (const a of actors) {
    const boss = !!a.target?.isBoss;
    list.push({
      key: a.img,
      x: a.x,
      squash: a.squash,
      flung: a.flung,
      boss,
      winding: boss && ((a.body ?? a.boss)?.face === 'wind' || isAiming(a.target)),
    });
  }
  crowd.update(list, dt);
}

if (typeof window !== 'undefined' && TEST_LINKS_ENABLED) {
  Object.assign(window, {
    __v3life: { probe: () => probe.report(), reset: () => probe.reset(), seen: crowd.seen, on: lifeOn },
  });
}
