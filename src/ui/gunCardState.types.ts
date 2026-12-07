/** What the gun panel shows for one gun: plain data, drawn by `GunHero`. */

/** One line of the panel. With `to` it reads "prefix from → to" and can count; without, "prefix from". */
export interface GunCardRow {
  readonly prefix: string;
  readonly from: number;
  readonly to?: number;
  readonly format: (value: number) => string;
}

/** What the panel shows for one gun. */
export interface GunCardState {
  readonly gunId: string;
  readonly owned: boolean;
  /** 1 to `MAX_GUN_LEVEL`; ignored when not owned. */
  readonly level: number;
  /** The lines under the pips (owned) or the one line saying what the gun does. */
  readonly rows: readonly GunCardRow[];
  /** Coins the action costs; null at the maximum level. */
  readonly price: number | null;
  readonly canAfford: boolean;
  /** A gun not owned that may be previewed (not a mystery far up the ladder): shows SEE IT BLAST. */
  readonly canBlast?: boolean;
  /** The next blaster, not yet affordable: it may be had now for a rewarded video. */
  readonly canGetByAd?: boolean;
}
