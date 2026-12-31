/** What a landing or a splash throws up from the ground of a place that has no grass: the bits' colours (a place with no row throws blades of grass). */

const GROUND_BITS: Readonly<Record<string, readonly number[]>> = {
  // Sand.
  beach: [0xf6d08a, 0xe2ab66, 0xfff0c8],
  // Spray off the wet deck.
  speedboat: [0xffffff, 0xbfe9f5, 0x5cb8e0],
  // Stone dust.
  castle: [0xd9cfd9, 0xaea2ba, 0xf4eef0],
  // Dust and cobweb.
  haunted: [0xe6dcf5, 0xb0a2d6, 0xc9fff0],
  desert: [0xf6cfa2, 0xe5a88c, 0xffe3bd],
  // Bubbles, and a little sand.
  sea: [0xe2f8ff, 0x9fe4f7, 0xf1dfb4],
  // Chips of the deck and drops of the sea.
  // Stardust.
  space: [0xd8ccff, 0xffffff, 0xffd86a, 0x8ff0ff],
  ship: [0xd89a56, 0xa8683a, 0xffe2ac, 0x8fd8f0],
  // Chips of snow and rock.
  mountains: [0xffffff, 0xdcebfb, 0xb5a9c0],
  // Snow.
  antarctica: [0xffffff, 0xdff1fb, 0xa9d3ee],
};

export const groundBits = (place: string): readonly number[] | undefined => GROUND_BITS[place];
