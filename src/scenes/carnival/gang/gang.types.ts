/** The shapes of a gang's data (kept apart so a world's own file can use them without importing the registry). */

export type GangRole =
  | 'fodder'
  | 'flyer'
  | 'sneak'
  | 'shooter'
  | 'thief'
  | 'bruiser'
  | 'carrier'
  | 'miniboss';


export interface GangMember {
  readonly id: string;
  /** What the doc calls it (debug read-out and the funnel; never drawn at a child). */
  readonly name: string;
  readonly role: GangRole;
  /** The painted picture it wears for now: a visitor or a regular, by id. */
  readonly art: { readonly type: 'visitor' | 'regular'; readonly id: string };
  readonly kind: 'plain' | 'treat' | 'baddie' | 'thief' | 'blocker' | 'giant';
  readonly behaviour: string;
  readonly size: number;
  readonly hp: number;
  readonly speed: number;
  readonly gold: number;
  readonly minWave: number;
  readonly weight: number;
  /** How it is on the lawn (`grounded`). */
  readonly motion: 'ground' | 'hover' | 'fly' | 'mixed' | 'still';
  /** Its marks sit here instead of `MARK_AT` (shares of size). */
  readonly brow?: { readonly x: number; readonly y: number };
  readonly scarf?: { readonly x: number; readonly y: number };
  /** Its marks are drawn this much of the usual size (a giant's are already big). */
  readonly markScale?: number;
}

/** The colours of a gang's two marks (the neckerchief, its patch, the brow and the brow's pale rim). */
export interface GangColours {
  readonly cloth: number;
  readonly patch: number;
  readonly brow: number;
  readonly edge: number;
  /** The kit item worn at the neck: the Garden's neckerchief, or a bow tie (the Funfair's, Ringmaster Grimm's own). */
  readonly kit?: 'scarf' | 'bowtie';
}

/** Everything one place's gang is: its members, the loot it may throw, what each wave theme throws, what the first seconds draw, who may shoot, and its colours. */
export interface GangSet {
  readonly members: readonly GangMember[];
  readonly loot: readonly string[];
  readonly themes: Readonly<Record<string, { icon: string; pool: readonly string[]; lead?: string }>>;
  readonly early: readonly string[];
  readonly shooters: readonly string[];
  readonly colours: GangColours;
}
