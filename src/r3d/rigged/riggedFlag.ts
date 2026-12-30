/** Whether the skinned creatures play (pure over its inputs, unit-tested): the kill switch and `?rigged=0` where test links work. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../systems/testSave';
import { BAKED_ON, BAKED_PARAM } from './baked/baked.data';
import { RIGALL_ON, RIGALL_PARAM } from './rigArt.data';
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

/** Whether the whole gang wears skeletons, and whether the crowd are baked (`?rigall=0` and `?baked=0` where test links work): off, the crows alone are skinned as they were. */
export function rigallAsked(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = RIGALL_ON,
): boolean {
  if (!on) return false;
  return !(links && new URLSearchParams(search).get(RIGALL_PARAM) === '0');
}

export function bakedAsked(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = BAKED_ON,
): boolean {
  if (!on) return false;
  return !(links && new URLSearchParams(search).get(BAKED_PARAM) === '0');
}
