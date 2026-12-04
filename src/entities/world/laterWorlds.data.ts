/**
 * The worlds after the Castle (world nine onward), one row each. They all
 * share one shape (an eighteen-piece wall, the same band ladder, the same
 * star settings as the Jungle and the Castle), so a new world is a row here,
 * its three paintings (`<id>_bg.webp`, `<id>_bg_tall.webp`, `<id>_thumb.webp`
 * and six visitor pictures) and its score (`src/audio/scores/<id>.ts`).
 * A world is in the game only once its paintings are (`PAINTED_WORLDS`):
 * world.data.ts, gigs.data.ts, worldBackgrounds.ts and visitorArt.data.ts
 * all read `LATER_WORLDS`.
 */

import type { SpinnerKind } from '../spinner/spinner.types';
import type { LaterWorldId } from '../visitor/visitor.later.ids';

export interface LaterWorldRow {
  readonly id: LaterWorldId;
  readonly name: string;
  /** Total stars that open it: 20 more than the world before. */
  readonly starsToOpen: number;
  readonly types: readonly SpinnerKind[];
  /** Four spinner colours from the game's palette. */
  readonly palette: readonly string[];
  /** The rare shout on a level-up, its colour and its confetti. */
  readonly shout: string;
  readonly shoutColour: string;
  readonly confetti: readonly number[];
  /** The two guns a first pass is expected to hold: gigs 1 to 4, then gigs 5 to 8. */
  readonly guns: readonly [string, string];
  /** Where the band mounts, when the painting's wall is not in the usual place. */
  readonly wallArea?: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

/** Every later world's wall: six across, three down. */
export const LATER_WORLD_GRID = { cols: 6, rows: 3 } as const;
/** Musicians at each of a later world's eight gigs. */
export const LATER_WORLD_LADDER: readonly number[] = [5, 6, 8, 10, 12, 14, 16, 18];
/** The middle of the picture, where every later backdrop was asked to keep a large plain wall. */
export const LATER_WALL_AREA = { x: 280, y: 125, width: 720, height: 400 } as const;
/** How many gigs a first pass plays on each of its two expected guns. */
export const GIGS_PER_EXPECTED_GUN = 4;

/**
 * How many of the planned worlds below have their paintings in the game. They are painted in the
 * order listed, so the worlds that are live are the first this many.
 */
const PAINTED_WORLDS = 5;

/** Every world planned after the Castle, in the order they open (docs/NEXT_SESSION_BRIEF.md). */
const PLANNED_WORLDS: readonly LaterWorldRow[] = [
  {
    id: 'beach',
    name: 'Beach',
    starsToOpen: 170,
    types: ['pinwheel', 'fan', 'windmill', 'propeller', 'whirligig'],
    palette: ['#FF6BA8', '#7FD9A8', '#FFC93C', '#4DB3E5'],
    shout: "SURF'S UP!",
    shoutColour: '#FFC93C',
    confetti: [0xff6ba8, 0x7fd9a8, 0xffc93c],
    guns: ['unicorn_sparkler', 'kraken_cannon'],
  },
  {
    id: 'saloon',
    name: 'Wild West',
    starsToOpen: 190,
    types: ['cog', 'windmill', 'fan', 'pinwheel', 'propeller'],
    palette: ['#FF8A3D', '#FFC93C', '#F5F2E8', '#6B6F8C'],
    shout: 'YEE-HAW!',
    shoutColour: '#FF8A3D',
    confetti: [0xff8a3d, 0xffc93c, 0xf5f2e8],
    guns: ['star_pony', 'robo_rex'],
  },
  {
    id: 'haunted',
    name: 'Haunted House',
    starsToOpen: 210,
    types: ['whirligig', 'cog', 'fan', 'windmill', 'pinwheel'],
    palette: ['#6B6F8C', '#7FD9A8', '#FF8A3D', '#F5F2E8'],
    shout: 'BOO!',
    shoutColour: '#7FD9A8',
    confetti: [0x7fd9a8, 0xff8a3d, 0xf5f2e8],
    guns: ['phoenix_fury', 'snake_blaster'],
  },
  {
    id: 'toyshop',
    name: 'Toy Shop',
    starsToOpen: 230,
    types: ['pinwheel', 'propeller', 'whirligig', 'fan', 'cog'],
    palette: ['#FF6BA8', '#4DB3E5', '#FFC93C', '#7FD9A8'],
    shout: 'WHEE!',
    shoutColour: '#FF6BA8',
    confetti: [0xff6ba8, 0x4db3e5, 0xffc93c],
    guns: ['chicken_egg_blaster', 'pineapple_blaster'],
  },
  {
    id: 'sea',
    name: 'Under the Sea',
    starsToOpen: 250,
    types: ['propeller', 'fan', 'whirligig', 'pinwheel', 'windmill'],
    palette: ['#4DB3E5', '#7FD9A8', '#FF6BA8', '#F5F2E8'],
    shout: 'GLUG!',
    shoutColour: '#4DB3E5',
    confetti: [0x4db3e5, 0x7fd9a8, 0xf5f2e8],
    guns: ['peacock_blaster', 'hover_suck_blaster'],
  },
  {
    id: 'dino',
    name: 'Dinosaur Valley',
    starsToOpen: 270,
    types: ['cog', 'windmill', 'whirligig', 'fan', 'propeller'],
    palette: ['#7FD9A8', '#FF8A3D', '#FFC93C', '#6B6F8C'],
    shout: 'STOMP!',
    shoutColour: '#FF8A3D',
    confetti: [0x7fd9a8, 0xff8a3d, 0xffc93c],
    guns: ['crystal_blaster', 'stretch_blue_blaster'],
  },
  {
    id: 'space',
    name: 'Space Station',
    starsToOpen: 290,
    types: ['propeller', 'cog', 'whirligig', 'fan', 'pinwheel'],
    palette: ['#4DB3E5', '#FF6BA8', '#F5F2E8', '#6B6F8C'],
    shout: 'BLAST OFF!',
    shoutColour: '#4DB3E5',
    confetti: [0x4db3e5, 0xff6ba8, 0xf5f2e8],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'stadium',
    name: 'Football Stadium',
    starsToOpen: 310,
    types: ['pinwheel', 'fan', 'propeller', 'windmill', 'cog'],
    palette: ['#7FD9A8', '#F5F2E8', '#FF6BA8', '#FFC93C'],
    shout: 'GOAL!',
    shoutColour: '#7FD9A8',
    confetti: [0x7fd9a8, 0xf5f2e8, 0xffc93c],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'antarctica',
    name: 'Antarctica',
    starsToOpen: 330,
    types: ['windmill', 'fan', 'propeller', 'pinwheel', 'whirligig'],
    palette: ['#4DB3E5', '#F5F2E8', '#7FD9A8', '#6B6F8C'],
    shout: 'BRRR!',
    shoutColour: '#4DB3E5',
    confetti: [0x4db3e5, 0xf5f2e8, 0x7fd9a8],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'desert',
    name: 'Desert',
    starsToOpen: 350,
    types: ['whirligig', 'pinwheel', 'fan', 'windmill', 'cog'],
    palette: ['#FFC93C', '#FF8A3D', '#FF6BA8', '#4DB3E5'],
    shout: 'OASIS!',
    shoutColour: '#FFC93C',
    confetti: [0xffc93c, 0xff8a3d, 0x4db3e5],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'speedboat',
    name: 'Speedboat',
    starsToOpen: 370,
    types: ['propeller', 'fan', 'pinwheel', 'whirligig', 'windmill'],
    palette: ['#4DB3E5', '#FF6BA8', '#F5F2E8', '#FFC93C'],
    shout: 'VROOM!',
    shoutColour: '#FF6BA8',
    confetti: [0x4db3e5, 0xff6ba8, 0xf5f2e8],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'office',
    name: 'Office',
    starsToOpen: 390,
    types: ['fan', 'cog', 'whirligig', 'pinwheel', 'propeller'],
    palette: ['#6B6F8C', '#7FD9A8', '#FF6BA8', '#FFC93C'],
    shout: 'HOME TIME!',
    shoutColour: '#7FD9A8',
    confetti: [0x7fd9a8, 0xff6ba8, 0xffc93c],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'cricket',
    name: 'Cricket Pitch',
    starsToOpen: 410,
    types: ['windmill', 'pinwheel', 'fan', 'cog', 'propeller'],
    palette: ['#7FD9A8', '#F5F2E8', '#FF6BA8', '#FFC93C'],
    shout: 'HOWZAT!',
    shoutColour: '#FFC93C',
    confetti: [0x7fd9a8, 0xf5f2e8, 0xff6ba8],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'bowling',
    name: 'Bowling Alley',
    starsToOpen: 430,
    types: ['pinwheel', 'cog', 'fan', 'whirligig', 'propeller'],
    palette: ['#FF6BA8', '#4DB3E5', '#FFC93C', '#F5F2E8'],
    shout: 'STRIKE!',
    shoutColour: '#FF6BA8',
    confetti: [0xff6ba8, 0x4db3e5, 0xffc93c],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'car',
    name: 'In the Car',
    starsToOpen: 450,
    types: ['cog', 'propeller', 'fan', 'pinwheel', 'windmill'],
    palette: ['#FF8A3D', '#4DB3E5', '#FFC93C', '#6B6F8C'],
    shout: 'BEEP BEEP!',
    shoutColour: '#FF8A3D',
    confetti: [0xff8a3d, 0x4db3e5, 0xffc93c],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'train',
    name: 'On the Train',
    starsToOpen: 470,
    types: ['cog', 'windmill', 'propeller', 'fan', 'whirligig'],
    palette: ['#FF6BA8', '#FFC93C', '#6B6F8C', '#7FD9A8'],
    shout: 'CHOO CHOO!',
    shoutColour: '#FFC93C',
    confetti: [0xff6ba8, 0xffc93c, 0x7fd9a8],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
  {
    id: 'mountains',
    name: 'Mountains',
    starsToOpen: 490,
    types: ['windmill', 'pinwheel', 'whirligig', 'fan', 'propeller'],
    palette: ['#7FD9A8', '#4DB3E5', '#FF6BA8', '#F5F2E8'],
    shout: 'YODEL!',
    shoutColour: '#7FD9A8',
    confetti: [0x7fd9a8, 0x4db3e5, 0xf5f2e8],
    guns: ['macaron_blaster', 'macaron_blaster'],
  },
];

/** The later worlds that are in the game. */
export const LATER_WORLDS: readonly LaterWorldRow[] = PLANNED_WORLDS.slice(0, PAINTED_WORLDS);
