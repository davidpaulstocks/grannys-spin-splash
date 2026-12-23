/**
 * The listening page, a test link (`?listen`), not part of the game's own
 * screens: one button per world, and a tap plays that world's band through
 * the real orchestra the way a good gig would build it (the first three
 * musicians, half the band, everyone, the last push, Splash Frenzy and the
 * closing chord; scenes/listen/listenProgramme.ts). It exists so the music
 * can be judged by ear, on a phone or a laptop, without playing twenty-five
 * worlds to the end. The Carnival button switches the world buttons to each world's Carnival music
 * (`listen/carnivalProgramme.ts`): the band growing from one musician, the boss's drums, the cage and
 * the burst, played by the game's own Carnival sound. Test links only, like the page itself.
 */

import Phaser from 'phaser';

import { audioBus } from '../audio/AudioBus';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { metreOf } from '../audio/orchestra/metre';
import { resolveScore } from '../audio/scores';
import { GAME_WIDTH } from '../config';
import { WORLD_DEFS } from '../entities/world/world.data';
import { createButton } from '../ui/Button';
import { createIconButton } from '../ui/IconButton';
import { drawBackIcon } from '../ui/icons';
import { createPanel } from '../ui/Panel';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../utils/view';
import { AuditionRunner } from './listen/AuditionRunner';
import { CarnivalListen } from './listen/CarnivalListen';
import { extraRow, extraRowY, gridCell, listenLayout } from './listen/listenLayout';
import { BAND_STYLE, MODE_NAME } from './listen/listenNotes.data';
import { LISTEN_STAGE_LABEL, listenMoment, type ListenStage } from './listen/listenProgramme';

const TITLE = 'LISTEN TO THE BANDS';
const IDLE_NAME = 'Twenty-five worlds, twenty-five bands';
/** Rows of text on the card, as offsets from its centre. */
const NAME_OFFSET_Y = -38;
const STYLE_OFFSET_Y = 4;
const STAGE_OFFSET_Y = 40;
/** How far across the stage the band is spread, left to right. */
const PAN_SPREAD = 0.8;
const MS_PER_SECOND = 1000;
const FADE_MS = 120;
const CARNIVAL_ON = 'Carnival: tap a world to hear its Carnival';

/** A band being auditioned. */
interface Audition {
  readonly worldId: string;
  /** Its key and tempo, as the card shows them. */
  readonly key: string;
  readonly bpm: number;
  /** Beats in one of its bars: 4 in 4/4 and 12/8, 3 in 3/4, 2 in 6/8. */
  readonly beatsPerBar: number;
  readonly bandSize: number;
  readonly startedAt: number;
  stage: ListenStage | null;
}

export class ListenScene extends Phaser.Scene {
  private _name!: Phaser.GameObjects.Text;
  private _style!: Phaser.GameObjects.Text;
  private _stage!: Phaser.GameObjects.Text;
  private _audition: Audition | null = null;
  private _runner!: AuditionRunner;
  private _carnival!: CarnivalListen;
  private _carnivalMode = false;

  constructor() {
    super('ListenScene');
  }

