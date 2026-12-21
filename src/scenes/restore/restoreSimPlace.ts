/**
 * One place, played by a model player (pure; lane 14). It drives the REAL `StageDirector` (and the
 * real beat queue, stage plan and soak rules) through fake ports, so the sim cannot drift from the
 * script. The player is a rate of water on one target at a time, a delay to notice a new thing and a
 * delay to move to the next. Twists (creatures, Dry-lings, Sir Blowdry) are not modelled.
 */

import {
  GIFT_OPEN_S,
  GIFT_WAIT_MS,
  GUST_SKIP_MS,
  HANDOVER_BUDGET_MS,
  LEADER_SOAK_S,
} from './restore.data';
import type { BeatKind, CastMember, GiftReason, RestorePorts, RestoreRun } from './restore.types';
import { RestoreBus } from './restoreBus';
import { SIZE_PATTERN } from './cast/cast.data';
import { SOAK_S } from './restore.data';
import { placeSoakScale } from './restoreRules';
import { StageDirector } from './script/StageDirector';
import { SimTwists } from './restoreSimTwists';
import { SIM_LIMIT_S, SIM_STEP_MS } from './restoreSim.data';
import {
  soakPowerFor,
  type PlaceSimInput,
  type PlaceSimResult,
  type SimEvent,
  type SimEventKind,
} from './restoreSim.types';

const CLOSING: ReadonlySet<BeatKind> = new Set<BeatKind>(['padlock', 'cageOpen', 'leaderBack']);

interface Target {
  readonly key: string;
  readonly availMs: number;
}

