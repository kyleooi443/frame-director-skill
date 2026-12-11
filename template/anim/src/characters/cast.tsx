import type {Character, Pose} from './Figure';
import {Pen, Suitcase} from './held';
import type {View} from './ink';
import {BROWN, face, inShirt, inSuit, inUniform} from './kit';
import {bunHead, inDress} from './dress';
import {idle, SIT, talk, walk, write} from './motions';

// The cast of the film. These four only show how the kit works: replace them with your own.
// Write above each person where the likeness comes from (licenses.csv), or that it is a type or a guess.

export const Writer: Character = {name: 'writer', scale: 1, ...inSuit(BROWN), Head: face('part', {mustache: 'thin', brow: 9})};
export const Traveler: Character = {name: 'traveler', scale: 0.94, ...inDress({blouse: '#5a3e35', light: '#8d6a5a', skirt: '#4a3d4a', skirtLight: '#75647a', check: '#b9a6b6'}, true), Head: bunHead()};
export const Officer: Character = {name: 'officer', scale: 1.02, ...inUniform('#34405a', '#6f7f9f', false), Head: face('crop', {mustache: 'full', brow: 11}, '#2a1e18', '#5e483a', ['cap', '#34405a', '#6f7f9f'])};
export const Child: Character = {name: 'child', scale: 0.72, headScale: 1.14, ...inShirt('#f3ecdb', '#fffdf4', '#e2d8bf', '#8a7352'), Head: face('crop', {round: true, brow: 6})};

/** Everyone, with the name that the cast sheet prints. */
export const CAST: [string, Character][] = [['Writer', Writer], ['Traveler', Traveler], ['Officer', Officer], ['Child', Child]];

/** Every pose the film needs, for the pose sheet. `seat` draws a block to sit on. */
export const POSES: {label: string; who: Character; view: View; pose?: Pose; flip?: boolean; seat?: boolean}[] = [
  {label: 'Sits and writes', who: Writer, view: 'side', pose: {...write(0.8), ...SIT, holdL: {item: <Pen />}}, flip: true, seat: true},
  {label: 'Walks with a suitcase', who: Traveler, view: 'side', pose: {...walk(0.2, 0.7), holdR: {item: <Suitcase />, hangs: true}}, flip: true},
  {label: 'Talks', who: Officer, view: 'side', pose: talk(0.2, 1)},
  {label: 'Stands', who: Child, view: 'front', pose: idle(0.6)},
];
