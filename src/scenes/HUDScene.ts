/**
 * Overlay on top of GameScene — the score bar (coins, star targets, groove),
 * timer dial, water bar and on-wall Frenzy rings (CLAUDE.md §7.2). No game
 * logic of its own: GameScene calls `refresh()` once per frame with fresh
 * state (CLAUDE.md §7.1 one-way data flow — HUDScene is a leaf, it never
 * reads GameScene back).
 *
 * The coin total is visible throughout the run (2026-09-12 re-plan, direct
 * user feedback: "I want to see that currency get earned and be excited about
 * how much gold I'm earning"), and since 2026-11-26 it is the largest thing on
 * the screen (docs/REWARD_LOOP.md).
 */

import Phaser from 'phaser';

import { WATER_BAR_HEIGHT, WATER_BAR_MARGIN_X, WATER_BAR_Y } from '../config';
import type { HudRefreshData } from '../types/hud';
import { FrenzyMeterUI } from '../ui/FrenzyMeterUI';
import { GoalPlates } from '../ui/GoalPlates';
import { ScoreBar } from '../ui/ScoreBar';
import { UrgencyOverlay } from '../ui/UrgencyOverlay';
import { WaterBar } from '../ui/WaterBar';
import { waterBarRect } from './game/gigLayout';


export class HUDScene extends Phaser.Scene {
  private _waterBar!: WaterBar;
  private _scoreBar!: ScoreBar;
  private _frenzyMeterUI!: FrenzyMeterUI;
  private _nextBlaster!: GoalPlates;
  private _urgencyOverlay!: UrgencyOverlay;
  private _lastRefreshAt = 0;

  constructor() {
    super('HUDScene');
  }

  create(): void {
    // No timer number: the water bar is the gig's clock, and one clock is enough (Poki: minimum UI).
    this._scoreBar = new ScoreBar(this);
    this._nextBlaster = new GoalPlates(this);
    const bar = waterBarRect(WATER_BAR_MARGIN_X, WATER_BAR_Y, WATER_BAR_HEIGHT);
    this._waterBar = new WaterBar(this, bar.x, bar.y, bar.width, bar.height);
    this._frenzyMeterUI = new FrenzyMeterUI(this);
    this._urgencyOverlay = new UrgencyOverlay(this);
    this._lastRefreshAt = this.time.now;
  }

  /** GameScene's single per-frame call into this scene. */
  refresh(data: HudRefreshData): void {
    const now = this.time.now;
    const deltaMs = now - this._lastRefreshAt;
    this._lastRefreshAt = now;

    this._scoreBar.update(data, deltaMs);
    this._nextBlaster.update(data.coins);
    this._waterBar.update(data.waterPct, data.isPumping);
    this._frenzyMeterUI.update(data.spinners);
    this._urgencyOverlay.update(data.secondsRemaining);
  }
}
