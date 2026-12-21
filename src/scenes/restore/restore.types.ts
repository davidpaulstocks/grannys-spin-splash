/**
 * The contract of the Colour-In Tour (docs/FINAL_STRATEGY.md, Appendix B made real). LEAD ONLY.
 *
 * The scene is made of twelve modules, one folder each (wash/, hose/, cast/, script/, leader/,
 * guide/, sound/, gifts/, travel/, opening/, twists/, calm/). Each folder's `index.ts` exports one
 * factory, `create<Name>(ctx)`, returning its port (in `restorePorts.types.ts`, re-exported here). A lane replaces the body behind its
 * factory and never edits this file, `restore.data.ts`, `restoreKit.ts` or `restoreFrame.ts`.
 *
 * Rules every module keeps:
 * - Modules meet only through these ports, the shared `RestoreRun` and the event bus.
 * - A constructor never calls another port; `ctx.ports` may be read from `start()` on.
 * - Water reaches a module only through `takeWater` (routed by `restoreFrame.routeWater`, in a
 *   fixed order) or through the bus's `land` event; the colour layer stamps every landing.
 * - Nothing appears because time passed (law 3): no `delayedCall`, `addEvent`, `setTimeout` or
 *   `setInterval` outside `script/beatQueue.ts`, tweens and the guide's stillness check.
 */

import type { GunDef } from '../../entities/gun/gun.types';

export type {
  CalmPort,
  CastPort,
  GiftsPort,
  GuidePort,
  HosePort,
  LeaderPort,
  OpeningPort,
  RestoreContext,
  RestoreModule,
  RestorePorts,
  RigSlot,
  RowPort,
  ScriptPort,
  SoundPort,
  TravelPort,
  TwistsPort,
  WashPort,
  WaterTaker,
} from './restorePorts.types';

// ---------------------------------------------------------------------------------------------
// Plain shapes
// ---------------------------------------------------------------------------------------------

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A thing is faded (pencil, still, silent), soaking (taking colour) or back (colour, playing, for good). `hidden`: not on stage yet. */
export type CastState = 'hidden' | 'faded' | 'soaking' | 'back';
export type CastSize = 'small' | 'medium' | 'large';

/** One musician of the place's band. Owned and changed by cast/ only; everyone else reads. */
export interface CastMember {
  /** The score's line-up index (0 joins first). */
  readonly seat: number;
  readonly size: CastSize;
  readonly x: number;
  readonly y: number;
  /** Radius on screen, px. */
  readonly r: number;
  state: CastState;
  /** 0 to 1; never falls except under a Dry-ling. */
  soak: number;
}

export type LeaderState = 'caged' | 'open' | 'soaking' | 'back';
export type BusState = 'away' | 'arriving' | 'parked' | 'boarding' | 'leaving' | 'gone';

/** One water landing, as the hose reports it. `seconds` is water time before soak power (a splash is `SPLASH_SOAK_S`). */
export interface Landing {
  readonly x: number;
  readonly y: number;
  readonly seconds: number;
  /** True for a press (a bigger blot); false for the stream. */
  readonly splash: boolean;
}

/** What the player can want next; law 6 asks that one is always in view before a beat closes another. */
export type Want = 'fadedMusician' | 'wrappedGift' | 'padlock' | 'cagedLeader' | 'nextAnimalOnBus';

export type BeatKind =
  | 'fadeIn'
  | 'padlock'
  | 'gift'
  | 'breath'
  | 'sky'
  | 'busArrives'
  | 'cageOpen'
  | 'leaderBack'
  | 'chorus'
  | 'busLeaves'
  | 'twist';

/** One beat of the script. Beats run one at a time, `BEAT_GAP_MS` apart (script/beatQueue.ts). */
export interface Beat {
  readonly kind: BeatKind;
  /** How long the beat holds the stage, ms. */
  readonly ms: number;
  /** Wait at least this long after it is queued (a twist's delay after the player's own step), ms. */
  readonly afterMs?: number;
  /** True when this beat finishes something the player was working toward. */
  readonly closes: boolean;
  run(): void;
}

