/**
 * Custom procedural icons — no emoji in user-facing UI (CLAUDE.md §7.3
 * rule 8, story 2.4). Just the two the carousel actually needs so far
 * (star for cost, padlock for locked items); grows as real need shows up
 * rather than pre-building a full SVG sprite sheet nothing uses yet.
 */

import Phaser from 'phaser';

/** Draws a 5-point star centred on (0, 0) into an existing Graphics object — caller positions/clears it. */
export function drawStarIcon(g: Phaser.GameObjects.Graphics, radius: number, colour: number): void {
  const innerRadius = radius * 0.45;
  g.fillStyle(colour, 1);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : innerRadius;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  g.fillPath();
}

/** Draws a simple padlock silhouette centred on (0, 0) — body + shackle arc. */
export function drawLockIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const bodyWidth = size;
  const bodyHeight = size * 0.75;
  const shackleRadius = size * 0.32;

  g.lineStyle(size * 0.14, colour, 1);
  g.beginPath();
  g.arc(0, -bodyHeight / 2, shackleRadius, Math.PI, 0, false);
  g.strokePath();

  g.fillStyle(colour, 1);
  g.fillRoundedRect(-bodyWidth / 2, -bodyHeight / 2, bodyWidth, bodyHeight, size * 0.12);
}

/**
 * Draws a rounded "play" glyph (a filmstrip-free stand-in for a video icon)
 * centred on (0, 0) — a ring with a play triangle inside. CLAUDE.md §11.3
 * requires every rewarded-ad button to "include a video icon prominently,"
 * and §7.3 rule 8 bans emoji as UI, so this is the custom equivalent of the
 * 🎬 the spec names.
 */
export function drawPlayIcon(g: Phaser.GameObjects.Graphics, radius: number, colour: number): void {
  g.lineStyle(radius * 0.16, colour, 1);
  g.strokeCircle(0, 0, radius);
  g.fillStyle(colour, 1);
  const triRadius = radius * 0.5;
  g.fillTriangle(-triRadius * 0.6, -triRadius, -triRadius * 0.6, triRadius, triRadius, 0);
}

/**
 * A film clapperboard centred on (0, 0), about `radius` across each way: the mark Poki requires on
 * every rewarded-ad button ("all reward buttons include prominent clapper icons"; its reviewers
 * turned down a play triangle on an earlier game). A slate with a hinged, striped stick open above it.
 */
export function drawClapperIcon(
  g: Phaser.GameObjects.Graphics,
  radius: number,
  colour: number,
): void {
  const half = radius;
  const slateTop = -radius * 0.18;
  const slateHeight = radius * 1.1;
  // The slate.
  g.fillStyle(colour, 1);
  g.fillRoundedRect(-half, slateTop, half * 2, slateHeight, radius * 0.16);
  // The fixed stick along the slate's top edge, as three blocks with gaps (the stripes).
  const blocks = 3;
  const gap = radius * 0.2;
  const block = (half * 2 - gap * (blocks - 1)) / blocks;
  const stick = radius * 0.3;
  // The open stick: the same three blocks, hinged at the left end and lifted at the right.
  const lift = radius * 0.5;
  const y0 = slateTop - radius * 0.12;
  for (let i = 0; i < blocks; i++) {
    const x0 = -half + i * (block + gap);
    const x1 = x0 + block;
    const rise = (x: number): number => ((x + half) / (half * 2)) * lift;
    g.fillPoints(
      [
        { x: x0, y: y0 - rise(x0) },
        { x: x1, y: y0 - rise(x1) },
        { x: x1, y: y0 - rise(x1) - stick },
        { x: x0, y: y0 - rise(x0) - stick },
      ],
      true,
    );
  }
}

/**
 * A loudspeaker with sound coming out of it, centred on (0, 0): "turn the sound on", said without
 * a word. The game is about music, and a player with the sound off is missing it.
 */
export function drawSpeakerIcon(
  g: Phaser.GameObjects.Graphics,
  size: number,
  colour: number,
): void {
  const box = size * 0.34;
  g.fillStyle(colour, 1);
  // The box and the cone opening to the right of it.
  g.fillRect(-size * 0.62, -box / 2, box, box);
  g.fillTriangle(-size * 0.3, -box / 2, -size * 0.3, box / 2, size * 0.08, size * 0.44);
  g.fillTriangle(-size * 0.3, -box / 2, size * 0.08, -size * 0.44, size * 0.08, size * 0.44);
  // Two waves of sound.
  g.lineStyle(size * 0.12, colour, 1);
  for (const reach of [0.34, 0.6]) {
    g.beginPath();
    g.arc(size * 0.1, 0, size * reach, -Math.PI / 3.4, Math.PI / 3.4, false);
    g.strokePath();
  }
}

/** Draws a gold coin centred on (0, 0): rim, face and a highlight, so it reads as money at any size. */
export function drawCoinIcon(
  g: Phaser.GameObjects.Graphics,
  radius: number,
  face: number,
  rim: number,
): void {
  g.fillStyle(rim, 1);
  g.fillCircle(0, 0, radius);
  g.fillStyle(face, 1);
  g.fillCircle(0, 0, radius * 0.78);
  g.fillStyle(0xffffff, 0.55);
  g.fillEllipse(-radius * 0.28, -radius * 0.3, radius * 0.42, radius * 0.24);
}

