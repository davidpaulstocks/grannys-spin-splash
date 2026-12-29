/** A deeper, longer Garden (docs/GARDEN_DEEP_2026-12-29.md): the numbers that push the lawn back. The Garden is the template, so every number is data and one switch takes them all away. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';

/** The kill switch: false and the diorama is exactly as it was. `?deepgarden=0` does the same in a test-link build. */
export const DEEPGARDEN_ON = true;
export const DEEPGARDEN_PARAM = 'deepgarden';

export function deepGardenOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = DEEPGARDEN_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(DEEPGARDEN_PARAM) === '0');
}

/**
 * The eye stands higher (the horizon climbs the screen, so a lawn of the same real length fills more of it), the fence is set far back
 * and drawn smaller, and everything behind the play plane is pushed back by `propZ` (its seen size is kept, so it stands higher on the
 * lawn and smaller against the foreground). The air thickens with distance, the eye slides a little more, a far creature draws smaller.
 */
export const DEEP = {
  eyeUp: { tall: 0.38, wide: 0.42 },
  fenceZ: { tall: -1.65, wide: -1.6 },
  /** The fence's seen height (share of the view's height), a little shorter for being further off. */
  fenceH: { tall: 0.2, wide: 0.3 },
  propZ: 1.9,
  airAtFence: 0.2,
  airBehind: 0.42,
  swayX: 0.13,
  actorFar: 0.72,
  /** The height on the fence a full pull strikes, as a share of the fence's seen height above its foot (the painted rule was 0.69 wide, 0.56 tall). */
  strikeUp: { tall: 0.56, wide: 0.69 },
  /** Little flowers at the screen's foot, either side of the blaster, nearer than the play plane. */
  tufts: [
    { part: 'daisies', x: -0.52, z: 0.56, h: { tall: 0.07, wide: 0.15 }, turn: 8, lit: 0.8 },
    { part: 'tulips', x: 0.56, z: 0.58, h: { tall: 0.08, wide: 0.16 }, turn: -8, lit: 0.78 },
  ],
} as const;
