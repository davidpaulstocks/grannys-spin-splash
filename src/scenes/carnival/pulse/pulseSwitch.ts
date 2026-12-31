/** Whether the pulse's timed prizes play: neither does with the new win and wheel (a prize for the clock, and a chest before the killing blow; audit in docs/WIN_AND_WHEEL_PLAN_2026-12-31.md). */

import { rewardOn } from '../reward/rewardSwitch';
import { MYSTERY_GIFTS_ON, TIME_MILESTONES_ON } from './pulse.data';

export const milestonesOn = (): boolean => TIME_MILESTONES_ON && !rewardOn();
export const giftsOn = (): boolean => MYSTERY_GIFTS_ON && !rewardOn();
