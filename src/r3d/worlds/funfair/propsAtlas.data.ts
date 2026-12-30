/** Where each of the Funfair's covers and props lies in its picture, px (written by tools/r3d/worlds/make_funfair_props.py: do not edit). */

export const FUNFAIR_COVER_BOXES: Record<string, readonly number[]> = { bush: [0, 0, 560, 337], tree: [563, 0, 440, 506] };
export const FUNFAIR_PROP_BOXES: Record<string, readonly number[]> = { panels: [0, 0, 640, 138], cart: [643, 0, 340, 300], crates: [0, 303, 300, 260], drum: [303, 303, 220, 220], stool: [526, 303, 240, 190] };
export const FUNFAIR_PROPS_SIZE = { w: 1024, h: 563 } as const;