/** Plays one place from its first playable frame to the bus leaving. */
export function simulatePlace(input: PlaceSimInput): PlaceSimResult {
  const { placeIndex, musicians, player } = input;
  const bus = new RestoreBus();
  const run = {
    placeId: `sim${placeIndex}`,
    placeIndex,
    musicians,
    stage: 0,
    padlocks: 0,
    leader: 'caged',
    bus: 'away',
    leaving: false,
  } as unknown as RestoreRun;
  const members: CastMember[] = Array.from({ length: musicians }, (_, seat) => ({
    seat,
    size: SIZE_PATTERN[seat % SIZE_PATTERN.length] ?? 'medium',
    x: seat,
    y: 0,
    r: 10,
    state: 'hidden',
    soak: 0,
  }));
  const shownAt: number[] = members.map(() => 0);
  const events: SimEvent[] = [];
  const beatStartsMs: { kind: BeatKind; atMs: number }[] = [];
  const loopChecks: { kind: BeatKind; want: string | null }[] = [];
  const padlockMs: number[] = [];
  let clock = 0;
  let rungs = input.rungs;
  let giftWaiting = false;
  let giftAt = 0;
  let giftProgress = 0;
  let cageOpenAt = 0;
  let leaderProgress = 0;
  let boardedAt = 0;
  let firstBackMs = -1;
  let leaderBackMs = -1;
  let busLeavesMs = -1;
  const log = (kind: SimEventKind): void => {
    events.push({ kind, atMs: clock });
  };
  const backCount = (): number => members.filter((m) => m.state === 'back').length;
  const ports = {
    cast: {
      members,
      backCount,
      show(seats: readonly number[]) {
        for (const s of seats) {
          const m = members[s];
          if (m && m.state === 'hidden') {
            m.state = 'faded';
            shownAt[s] = clock;
          }
        }
        bus.emit('fadeIn', { seats });
      },
    },
    leader: {
      hop: () => undefined,
      padlockBeat: () => undefined,
      openCage() {
        run.leader = 'open';
        cageOpenAt = clock;
        bus.emit('cageOpen');
      },
    },
    gifts: {
      get waiting() {
        return giftWaiting;
      },
      offer(reason: GiftReason) {
        giftWaiting = true;
        giftAt = clock;
        giftProgress = 0;
        bus.emit('giftOffered', { reason });
      },
    },
    travel: {
      get state() {
        return run.bus;
      },
      arrive() {
        if (run.bus !== 'away') return;
        run.bus = 'parked';
        bus.emit('busArrived');
      },
      board() {
        run.bus = 'boarding';
        boardedAt = clock;
        bus.emit('busBoarding');
      },
      leave() {
        if (run.bus === 'leaving') return;
        run.bus = 'leaving';
        busLeavesMs = clock;
        bus.emit('busLeaving', { nextPlaceId: null });
      },
    },
    wash: { floodBand: () => undefined },
  } as unknown as RestorePorts;
  const twists = new SimTwists(placeIndex);
  const director = new StageDirector({ run, bus, ports });
  const forward: readonly SimEventKind[] = [
    'fadeIn',
    'padlock',
    'giftOffered',
    'giftOpened',
    'busArrived',
    'cageOpen',
    'leaderBack',
    'chorus',
  ];
  for (const kind of forward) bus.on(kind as 'chorus', () => log(kind));
  bus.on('busLeaving', () => log('busLeaving'));
  bus.on('back', () => {
    twists.onBack(clock, run.stage);
    log('back');
    if (firstBackMs < 0) firstBackMs = clock;
  });
  bus.on('leaderBack', () => {
    leaderBackMs = clock;
  });
  bus.on('padlock', () => padlockMs.push(clock));
  bus.on('beat', (e) => {
    if (e.phase === 'start') beatStartsMs.push({ kind: e.kind, atMs: clock });
    else if (CLOSING.has(e.kind)) loopChecks.push({ kind: e.kind, want: director.wantInView() });
  });
  director.start();
  const openAt = input.firstEver ? GUST_SKIP_MS : 0;
  let opened = false;

  // The player.
  let focus = '';
  let readyAt = Number.POSITIVE_INFINITY;
  let lastFinishAt = Number.NEGATIVE_INFINITY;
  const noticeMs = player.noticeS * 1000;
  const hopMs = player.hopS * 1000;
  const pick = (): Target | null => {
    const dryAt = twists.dryArrivedAt(clock);
    if (dryAt !== null) return { key: 'dry', availMs: dryAt };
    const faded = members.find((m) => m.state === 'faded' || m.state === 'soaking');
    if (faded) return { key: `m${faded.seat}`, availMs: shownAt[faded.seat] ?? 0 };
    if (giftWaiting) return { key: 'gift', availMs: giftAt };
    if (run.leader === 'open' && twists.bossOut) return { key: 'boss', availMs: cageOpenAt };
    if (run.leader === 'open') return { key: 'leader', availMs: cageOpenAt };
    if (run.bus === 'boarding' && player.pressesBus) return { key: 'bus', availMs: boardedAt };
    return null;
  };
  const finished = (): boolean => run.bus === 'leaving';
  const limitMs = SIM_LIMIT_S * 1000;
  const table = input.soakTable ?? SOAK_S;
  const waterS = (SIM_STEP_MS / 1000) * player.rate;
  while (clock < limitMs && !finished()) {
    clock += SIM_STEP_MS;
    if (!opened && clock >= openAt) {
      opened = true;
      bus.emit('openingDone');
    }
    director.update(clock, SIM_STEP_MS);
    if (giftWaiting && clock - giftAt >= GIFT_WAIT_MS) giftProgress = GIFT_OPEN_S;
    if (giftWaiting && giftProgress >= GIFT_OPEN_S) {
      giftWaiting = false;
      rungs += 1;
      if (focus === 'gift') {
        lastFinishAt = clock;
        focus = '';
      }
      bus.emit('giftOpened', { gunId: 'sim' });
    }
    const target = pick();
    if (!target) continue;
    if (target.key !== focus) {
      focus = target.key;
      readyAt = Math.max(lastFinishAt + hopMs, target.availMs + noticeMs);
    }
    if (clock < readyAt) continue;
    const power = input.fixedPower ?? soakPowerFor(rungs);
    if (target.key.startsWith('m')) {
      const m = members[Number(target.key.slice(1))];
      if (!m) continue;
      const need = table[m.size] * placeSoakScale(placeIndex);
      const soak = Math.min(1, m.soak + (waterS * power) / need);
      m.soak = soak;
      if (m.state === 'faded') m.state = 'soaking';
      if (soak >= 1) {
        m.state = 'back';
        lastFinishAt = clock;
        focus = '';
        bus.emit('back', { member: m });
      }
    } else if (target.key === 'dry' || target.key === 'boss') {
      const sent =
        target.key === 'dry' ? twists.soakDry(waterS * power) : twists.soakBoss(waterS * power);
      if (sent) {
        lastFinishAt = clock;
        focus = '';
      }
    } else if (target.key === 'gift') {
      giftProgress += waterS;
    } else if (target.key === 'leader') {
      leaderProgress += (waterS * power) / LEADER_SOAK_S;
      if (leaderProgress >= 1) {
        run.leader = 'back';
        lastFinishAt = clock;
        focus = '';
        bus.emit('leaderBack');
      }
    } else if (target.key === 'bus') {
      ports.travel.leave();
    }
  }
  return {
    events,
    beatStartsMs,
    loopChecks,
    padlockMs,
    firstBackMs,
    leaderBackMs,
    busLeavesMs,
    nextPlayableMs: busLeavesMs + HANDOVER_BUDGET_MS,
    rungsAfter: rungs,
    finished: finished(),
  };
}
