/**
 * The set pieces' pure rules (unit-tested): who a world's special characters are, what each is worth,
 * and the plan of a round, which gives every wave after the first at most one feature (a set piece or
 * the world's big bonus moment), so two never share the stage.
 */

import { rewardOn } from '../reward/rewardSwitch';
import {
  MOMENT_AT_MS,
  MOMENT_HOLD_MS,
  MOMENT_WAVE,
  type MomentKind,
} from '../bigmoment/bigMoment.data';
import { setOf } from '../worlds/gangSets';
import { momentIds, momentIn } from '../bigmoment/bigMomentRules';
import { WAVES_PER_ROUND } from '../carnival.data';
import type { BehaviourId, TargetArt } from '../targets.data';
import { paceFor, playsSlot } from '../waves/placePace';
import { themeSequence } from '../waves/waveRules';
import type { WaveTheme } from '../waves/waveThemes.data';
import { rapidNow, swingStayMs } from '../rapidfire/rapidRules';
import { SMALL_PX, STAY_S } from './setPieceMotion.data';
import { isSetPieceMove } from './setPieceMoves';
import {
  BASE_SIZE_PX,
  DODGE,
  PIECE_PAY,
  PIECE_ROWS,
  type PieceExtras,
  type Role,
} from './setPieces.data';
import { stageOf } from '../wheel/stage';

export interface SetPiece {
  /** Its target def's id. */
  readonly id: string;
  readonly placeId: string;
  readonly role: Role;
  readonly art: TargetArt;
  readonly move: BehaviourId;
  /** Longest side on screen, px (before the upright scale). */
  readonly size: number;
  /** Splashes on its body, and on a shield before that. */
  readonly hp: number;
  readonly shield: number;
  readonly gold: number;
  readonly themes: readonly string[];
  readonly extras: PieceExtras;
}

const round5 = (v: number): number => Math.round(v / PIECE_PAY.roundTo) * PIECE_PAY.roundTo;

/** What a piece is worth: more for more splashes, for a move that is harder to hit, and much more for a small quick one. */
export function pieceGold(move: BehaviourId, splashes: number, size: number): number {
  const work = Math.pow(Math.max(1, splashes), PIECE_PAY.splashPower);
  const small = size < SMALL_PX ? PIECE_PAY.smallBonus : 1;
  return round5(PIECE_PAY.perSplash * work * (DODGE[move] ?? 1) * small);
}

/** Every set piece, world by world. */
export const SET_PIECES: readonly SetPiece[] = PIECE_ROWS.map(
  ([placeId, role, art, move, scale, splashes, themes, extras]) => {
    const size = Math.round(BASE_SIZE_PX * scale);
    const shield = extras?.shield?.hits ?? 0;
    return {
      id: `sp_${placeId}_${role}`,
      placeId,
      role,
      art,
      move,
      size,
      hp: splashes,
      shield,
      gold: pieceGold(move, splashes + shield, size),
      themes,
      extras: extras ?? {},
    };
  },
);

const BY_ID = new Map(SET_PIECES.map((p) => [p.id, p] as const));

/** The set piece with def id `id`, or undefined for anything else. */
export const setPieceOf = (id: string): SetPiece | undefined => BY_ID.get(id);

/** A world's set pieces: star, co-star, critter (those it has). */
export function piecesOf(placeId: string): SetPiece[] {
  return SET_PIECES.filter((p) => p.placeId === placeId);
}

/** How long a piece may be out, ms: its move's whole stay and a little over. */
export function stayMs(move: BehaviourId): number {
  if (move === 'swing' && rapidNow()) return swingStayMs();
  return (isSetPieceMove(move) ? STAY_S[move] : 10) * 1000 + 500;
}

/** The extra a looming piece pays when it is splashed `nearness` (0 far to 1 right up close) of the way in. */
export function lateBonus(gold: number, nearness: number): number {
  return Math.round(gold * PIECE_PAY.lateBonus * Math.max(0, Math.min(1, nearness)));
}

/** A place's index on the journey (0 for an unknown place). */
export function journeyIndex(placeId: string): number {
  return Math.max(0, stageOf(placeId));
}

/** One wave's feature: what is thrown, when in the wave's run, and how long the wave waits for it. */
export interface Feature {
  /** The wave of the round, 2 to 5. */
  readonly wave: number;
  readonly kind: Role | 'moment';
  readonly moment?: MomentKind;
  /** The target defs thrown (none for the Great Gong, which its own director flies). */
  readonly ids: readonly string[];
  readonly atMs: number;
  readonly holdMs: number;
}

/** The waves each role would like, best first. The star comes early, the critter is the last thrill before the boss. */
const ROLE_WAVES: Readonly<Record<Role, readonly number[]>> = {
  star: [2, 4, 5, 3],
  costar: [4, 5, 2, 3],
  critter: [5, 4, 2, 3],
};
/** A piece enters this long into its wave's run, ms: the wave has begun, the stage is not yet crowded. */
const ENTER_MS: Readonly<Record<Role, number>> = { star: 3000, costar: 3000, critter: 2400 };
/** The stage while a feature is due or out: no more than this many ordinary creatures with it, from this long before. */
export const STAGE = { cap: 6, clearMs: 1200 } as const;

const plans = new Map<string, Feature[]>();

/** The one a world keeps with the new win and wheel. */
function oneFeature(all: readonly Feature[]): Feature[] {
  const kept = all.find((f) => f.kind === 'star') ?? all.find((f) => f.kind === 'moment') ?? all[0];
  return kept ? [kept] : [];
}

