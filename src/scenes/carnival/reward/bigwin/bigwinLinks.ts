/** What late-loaded code lends the Big Win (null until it is in): how the round went, for the parts of the pay. */

import type { PerfStats } from '../../payout/payoutRules';

export const bigWinLinks: { stats: (() => PerfStats) | null } = { stats: null };
