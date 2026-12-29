/** The shapes the blaster shares with its hosts and its control schemes. */

import type Phaser from 'phaser';

import type { BoltPath } from '../launchers/payloads/boomerang';
import type { AssistTarget } from '../powerRules';
import type { Shot } from '../skill/shotRules';
import type { BlastOrder } from '../charge/blastHost';

/** Something a bolt can hit this frame: a target or a boss missile. */
export interface Hittable {
  x: number;
  y: number;
  r: number;
  id: number;
  /** A target, a boss missile, the sprayable cage, the Gong (`ref` is its strike handler) or a prop. */
  kind: 'target' | 'missile' | 'cage' | 'gong' | 'prop';
  ref: unknown;
}

export interface Bolt {
  img: Phaser.GameObjects.Image;
  /** Aimed at a fixture: no homing, no ricochet. */
  fixed: boolean;
  alive: boolean;
  x: number;
  y: number;
  /** Where it was at the start of this frame's step. */
  prevX: number;
  prevY: number;
  angle: number;
  left: number;
  size: number;
  pierce: number;
  ricochets: number;
  tier: number;
  /** The very first shot: always a bullseye. */
  perfect: boolean;
  /** Fired on a fresh press; aimed at the cage (flies over the rest). */
  press: boolean;
  cageOnly: boolean;
  /** Locked on a prize: tested only against the thing with this id, until it is hit. */
  onlyId?: number | undefined;
  /** Lands exactly where aimed: no homing. */
  exact?: boolean;
  /** Launcher traits (launchers/boltSetup.ts): flight speed multiple, splash radius px, the puddle left, a landing on the floor hops on, camera thump. */
  speed?: number;
  splash?: number;
  puddle?: { s: number; r: number } | null;
  floorBounce?: boolean;
  shake?: number;
  /** Flight since the last trail drop, px. */
  trailAcc?: number;
  /** The throw it came from: a quick lob, a pull or a PERFECT (`skill/`); null for older paths. */
  shot?: Shot | null;
  /**
   * Payload traits, set only with the `pay` arm on (launchers/payloads/): the bomblets a cluster bursts
   * into where it lands, a roller's roll, a mega's aftershock ring (px) and marker, and how much wider
   * than its body it hits (a rolling ball bowls wide).
   */
  cluster?: { count: number; splash: number; hop?: number } | null;
  roll?: RollState | null;
  aftershock?: number;
  mega?: boolean;
  reachMul?: number;
  /** It flies over everything while more than this many px of its way are left (a thrown roller, a mega). */
  over?: number | null;
  /** Where the throw lands (depth-aware cue): creatures not at it are flown over, so what the cue showed is what the bomb hits. */
  landAt?: { x: number; y: number };
  /** The calm Garden's long flight: still too high to touch anything. */
  high?: boolean;
  /** A slow engine's splash where the bolt ends, px. */
  landSplash?: number;
  /**
   * The phase-2 payloads (`pay` arm): a seeker dart's own creature, a boomerang's loop, a geyser's
   * columns (they erupt where it burrows) and a sticky blob's catch (it stays where it lands).
   */
  seek?: { id: number | null } | null;
  path?: BoltPath | null;
  burrow?: { columns: number; seconds: number; foot: number; shake: number } | null;
  stick?: { r: number; s: number } | null;
  /** Phase 3: what happens where it lands (a rain cloud, a wave, a freeze, a vortex), a pinball's bounces, a bola. */
  landing?: { kind: 'rain' | 'wave' | 'freeze' | 'vortex'; r: number; s: number } | null;
  bounce?: { left: number; dings: number; at: { x: number; y: number } } | null;
  bola?: { bar: number; wrapped: boolean } | null;
  hits: Set<number>;
  /** Side-wall bounces made this flight, and how many it may make (`wallbounce/`; set at every launch). */
  walls?: number;
  wallMax?: number;
  /** The shot as it sat in the pouch or cup at release, for its flight to grow from (absent: no pull). */
  seated?: SeatedLook | undefined;
  /** A two-part rig's shot waiting in the cup until the arm swings back to rest (controls/heldShot.ts). */
  held?: HeldShot | undefined;
}

