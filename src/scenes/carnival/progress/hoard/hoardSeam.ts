/**
 * The shop's seam for the villain's hoard (`progress/hoard/`, built by the late chunk): when a villain
 * falls, the shop asks `fall` before paying his gold in one burst. A hoard that is up takes it (it
 * has paid two parts during the fight and spills the rest), and the shop pays nothing more; with no
 * hoard set (the late chunk not in, or `?arm=progress:off`) the shop pays as it always has.
 */

export const hoardSeam: {
  /** The villain fell at `at` with `total` gold owed: true when the hoard pays it. */
  fall: ((at: { readonly x: number; readonly y: number }, total: number) => boolean) | null;
  /** What the hoard has paid of this round's gold so far (read by the Big Win, `reward/bigwin/`). */
  paid: (() => number) | null;
} = { fall: null, paid: null };
