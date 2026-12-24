/**
 * The Line-Up's buttons and words around the carousel: back, the small "N/90", the two big arrows
 * (each hops to the nearest owned launcher or the next one that way), the name, the tier's ribbon on
 * a tier's first launcher, one row of buttons for the card in the middle, and the "best one" button
 * (the best launcher owned, with a tick: one tap puts it in her hands). Rebuilt whenever the card in
 * the middle changes; nothing here is drawn per frame.
 */

import type Phaser from 'phaser';

import { createButton } from '../../ui/Button';
import { createIconButton } from '../../ui/IconButton';
import { rarityColour } from '../../ui/gunRarity';
import { drawBackIcon, drawForwardIcon } from '../../ui/icons';
import { BACK_DIAMETER } from '../../ui/menu/menuFrame';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { TIERS } from '../carnival/launchers/catalog.data';
import { rowOf } from '../carnival/launchers/catalogRules';
import { pictureKey } from './lineUpArt';
import { wearTick } from '../carnival/progress/tickSticker';
import { launcherName } from '../carnival/launchers/art/launcherLook';
import { CARD_KEY } from './lineUpCardArt';
import {
  ACTION_W,
  ARROW_D,
  BANNER_H,
  BANNER_W,
  BEST_H,
  BEST_W,
  type LineUpLayout,
} from './lineUpLayout';
import { bestIsElsewhere, canEquip, stepStop, type LineUpState } from './lineUpState';

export interface ControlHooks {
  close(): void;
  goTo(index: number): void;
  equip(id: string): void;
  /** The clapperboard: true when it may be offered now. */
  clapper(): boolean;
  watch(id: string): void;
}

const DEPTH = 40;

