/** Whether the one bar is on this session: its switch (and the goal bar's), and `?onebar=0` in a test build. */

import { pageSearch, TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { goalbarOn } from './goalbarRules';
import { GOALBAR_ON } from './goalbar.data';
import { ONEBAR_ON } from './onebar.data';
import { onebarOn } from './onebarRules';

/** Tests only: null reads the switches, a boolean forces the answer (the old layouts' tests force false). */
let forced: boolean | null = null;
export const forceOnebar = (v: boolean | null): void => {
  forced = v;
};

export const onebarActive = (): boolean =>
  forced ??
  (onebarOn(ONEBAR_ON, pageSearch(), TEST_LINKS_ENABLED) &&
    goalbarOn(GOALBAR_ON, pageSearch(), TEST_LINKS_ENABLED));
