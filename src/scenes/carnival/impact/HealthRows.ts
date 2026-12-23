/**
 * The health cue of every creature that takes more than one splash (owner, 2026-12-23: "the ones IN
 * BETWEEN seem to be able to take hit after hit without anything happening"): a row of drops over its
 * head, shown from its first splash and kept until it leaves (it used to fade after 2.4 s, and only the
 * creature splashed last had one). A drop fills blue for each splash; a splash a shield took shows as a
 * shield breaking (silver, then cracked) and the creature wears a silver shell while any shield is left,
 * which flashes at each clang and shatters with the last. The whole row turns gold at the send-off.
 * Several rows at once, pooled and baked; rules in `healthRowRules.ts`.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { GLOW_ART } from './glowArt';
import { rowLook, shellLeft } from './healthRowRules';
import { PIPS, SOAK_GOLD } from './soak.data';
import { pipCount } from './soakRules';
import type { Soakable } from './SoakFx';

const DEPTH = 49;
const SHIELD_KEY = 'carn_pip_shield';
const SHELL_KEY = 'carn_shield_shell';
const SHELL_R = 64;
const SILVER = 0xd8dee8;

interface Row {
  owner: Soakable;
  readonly empty: Phaser.GameObjects.Image[];
  readonly full: Phaser.GameObjects.Image[];
  readonly shell: Phaser.GameObjects.Image;
  n: number;
  taken: number;
  total: number;
  shield: number;
  popI: number;
  popMs: number;
  flashMs: number;
  doneMs: number;
  breakMs: number;
  x: number;
  y: number;
}

function bakeRowArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, SHIELD_KEY, 12, (g) => {
    const shape = (r: number): void => {
      g.beginPath();
      g.moveTo(-r, -r * 0.8);
      g.lineTo(r, -r * 0.8);
      g.lineTo(r * 0.85, r * 0.2);
      g.lineTo(0, r * 1.05);
      g.lineTo(-r * 0.85, r * 0.2);
      g.closePath();
      g.fillPath();
    };
    g.fillStyle(COLOUR.ink, 0.9);
    shape(11);
    g.fillStyle(0xffffff, 1);
    shape(8);
  });
  bakeGraphics(scene, SHELL_KEY, SHELL_R, (g) => {
    g.lineStyle(5, 0xffffff, 0.95).strokeCircle(0, 0, SHELL_R - 4);
    g.lineStyle(2, 0xffffff, 0.5).strokeCircle(0, 0, SHELL_R - 12);
    g.fillStyle(0xffffff, 0.08).fillCircle(0, 0, SHELL_R - 4);
    g.fillStyle(0xffffff, 0.55).fillEllipse(-SHELL_R * 0.38, -SHELL_R * 0.42, 22, 12);
  });
}

export class HealthRows {
  private readonly _rows: Row[] = [];
  private readonly _free: Row[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakeRowArt(_scene);
  }

  private _make(owner: Soakable): Row {
    const s = this._scene;
    const mk = (key: string, d: number): Phaser.GameObjects.Image[] =>
      Array.from({ length: PIPS.max }, () =>
        s.add.image(0, 0, key).setDepth(d).setScale(BAKED_SCALE).setVisible(false),
      );
    return {
      owner,
      empty: mk(GLOW_ART.pipEmpty, DEPTH),
      full: mk(GLOW_ART.pipFull, DEPTH + 1),
      shell: s.add
        .image(0, 0, SHELL_KEY)
        .setDepth(DEPTH - 1)
        .setVisible(false),
      n: 0,
      taken: 0,
      total: 1,
      shield: 0,
      popI: -1,
      popMs: 0,
      flashMs: 0,
      doneMs: 0,
      breakMs: 0,
      x: owner.x,
      y: owner.y,
    };
  }

  /** `t` has had `taken` of `total` splashes, the first `shield` of which a shield takes: its row shows it, the newest drop popping. */
  show(t: Soakable, taken: number, total: number, shield = 0): void {
    let row = this._rows.find((r) => r.owner === t);
    const before = row ? row.taken : 0;
    if (!row) {
      if (this._rows.length >= PIPS.rowsMax) this._release(this._rows[0] as Row);
      row = this._free.pop() ?? this._make(t);
      row.owner = t;
      row.breakMs = 0;
      this._rows.push(row);
    }
    row.n = pipCount(total);
    row.total = total;
    row.shield = Math.min(shield, total - 1);
    row.taken = Math.max(before, taken);
    row.doneMs = row.taken >= total ? PIPS.fullMs : 0;
    if (row.taken > before) {
      row.popI = Math.min(row.n - 1, Math.max(0, Math.ceil((row.taken * row.n) / total) - 1));
      row.popMs = PIPS.popMs;
      if (before < row.shield) row.flashMs = PIPS.flashMs;
      if (before < row.shield && row.taken >= row.shield) row.breakMs = PIPS.breakMs;
    }
  }

  /** Steps every row by `dt` real seconds: each follows its creature until it leaves. */
  update(dt: number): void {
    const ms = dt * 1000;
    for (const row of [...this._rows]) {
      const t = row.owner;
      const done = row.taken >= row.total;
      const here = t.alive && t.state === 'live';
      if (!here && (!done || (row.doneMs -= ms) <= 0)) {
        this._release(row);
        continue;
      }
      if (here) this._place(row, t);
      row.popMs = Math.max(0, row.popMs - ms);
      row.flashMs = Math.max(0, row.flashMs - ms);
      row.breakMs = Math.max(0, row.breakMs - ms);
      this._paint(row, done);
    }
  }

  private _place(row: Row, t: Soakable): void {
    const half = ((row.n - 1) * PIPS.gapPx * PIPS.scale) / 2 + 14;
    row.x = Math.max(view.left + half, Math.min(view.right - half, t.x));
    const above = t.y - t.size * PIPS.dropShare - PIPS.dropPx;
    const below = Math.min(view.bottom - 20, t.y + t.size * PIPS.dropShare + PIPS.dropPx);
    row.y = above > view.top + PIPS.topClearPx ? above : below;
  }

  private _paint(row: Row, done: boolean): void {
    const t = row.owner;
    for (let i = 0; i < PIPS.max; i++) {
      const e = row.empty[i];
      const f = row.full[i];
      if (!e || !f) continue;
      const on = i < row.n;
      const look = rowLook(i, row.taken, row.total, row.n, row.shield);
      const x = row.x + (i - (row.n - 1) / 2) * PIPS.gapPx * PIPS.scale;
      const pop = i === row.popI ? 1 + PIPS.pop * (row.popMs / PIPS.popMs) : 1;
      const base = BAKED_SCALE * PIPS.scale;
      e.setVisible(on)
        .setTexture(look.shield ? SHIELD_KEY : GLOW_ART.pipEmpty)
        .setTint(look.shield ? SILVER : 0xffffff)
        .setPosition(x, row.y)
        .setAlpha(look.shield && look.fill > 0 ? 0.35 : 1)
        .setScale(base * (look.shield && look.fill > 0 ? pop : 1));
      f.setVisible(on && !look.shield && look.fill > 0)
        .setPosition(x, row.y)
        .setTint(done ? SOAK_GOLD : COLOUR.waterBlue)
        .setScale(base * (0.35 + 0.65 * look.fill) * pop);
    }
    const left = shellLeft(row.taken, row.shield);
    const breaking = row.breakMs > 0;
    const shellOn = (left > 0 || breaking) && t.alive && t.state === 'live';
    row.shell.setVisible(shellOn);
    if (!shellOn) return;
    const k = breaking ? 1 - row.breakMs / PIPS.breakMs : 0;
    const flash = row.flashMs / PIPS.flashMs;
    row.shell
      .setPosition(t.x, t.y)
      .setScale((BAKED_SCALE * (t.size * PIPS.shellShare * (1 + 0.5 * k + 0.08 * flash))) / SHELL_R)
      .setTint(flash > 0.4 ? 0xffffff : SILVER)
      .setAlpha((breaking ? 1 - k : 0.55 + 0.35 * flash) * 0.9);
  }

  private _release(row: Row): void {
    const i = this._rows.indexOf(row);
    if (i >= 0) this._rows.splice(i, 1);
    for (const p of [...row.empty, ...row.full, row.shell]) p.setVisible(false);
    this._free.push(row);
  }

  /** Hides every row. */
  clear(): void {
    for (const row of [...this._rows]) this._release(row);
  }

  destroy(): void {
    for (const row of [...this._rows, ...this._free])
      for (const p of [...row.empty, ...row.full, row.shell]) p.destroy();
    this._rows.length = 0;
    this._free.length = 0;
  }
}
