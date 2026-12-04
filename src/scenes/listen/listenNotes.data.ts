/**
 * One line per band for the listening page: the style it is written in.
 * The key and tempo are read from the score itself, so they cannot drift.
 */

import type { Mode } from '../../audio/orchestra/theory';

export const BAND_STYLE: Readonly<Record<string, string>> = {
  garden: 'A chamber orchestra',
  workshop: 'Garage rock with a backbeat',
  kitchen: 'A swinging jazz combo',
  funfair: 'A fairground brass band, oom-pah',
  disco: 'Funk and disco, four on the floor',
  ship: 'A sea shanty: the fiddle calls, the whistle answers',
  jungle: 'A carnival of drums and marimba',
  castle: 'Court music over a ground bass, with a trumpet tune',
  beach: 'One-drop reggae',
  saloon: 'Ragtime piano',
  haunted: 'A creepy tiptoe: xylophone bones and finger snaps',
  toyshop: 'A music-box march',
  sea: 'Slow, floating and dreamy',
  dino: 'Heavy, stomping low brass',
  space: 'Bright, pulsing and weightless',
  stadium: 'A terrace chant: stomp, stomp, clap',
  antarctica: 'Still, glassy and wide',
  desert: 'A caravan dance on a hand-drum rhythm',
  speedboat: 'Surf rock with a twanging guitar',
  office: 'Bossa nova',
  cricket: 'A village brass band on the green',
  bowling: 'Fifties rock and roll, with a boogie bass',
  car: 'Road-trip funk with a slap bass',
  train: 'A train beat, boom-chicka guitar and a whistle',
  mountains: 'An alpine yodel with an alphorn',
};

/** How each mode is named on the page. */
export const MODE_NAME: Readonly<Record<Mode, string>> = {
  major: 'major',
  minor: 'minor',
  dorian: 'dorian',
  mixolydian: 'mixolydian',
  lydian: 'lydian',
  phrygian: 'phrygian',
  harmonic: 'harmonic minor',
  hijaz: 'hijaz',
};
