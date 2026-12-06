/**
 * The big panel on the Worlds screen for the selected world: a header band
 * with the world's picture, name and star count, its eight gigs as big round
 * buttons with their stars, and a JAM button (or the line that says how to open it).
 */

import Phaser from 'phaser';

import { GIGS_PER_VENUE } from '../entities/world/gigs.data';
import type { WorldDef } from '../entities/world/world.types';
import { standInTileFill, worldThumbKey } from '../entities/world/worldBackgrounds';
import {
  isGigOpen,
  isJamUnlocked,
  MAX_STARS_PER_GIG,
  playGig,
  recommendedGig,
  venueStars,
  venueStarTotal,
} from '../systems/Progress';
import type { SaveData } from '../types/save';
import { HERO_PILL_WIDTH, worldHeroLayout } from '../scenes/tour/worldHeroLayout';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { createBigGigButton } from './BigGigButton';
import { createButton } from './Button';
import { drawStarIcon } from './icons';
import { PANEL_OUTLINE_PX, PANEL_RADIUS, createPanel } from './Panel';
import { fitWidth } from './RewardParts';
import { createStatPill } from './StatPill';
import type { Rect } from './menu/menuFrame';

export interface WorldHeroConfig {
  readonly rect: Rect;
  readonly world: WorldDef;
  readonly save: SaveData;
  /** A gig was tapped that is open. */
  readonly onPlayGig: (gig: number) => void;
  readonly onJam: () => void;
}

const BAND_LINE_PX = 4;
const BAND_FALLBACK = 0x8a8a9a;
const NO_STAR = 0xd8d4c6;
const STAR_OUTLINE = 3;
const JAM_MIN_WIDTH = 240;
const HINT_TEXT = 'Pass gig 8 to open JAM';

/** Builds the hero in one container, so the scene can drop and rebuild it when another world is chosen. */
export function createWorldHero(
  scene: Phaser.Scene,
  config: WorldHeroConfig,
): Phaser.GameObjects.Container {
  const { rect, world, save } = config;
  const at = worldHeroLayout(rect.width, rect.height);
  const root = scene.add.container(0, 0);
  root.add(
    createPanel(scene, {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      width: rect.width,
      height: rect.height,
    }),
  );
  root.add(buildBand(scene, config, at.bandHeight));

  const inner = scene.add.container(rect.x, rect.y);
  root.add(inner);
  const name = scene.add
    .text(
      at.nameLeft,
      at.bandHeight / 2,
      world.name.toUpperCase(),
      textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    )
    .setOrigin(0, 0.5);
  fitWidth(name, at.nameMaxWidth);
  const pill = createStatPill(
    scene,
    at.pill.x,
    at.pill.y,
    'stars',
    `${venueStarTotal(save, world.id)} / ${GIGS_PER_VENUE * MAX_STARS_PER_GIG}`,
    HERO_PILL_WIDTH,
  );
  inner.add([name, pill.container]);

  const stars = venueStars(save, world.id);
  const next = recommendedGig(save, world.id) ?? playGig(save, world.id);
  at.gigs.forEach((spot, gig) => {
    const open = isGigOpen(save, world.id, gig);
    inner.add(
      createBigGigButton(scene, {
        x: spot.x,
        y: spot.y,
        diameter: at.diameter,
        gig,
        look: !open ? 'shut' : gig === next ? 'next' : 'open',
        onPlay: () => config.onPlayGig(gig),
      }),
    );
    if (!open) return;
    for (let i = 0; i < MAX_STARS_PER_GIG; i++) {
      const x = (i - (MAX_STARS_PER_GIG - 1) / 2) * at.starSpacing;
      const star = scene.add.graphics({ x: spot.x + x, y: spot.y + at.starsDrop });
      drawStarIcon(star, at.starRadius + STAR_OUTLINE, COLOUR.ink);
      drawStarIcon(star, at.starRadius, i < (stars[gig] ?? 0) ? COLOUR.sunnyGold : NO_STAR);
      inner.add(star);
    }
  });

  if (isJamUnlocked(save, world.id)) {
    inner.add(
      createButton(scene, {
        x: at.jam.x,
        y: at.jam.y,
        label: 'JAM',
        variant: 'secondary',
        size: 'lg',
        minWidth: JAM_MIN_WIDTH,
        onClick: config.onJam,
      }),
    );
  } else {
    const hint = scene.add
      .text(
        at.jam.x,
        at.jam.y,
        HINT_TEXT,
        textStyle('menuBody', COLOUR_HEX.softSlate, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    fitWidth(hint, rect.width - at.nameLeft * 2);
    inner.add(hint);
  }
  return root;
}

/** The world's picture across the top of the panel, cut to the panel's rounded top, with a line under it. */
function buildBand(
  scene: Phaser.Scene,
  config: WorldHeroConfig,
  bandHeight: number,
): Phaser.GameObjects.GameObject[] {
  const { rect, world } = config;
  const parts: Phaser.GameObjects.GameObject[] = [];
  const key = worldThumbKey(scene, world.id);
  const cut = scene.make.graphics({}, false);
  cut.fillRoundedRect(rect.x, rect.y, rect.width, bandHeight, {
    tl: PANEL_RADIUS,
    tr: PANEL_RADIUS,
    bl: 0,
    br: 0,
  });
  const mask = cut.createGeometryMask();
  const centreX = rect.x + rect.width / 2;
  const centreY = rect.y + bandHeight / 2;
  if (key) {
    const image = scene.add.image(centreX, centreY, key);
    image.setScale(Math.max(rect.width / image.width, bandHeight / image.height));
    image.setMask(mask);
    parts.push(image);
  } else {
    const swatch = scene.add.graphics();
    swatch.fillStyle(standInTileFill(world.id) ?? BAND_FALLBACK, 1);
    swatch.fillRect(rect.x, rect.y, rect.width, bandHeight);
    swatch.setMask(mask);
    parts.push(swatch);
  }
  const lines = scene.add.graphics();
  lines.lineStyle(BAND_LINE_PX, COLOUR.ink, 1);
  lines.lineBetween(rect.x, rect.y + bandHeight, rect.x + rect.width, rect.y + bandHeight);
  lines.lineStyle(PANEL_OUTLINE_PX, COLOUR.ink, 1);
  lines.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, PANEL_RADIUS);
  parts.push(lines);
  // The mask's shape goes when the hero does.
  const holder = parts[0];
  holder?.once(Phaser.GameObjects.Events.DESTROY, () => {
    cut.destroy();
  });
  return parts;
}