/** A house: for "back to the home screen". Fits a `size` x `size` box centred on (0, 0). */
export function drawHomeIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillTriangle(-half * 1.1, -half * 0.05, 0, -half, half * 1.1, -half * 0.05);
  g.fillRect(-half * 0.72, -half * 0.05, half * 1.44, half * 0.95);
  g.fillStyle(0xffffff, 0.9);
  g.fillRect(-half * 0.2, half * 0.32, half * 0.4, half * 0.58);
}

/** A circular arrow: for "play this again". */
export function drawRetryIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const radius = size * 0.4;
  g.lineStyle(size * 0.17, colour, 1);
  g.beginPath();
  g.arc(0, 0, radius, Phaser.Math.DegToRad(-50), Phaser.Math.DegToRad(230), false);
  g.strokePath();
  // Arrowhead at the open end of the arc, pointing along it.
  const tipAngle = Phaser.Math.DegToRad(-50);
  const tipX = Math.cos(tipAngle) * radius;
  const tipY = Math.sin(tipAngle) * radius;
  const head = size * 0.26;
  g.fillStyle(colour, 1);
  g.fillTriangle(
    tipX - head,
    tipY - head * 0.25,
    tipX + head * 0.55,
    tipY - head * 0.7,
    tipX + head * 0.2,
    tipY + head * 0.75,
  );
}

/** A left-pointing arrow: for "back". */
export function drawBackIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillTriangle(-half, 0, half * 0.1, -half * 0.85, half * 0.1, half * 0.85);
  g.fillRect(half * 0.05, -half * 0.3, half * 0.9, half * 0.6);
}

/** A right-pointing arrow: for "forward". The mirror of `drawBackIcon`. */
export function drawForwardIcon(
  g: Phaser.GameObjects.Graphics,
  size: number,
  colour: number,
): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillTriangle(half, 0, -half * 0.1, -half * 0.85, -half * 0.1, half * 0.85);
  g.fillRect(-half * 0.95, -half * 0.3, half * 0.9, half * 0.6);
}

/** A flag on a pole: for the tour map. */
export function drawTourIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillRect(-half * 0.62, -half, size * 0.14, size);
  g.fillTriangle(-half * 0.34, -half * 0.95, half * 0.95, -half * 0.45, -half * 0.34, half * 0.05);
}

/** A shopping bag: for the shop. */
export function drawShopIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillRoundedRect(-half * 0.85, -half * 0.35, size * 0.85, size * 0.68, size * 0.1);
  g.lineStyle(size * 0.13, colour, 1);
  g.beginPath();
  g.arc(0, -half * 0.35, half * 0.42, Math.PI, 0, false);
  g.strokePath();
}

/** A plain play triangle pointing right, about `size` across: "go", "play", "watch". */
export function drawTriangleIcon(
  g: Phaser.GameObjects.Graphics,
  size: number,
  colour: number,
): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillTriangle(-half * 0.7, -half, -half * 0.7, half, half, 0);
}

/** A tick: "yes", "use it", "done". */
export function drawTickIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.lineStyle(size * 0.22, colour, 1);
  g.beginPath();
  g.moveTo(-half, 0);
  g.lineTo(-half * 0.25, half * 0.75);
  g.lineTo(half, -half * 0.7);
  g.strokePath();
}

/** A cross: "no", "not now". */
export function drawCrossIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size * 0.42;
  g.lineStyle(size * 0.22, colour, 1);
  g.lineBetween(-half, -half, half, half);
  g.lineBetween(-half, half, half, -half);
}

/** Two triangles and a bar: "skip to the end". */
export function drawSkipIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillTriangle(-half, -half * 0.8, -half, half * 0.8, -half * 0.1, 0);
  g.fillTriangle(-half * 0.1, -half * 0.8, -half * 0.1, half * 0.8, half * 0.7, 0);
  g.fillRect(half * 0.7, -half * 0.8, size * 0.14, half * 1.6);
}

/** An arrow pointing up: "make it better" (an upgrade). */
export function drawUpIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillTriangle(-half, 0, half, 0, 0, -half);
  g.fillRect(-half * 0.36, 0, half * 0.72, half);
}

/** A quaver: music. */
export function drawNoteIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillEllipse(-half * 0.3, half * 0.6, half * 0.95, half * 0.7);
  g.fillRect(half * 0.02, -half, size * 0.13, half * 1.6);
  g.fillTriangle(half * 0.02, -half, half * 0.9, -half * 0.45, half * 0.02, -half * 0.2);
}

/** A lightning bolt: POWER, without the word. */
export function drawBoltIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  g.fillPoints(
    [
      { x: half * 0.25, y: -half },
      { x: -half * 0.65, y: half * 0.15 },
      { x: -half * 0.05, y: half * 0.15 },
      { x: -half * 0.3, y: half },
      { x: half * 0.65, y: -half * 0.2 },
      { x: half * 0.05, y: -half * 0.2 },
    ],
    true,
  );
}

/** Two friends side by side (heads and shoulders): your friends, the ones to free, without the word. */
export function drawFriendsIcon(g: Phaser.GameObjects.Graphics, size: number, colour: number): void {
  const half = size / 2;
  g.fillStyle(colour, 1);
  for (const [dx, k] of [
    [-0.42, 0.82],
    [0.36, 1],
  ] as const) {
    const x = dx * half;
    const r = half * 0.3 * k;
    g.fillCircle(x, -half * 0.42 + (1 - k) * half * 0.3, r);
    const w = half * 0.95 * k;
    const top = -half * 0.02 + (1 - k) * half * 0.3;
    g.fillRoundedRect(x - w / 2, top, w, half - top, { tl: w * 0.45, tr: w * 0.45, bl: 2, br: 2 });
  }
}
