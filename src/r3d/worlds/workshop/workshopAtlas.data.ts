/** Where each Workshop prop lies in its atlas, px (written by tools/r3d/props/pack_workshop.py: do not edit). */

export const WORKSHOP_BOXES = {
  pegboard: [0, 0, 700, 431],
  shelf: [0, 434, 380, 408],
  workbench: [383, 434, 560, 311],
  crates: [0, 845, 380, 295],
  barrel: [383, 845, 230, 247],
  tyres: [616, 845, 240, 212],
  anvil: [0, 1143, 270, 187],
  toolbox: [273, 1143, 230, 207],
  gears: [506, 1143, 350, 244],
  lamp: [859, 1143, 130, 261],
  sawhorse: [0, 1407, 300, 162],
  paintcans: [303, 1407, 200, 79],
  ladder: [506, 1407, 130, 337],
  window: [639, 1407, 300, 338],
} as const;
export const WORKSHOP_PROPS_SIZE = { w: 1024, h: 1748 } as const;
