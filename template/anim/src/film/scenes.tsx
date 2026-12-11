import {Officer, Traveler, Writer} from '../characters/cast';
import {Pen, Suitcase} from '../characters/held';
import {blinks, climb, idle, SIT, walk, write} from '../characters/motions';
import {Cutout} from '../look/Drawing';
import {Bookcase, Books, Candle, Chair, flicker, Inkwell, Paper, Rug, Table} from '../look/props';
import {World, type V3} from '../look/World';
import {Stage} from './desk';
import film from './film.json';
import {InkMap, projectionOf, type P} from './maps';
import {route, RouteLine, shipOnMap} from './papers';
import {ramp, Text, useShot} from './parts';
import {Cargo, Harbor, NightView, PLANK, Study} from './sets';

// Four shots that show the four kinds of scene: a title over a room, acting at a table, walking outdoors, and a map on the desk.
// Replace them with the shots of your film.

/** A title over a room. The text is in `over`, so the clean clips leave it out. */
export const Title: React.FC = () => {
  const {t} = useShot();
  return (
    <World
      path={[{p: [-1.9, 1.35, 3.5], look: [-0.5, 1.2, -0.6]}, {p: [-0.5, 1.2, 2.9], look: [-0.2, 1.1, -0.6]}]} focus={[0.75, 1, 0]} lens={{haze: 0.08, blur: 0.02}}
      sun={{from: [4.6, 6, -8], to: [0.6, 0, 0.2], color: '#ffe0a8', power: 1.5, area: 6}} sky={['#c8b8a8', '#6a4630', 0.4]} dust="#ffdca0"
      over={(
        <>
          <linearGradient id="left" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#12060a" stopOpacity="0.78" /><stop offset="1" stopColor="#12060a" stopOpacity="0" /></linearGradient><rect width={1250} height={1080} fill="url(#left)" />
          {film.title.split(' ').reduce<string[]>((lines, w) => (lines.length && (lines[lines.length - 1] + w).length < 11 ? [...lines.slice(0, -1), `${lines[lines.length - 1]} ${w}`] : [...lines, w]), []).map((line, i, all) => (
            <Text key={i} x={122} y={580 + (i - (all.length - 1) / 2) * 150} size={146} anchor="start" color="#fff3d6" weight={700} opacity={ramp(t, 0.15 * i, 0.5 + 0.15 * i)}>{line}</Text>
          ))}
          <rect x={130} y={800} width={820 * ramp(t, 0.6, 1.3)} height={10} fill="#e2b02c" />
        </>
      )}
    >
      <Study curtain="#46604e" window={{x: 2.1, y: 0.95, w: 1.5, h: 1.6}} power={1.15}>
        {[-2.5, -0.45].map((x, i) => <Bookcase key={x} at={[x, 0, -2.55]} w={1.95} rows={6} seed={i * 4 + 2} />)}<Rug at={[0.4, 0, 0]} w={3.6} d={2.2} />
        <Table at={[-0.75, 0, -1.2]} w={1.3} h={0.62} /><Books at={[-1.1, 0.62, -1.2]} n={4} seed={3} /><Paper at={[-0.6, 0.623, -1.1]} />
      </Study>
      <Cutout who={Writer} view="front" position={[0.75, 0, 0]} pose={{...idle(t), blink: blinks(t, 1.6)}} />
    </World>
  );
};

/** Acting at a table, at night. The candle is the main light, and the window gives a second, cold one. */
export const Writing: React.FC = () => {
  const {t} = useShot();
  return (
    <World
      path={[{at: 0, p: [-1.5, 1.5, 0.9], look: [-1.75, 1.6, -2.6]}, {at: 0.3, p: [-1.7, 1.45, 2.5], look: [-0.5, 1.05, -0.4]}, {at: 1, p: [0.75, 1.0, 2.15], look: [0.0, 0.85, 0]}]} focus={[-0.1, 0.9, 0.2]} lens={{blur: 0.018, vignette: 0.72}}
      bulbs={[{at: [0.5, 0.94, 0.28], color: '#ffab52', power: 1.45 * flicker(t), reach: 0.95, shadow: true}, {at: [-1.7, 1.75, -2.1], color: '#8fb0f0', power: 1.1, reach: 1.1}]} sky={['#6a78a8', '#4a3830', 0.26]} dust="#ffc87a"
    >
      <Study wall={{of: 'wallpaper', color: '#5c6684', second: '#525c7a'}} panel="#463028" floor="#5f3f2c" curtain="#3d3350" window={{x: -1.75, y: 0.95, w: 1.5, h: 1.45}} night={<NightView w={1.5} h={1.45} t={t} moon />}>
        <Bookcase at={[1.4, 0, -2.55]} w={2} rows={5} seed={5} /><Books at={[1.5, 0, -0.3]} n={6} seed={6} />
      </Study>
      <Chair at={[-0.5, 0, -0.02]} seat={0.24} /><Table at={[0.45, 0, 0.1]} w={1.35} h={0.54} />
      <Paper at={[0.08, 0.543, 0.16]} rot={[-Math.PI / 2, 0, 0.1]} w={0.3} h={0.24} /><Candle at={[0.5, 0.54, 0.18]} t={t} h={0.28} /><Inkwell at={[0.33, 0.54, -0.04]} />
      <Cutout who={Writer} view="side" flip position={[-0.45, 0, 0.08]} pose={{...write(t), ...SIT, blink: blinks(t, 2.1, 4.3), holdL: {item: <Pen />}}} />
    </World>
  );
};

