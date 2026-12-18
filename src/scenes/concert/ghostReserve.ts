/** Empty places kept at the end of the layout: one while a seat is still to buy (the ghost seat stands in it). */
export function ghostReserve(seated: number, total: number): number {
  return seated < total ? 1 : 0;
}
