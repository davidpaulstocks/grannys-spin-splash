/** Whether the cold open is on: only a test-link build can switch it on (`?arm=open:on`); the default is today's opening. */

import { forcedArms } from '../../../systems/experiments';
import { pageSearch } from '../../../systems/testSave';
import { OPEN_EXPERIMENT } from '../../../systems/experiments.data';

export function coldOpenOn(): boolean {
  return forcedArms(pageSearch(), [OPEN_EXPERIMENT])[OPEN_EXPERIMENT.name] === 'on';
}
