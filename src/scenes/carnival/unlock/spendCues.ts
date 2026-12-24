/**
 * The spend's seam for sound and the hoard (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md): hooks the spend
 * calls at its beats, silent until someone gives them a voice (assign over them). `open` at t0 with the
 * present's point, `coin` at each piece's landing, `paid` when the tag is stamped, `drain` when the bar
 * starts to drain (with how long it takes), `burst` at REVEAL.
 */

export const spendCues = {
  open(_price: number, _rank: number, _at: { readonly x: number; readonly y: number }): void {
    // silent until filled in
  },
  coin(_i: number, _n: number): void {
    // silent until filled in
  },
  paid(): void {
    // silent until filled in
  },
  drain(_ms: number): void {
    // silent until filled in
  },
  burst(): void {
    // silent until filled in
  },
};
