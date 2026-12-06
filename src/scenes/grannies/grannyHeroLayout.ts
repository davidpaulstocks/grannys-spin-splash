/**
 * Where everything stands inside the Grannies picker's hero panel (pure, so it is
 * unit-tested). Positions are in the panel's own space, origin at its top-left
 * corner. A wide panel (upright phone: about 672 x 500) puts her picture on the
 * left and the words on the right; a tall one (sideways: 500 x about 556) stacks
 * the picture on top and the words under it.
 */

import type { Rect } from '../../ui/menu/menuFrame';

export interface GrannyHeroLayout {
  /** The box her picture is fitted in (it stands on the box's bottom edge). */
  readonly picture: Rect;
  /** The centre x of the column of words, and the width it may fill. */
  readonly textX: number;
  readonly textWidth: number;
  /** Centres (name, talent name, the status line, the line under it) and the description's top and room. */
  readonly nameY: number;
  readonly talentY: number;
  readonly descriptionTop: number;
  readonly descriptionHeight: number;
  readonly statusY: number;
  readonly subY: number;
}

const PAD = 28;
const GAP = 16;
/** A panel at least this much wider than tall lays the picture beside the words. */
const SIDE_BY_SIDE_RATIO = 1.2;
const SIDE_PICTURE_SHARE = 0.42;
const STACK_PICTURE_SHARE = 0.45;
const NAME_AT = 0.1;
const TALENT_AT = 0.27;
const DESCRIPTION_AT = 0.36;
const DESCRIPTION_SHARE = 0.3;
const STATUS_AT = 0.76;
/** The line under the status line sits this far below it. */
const SUB_DROP = 40;

/** The hero panel's inner positions for a panel of `width` x `height`. */
export function grannyHeroLayout(width: number, height: number): GrannyHeroLayout {
  const sideBySide = width >= height * SIDE_BY_SIDE_RATIO;
  const picture: Rect = sideBySide
    ? { x: PAD, y: PAD, width: (width - PAD * 2) * SIDE_PICTURE_SHARE, height: height - PAD * 2 }
    : {
        x: PAD,
        y: PAD,
        width: width - PAD * 2,
        height: (height - PAD * 2) * STACK_PICTURE_SHARE,
      };
  const text: Rect = sideBySide
    ? {
        x: picture.x + picture.width + GAP,
        y: PAD,
        width: width - PAD - (picture.x + picture.width + GAP),
        height: height - PAD * 2,
      }
    : {
        x: PAD,
        y: picture.y + picture.height + GAP,
        width: width - PAD * 2,
        height: height - PAD - (picture.y + picture.height + GAP),
      };
  const statusY = text.y + text.height * STATUS_AT;
  return {
    picture,
    textX: text.x + text.width / 2,
    textWidth: text.width,
    nameY: text.y + text.height * NAME_AT,
    talentY: text.y + text.height * TALENT_AT,
    descriptionTop: text.y + text.height * DESCRIPTION_AT,
    descriptionHeight: text.height * DESCRIPTION_SHARE,
    statusY,
    subY: statusY + SUB_DROP,
  };
}
