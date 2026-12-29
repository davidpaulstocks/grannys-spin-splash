/**
 * Where the Carnival's in-play HUD sits (pure, unit-tested by `tests/unit/hudLayout.test.ts`): the
 * caged singer top left, the hearts top right, the next launcher and its gold bar under the hearts, and
 * the boss bar. Every piece reads its place from here, so the test that nothing overlaps checks the
 * real thing. Numbers are `hud.data.ts`'s.
 */

import { CAGE_ASPECT } from '../arc.data';
import { BOSS_BAR_RIM_PX, BOSS_NAME_MAX_W, bossBarLayout } from '../bossBarRules';
import { LIT_SCALE, homeSpot } from '../cageLayout';
import { TOP_STRIP_PX } from '../carnival.data';
import { HUD } from './hud.data';
import { hudLean } from './hudLeanState';
import { hudSize } from './hudSize';
import { BOSS_LIVE_ENTRY_ON } from '../bossentry/bossEntry.data';
import { onebarActive } from '../goalbar/onebarActive';
import { slotOf } from '../goalbar/onebarRules';

/** The view, as the HUD needs it. */
export interface HudView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly portrait: boolean;
}

/** A box by its top-left corner, logical px. */
export interface HudRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Where the next launcher's picture and its bar are drawn, logical px. */
export interface LauncherLayout {
  readonly ringX: number;
  readonly ringY: number;
  readonly ringR: number;
  readonly barLeft: number;
  readonly barW: number;
  readonly barH: number;
  readonly barY: number;
}

const k = (v: { readonly portrait: boolean }): 'portrait' | 'landscape' =>
  v.portrait ? 'portrait' : 'landscape';

/** Heart slots shown for `hearts` held of `max`: always three, a fourth only while it holds a heart. */
export function heartSlots(hearts: number, max: number): number {
  return Math.max(1, Math.min(max, Math.max(hudSize().hearts.shown, hearts)));
}

/** The hearts' size and the row's top edge. */
export function heartRow(v: HudView): { size: number; gap: number; top: number } {
  return {
    size: hudSize().hearts.sizePx[k(v)],
    gap: hudSize().hearts.gapPx,
    top: v.top + hudSize().topPx[k(v)],
  };
}

/** Heart slot `i`'s centre of `slots` shown: they fill from the left and the row hugs the right edge. */
export function heartPoint(v: HudView, i: number, slots: number): { x: number; y: number } {
  const r = heartRow(v);
  const x = v.right - hudSize().sidePx - r.size / 2 - (slots - 1 - i) * (r.size + r.gap);
  return { x, y: r.top + r.size / 2 };
}

/** The hearts' row as a box. */
export function heartsRect(v: HudView, slots: number): HudRect {
  const r = heartRow(v);
  const w = slots * r.size + (slots - 1) * r.gap;
  return { x: v.right - hudSize().sidePx - w, y: r.top, w, h: r.size };
}

/** The next launcher under the hearts (three heart slots' bottom), right-aligned, the bar to its left. */
export function launcherLayout(v: HudView): LauncherLayout {
  if (onebarActive()) {
    // The one bar: the launcher is the prize at the goal bar's right end, left of the hearts, with no gold bar of its own.
    const s = slotOf(
      heartsRect(v, HUD.hearts.shown).x,
      heartRow(v).top + heartRow(v).size / 2,
      v.portrait,
    );
    return {
      ringX: s.ringX,
      ringY: s.ringY,
      ringR: s.ringR,
      barLeft: s.ringX,
      barW: 0,
      barH: 0,
      barY: s.ringY,
    };
  }
  const L = hudSize().launcher;
  const ringR = L.ringR[k(v)];
  const barW = L.barW[k(v)];
  const r = heartRow(v);
  const ringX = v.right - hudSize().sidePx - ringR;
  const ringY = r.top + r.size + L.belowHeartsPx + ringR;
  const barLeft = ringX - ringR - L.gapPx - barW;
  return { ringX, ringY, ringR, barLeft, barW, barH: L.barH, barY: ringY };
}

/** The money row under the bar and the ring: the bag and the gold under the bar, the price tag under the ring. */
export function purseRect(v: HudView): HudRect {
  const l = launcherLayout(v);
  const P = HUD.purse;
  const x = l.barLeft - P.bagReachPx;
  return { x, y: l.ringY + l.ringR + P.abovePx, w: v.right - 4 - x, h: P.h };
}

/** The middle of the money row (y), and where its bag stands and its price tag hangs (x). */
export function purseLayout(v: HudView): {
  y: number;
  bagX: number;
  numberX: number;
  tagX: number;
} {
  const l = launcherLayout(v);
  const r = purseRect(v);
  return { y: r.y + r.h / 2, bagX: l.barLeft + 36, numberX: l.barLeft + 74, tagX: l.ringX + 2 };
}

/**
 * The Line-Up badge: its centre, press zone and face, beside the pause button, top-aligned with its
 * zone. Where the cage hangs under the pause and the badge would touch it (sideways), it moves right
 * of the cage's column instead.
 */