/** Why a wrapped box is offered. */
export type GiftReason = 'padlock' | 'finale';
export type TwistKind = 'creature' | 'dry' | 'boss';
/** Things that ask for the player's eye; calm/ allows `MAX_ATTENTION_FX` at once. */
export type AttentionKind = 'glow' | 'hand' | 'pop' | 'spark' | 'gift' | 'card' | 'twist' | 'bus';
/** Points a debug walk can skip to (`__restoreDebug.skipTo`). */
export type RestoreMark =
  | 'firstBack'
  | 'padlock1'
  | 'padlock2'
  | 'padlock3'
  | 'leaderBack'
  | 'busLeaves';

// ---------------------------------------------------------------------------------------------
// The run: plain state the scene and every module share
// ---------------------------------------------------------------------------------------------

export interface RestoreRun {
  readonly placeId: string;
  /** The place's position on the journey (0 is the Garden). */
  readonly placeIndex: number;
  readonly musicians: number;
  /** The very first launch of this player (the gust may play). */
  readonly firstEver: boolean;
  /** The blaster in Granny's hands; gifts/ changes it and emits `blaster`. */
  blaster: GunDef;
  /** Verses finished, 0 to 3. */
  stage: 0 | 1 | 2 | 3;
  /** Padlocks popped on the cage, 0 to 3. */
  padlocks: number;
  leader: LeaderState;
  bus: BusState;
  /** The first input has happened. */
  started: boolean;
  /** Poki has been told play is on (`startPlay` / `stopPlay`), and whether it was when paused. */
  live: boolean;
  wasLive: boolean;
  /** The bus has left or the scene is shutting down: nothing more may happen. */
  leaving: boolean;
  /** Scene time soak last rose anywhere (the guide's stillness clock), ms. */
  lastSoakAt: number;
  /** Scene time of the last input of any kind, ms. */
  lastInputAt: number;
}

// ---------------------------------------------------------------------------------------------
// The event bus
// ---------------------------------------------------------------------------------------------

export interface RestoreEvents {
  firstInput: undefined;
  land: Landing;
  splash: Point;
  soak: { readonly member: CastMember; readonly gained: number };
  back: { readonly member: CastMember };
  fadeIn: { readonly seats: readonly number[] };
  stageDone: { readonly stage: 1 | 2 | 3 };
  padlock: { readonly index: number };
  giftOffered: { readonly reason: GiftReason };
  giftOpened: { readonly gunId: string };
  blaster: { readonly gun: GunDef };
  cageOpen: undefined;
  leaderBack: undefined;
  chorus: undefined;
  busArrived: undefined;
  busBoarding: undefined;
  busLeaving: { readonly nextPlaceId: string | null };
  twist: { readonly kind: TwistKind; readonly phase: 'start' | 'complete' };
  beat: { readonly kind: BeatKind; readonly phase: 'start' | 'end' };
  openingDone: undefined;
  pause: undefined;
  resume: undefined;
}

export type RestoreEventName = keyof RestoreEvents;

// ---------------------------------------------------------------------------------------------
// Debug
// ---------------------------------------------------------------------------------------------

export interface RestoreDebugState {
  readonly placeId: string;
  readonly placeIndex: number;
  readonly stage: number;
  readonly padlocks: number;
  readonly leader: LeaderState;
  readonly bus: BusState;
  readonly live: boolean;
  readonly blaster: string;
  readonly coverage: number;
  readonly attention: number;
  readonly glows: number;
  readonly hands: number;
  readonly aim: Point;
  readonly flowing: boolean;
  readonly members: readonly { seat: number; state: CastState; soak: number; size: CastSize }[];
}

export interface RestoreDebugHooks {
  state(): RestoreDebugState;
  soak(seat: number, seconds: number): void;
  bringBack(seat: number): void;
  finishStage(): void;
  skipTo(mark: RestoreMark): void;
}
