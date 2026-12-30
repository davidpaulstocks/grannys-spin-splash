/** What the air of a place is made of (the beams, mist, floor shade, floating specks and the screen's edge): the Garden's numbers are `look/air/air.data.ts`, another place gives its own. */

import { DAPPLE, FLOATERS, MIST, SCREEN, SUN } from '../look/air/air.data';

type Rgb = readonly [number, number, number];

export interface AirSpec {
  readonly SUN: {
    readonly colour: Rgb;
    readonly glow: {
      readonly x: number;
      readonly y: number;
      readonly size: number;
      readonly alpha: number;
      readonly z: number;
    };
    readonly beams: readonly {
      readonly x: number;
      readonly w: number;
      readonly z: number;
      readonly a: number;
      readonly lean: number;
    }[];
    readonly alpha: number;
    readonly topShare: number;
  };
  readonly MIST: {
    readonly cards: readonly {
      readonly z: number;
      readonly h: number;
      readonly a: number;
      readonly speed: number;
    }[];
    readonly colour: Rgb;
  };
  /** `null`: no shade on the floor. */
  readonly DAPPLE: {
    readonly zFrom: number;
    readonly zTo: number;
    readonly scale: number;
    readonly drift: readonly [number, number];
    readonly shade: Rgb;
    readonly alpha: number;
    readonly clear: number;
    readonly lit: Rgb;
    readonly litAlpha: number;
  } | null;
  readonly FLOATERS: {
    readonly motes: {
      readonly full: number;
      readonly low: number;
      readonly size: readonly [number, number];
    };
    readonly petals: {
      readonly full: number;
      readonly low: number;
      readonly size: readonly [number, number];
    };
    readonly moteColour: Rgb;
    readonly petalColours: readonly Rgb[];
  };
  readonly SCREEN: {
    readonly edge: number;
    readonly shade: Rgb;
    readonly warm: Rgb;
    readonly warmAmount: number;
    readonly coolAmount: number;
    readonly grain: number;
  };
}

export const GARDEN_AIR: AirSpec = { SUN, MIST, DAPPLE, FLOATERS, SCREEN };
