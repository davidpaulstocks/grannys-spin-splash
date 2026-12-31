/** The shapes of a boss's ammo: what it throws, how that flies, what it leaves behind and how the boss itself moves (docs/CARNIVAL_BOSS_AMMO.md). */

/** How a missile strays from its line on the way down (it is always back on the line when it reaches the play line). */
export type MotionId =
  | 'straight'
  | 'tumble'
  | 'lob'
  | 'zigzag'
  | 'wobble'
  | 'boomerang'
  | 'bounce'
  | 'corkscrew'
  | 'flutter';

/** The small baked shapes trails, pops and landing marks are made of. */
export type BitId =
  | 'puff'
  | 'spark'
  | 'flame'
  | 'drip'
  | 'leaf'
  | 'scrap'
  | 'bubble'
  | 'flake'
  | 'ring'
  | 'chunk';

/** How a trail bit behaves once dropped: rises like steam, falls like a drip, hangs like glitter, sways like a leaf. */
export type DriftId = 'rise' | 'fall' | 'hang' | 'sway';

/** How the boss shows what it is about to throw while it winds up. */
export type TellId = 'raise' | 'twirl' | 'pump' | 'juggle' | 'rev' | 'aim' | 'conjure' | 'wind';

/** How the boss carries itself between attacks. */
export type RoamId = 'sway' | 'figure8' | 'pace' | 'bob' | 'prowl';

/** The boss's own attack move: what its body does as the missiles leave. */
export type StrikeId = 'throw' | 'lunge' | 'swoop' | 'slam' | 'rush' | 'roll' | 'hop' | 'whirl';

/** The sound a missile makes when water knocks it out of the air. */
export type PopId =
  | 'squash'
  | 'clang'
  | 'boing'
  | 'poof'
  | 'crack'
  | 'pfff'
  | 'splat'
  | 'tinkle'
  | 'bonk'
  | 'paper';

/** What a thrown thing does on the face it came back to: bursts all over him, sticks to it, bounces off his head, drops over him, or flies round his head. */
export type CameBackId = 'splat' | 'stick' | 'bounce' | 'drop' | 'orbit';

export interface TrailSpec {
  readonly bit: BitId;
  readonly tints: readonly number[];
  readonly drift: DriftId;
}

/** Everything one boss's ammo is. */
export interface AmmoDef {
  /** The boss's file prefix and the picture's name (`sprites/villains/ammo/<id>.webp`); `bomb` is the baked stand-in. */
  readonly id: string;
  /** What it is, for the docs and the debug read-out. */
  readonly name: string;
  /** Longest side on screen of one aimed at Granny, px. */
  readonly sizePx: number;
  readonly motion: MotionId;
  /** How far the motion strays, 0 to 1 of the archetype's own reach. */
  readonly amp: number;
  /** Turning speed, rad/s (the sign is the direction); 0 for none. */
  readonly spin: number;
  /** A rocking tilt: how far (rad) and how fast (Hz); 0 amplitude for none. */
  readonly rock: readonly [amp: number, hz: number];
  /** The angle the painting's nose points (rad, 0 is right, positive is down) when it should point where it flies; null to leave it upright. */
  readonly facing: number | null;
  /** It swells from this share of its size to full over the flight (a rolling snowball); 1 for none. */
  readonly growFrom: number;
  readonly trail: TrailSpec;
  readonly tell: TellId;
  readonly roam: RoamId;
  readonly strike: StrikeId;
  readonly pop: PopId;
  /** The bits a pop and a landing throw, and their colours. */
  readonly burst: TrailSpec;
  /** The colour of its glow ring and of the mark it leaves where it lands. */
  readonly glow: number;
}

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** One missile's whole flight, decided as it leaves (pure data; `flightAt` reads it). */
export interface FlightSpec {
  /** Where it leaves the boss. */
  readonly from: Pt;
  /** The control point of its curve through the air. */
  readonly via: Pt;
  /** Where it crosses the play line. */
  readonly entry: Pt;
  /** Where it ends: Granny's hands when aimed, a spot on the floor wide of her when not. */
  readonly to: Pt;
  /** Seconds from leaving to the play line: the warning. */
  readonly warnS: number;
  /** Seconds from the play line to the end. */
  readonly diveS: number;
  readonly aimed: boolean;
  /** The motion's reach in px for this flight (already capped so it is no harder to hit than a plain one). */
  readonly reachPx: number;
  /** Which way the motion leans first, -1 or 1. */
  readonly side: number;
  /** A per-missile phase so a volley does not move as one. */
  readonly seed: number;
}

/** Where a missile is at a moment of its flight. */
export interface FlightPoint {
  readonly x: number;
  readonly y: number;
  /** Its line's own point (what the warning follows). */
  readonly lineX: number;
  readonly lineY: number;
  /** 0 to 1 through the air, then 1. */
  readonly u: number;
  /** 0 before the play line, then 0 to 1 through the dive. */
  readonly dive: number;
  /** Seconds left before the play line (0 once past it). */
  readonly toLineS: number;
  readonly done: boolean;
}
