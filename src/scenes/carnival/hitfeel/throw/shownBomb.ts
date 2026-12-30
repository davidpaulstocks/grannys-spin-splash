/** The radius a bomb in the air is shown at on this screen: never too small to follow (as it was, with the throw's feel off). */

import { cssPerLogical } from '../../touchfix/touchState';
import { bombFeelOn, leastBomb } from './throwRules';

export const shownBomb = (r: number): number => (bombFeelOn() ? leastBomb(r, cssPerLogical()) : r);