/** How the shot in the pouch or cup was drawn: its picture, its size on screen (px), its turn, and when. */
export interface SeatedLook {
  readonly key: string;
  readonly w: number;
  readonly h: number;
  readonly rotation: number;
  readonly at: number;
}

/** A shot held in the cup: released at `at`, it flies at `until` toward the point aimed at, turned `off`. */
export interface HeldShot {
  readonly at: number;
  readonly until: number;
  readonly x: number;
  readonly y: number;
  readonly off: number;
}

/** A roller's state: in the air (it touches nothing) until its touchdown, then rolling the rest of its way. */
export interface RollState {
  air: boolean;
  /** Its way from the touchdown to where it stops, px. */
  rest: number;
  /** Its splash and thump where it stops, and the splash on every thing it bowls. */
  endSplash: number;
  endShake: number;
  bowl: number;
}

/** A bolt meeting the boss's shield: bounced off it now, flying on to it, or not concerned. */
export type Deflect = 'bounce' | 'later' | 'no';

export interface FireHost {
  hittables(): readonly Hittable[];
  /** A bolt reached `h`; `off` px from its centre. Returns nothing: the scene resolves the hit. */
  onHit(h: Hittable, bolt: Bolt, off: number, px: number, py: number): void;
  /** Each frame a bolt moves (dx, dy), reaching `h` (null: nothing): it bounces off the boss's shield now (spent, unlanded), later (it flies on to the shield) or not. */
  deflect?(h: Hittable | null, bolt: Bolt, dx: number, dy: number): Deflect;
  muzzle(): { x: number; y: number };
  /** How long the shot just let go of waits in the cup, ms: a two-part rig's arm reaching rest (absent or 0: it flies at once). */
  shotHold?(): number;
  /** The sling is drawn back this far (0 to 1); the launcher picture follows. */
  pull?(fraction: number): void;
  /** Where the launcher's band is tied, on screen (null: none marked, the band is drawn beside the muzzle). */
  forks?(): { l: { x: number; y: number }; r: { x: number; y: number } } | null;
  /** Targets that can be pulled onto (solid, on screen). */
  assistTargets(): { t: AssistTarget; id: number; seen?: { x: number; y: number } }[];
  runMs(): number;
  chain(): number;
  tier(): number;
  /** Before the very first shot: lets the scene put a target under the pointer. */
  beforeFirstShot(aimX: number, aimY: number): void;
  /** The aim pulled onto a sprayable cage when near one (else null). */
  cageAim?(x: number, y: number): { x: number; y: number } | null;
  /** The lit cage target and how far from its edge an aim is pulled onto it (null when none is lit). */
  cageTarget?(): { x: number; y: number; r: number; reach: number; final?: boolean } | null;
  /** The lock-on has just locked (or handed over to) creature `id`: it gives a tiny pop. */
  onLock?(id: number): void;
  /** A shot has left the muzzle. */
  onShot(first: boolean, aimX: number, aimY: number, touch: boolean): void;
  /** A boomerang came home at (x, y) and was caught: its small bonus, and the next shot ready at once. */
  caught?(x: number, y: number): void;
  /** A charged blast (`charge/`): everything in its path pops; `onPop` hears each pop's pay. */
  blast?(o: BlastOrder, onPop: (gold: number) => void): number;
}

/** How one shot differs from a plain press at the aim. */
export interface ShotOptions {
  press?: boolean;
  /** The aim point is already resolved (a sling or flick did its own assist): skip the tap assist. */
  resolved?: boolean;
  /** With `resolved`: the aim sits on a fixture. */
  fixed?: boolean;
  /** Full assist, wide reach (the first shots of a new player). */
  forgiving?: boolean;
  /** Radians added to the shot's angle (a fan of bolts). */
  angleOffset?: number;
  /** Angle offsets, one bolt each. */
  spread?: readonly number[];
  sizeMul?: number;
  /** The bolt flies over everything to the cage (a line aim pulled onto the lit cage). */
  cageOnly?: boolean;
  /** The bomb lands exactly at the aim point: no overshoot, no homing (the sling's shown ring). */
  exact?: boolean;
  /** No sound, kick or begin: a bolt of a fan beyond the first. */
  quiet?: boolean;
  /** The kind of throw (`skill/shotRules.ts`). */
  shot?: Shot | undefined;
}
