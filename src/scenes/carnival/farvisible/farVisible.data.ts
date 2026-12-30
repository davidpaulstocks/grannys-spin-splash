/**
 * Far creatures stay clearly visible (docs/GARDEN_FARVISIBLE_2026-12-30.md). The owner, on an iPhone: "Some of the creatures are very faint,
 * like in mist, barely visible at the back of the garden." Since the near floor every target lives in the far half of the lawn, where the
 * arrival fade, the small far size, the pale warm halo and the light shafts and mist all land on it.
 */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';

/** The kill switch: false and everything is as it was. `?farvisible=0` does the same in a test-link build. */
export const FARVISIBLE_ON = true;
export const FARVISIBLE_PARAM = 'farvisible';

export function farVisibleOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = FARVISIBLE_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(FARVISIBLE_PARAM) === '0');
}

export const FAR_VISIBLE = {
  /** An arriving creature (not the boss): it starts this large and this solid, is fully solid by `solidMs`, and has its size by `ms`. */
  arrive: { fromScale: 0.64, ms: 520, fromSolid: 0.82, solidMs: 320, back: 0.5 },
  /** No creature is drawn smaller than this share of its size, at any depth (the far top of the lawn drew 0.72 to 0.84). */
  minSize: 0.94,
  /** The sun's beams and the low mist are this share as strong, so they no longer wash the lanes the creatures stand in. */
  beamGain: 0.7,
  mistGain: 0.45,
  /**
   * A pale body (the fun things: balloons, cupcake, piggy bank...) on the warm glow, or in a beam, was pale on pale: its halo is a deep
   * green-ink shade instead. Colour and strength.
   */
  darkHalo: { colour: 0x1f3a2a, alpha: 0.3 },
} as const;
