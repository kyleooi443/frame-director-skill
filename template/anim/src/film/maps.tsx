import {INK, Part} from '../characters/ink';
import {Overlay} from '../look/Overlay';
import coastline from './coast.json';
import {pick, Pic, RED, Text, TYPED} from './parts';

// Maps in ink. The coastlines are Natural Earth data (public domain), cut and simplified by scripts/coastlines.py, one region per map.
// Every map says "Simplified map".

/** Longitude and latitude, or a point of a drawing. */
export type P = [number, number];
const COAST = coastline as unknown as Record<string, {box: [west: number, south: number, east: number, north: number]; land: P[][]}>;

export type Projection = {lon: number; lat: number; k: number};
/** Longitude and latitude to drawing units, with the map's center at (0, 0). Distances are true at the middle of the map. */
export const project = ({lon, lat, k}: Projection, [x, y]: P): P => [(x - lon) * k * Math.cos((lat * Math.PI) / 180), -(y - lat) * k];

/** The projection of a region of coast.json. It fills the whole frame of the map, so a little of the region may be cut off at two sides. */
export const projectionOf = (region: string): Projection => {
  const [w, s, e, n] = COAST[region].box;
  const lat = (s + n) / 2;
  return {lon: (w + e) / 2, lat, k: 1.02 * Math.max(2840 / ((e - w) * Math.cos((lat * Math.PI) / 180)), 1740 / (n - s))};
};

const coast = (pr: Projection, points: P[]) => {
  const p = points.map((q) => project(pr, q).map((n) => n.toFixed(1)).join(' '));
  return `M${p[0]} L${p.slice(1).join(' L')} Z`;
};

const SEA = '#a9c0b6';
const LAND = '#e3d0a0';

