/** What the launcher shop asks of the purse (`ShopPurse`), so the shop needs only a few lines of hooks. */

export interface PurseLink {
  /** The bar's fill for `fill` (the share of `price` whose coins have landed): it follows the purse's shown number, never ahead of `fill`, and drains during a spend. */
  barShare(fill: number, price: number): number;
  /** A purchase of `id` for `price`; `staged` when the unlock moment shows it. True when the purse takes the bar's spend. */
  bought(id: string, price: number, staged: boolean): boolean;
  /** The next launcher's shape in the ring after a staged purchase: 0 (an empty ring), then its pop, 1 when shown. */
  nextIn(): number;
  /** The purse's money bag: every coin flies here and coins taken leave from here. */
  point(): { x: number; y: number };
}