export class LineUpControls {
  /** Everything rebuilt with the card in the middle. */
  private _parts: Phaser.GameObjects.GameObject[] = [];
  /** Everything that pops in with the opening. */
  readonly fixed: Phaser.GameObjects.GameObject[] = [];
  private readonly _count: Phaser.GameObjects.Text;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _l: LineUpLayout,
    private readonly _h: ControlHooks,
  ) {
    const back = createIconButton(_scene, {
      x: _l.back.x,
      y: _l.back.y,
      diameter: BACK_DIAMETER,
      icon: (g, size, colour) => drawBackIcon(g, size, colour),
      onClick: () => _h.close(),
    }).setDepth(DEPTH);
    this._count = _scene.add
      .text(_l.count.x, _l.count.y, '', textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(DEPTH);
    this.fixed.push(back, this._count);
  }

  /** Shows what belongs with card `i` of `s`. */
  show(s: LineUpState, i: number): void {
    for (const o of this._parts) o.destroy();
    this._parts = [];
    this._count.setText(`${s.ownedCount}/${s.total}`);
    const e = s.entries[i];
    if (!e) return;
    const l = this._l;
    const h = this._h;
    for (const dir of [-1, 1] as const) {
      const to = stepStop(s, i, dir);
      if (to < 0) continue;
      const at = dir < 0 ? l.left : l.right;
      this._keep(
        createIconButton(this._scene, {
          x: at.x,
          y: at.y,
          diameter: ARROW_D,
          variant: 'primary',
          icon: dir < 0 ? drawBackIcon : drawForwardIcon,
          onClick: () => h.goTo(to),
        }),
      );
    }
    const row = rowOf(e.id);
    if (row && e.state !== 'locked') {
      const name = this._scene.add
        .text(
          l.name.x,
          l.name.y,
          launcherName(e.id),
          textStyle(l.portrait ? 'displayL' : 'displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink),
        )
        .setOrigin(0.5);
      const fit = (l.portrait ? l.size + 2 * ARROW_D : l.size * 2.2) - 16;
      if (name.width > fit) name.setScale(fit / name.width);
      this._keep(name);
    }
    this._banner(i);
    const play = (x: number, y: number): void =>
      this._keep(
        createButton(this._scene, {
          x,
          y,
          label: '',
          icon: 'play',
          size: 'lg',
          minWidth: ACTION_W,
          onClick: () => h.close(),
        }),
      );
    if (canEquip(e)) {
      this._keep(
        createButton(this._scene, {
          x: l.action.x,
          y: l.action.y,
          label: '',
          icon: 'tick',
          size: 'lg',
          minWidth: ACTION_W,
          onClick: () => h.equip(e.id),
        }),
      );
    } else if (e.state === 'next' && h.clapper()) {
      // Poki: the standard button beside the rewarded one, the same size; the rewarded one gold, never green.
      play(l.pair[0].x, l.pair[0].y);
      this._keep(
        createButton(this._scene, {
          x: l.pair[1].x,
          y: l.pair[1].y,
          label: '',
          icon: 'clapper',
          variant: 'reward',
          size: 'lg',
          minWidth: ACTION_W,
          onClick: () => h.watch(e.id),
        }),
      );
    } else play(l.action.x, l.action.y);
    if (bestIsElsewhere(s)) this._best(s);
  }

  /** The tier's ribbon, on a tier's first launcher only. */
  private _banner(i: number): void {
    const tier = TIERS.find((_, k) => (TIERS[k - 1]?.lastOrder ?? 0) === i);
    if (!tier) return;
    const { x, y } = this._l.banner;
    const g = this._scene.add.graphics();
    const w = BANNER_W;
    const hh = BANNER_H;
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(x - w / 2 - 4, y - hh / 2 - 4, w + 8, hh + 8, 18);
    g.fillStyle(rarityColour(tier.rarity), 1).fillRoundedRect(x - w / 2, y - hh / 2, w, hh, 14);
    g.fillStyle(0xffffff, 0.3).fillRoundedRect(x - w / 2 + 10, y - hh / 2 + 6, w - 20, 8, 4);
    const label = this._scene.add
      .text(x, y, tier.name, textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink))
      .setOrigin(0.5);
    if (label.width > w - 24) label.setScale((w - 24) / label.width);
    this._keep(g, 41);
    this._keep(label, 42);
  }

  /** The best launcher owned, small, with a tick: one tap puts it in her hands. */
  private _best(s: LineUpState): void {
    const e = s.entries[s.best];
    if (!e) return;
    const { x, y } = this._l.best;
    const box = this._scene.add.container(x, y);
    const g = this._scene.add.graphics();
    g.fillStyle(COLOUR.ink, 0.35).fillRoundedRect(
      -BEST_W / 2 + 3,
      -BEST_H / 2 + 8,
      BEST_W,
      BEST_H,
      28,
    );
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-BEST_W / 2, -BEST_H / 2, BEST_W, BEST_H, 28);
    g.lineStyle(5, COLOUR.mintGreen, 1).strokeRoundedRect(
      -BEST_W / 2,
      -BEST_H / 2,
      BEST_W,
      BEST_H,
      28,
    );
    box.add(g);
    const key = pictureKey(this._scene, e.id, false);
    if (key) {
      const img = this._scene.add.image(-14, 4, key);
      img.setScale(Math.min((BEST_W - 60) / img.width, (BEST_H - 24) / img.height));
      box.add(img);
    }
    const tick = this._scene.add.image(BEST_W / 2 - 22, -BEST_H / 2 + 22, CARD_KEY.tick);
    wearTick(tick, CARD_KEY.tick, BAKED_SCALE * 0.62);
    box.add(tick);
    const zone = this._scene.add.zone(0, 0, BEST_W, BEST_H).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => box.setScale(0.94));
    zone.on('pointerout', () => box.setScale(1));
    zone.on('pointerup', () => {
      box.setScale(1);
      this._h.equip(e.id);
      this._h.goTo(s.best);
    });
    box.add(zone);
    this._keep(box);
  }

  private _keep<T extends Phaser.GameObjects.GameObject & { setDepth(d: number): T }>(
    o: T,
    depth = DEPTH,
  ): void {
    o.setDepth(depth);
    this._parts.push(o);
  }

  /** What was rebuilt last (the opening pops these in). */
  get parts(): readonly Phaser.GameObjects.GameObject[] {
    return this._parts;
  }

  destroy(): void {
    for (const o of this._parts) o.destroy();
    this._parts = [];
  }
}
