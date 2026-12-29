/** The one handle the preview line uses to tell the power meter a sling is being pulled (null: no meter, so the call does nothing). */

import type { PowerMeter } from './PowerMeter';

export const meterHook: { live: PowerMeter | null } = { live: null };
