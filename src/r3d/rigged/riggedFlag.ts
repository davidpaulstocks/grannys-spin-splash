/** Whether the skinned creatures play (pure over its inputs, unit-tested): the kill switch and `?rigged=0` where test links work. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { RIGGED_ON, RIGGED_PARAM } from './rigged.data';

let gone = '';

export function riggedAsked(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = RIGGED_ON,
): boolean {
  if (!on || gone !== '') return false;
  return !(links && new URLSearchParams(search).get(RIGGED_PARAM) === '0');
}

/** Back to the instanced models for the session (a model did not load, a frame error). */
export function riggedGone(why: string): void {
  gone = why;
}
