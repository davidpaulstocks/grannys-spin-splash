/**
 * Asset key registry — every load.image(), setTexture() call must
 * reference a builder here so typos become compile errors (CLAUDE.md
 * §7.3 rule 11). Grannies (3 × 3 poses) are a
 * combinatorial set, so these are small deterministic key-builder
 * functions rather than a flat object literal — still no raw string
 * literals at any call site, which is the rule's actual intent.
 */

import type { InstrumentIconId } from '../audio/orchestra/icons';
import type { VisitorId } from '../entities/visitor/visitor.types';
import type { GrannyPose } from '../entities/granny/granny.types';

export const SPRITE_KEYS = {
  /** public/sprites/grannies/<id>/<pose>.webp */
  grannyPose: (grannyId: string, pose: GrannyPose): string => `granny_${grannyId}_${pose}`,
  grannyPath: (grannyId: string, pose: GrannyPose): string =>
    `sprites/grannies/${grannyId}/${pose}.webp`,

  /** public/sprites/guns/<id>/0.webp (one side-on picture, nozzle pointing right) + anchor.json */
  gun: (gunId: string): string => `gun_${gunId}`,
  gunPath: (gunId: string): string => `sprites/guns/${gunId}/0.webp`,
  /** public/sprites/guns/<id>/hero.webp: the big picture of the same crop (three times the size), loaded only when a reveal opens. */
  gunHero: (gunId: string): string => `gun_${gunId}_hero`,
  gunHeroPath: (gunId: string): string => `sprites/guns/${gunId}/hero.webp`,
  gunAnchorKey: (gunId: string): string => `gun_${gunId}_anchor`,
  gunAnchorPath: (gunId: string): string => `sprites/guns/${gunId}/anchor.json`,

  /** public/sprites/instruments/<icon>.webp — one painted instrument per icon id (INSTRUMENT_ART_BRIEF.md). */
  instrumentIcon: (icon: InstrumentIconId): string => `instrument_${icon}`,
  instrumentIconPath: (icon: InstrumentIconId): string => `sprites/instruments/${icon}.webp`,

  /** public/sprites/visitors/<id>.webp — one painted visitor per id (entities/visitor/visitorArt.data.ts). */
  visitor: (id: VisitorId): string => `visitor_${id}`,
  visitorPath: (id: VisitorId): string => `sprites/visitors/${id}.webp`,

  /** public/sprites/visitors/golden_spinner.webp — the Golden Spinner's painted golden record (not a visitor; painted in their style). */
  goldenSpinner: 'golden_spinner',
  goldenSpinnerPath: 'sprites/visitors/golden_spinner.webp',

  /** public/sprites/ui/*.webp */
  titleWordmark: 'ui_wordmark',
  /** The painted pointing hand of the first-run hint (public/sprites/ui/hint_hand.webp). */
  hintHand: 'ui_hint_hand',
  hintHandPath: 'sprites/ui/hint_hand.webp',
  titleFlourish: 'ui_title_flourish',
  /** The same frame painted tall, for a phone held upright; loaded in place of the wide one. */
  titleFlourishTall: 'ui_title_flourish_tall',
  titleFlourishPath: 'sprites/ui/title_flourish.webp',
  titleFlourishTallPath: 'sprites/ui/title_flourish_tall.webp',

  /** public/sprites/ui/buttons/pause.webp — the touch-only pause control. */
  pauseButton: 'ui_pause',
  pauseButtonPath: 'sprites/ui/buttons/pause.webp',

  /**
   * public/sprites/map/: the painted world map in slices (tools/stitch-map.py). The tall map's
   * slices (`map_<n>.webp`, top first) are for a phone held upright; the wide map's
   * (`mapwide_<n>.webp`, left first) for a screen held sideways. Loaded by the map scene only.
   */
  mapSlice: (wide: boolean, index: number): string => `map_${wide ? 'wide' : 'tall'}_${index}`,
  mapSlicePath: (wide: boolean, index: number): string =>
    `sprites/map/${wide ? 'mapwide' : 'map'}_${index}.webp`,

  /** public/sprites/bandleaders/<world id>.webp: the cartoon animal who leads a world's band (entities/bandleader). Fetched on demand. */
  bandleader: (worldId: string): string => `bandleader_${worldId}`,
  bandleaderSad: (worldId: string): string => `bandleader_${worldId}_sad`,
  bandleaderSadPath: (worldId: string): string => `sprites/bandleaders/${worldId}_sad.webp`,
  bandleaderPath: (worldId: string): string => `sprites/bandleaders/${worldId}.webp`,
  /** public/sprites/drylings/<id>.webp: the five Dry-lings. Fetched on demand. */
  dryling: (id: string): string => `dryling_${id}`,
  drylingPath: (id: string): string => `sprites/drylings/${id}.webp`,
  /** public/sprites/ui/<id>.webp: the six map objects (chests, watering can, map coin and star, signpost). Fetched on demand. */
  mapObject: (id: string): string => `map_object_${id}`,
  mapObjectPath: (id: string): string => `sprites/ui/${id}.webp`,
  /** public/sprites/ui/padlock2/<id>.webp: the Carnival's premium padlock (dull, gold, open, piece_1..6, gem_1..3; docs/PADLOCK_ART.md). */
  padlock2: (id: string): string => `ui_padlock2_${id}`,
  padlock2Path: (id: string): string => `sprites/ui/padlock2/${id}.webp`,
} as const;

export const AUDIO_KEYS = {} as const;
export const ICON_KEYS = {} as const;