/** A compass rose. North is up on every map here. */
const Compass: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={104} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} /><circle r={92} fill="none" stroke={INK} strokeWidth={2} opacity={0.6} />
    {[45, 135, 225, 315].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -84 L14 -16 H-14 Z" fill="#b79a5e" stroke={INK} strokeWidth={4} />)}
    {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -128 L22 -22 L0 0 Z" fill={a ? '#f5e8c4' : RED} stroke={INK} strokeWidth={5} /><path d="M0 -128 L-22 -22 L0 0 Z" fill={a ? '#5a4632' : '#7a1d18'} stroke={INK} strokeWidth={5} /></g>)}
    <Text y={-146} size={50} weight={700}>N</Text>
  </g>
);

/** The sheet that every map is drawn on, 2960 x 1860 units with (0, 0) in the middle. For a map with no coastline, draw the land yourself as its children. */
export const MapSheet: React.FC<{sea: string; compass?: P; wet?: boolean; children: React.ReactNode}> = ({sea, compass = [-1230, 640], wet = true, children}) => (
  <>
    {[[40, 52, 0.18], [24, 32, 0.22]].map(([dx, dy, o]) => <rect key={dx} x={-1480 + dx} y={-930 + dy} width={2960} height={1860} rx={20} fill="#12060a" opacity={o} />)}
    <Part id="sheet" d="M-1480 -930 H1480 V930 H-1480 Z" fill="#efe3c4" ink={10} shade={0.1} />
    <rect x={-1420} y={-870} width={2840} height={1740} fill={sea} stroke={INK} strokeWidth={7} />
    <clipPath id="mapframe"><rect x={-1420} y={-870} width={2840} height={1740} /></clipPath>
    <g clipPath="url(#mapframe)">
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M${-1420 + i * 355} -870 V870 M-1420 ${-870 + i * 290} H1420`} stroke={INK} strokeWidth={2.5} opacity={0.16} />)}
      {wet ? Array.from({length: 60}, (_, i) => <path key={i} d={`M${-1400 + 2800 * pick(i)} ${-850 + 1700 * pick(i + 80)} q14 -16 28 0 t28 0 t28 0`} fill="none" stroke="#4f7672" strokeWidth={5} strokeLinecap="round" opacity={0.5} />) : null}
      {children}
    </g>
    <Compass x={compass[0]} y={compass[1]} />
    <Pic file="paper.jpg" x={-1480} y={-930} w={2960} h={1860} aged={false} blend="multiply" opacity={0.85} />
    <path d="M-740 -930 V930 M0 -930 V930 M740 -930 V930 M-1480 0 H1480" stroke="#5a3a1c" strokeWidth={5} opacity={0.14} /><path d="M-734 -930 V930 M6 -930 V930 M746 -930 V930 M-1480 6 H1480" stroke="#fff6dc" strokeWidth={5} opacity={0.22} />
    <path d={`M-1446 -896 H1446 V896 H-1446 Z`} fill="none" stroke={INK} strokeWidth={22} strokeDasharray="120 120" opacity={0.75} />
    <rect x={-1420} y={-870} width={2840} height={1740} fill="none" stroke={INK} strokeWidth={9} />
    <Overlay><Text x={1390} y={845} size={44} anchor="end" font={TYPED}>Simplified map</Text></Overlay>
  </>
);

export const Place: React.FC<{pr: Projection; at: P; name: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'; size?: number}> = ({pr, at, name, dx = 28, dy = -18, anchor = 'start', size = 66}) => {
  const [x, y] = project(pr, at);
  return <><circle cx={x} cy={y} r={15} fill={RED} stroke={INK} strokeWidth={6} /><g stroke="#f5e8c4" strokeWidth={15} strokeLinejoin="round" style={{paintOrder: 'stroke'}}><Text x={x + dx} y={y + dy} size={size} anchor={anchor} weight={700}>{name}</Text></g></>;
};

/** The name of a region or a sea, in faint spaced letters. */
export const Region: React.FC<{pr: Projection; at: P; size: number; sea?: boolean; children: string}> = ({pr, at, size, sea, children}) => {
  const [x, y] = project(pr, at);
  return <Text x={x} y={y} size={size} spacing={sea ? 4 : 14} color={sea ? '#3c5a54' : '#6b5230'} opacity={0.6}>{children}</Text>;
};

const Lands: React.FC<{pr: Projection; lands: P[][]; ink?: number}> = ({pr, lands, ink = 6}) => (
  <>
    {/* Shallow water around the coast. */}
    {[90, 46].map((w) => lands.map((l, i) => <path key={`${w}${i}`} d={coast(pr, l)} fill="none" stroke="#d5e2cf" strokeWidth={w} strokeLinejoin="round" opacity={0.4} />))}
    {lands.map((l, i) => <Part key={i} id={`land${i}`} d={coast(pr, l)} fill={LAND} light="#f5e8c4" ink={ink} shade={0.12} />)}
  </>
);

export type MapPlace = {at: P; name: string; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end'};

/**
 * A map of one region of coast.json. `names` are faint names of lands (`sea` for waters), `hills` are small marks that only show land: they are not real peaks.
 * Put it on the desk with scale 0.64: <g transform="translate(960 540) scale(0.64)">.
 */
export const InkMap: React.FC<{region: string; places?: MapPlace[]; names?: {at: P; name: string; size?: number; sea?: boolean}[]; hills?: P[]; compass?: P; children?: React.ReactNode}> = ({region, places = [], names = [], hills = [], compass, children}) => {
  const pr = projectionOf(region);
  return (
    <MapSheet sea={SEA} compass={compass}>
      <Lands pr={pr} lands={COAST[region].land} ink={5} />
      {names.map(({at, name, size = 70, sea}) => <Region key={name} pr={pr} at={at} size={size} sea={sea}>{name}</Region>)}
      {hills.map((q, i) => { const [x, y] = project(pr, q); return <path key={i} d={`M${x - 42} ${y} Q${x - 4} ${y - 62} ${x + 34} ${y} M${x + 10} ${y - 26} Q${x + 34} ${y - 48} ${x + 62} ${y}`} fill="none" stroke="#8d7444" strokeWidth={6} strokeLinecap="round" opacity={0.65} />; })}
      {children}
      {places.map((p) => <Place key={p.name} pr={pr} {...p} />)}
    </MapSheet>
  );
};
