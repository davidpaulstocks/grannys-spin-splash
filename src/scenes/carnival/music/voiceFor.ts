/**
 * What a thing sounds like when it is splashed (pure, unit-tested). Kind decides first (a thief sneaks, a
 * blocker or giant is heavy, a treat rings), then how it moves: bouncers are soft, dashers hard, risers and
 * gliders are air. A few named things say otherwise. A new creature needs no entry.
 */

import type { BehaviourId, TargetKind } from '../targets.data';
import type { VoiceId } from './music.data';

/** What the music needs to know about a target. */
export interface SplatSource {
  readonly id: string;
  readonly kind: TargetKind;
  readonly behaviour: BehaviourId;
  readonly size: number;
}

const BY_BEHAVIOUR: Readonly<Record<BehaviourId, VoiceId>> = {
  straight: 'hard',
  arc: 'air',
  zigzag: 'air',
  bounce: 'soft',
  orbit: 'soft',
  drift: 'soft',
  ghost: 'air',
  rise: 'air',
  dash: 'hard',
  sway: 'soft',
  hover: 'soft',
  anchor: 'hard',
  // The set pieces' moves.
  drop: 'heavy',
  parade: 'soft',
  hop: 'soft',
  boomerang: 'air',
  figure8: 'air',
  zoom: 'hard',
  loom: 'heavy',
  swing: 'soft',
  sidestep: 'soft',
  dart: 'air',
};

const BY_ID: Readonly<Record<string, VoiceId>> = {
  gnome: 'hard',
  chatter_teeth: 'hard',
  tumble_dryer: 'heavy',
  tea_cosy_ghost: 'soft',
  jelly: 'soft',
  dodgem: 'hard',
  watering_can: 'hard',
  flamingo: 'soft',
};

/** The voice of a splash on `source`. */
export function voiceFor(source: SplatSource): VoiceId {
  const named = BY_ID[source.id];
  if (named) return named;
  switch (source.kind) {
    case 'thief':
      return 'sneak';
    case 'blocker':
    case 'giant':
      return 'heavy';
    case 'treat':
      return 'treasure';
    default:
      return BY_BEHAVIOUR[source.behaviour];
  }
}
