/**
 * The new props' switch (hoop, rubber duck, see-saw): OFF by default (2026-12-22: fixed furniture low on
 * the screen read as strange and purposeless to the owner); `?arm=props:on` brings them back (test-link builds only).
 */

import { forcedArms } from '../../../systems/experiments';
import type { ExperimentDef } from '../../../systems/experiments.data';
import { pageSearch } from '../../../systems/testSave';

export const PROPS_ARM: ExperimentDef = { name: 'props', arms: ['off', 'on'] };

export function propsOn(search: string = pageSearch()): boolean {
  return forcedArms(search, [PROPS_ARM]).props === 'on';
}
