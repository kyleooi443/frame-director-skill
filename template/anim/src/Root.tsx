import {Composition} from 'remotion';
import shots from './film/shots.json';
import {Board, BoardPage, Clips, Film, FILM_FRAMES, FilmSheet, Moves, Soundtrack} from './film/Film';
import {CastSheet, CharacterSheet, PoseSheet} from './Sheets';
import {CAST} from './characters/cast';
import {Paper, Wood} from './Textures';

// Every composition is laid out at 1920x1080 and 30 fps. The config renders it at twice that size, 4K.
// FilmSheet, Board and Moves are stills, but they are as long as the film: a shot cannot be longer than its composition.
const size = {fps: 30, width: 1920, height: 1080};
const act = shots[0].act;

export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} {...size} />
    <Composition id="Clips" component={Clips} durationInFrames={FILM_FRAMES} {...size} />
    <Composition id="Soundtrack" component={Soundtrack} durationInFrames={FILM_FRAMES} {...size} />
    <Composition id="FilmSheet" component={FilmSheet} durationInFrames={FILM_FRAMES} {...size} defaultProps={{act, at: 0.6}} />
    <Composition id="Board" component={Board} durationInFrames={Math.max(FILM_FRAMES, shots.length)} {...size} />
    <Composition id="BoardPage" component={BoardPage} durationInFrames={1} {...size} defaultProps={{act}} />
    <Composition id="Moves" component={Moves} durationInFrames={Math.max(FILM_FRAMES, shots.length * 3)} {...size} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={1} {...size} defaultProps={{name: CAST[0][1].name}} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} {...size} defaultProps={{page: 0}} />
    <Composition id="PoseSheet" component={PoseSheet} durationInFrames={1} {...size} defaultProps={{page: 0}} />
    <Composition id="Wood" component={Wood} durationInFrames={1} fps={30} width={2160} height={1220} />
    <Composition id="Paper" component={Paper} durationInFrames={1} fps={30} width={2160} height={1220} />
  </>
);
