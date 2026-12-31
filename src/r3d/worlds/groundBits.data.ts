/** What a landing or a splash throws up from the ground of a place that has no grass: the bits' colours (a place with no row throws blades of grass). */

const GROUND_BITS: Readonly<Record<string, readonly number[]>> = {
  // Sand.
  desert: [0xf6cfa2, 0xe5a88c, 0xffe3bd],
};

export const groundBits = (place: string): readonly number[] | undefined => GROUND_BITS[place];