export function collectionLayout(v: HudView): { x: number; y: number; zone: number; face: number } {
  const C = HUD.collection;
  const zone = C.zonePx[k(v)];
  const p = pauseRect(v);
  const cage = cageGroupRect(v);
  let left = p.x + p.w + C.gapPx;
  if (p.y + zone + C.gapPx > cage.y && left < cage.x + cage.w + C.gapPx)
    left = Math.max(left, cage.x + cage.w + C.gapPx);
  return { x: left + zone / 2, y: p.y + zone / 2, zone, face: C.facePx[k(v)] };
}

/** The badge's press zone as a box. */
export function collectionRect(v: HudView): HudRect {
  const c = collectionLayout(v);
  return { x: c.x - c.zone / 2, y: c.y - c.zone / 2, w: c.zone, h: c.zone };
}

/** The pause button's centre (of its face and its press zone), face size and press zone: the view's top-left corner. */
export function pauseLayout(v: HudView): { x: number; y: number; size: number; zone: number } {
  const zone = HUD.pause.zonePx[k(v)];
  return {
    x: v.left + HUD.pause.marginPx[k(v)] + zone / 2,
    y: v.top + HUD.pause.topPx[k(v)] + zone / 2,
    size: HUD.pause.sizePx[k(v)],
    zone,
  };
}

/** The pause button's press zone as a box (it must overlap nothing). */
export function pauseRect(v: HudView): HudRect {
  const p = pauseLayout(v);
  return { x: p.x - p.zone / 2, y: p.y - p.zone / 2, w: p.zone, h: p.zone };
}

/** The launcher and its bar as one box. */
export function launcherRect(v: HudView): HudRect {
  const l = launcherLayout(v);
  return {
    x: l.barLeft,
    y: l.ringY - l.ringR,
    w: l.ringX + l.ringR - l.barLeft,
    h: l.ringR * 2,
  };
}

/** The cage at rest (`cageLayout.homeSpot`, which reads `hud.data`). */
export function cageSpot(v: HudView): { x: number; y: number; h: number } {
  return homeSpot({
    left: v.left,
    centreX: (v.left + v.right) / 2,
    top: v.top + TOP_STRIP_PX,
    bottom: v.top + 10000,
    portrait: v.portrait,
  });
}

/**
 * Everything the cage group covers at its largest: the cage swollen while a padlock pops. The one big
 * padlock hangs inside the cage's front, so the group is the cage's own box.
 */
export function cageGroupRect(v: HudView): HudRect {
  return cageBodyRect(v);
}

/** The cage alone at its largest (swollen while a padlock pops): it keeps to the HUD's cage column. */
export function cageBodyRect(v: HudView): HudRect {
  const c = cageSpot(v);
  const h = c.h * LIT_SCALE;
  const w = h * CAGE_ASPECT;
  return { x: c.x - w / 2, y: c.y - h / 2, w, h };
}

/** The boss's name and bar as two boxes (the name no wider than `nameW` nor the bar: `CarnivalHud` shrinks a long one). */
export function bossRects(v: HudView, nameW = BOSS_NAME_MAX_W): { name: HudRect; bar: HudRect } {
  const b = bossBarLayout(v.left, v.right, v.top, v.portrait);
  const w = Math.min(nameW, b.nameMaxW);
  const half = b.rimBottom - b.barY;
  const barW = b.width + 4 + BOSS_BAR_RIM_PX * 2;
  return {
    name: { x: b.nameX - w / 2, y: b.nameTop, w, h: b.nameH },
    bar: { x: b.cx - barW / 2, y: b.barY - half, w: barW, h: half * 2 },
  };
}

/** Upright, the boss bar takes the launcher's place while a villain is out: the launcher steps aside. */
export function launcherStepsAsideForBoss(v: HudView): boolean {
  // With the live entrance the bar stands lower and the launcher stays (`bossentry/`).
  return v.portrait && !BOSS_LIVE_ENTRY_ON;
}

/** Every HUD box on screen, named (`boss`: a villain is out). */
export function hudRects(
  v: HudView,
  slots: number = HUD.hearts.shown,
  boss = false,
): { name: string; rect: HudRect }[] {
  const out = [
    { name: 'cage', rect: cageGroupRect(v) },
    { name: 'hearts', rect: heartsRect(v, slots) },
    { name: 'pause', rect: pauseRect(v) },
  ];
  if (!boss || !launcherStepsAsideForBoss(v))
    out.push(
      { name: 'launcher', rect: launcherRect(v) },
      ...(hudLean() ? [] : [{ name: 'purse', rect: purseRect(v) }]),
      ...(HUD.collection.inPlay ? [{ name: 'collection', rect: collectionRect(v) }] : []),
    );
  if (boss) {
    const b = bossRects(v);
    out.push({ name: 'bossName', rect: b.name }, { name: 'bossBar', rect: b.bar });
  }
  return out;
}

/** The lowest edge of the HUD outside a boss fight (a test build's control switch hangs under it). */
export function hudBottom(v: HudView): number {
  return Math.max(...hudRects(v).map((r) => r.rect.y + r.rect.h));
}