  create(): void {
    this._audition = null;
    const at = listenLayout(view);
    this.add.rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud).setOrigin(0);
    this.add
      .text(
        GAME_WIDTH / 2,
        at.titleY,
        TITLE,
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    createIconButton(this, {
      x: at.home.x,
      y: at.home.y,
      icon: drawBackIcon,
      onClick: () => this.scene.start('HomeScene'),
    });

    createPanel(this, {
      x: GAME_WIDTH / 2,
      y: at.card.y,
      width: at.card.width,
      height: at.card.height,
    });
    const line = (
      offsetY: number,
      tier: 'displayM' | 'bodyL',
      colour: string,
    ): Phaser.GameObjects.Text =>
      this.add
        .text(GAME_WIDTH / 2, at.card.y + offsetY, '', textStyle(tier, colour, colour))
        .setOrigin(0.5);
    this._name = line(NAME_OFFSET_Y, 'displayM', COLOUR_HEX.ink).setText(IDLE_NAME);
    this._style = line(STYLE_OFFSET_Y, 'bodyL', COLOUR_HEX.softSlate);
    this._stage = line(STAGE_OFFSET_Y, 'bodyL', COLOUR_HEX.ink).setText(LISTEN_STAGE_LABEL.done);

    WORLD_DEFS.forEach((world, index) => {
      const cell = gridCell(at, index, GAME_WIDTH / 2);
      createButton(this, {
        x: cell.x,
        y: cell.y,
        label: world.name,
        size: 'sm',
        variant: 'secondary',
        minWidth: at.buttonWidth,
        expandHitArea: false,
        onClick: () =>
          this._carnivalMode
            ? this._playCarnival(world.id, world.name)
            : this._play(world.id, world.name),
      });
    });

    // The second row: every synthesised voice in turn, the Carnival switch, and the water on each material.
    this._runner = new AuditionRunner(this, (text) => {
      this._name.setText(text || IDLE_NAME);
      this._style.setText(text ? '' : this._style.text);
    });
    this._carnival = new CarnivalListen((line) => this._stage.setText(line || CARNIVAL_ON));
    const rowY = extraRowY(at, WORLD_DEFS.length);
    const extra = extraRow(at, view.width);
    const extras: (readonly [string, number, () => void])[] = [
      ['Synths', -1, () => this._run(() => this._runner.synths())],
      ['Carnival', 0, () => this._toggleCarnival()],
      ['Water', 1, () => this._run(() => this._runner.water())],
    ];
    for (const [label, side, onClick] of extras) {
      createButton(this, {
        x: GAME_WIDTH / 2 + side * extra.spacing,
        y: rowY,
        label,
        size: 'sm',
        variant: 'primary',
        minWidth: extra.width,
        expandHitArea: false,
        onClick,
      });
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this._carnival.stop();
      this._runner.stop();
      audioOrchestra.stop();
      this._audition = null;
    });
  }

  /** Starts a world's band from the top; a second tap, on any world, starts again from there. */
  private _play(worldId: string, name: string): void {
    // A tap is a real user gesture, which is what lets the browser make sound.
    audioBus.init();
    audioBus.resume();
    audioBus.fadeIn(FADE_MS);
    this._carnival.stop();
    audioOrchestra.stop();
    this._runner.stop();
    const score = resolveScore(worldId);
    const bandSize = score.lineup.length;
    const pans = score.lineup.map((_, seat) =>
      bandSize > 1 ? ((seat / (bandSize - 1)) * 2 - 1) * PAN_SPREAD : 0,
    );
    audioOrchestra.start(worldId, pans);
    this._audition = {
      worldId,
      key: `${score.tonic} ${MODE_NAME[score.mode]}, ${score.bpm} BPM`,
      bpm: score.bpm,
      beatsPerBar: metreOf(score, score.bpm).beatsPerBar,
      bandSize,
      startedAt: this.time.now,
      stage: null,
    };
    this._name.setText(name);
    this._style.setText(BAND_STYLE[worldId] ?? '');
  }

  /** Runs one of the second row's auditions, alone. */
  private _run(run: () => void): void {
    this._carnival.stop();
    audioOrchestra.stop();
    this._audition = null;
    run();
  }

  /** The world buttons play each world's Carnival music (on) or its band (off). */
  private _toggleCarnival(): void {
    this._carnivalMode = !this._carnivalMode;
    this._carnival.stop();
    audioOrchestra.stop();
    this._audition = null;
    this._stage.setText(this._carnivalMode ? CARNIVAL_ON : LISTEN_STAGE_LABEL.done);
  }

  /** Starts a world's Carnival programme from the top. */
  private _playCarnival(worldId: string, name: string): void {
    audioBus.init();
    audioBus.resume();
    this._runner.stop();
    audioOrchestra.stop();
    this._audition = null;
    this._carnival.play(worldId, this.time.now);
    this._name.setText(name);
    this._style.setText(BAND_STYLE[worldId] ?? '');
  }

  override update(): void {
    if (this._carnival.running) this._carnival.update(this.time.now);
    const audition = this._audition;
    if (!audition) return;
    const seconds = (this.time.now - audition.startedAt) / MS_PER_SECOND;
    const moment = listenMoment(seconds, audition.bpm, audition.bandSize, audition.beatsPerBar);
    if (moment.stage !== audition.stage) this._enter(audition, moment.stage);
    if (moment.stage === 'done') return;
    audioOrchestra.updateMix(
      Array.from({ length: audition.bandSize }, (_, seat) => ({
        charge: seat < moment.seats ? 1 : 0,
      })),
    );
    audioOrchestra.setRoundProgress(moment.progress);
  }

  /** What changes as the programme moves to its next stage. */
  private _enter(audition: Audition, stage: ListenStage): void {
    audition.stage = stage;
    this._stage.setText(
      stage === 'done'
        ? LISTEN_STAGE_LABEL.done
        : `${audition.key}  ·  ${LISTEN_STAGE_LABEL[stage]}`,
    );
    if (stage === 'leanIn') audioOrchestra.onFrenzyNear();
    if (stage === 'frenzy') audioOrchestra.onFrenzyStart();
    if (stage === 'done') {
      audioOrchestra.onFrenzyEnd();
      audioOrchestra.finish();
      this._audition = null;
    }
  }
}
