/** Puts the reveal into the reward's seam (imported for its effect by what loads with a world and by the returning launch). */

import { TEST_LINKS_ENABLED } from '../../../../systems/testSave';
import { rewardSeam, startReveal } from '../rewardSeam';
import { Reveal } from './Reveal';

rewardSeam.reveal = (ctx, done) => {
  // The same world cannot be told from (a wheel with nowhere to go): today's way in plays.
  if (!ctx.choice.id) return false;
  const reveal = new Reveal(ctx, done);
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    Object.assign(window, { __reveal: () => reveal.debug });
  return true;
};

// For the headless checks, which start a reveal on a running world without a win.
if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
  Object.assign(window, { __startReveal: startReveal });
