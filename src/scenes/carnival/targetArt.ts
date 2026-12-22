/** Short builders for a target's art reference (shared by the target tables). */

import type { VisitorId } from '../../entities/visitor/visitor.types';
import type { TargetArt } from './targets.data';

export const visitorArt = (id: VisitorId): TargetArt => ({ type: 'visitor', id });
export const leaderArt = (id: string): TargetArt => ({ type: 'leader', id });
export const regular = (id: string): TargetArt => ({ type: 'regular', id });
