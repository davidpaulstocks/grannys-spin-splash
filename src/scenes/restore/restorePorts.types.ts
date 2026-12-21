/**
 * The ports of the Colour-In Tour's contract (LEAD ONLY), split from `restore.types.ts` to keep both
 * under 300 lines. Import them from `restore.types.ts`, which re-exports everything here.
 */

import type Phaser from 'phaser';

import type { GunDef } from '../../entities/gun/gun.types';
import type { WorldDef } from '../../entities/world/world.types';
import type { InputManager } from '../../systems/InputManager';
import type { BarrelRig } from '../show/rig/BarrelRig';
import type {
  AttentionKind,
  Beat,
  BusState,
  CastMember,
  GiftReason,
  Landing,
  LeaderState,
  Point,
  Rect,
  RestoreMark,
  RestoreRun,
  Want,
} from './restore.types';
import type { RestoreBus } from './restoreBus';

// ---------------------------------------------------------------------------------------------
// The ports
// ---------------------------------------------------------------------------------------------

/** What every module is. */
export interface RestoreModule {
  /** Called once after every port is built, in the kit's order; `ctx.ports` is readable from here on. */
  start(): void;
  /** One frame, in `restoreFrame`'s order. Not called while the scene is paused or frozen. */
  update(time: number, delta: number): void;
  destroy(): void;
}

/** A module that can take water. True: the water stops here (cast/ does not also get it). */
export interface WaterTaker {
  takeWater(landing: Landing, soakSeconds: number): boolean;
}

/** wash/: the colour that stays. */
export interface WashPort extends RestoreModule {
  /** Leaves colour at (x, y); returns how many grid cells were newly coloured (the fresh area, 0 when it was all colour already). */
  stamp(x: number, y: number, radius: number): number;
  bloom(x: number, y: number, radius: number, ms: number): void;
  floodBand(topShare: number, bottomShare: number, ms: number): void;
  floodAll(ms: number): void;
  /** Share of the picture in colour, 0 to 1. */
  coverage(): number;
  serialise(): string;
  restore(data: string): void;
}

/** hose/: point and it sprays. Landings and splashes go out on the bus (`land`, `splash`). */
export interface HosePort extends RestoreModule {
  readonly aim: Point;
  readonly flowing: boolean;
  setBlaster(gun: GunDef): void;
}

/** cast/: the musicians you colour in. Emits `soak`, `back`. */
export interface CastPort extends RestoreModule, WaterTaker {
  readonly members: readonly CastMember[];
  /** Fades hidden seats onto the stage as faded sketches over `fadeMs`. */
  show(seats: readonly number[], fadeMs: number): void;
  /** Debug and twists: water `seconds` (after power) on a seat, as if aimed at it. */
  soakSeat(seat: number, seconds: number): void;
  /** Debug: the seat comes back at once. */
  bringBack(seat: number): void;
  /** Twists: a Dry-ling drains a seat's soak by `amount` (never below `floor`). */
  drain(seat: number, amount: number, floor: number): void;
  backCount(): number;
  memberAt(x: number, y: number): CastMember | null;
  /** Fresh colour painted anywhere (`freshCells` newly coloured grid cells at `from`) feeds the glowing musician, up to `FEED_CAP_SHARE` of its need. */
  feed(freshCells: number, from: Point): void;
  /** A small call from a faded musician: a gentle pulse and a ripple (the guide asks when the player has been still). */
  call(seat: number): void;
  /** A visit resumed (a phone turned, a page reloaded): the first `count` seats stand back in colour at once, with no pop, no event and no sound. */
  restoreBack(count: number): void;
}

/** script/: one thing at a time. */
export interface ScriptPort extends RestoreModule {
  /** True while a beat holds the stage. */
  readonly busy: boolean;
  queue(beat: Beat): void;
  /** What the player can want now, or null (law 6 is broken when a beat closes with none). */
  wantInView(): Want | null;
  /** Debug: brings back the rest of the current verse. */
  finishStage(): void;
  /** Debug: plays forward to `mark`. */
  skipTo(mark: RestoreMark): void;
}