/** Walking outdoors: along the quay, then up the gangplank. The steps follow the distance, so the feet do not slide. */
export const Harborwalk: React.FC = () => {
  const {t, dur} = useShot();
  const along = ramp(t, 0, dur * 0.5);
  const up = ramp(t, dur * 0.6, dur);
  const turned = t > dur * 0.57;
  const at: V3 = [-1.75 + (PLANK.x + 1.75) * along, PLANK.deck * 0.96 * up + (up ? 0.05 : 0), 0.4 - 0.3 * ramp(t, dur * 0.54, dur * 0.6) - (PLANK.foot - PLANK.head) * 0.94 * up];
  const bag = {item: <Suitcase />, hangs: true};
  return (
    <World
      path={[{p: [-3.3, 1.2, 3.5], look: [-1.1, 1.05, -0.4]}, {at: 0.5, p: [0.2, 1.35, 4.1], look: [1.1, 1.1, -0.5]}, {p: [1.0, 1.75, 4.5], look: [1.2, 1.75, -1.8]}]}
      focus={at} sun={{from: [-5, 8, 7], to: [0.5, 0, -1], area: 9, power: 1.1}} sky={['#bcd4f0', '#8a6a50', 0.5]} dust={false}
    >
      <Harbor t={t} /><Cargo />
      <Cutout who={Officer} view="side" position={[2.15, 0, 0.35]} pose={{...idle(t), blink: blinks(t, 1.2, 3.1, 6)}} />
      <Cutout who={Traveler} view={turned ? 'back' : 'side'} flip={!turned} position={at} pose={turned ? {...climb(t), holdL: bag} : {...(along < 1 ? walk(along * 4.7, 0.8) : idle(t)), blink: blinks(t, 1.9), holdL: bag}} />
    </World>
  );
};

const BARCELONA: P = [2.2, 41.4];
const SINGAPORE: P = [103.8, 1.3];
/** Points on the water, read from a map, so the ship never crosses land. */
const WAY: P[] = [BARCELONA, [5, 40.5], [7, 38.6], [11, 37.6], [20, 34.5], [32, 32], [32.5, 30.5], [33.6, 28], [38, 20], [43.5, 12.2], [51, 13], [60, 11], [80.5, 5], [95, 6.4], [98, 5.3], [100.4, 3.2], [102, 1.9], SINGAPORE];

/** A map on the 3D desk. The ship stands up on the paper at the end of its route. */
export const SeaRoute: React.FC = () => {
  const {t, dur} = useShot();
  const r = route(projectionOf('eurasia'), WAY, ramp(t, 0.2, dur * 0.85));
  return (
    <Stage zoom={[1.04, 1.2]} focus={[900, 500]} tilt={[0.9, -0.5]} stand={[shipOnMap(r.end, r.toLeft)]}>
      <g transform="translate(960 540) scale(0.64)">
        <InkMap
          region="eurasia" compass={[-30, 540]} places={[{at: BARCELONA, name: 'Barcelona', dx: 36, dy: -26}, {at: SINGAPORE, name: 'Singapore', dy: 74, dx: -10, anchor: 'middle'}]}
          names={[{at: [22, 49.5], name: 'EUROPE'}, {at: [17, 12], name: 'AFRICA'}, {at: [92, 44], name: 'ASIA'}, {at: [72, -9], name: 'Indian Ocean', size: 56, sea: true}]} hills={[[10, 22], [24, 22], [2, 24], [44, 24], [66, 38], [84, 34], [100, 36], [70, 50], [108, 44], [78, 22]]}
        ><RouteLine d={r.d} /></InkMap>
      </g>
    </Stage>
  );
};
