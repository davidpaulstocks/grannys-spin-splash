/**
 * Written by `tools/cut-journey.py`: do not edit by hand. The tour card's pictures
 * (`public/sprites/map/journey_<n>.webp` in colour, `journey_<n>_p.webp` in pencil) and the window of
 * the painted tall map each one shows, in map px (`MAP_ART`); row n is the hop from place n to n + 1.
 * A window wider than the map (x below 0) has paper at its sides.
 */

/** One window of the tall map. */
export interface JourneyWindow {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The colour picture's size, px, and the pencil picture's share of it. */
export const JOURNEY_CROP = { width: 960, height: 600, pencilScale: 0.75 } as const;

export const JOURNEY_WINDOWS: readonly JourneyWindow[] = [
  { x: 35, y: 6569, w: 1020, h: 637 }, // garden to kitchen
  { x: -93, y: 6187, w: 1266, h: 791 }, // kitchen to workshop
  { x: 100, y: 6038, w: 934, h: 584 }, // workshop to toyshop
  { x: 25, y: 5813, w: 1055, h: 659 }, // toyshop to funfair
  { x: 111, y: 5660, w: 923, h: 577 }, // funfair to disco
  { x: 0, y: 5432, w: 1043, h: 652 }, // disco to bowling
  { x: -293, y: 4801, w: 1665, h: 1041 }, // bowling to office
  { x: 80, y: 4588, w: 996, h: 623 }, // office to stadium
  { x: 47, y: 4376, w: 996, h: 623 }, // stadium to cricket
  { x: 1, y: 4119, w: 1067, h: 667 }, // cricket to car
  { x: 2, y: 3855, w: 1078, h: 674 }, // car to train
  { x: 41, y: 3628, w: 1020, h: 637 }, // train to saloon
  { x: -140, y: 3187, w: 1360, h: 850 }, // saloon to desert
  { x: -52, y: 2857, w: 1184, h: 740 }, // desert to jungle
  { x: 100, y: 2704, w: 912, h: 570 }, // jungle to dino
  { x: -40, y: 2395, w: 1161, h: 725 }, // dino to beach
  { x: 41, y: 2271, w: 900, h: 562 }, // beach to speedboat
  { x: -58, y: 1963, w: 1196, h: 747 }, // speedboat to ship
  { x: 122, y: 1816, w: 912, h: 570 }, // ship to sea
  { x: -234, y: 1273, w: 1548, h: 967 }, // sea to castle
  { x: -81, y: 906, w: 1243, h: 777 }, // castle to haunted
  { x: -29, y: 606, w: 1137, h: 711 }, // haunted to mountains
  { x: 13, y: 349, w: 1067, h: 667 }, // mountains to antarctica
  { x: -117, y: -62, w: 1313, h: 821 }, // antarctica to space
];