/** leader/: the bandleader's arc. Emits `cageOpen`, `leaderBack`. */
export interface LeaderPort extends RestoreModule, WaterTaker {
  readonly state: LeaderState;
  /** 0 to 1 once the cage is open. */
  readonly soak: number;
  /** A padlock beat: a spark from `from` (the last musician back), padlock `index` (0 to 2) pops. */
  padlockBeat(index: number, from: Point | null): void;
  openCage(): void;
  hop(): void;
  sniffle(): void;
  /** The cage's box on screen (seats, bus and creatures keep clear). */
  cageBox(): Rect;
  /** Where the blaster's stand stands, beside the cage. */
  standPoint(): Point;
  /** The freed leader runs to `feet` (the bus's door), shrinks and is gone; `onAboard` is told as it arrives. */
  board(feet: Point, onAboard?: () => void): void;
}

/** guide/: one glow, one hand. */
export interface GuidePort extends RestoreModule {
  readonly glows: number;
  readonly hands: number;
}

/** sound/: the band grows with the colour. Listens on the bus. */
export interface SoundPort extends RestoreModule {
  readonly open: boolean;
}

/** gifts/: blasters and the brush. Emits `giftOffered`, `giftOpened`, `blaster`. */
export interface GiftsPort extends RestoreModule, WaterTaker {
  readonly waiting: boolean;
  offer(reason: GiftReason): void;
  /** The brush's radius for the blaster in hand, px. */
  brushRadius(): number;
  /** Soak power for the blaster in hand (1 with the starter). */
  soakPower(): number;
}

/** travel/: the bus. Emits `busArrived`, `busBoarding`, `busLeaving`. */
export interface TravelPort extends RestoreModule, WaterTaker {
  readonly state: BusState;
  arrive(): void;
  board(): void;
  leave(): void;
}

/** opening/: the gust. Emits `openingDone`. */
export interface OpeningPort extends RestoreModule {
  readonly running: boolean;
  skip(): void;
}

/** twists/: creatures, Dry-lings and the boss. Emits `twist`. */
export interface TwistsPort extends RestoreModule, WaterTaker {
  /** Twists on screen now. */
  readonly active: number;
}

/** calm/: the budget and the feel. */
export interface CalmPort extends RestoreModule {
  /** Asks for a slot of attention; false when `MAX_ATTENTION_FX` are in use. */
  request(kind: AttentionKind): boolean;
  release(kind: AttentionKind): void;
  readonly attention: number;
  /** Capped at `SHAKE_MAX_PX`, `FLASH_MAX_ALPHA`, `HIT_STOP_MAX_MS`. */
  shake(px: number): void;
  flash(alpha: number): void;
  hitStop(ms: number): void;
  /** True while a hit-stop holds the frame. */
  frozen(time: number): boolean;
}

/** row/: the collected bandleaders at the stage's front edge and the next place's bubble (no words, no numbers). */
export interface RowPort extends RestoreModule {
  /** Collected leaders standing on stage now. */
  readonly shown: number;
  /** True while the next place's bubble is up. */
  readonly nextShown: boolean;
}

export interface RestorePorts {
  readonly calm: CalmPort;
  readonly wash: WashPort;
  readonly cast: CastPort;
  readonly leader: LeaderPort;
  readonly gifts: GiftsPort;
  readonly travel: TravelPort;
  readonly twists: TwistsPort;
  readonly script: ScriptPort;
  readonly hose: HosePort;
  readonly guide: GuidePort;
  readonly sound: SoundPort;
  readonly opening: OpeningPort;
  readonly row: RowPort;
}

/** The barrel rig in Granny's hands, swapped when a gift changes the blaster (null: its picture is not loaded). */
export interface RigSlot {
  rig: BarrelRig | null;
}

/** What every factory is handed. */
export interface RestoreContext {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly run: RestoreRun;
  readonly bus: RestoreBus;
  readonly input: InputManager;
  readonly rigSlot: RigSlot;
  readonly grannyId: string;
  /** Every port; throws if read before `start()`. */
  readonly ports: RestorePorts;
  /** Leaves for `placeId` (the next place) with play carried over; travel/ calls it. */
  goTo(placeId: string): void;
}
