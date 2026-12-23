/** The target defs that draw the set pieces, their broken-off bits and the big moments' own targets (`targetDef` finds them; they are never drawn from a wave's pool). */

import type Phaser from 'phaser';

import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';
import {
  BALLOON_ID,
  BALLOON_KEY,
  PARADE,
  PINATA,
  PINATA_ID,
  PINATA_KEY,
} from '../bigmoment/bigMoment.data';
import { regularFlungKey } from '../regulars';
import type { TargetArt, TargetDef } from '../targets.data';
import { BIT, PIECE_SPEED } from './setPieces.data';
import { SET_PIECES, piecesOf, type SetPiece } from './setPieceRules';

/** The def id of the small ones a split piece breaks into. */
export const bitId = (pieceId: string): string => `${pieceId}_bit`;

const flung = (art: TargetArt): { flung?: string } =>
  art.type === 'regular' ? { flung: regularFlungKey(art.id) } : {};

function pieceDef(p: SetPiece): TargetDef {
  return {
    id: p.id,
    art: p.art,
    // A critter is a prize (it spills coins and the aim prefers it); the big ones are plain: nothing here is a threat.
    kind: p.role === 'critter' ? 'treat' : 'plain',
    behaviour: p.move,
    size: p.size,
    hp: p.hp,
    shield: p.shield,
    speed: p.extras.speed ?? PIECE_SPEED,
    gold: p.gold,
    minWave: 99,
    weight: 0,
    ...flung(p.art),
  };
}

function bitDef(p: SetPiece): TargetDef[] {
  const s = p.extras.split;
  if (!s) return [];
  return [
    {
      id: bitId(p.id),
      art: { type: 'visitor', id: s.art },
      kind: 'plain',
      behaviour: 'bounce',
      size: BIT.sizePx,
      hp: 1,
      shield: 0,
      speed: BIT.speed,
      gold: BIT.gold,
      minWave: 99,
      weight: 0,
    },
  ];
}

const MOMENT_DEFS: readonly TargetDef[] = [
  {
    id: BALLOON_ID,
    art: { type: 'baked', key: BALLOON_KEY },
    kind: 'treat',
    behaviour: 'parade',
    size: PARADE.sizePx,
    hp: 1,
    shield: 0,
    speed: PIECE_SPEED,
    gold: PARADE.gold,
    minWave: 99,
    weight: 0,
  },
  {
    id: PINATA_ID,
    art: { type: 'baked', key: PINATA_KEY },
    kind: 'treat',
    behaviour: 'swing',
    size: PINATA.sizePx,
    hp: PINATA.splashes,
    shield: 0,
    speed: PIECE_SPEED,
    gold: PINATA.gold,
    minWave: 99,
    weight: 0,
  },
];

/** Queues the pictures of `placeId`'s set pieces (only that world's: a few small files). */
export function queueSetPieceArt(scene: Phaser.Scene, placeId: string): void {
  for (const id of PINATA.treats)
    queuePicture(
      scene,
      SPRITE_KEYS.visitor(id as VisitorId),
      SPRITE_KEYS.visitorPath(id as VisitorId),
    );
  for (const p of piecesOf(placeId)) {
    const arts = [
      p.art.type === 'visitor' ? p.art.id : null,
      p.extras.shield?.art,
      p.extras.split?.art,
    ];
    for (const id of arts)
      if (id) queuePicture(scene, SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
  }
}

/** The def id of a treat the pinata throws out (it bounces, so it can be splashed for more). */
export const pinataTreatId = (treat: string): string => `bm_t_${treat}`;

const TREAT_GOLD = 40;
const TREAT_PX = 112;

/** The treats a pinata throws: the same pictures as the ordinary treats, bouncing. */
const TREAT_DEFS: readonly TargetDef[] = [...new Set(PINATA.treats)].map((id) => ({
  id: pinataTreatId(id),
  art: { type: 'visitor', id: id as VisitorId },
  kind: 'treat' as const,
  behaviour: 'bounce' as const,
  size: TREAT_PX,
  hp: 1,
  shield: 0,
  speed: BIT.speed,
  gold: TREAT_GOLD,
  minWave: 99,
  weight: 0,
}));

export const SET_PIECE_TARGETS: readonly TargetDef[] = [
  ...SET_PIECES.flatMap((p) => [pieceDef(p), ...bitDef(p)]),
  ...MOMENT_DEFS,
  ...TREAT_DEFS,
];