/** The features of lap `round` (0-based) in `placeId`, by wave. Pure: the same place and lap always give the same plan. */
export function featurePlan(placeId: string, round: number): Feature[] {
  // A place's plan is another one once its gang is in (its pack arrives before it is played).
  const gang = placeId !== 'garden' && setOf(placeId) !== undefined;
  const one = rewardOn();
  const key = `${placeId}|${round}|${gang}|${one}`;
  const had = plans.get(key);
  if (had) return had;
  const themes: WaveTheme[] = themeSequence(placeId, round);
  // Wave 1 has no feature unless the world's pace opens with its star, nor does a slot it does not play (`placePace`).
  const pace = paceFor(placeId);
  const taken = new Set<number>(pace.pieceIn === 1 ? [] : [1]);
  for (let w = 2; w <= WAVES_PER_ROUND; w++) if (!playsSlot(placeId, w)) taken.add(w);
  const avoid = new Set<number>();
  // A wave that already has its own big one (the bloomers) is left to it.
  themes.forEach((t, i) => {
    if (t.lead) taken.add(i + 1);
  });
  const out: Feature[] = [];
  const kind = momentIn(journeyIndex(placeId), round, gang);
  const wave = [pace.momentIn ?? MOMENT_WAVE[kind], MOMENT_WAVE[kind], 3, 4].find(
    (w) => w > 1 && !taken.has(w),
  );
  if (wave !== undefined) {
    taken.add(wave);
    // The Gong rings the whole screen: the wave before it is kept clear of set pieces too.
    if (kind === 'gong') {
      taken.add(wave - 1);
      // The wave after it is a last resort for a piece: the Gong keeps well clear of them.
      avoid.add(wave + 1);
    }
    out.push({
      wave,
      kind: 'moment',
      moment: kind,
      ids: momentIds(kind),
      atMs: MOMENT_AT_MS[kind],
      holdMs: MOMENT_HOLD_MS[kind],
    });
  }
  for (const p of piecesOf(placeId)) {
    const liking = ROLE_WAVES[p.role];
    const prefs = p.role === 'star' && pace.pieceIn ? [pace.pieceIn, ...liking] : liking;
    const free = prefs.filter((w) => w <= WAVES_PER_ROUND && !taken.has(w));
    const calm = free.filter((w) => !avoid.has(w));
    const from = calm.length > 0 ? calm : free;
    const liked = from.find((w) => p.themes.includes(themes[w - 1]?.id ?? ''));
    const opener = p.role === 'star' && pace.pieceIn && free.includes(pace.pieceIn);
    const w = opener ? pace.pieceIn : (liked ?? from[0]);
    if (w === undefined) continue;
    taken.add(w);
    out.push({
      wave: w,
      kind: p.role,
      ids: [p.id],
      atMs: ENTER_MS[p.role],
      holdMs: stayMs(p.move),
    });
  }
  // One goal in the fight: the world's own star piece (its moment where it has none) and nothing else.
  if (one) out.splice(0, out.length, ...oneFeature(out));
  out.sort((a, b) => a.wave - b.wave);
  plans.set(key, out);
  return out;
}

/** The feature of wave `inRound` (1 to 5) of lap `round`, or null. */
export function featureFor(placeId: string, inRound: number, round: number): Feature | null {
  return featurePlan(placeId, round).find((f) => f.wave === inRound) ?? null;
}

/** The wave a world's Great Gong may ring in on lap `round`, or null where the world's moment is another. */
export function gongWave(placeId: string, round: number): number | null {
  return featurePlan(placeId, round).find((f) => f.moment === 'gong')?.wave ?? null;
}

/** `theme` with the wave's featured character named, so the wave's row of pictures can show it (the big one in the middle). */
export function featuredTheme(
  theme: WaveTheme,
  placeId: string,
  inRound: number,
  round: number,
): WaveTheme {
  const star = featureFor(placeId, inRound, round)?.ids[0];
  return star && !theme.lead ? { ...theme, star } : theme;
}

/** What the feed reads of a wave's flow. */
export interface FeedFlow {
  readonly phase: string;
  readonly runMs: number;
  noteExtra(holdMs?: number): void;
}

const NONE: readonly string[] = [];

/** Hands the wave director each wave's feature once, at its moment; and says how full the stage may be meanwhile. */
export class FeatureFeed {
  private _wave = -1;
  private _sent = false;
  private _f: Feature | null = null;

  /** The defs to throw now in global wave `wave` (wave `inRound` of lap `round`); the flow is told to wait for them. */
  due(
    placeId: string,
    wave: number,
    inRound: number,
    round: number,
    flow: FeedFlow,
  ): readonly string[] {
    if (wave !== this._wave) {
      this._wave = wave;
      this._sent = false;
      this._f = featureFor(placeId, inRound, round);
    }
    const f = this._f;
    if (!f || this._sent || flow.phase !== 'run' || flow.runMs < f.atMs) return NONE;
    this._sent = true;
    f.ids.forEach(() => flow.noteExtra(f.holdMs));
    return f.ids;
  }

  /** The most the wall may hold `runMs` into the wave: fewer while its feature is about to enter or is out. */
  cap(runMs: number): number {
    const f = this._f;
    if (!f || f.ids.length === 0) return Infinity;
    const on = runMs >= f.atMs - STAGE.clearMs && runMs <= f.atMs + f.holdMs;
    return on ? STAGE.cap + (this._sent ? f.ids.length : 0) : Infinity;
  }

  /** A new round: the wave's feature may be dealt again. */
  reset(): void {
    this._wave = -1;
  }
}
