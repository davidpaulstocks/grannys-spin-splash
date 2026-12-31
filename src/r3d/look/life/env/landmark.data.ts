/** One landmark a place: a big silhouette far back that says where you are. Data only, so a world with no stage yet already has its row. `nx` is the side it stands on (a share of the half width, kept off the middle), `w` its width as a share of the view, `tint` the silhouette's colour (a soft, hazy tone: it is far away). */

export type Kit =
  | 'windmill' | 'fridge' | 'gear' | 'blocks' | 'wheel' | 'discoball' | 'mast' | 'temple' | 'castle'
  | 'lighthouse' | 'watertower' | 'mansion' | 'coral' | 'volcano' | 'rocket' | 'pylon' | 'iceberg'
  | 'pyramid' | 'bridge' | 'skyline' | 'pavilion' | 'pin' | 'billboard' | 'viaduct' | 'peaks';

export interface LandmarkRow {
  readonly kit: Kit;
  readonly nx: number;
  readonly w: number;
  readonly tint: string;
  /** Where it stands (a share of the eye's distance, behind the plane is negative); the far horizon by default. The Garden's backdrop is painted fence and trees, so its landmark stands just in front of the fence. */
  readonly z?: number;
  /** The side it stands on in an upright view, where the scenery's gaps differ. */
  readonly nxTall?: number;
}

export const LANDMARKS: Readonly<Record<string, LandmarkRow>> = {
  garden: { kit: 'windmill', nx: 0.66, w: 0.26, tint: '#b08a62', z: -0.55, nxTall: -0.5 },
  // The Kitchen's row is left out on purpose: its wall is all cabinets and worktop, nothing stands behind them (a fridge at -0.9 and -0.78 was hidden both times).
  workshop: { kit: 'gear', nx: 0.66, w: 0.3, tint: '#7d7873' },
  toyshop: { kit: 'blocks', nx: -0.7, w: 0.2, tint: '#d19ab4', z: -1.5 },
  funfair: { kit: 'wheel', nx: 0.62, w: 0.3, tint: '#c58fb8', z: -0.6 },
  // The Disco's row is left out too: its own stage hangs a real, turning mirror ball (`worlds/disco/discoLife.ts`), and a flat one behind the speakers only showed as a pale scrap.
  // The Pirate Ship's stage has masts of its own, so its row is left out on purpose.
  // The Jungle's own clearing has its temple, so its row is left out on purpose.
  // The Castle's stage is the inside of its own great hall, so its row is left out on purpose.
  // The Beach's stage has a lighthouse of its own out at sea, so its row is left out on purpose.
  // The Wild West's own street has its water tower, so its row is left out on purpose.
  // The Haunted House's stage is the inside of the house itself, so its row is left out on purpose.
  // The stage Under the Sea has a reef of its own, so its row is left out on purpose.
  // Dinosaur Valley has none: its stage stands its own volcano.
  // The Space Station's moon base has a rocket of its own, so its row is left out on purpose.
  // The Stadium's stage has its own two lamp towers, so its row is left out on purpose.
  // Antarctica's stage has icebergs of its own, so its row is left out on purpose.
  // The Desert's own skyline has its pyramids, so its row is left out on purpose.
  // The Speedboat's stage has a bridge of its own ahead, so its row is left out on purpose.
  // The Office has none on purpose: its city is painted in its windows, and a skyline stood in front of the wall.
  // The Cricket Pitch's stage has a pavilion of its own, so its row is left out on purpose.
  bowling: { kit: 'pin', nx: 0.66, w: 0.2, tint: '#d99aa0' },
  // The Car's stage is the inside of the car: the signs go by in its own windscreen, so its row is left out on purpose.
  // The Train has none on purpose: its country goes by in its windows, and a viaduct stood inside the carriage.
  // The Mountains' stage has its own peaks, so its row is left out on purpose.
};
