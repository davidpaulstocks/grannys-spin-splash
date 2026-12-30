/**
 * Asks iOS to play the game with the ringer switch off: the audio session's 'playback' type where there is one,
 * and a looping `<audio>` of true silence where that is missing or cannot be trusted (Poki's frame). Only ever
 * from inside a player's press; never on anything but iOS. The element is paused whenever the master is muted or
 * fading out (an ad, a pause, the player's mute) and while the page is hidden, so an advert has the sound to
 * itself. Not tried on an iPhone.
 */

import { hitSoundOn } from '../hits/hitSound.flag';
import { isIos, needsSilentElement, silentWav, type RingerFacts } from './ringerRules';

const SILENCE_RATE = 8000;
const SILENCE_SAMPLES = 4000;

interface SessionNavigator {
  readonly audioSession?: { type: string };
}

let asked = false;
let quiet = false;
let element: HTMLAudioElement | null = null;

function askSession(): string | null {
  const session = (navigator as SessionNavigator).audioSession;
  if (!session) return null;
  try {
    session.type = 'playback';
    return session.type;
  } catch {
    return null;
  }
}

function makeElement(): HTMLAudioElement {
  const wav = silentWav(SILENCE_SAMPLES, SILENCE_RATE);
  const el = document.createElement('audio');
  el.src = `data:audio/wav;base64,${btoa(String.fromCharCode(...wav))}`;
  el.loop = true;
  el.preload = 'auto';
  el.setAttribute('playsinline', '');
  el.setAttribute('x-webkit-airplay', 'deny');
  return el;
}

/** Plays or pauses the silence to match the game (a refused play is asked again on the next press). */
function match(): void {
  if (!element) return;
  if (quiet || document.hidden) element.pause();
  else if (element.paused) void element.play()?.catch(() => undefined);
}

/** From inside a press: asks for the playback channel the first time, and keeps the silence going after. */
export function askForPlayback(): void {
  if (typeof navigator === 'undefined' || !hitSoundOn()) return;
  if (!asked) {
    asked = true;
    const who = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      touchPoints: navigator.maxTouchPoints,
    };
    if (!isIos(who)) return;
    const facts: RingerFacts = {
      ...who,
      framed: window.self !== window.top,
      sessionType: askSession(),
    };
    console.info(`[ringer] audio session: ${facts.sessionType ?? 'none'}, framed: ${facts.framed}`);
    if (needsSilentElement(facts)) {
      element = makeElement();
      document.addEventListener('visibilitychange', match);
    }
  }
  match();
}

/** The master was muted or is fading out (`on`), or is back. */
export function ringerQuiet(on: boolean): void {
  quiet = on;
  match();
}
