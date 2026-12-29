/** Whether the goal bar is on this session: its switch, and `?goalbar=0` in a test build. */

import { pageSearch, TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { GOALBAR_ON } from './goalbar.data';
import { goalbarOn } from './goalbarRules';

export const goalbarActive = (): boolean => goalbarOn(GOALBAR_ON, pageSearch(), TEST_LINKS_ENABLED);
