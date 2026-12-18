/** The bus seen from above, for the painted map: the painted picture when it is there, else a baked stand-in (a rounded cream bus with a blue stripe, Granny's head and helpers as dots on the roof). Nose up; the ride turns it. */

import type Phaser from 'phaser';

import type { SaveData } from '../../../types/save';
import { bakeGraphicsRect, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { BusParts } from '../busParts';
import { BUS_TOP_ART, BUS_TOP_READY } from './busMap.data';

const DRAWN_KEY = 'tour-bus-top-drawn';
/** The stand-in is drawn this long for each unit of width, and is made once at a fixed size. */
const DRAWN = { width: 56, length: 104, outline: 4, dot: 8 } as const;
const BLUE = 0x4db3e5;
const CREAM = 0xf5f2e8;

/** True when the painted top-down bus is loaded and switched on. */
export function topBusLoaded(scene: Phaser.Scene): boolean {
  return BUS_TOP_READY && scene.textures.exists(BUS_TOP_ART.key);
}

function bakeDrawn(scene: Phaser.Scene): void {
  const { width: w, length: l, outline: o, dot: d } = DRAWN;
  bakeGraphicsRect(scene, DRAWN_KEY, w / 2 + o, l / 2 + o, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-w / 2 - o, -l / 2 - o, w + o * 2, l + o * 2, 18);
    g.fillStyle(CREAM, 1);
    g.fillRoundedRect(-w / 2, -l / 2, w, l, 15);
    g.fillStyle(BLUE, 1);
    g.fillRect(-w / 6, -l / 2 + 4, w / 3, l - 8);
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-w / 2 + 6, -l / 2 + 6, w - 12, 12, 5);
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillCircle(0, -l * 0.12, d);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(-w / 4, l * 0.12, d * 0.7);
    g.fillCircle(w / 4, l * 0.12, d * 0.7);
    g.fillCircle(0, l * 0.3, d * 0.7);
  });
}

/** Builds the top-down bus, `width` px wide, in a container centred on the bus. Its rider is the freed leaders as dots, so nothing hops aboard. */
export function buildTopBus(scene: Phaser.Scene, _save: SaveData, width: number): BusParts {
  const painted = topBusLoaded(scene);
  if (!painted) bakeDrawn(scene);
  const image = scene.add.image(0, 0, painted ? BUS_TOP_ART.key : DRAWN_KEY);
  image.setScale(painted ? width / image.width : (width / DRAWN.width) * BAKED_SCALE);
  const root = scene.add.container(0, 0, [image]);
  return {
    root,
    spin: () => undefined,
    newest: null,
    width,
    exhaust: { x: 0, y: image.displayHeight / 2 },
  };
}
