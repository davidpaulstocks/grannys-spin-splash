/** What a 3D shot is made of and how it behaves. */

export type ProjectileId =
  | 'shark_balloon'
  | 'bubble'
  | 'water_rocket'
  | 'slime_blob'
  | 'snow_balloon'
  | 'jelly'
  | 'paper_dart'
  | 'water_planet';

/** The small bits a shot sheds and bursts into: a droplet stretched along its flight, a tumbling scrap, a chip of ice. */
export type BitShape = 'drop' | 'scrap' | 'chip';

export interface TrailSpec {
  /** One bit is shed every this many px flown. */
  readonly everyPx: number;
  /** A bit's size, as a share of the shot's radius. */
  readonly size: number;
  readonly lifeS: number;
  /** The share of the shot's own speed a bit keeps, and how far it strays, px/s. */
  readonly keep: number;
  readonly stray: number;
}

export interface BurstSpec {
  readonly count: number;
  readonly speed: number;
  /** Extra speed up the screen, and the most toward the eye, px/s. */
  readonly up: number;
  readonly towardEye: number;
  readonly size: number;
  readonly lifeS: number;
}

export interface ProjectileSpec {
  readonly id: ProjectileId;
  /** Turns about its own flight line, radians a second. */
  readonly spin: number;
  /** The jelly wobble: how much, how many times a second. */
  readonly wobble: number;
  readonly wobbleHz: number;
  readonly bit: BitShape;
  /** The bits' colours, dealt in turn. */
  readonly bits: readonly number[];
  /** How a bit falls, px/s2: a bubble's float, a scrap's flutter. */
  readonly gravity: number;
  readonly trail: TrailSpec;
  readonly burst: BurstSpec;
}
