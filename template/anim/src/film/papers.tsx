import {Line, Part} from '../characters/ink';
import type {OnScreen, V3} from '../look/World';
import type {Stand} from './desk';
import {project, type P, type Projection} from './maps';
import {RED, ramp, Text, useShot} from './parts';

// Name labels, and the things that move on a map.

/** A name on a paper strip. */
export const Tag: React.FC<{x: number; y: number; at?: number; w?: number; children: string}> = ({x, y, at = 0.3, w, children}) => {
  const {t} = useShot();
  const width = w ?? children.length * 21 + 56;
  return (
    <g transform={`translate(${x} ${y})`} opacity={ramp(t, at, at + 0.35)}>
      <Part id={`tag${children}`} d={`M${-width / 2} -38 H${width / 2} V30 H${-width / 2} Z`} fill="#efe3c4" ink={6} shade={0.1} />
      <Text y={14} size={42}>{children}</Text>
    </g>
  );
};

/** A name above a person at `at` (the floor under them). It follows them while the camera moves. */
export const Name: React.FC<{on: OnScreen; at: V3; from?: number; high?: number; children: string}> = ({on, at: [x, y, z], from, high = 1.82, children}) => {
  const [u, v] = on([x, y + high, z]);
  const half = children.length * 10.5 + 28;
  return <Tag x={Math.min(1860 - half, Math.max(60 + half, u))} y={Math.min(700, Math.max(80, v))} at={from}>{children}</Tag>;
};

/** The part of a route that is already traveled, with a moving point at its end. `show` goes from 0 to 1. */
export const route = (pr: Projection, points: P[], show: number) => {
  const p = points.map((q) => project(pr, q));
  const len = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let left = show * len.reduce((a, b) => a + b, 0);
  const done: P[] = [p[0]];
  let left2 = false;
  for (let i = 0; i < len.length && left > 0; i++) {
    const k = Math.min(1, left / len[i]);
    done.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]);
    left2 = p[i + 1][0] < p[i][0];
    left -= len[i];
  }
  return {d: `M${done.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join(' L')}`, end: done[done.length - 1], toLeft: left2};
};

export const RouteLine: React.FC<{d: string; w?: number}> = ({d, w = 14}) => <path d={d} fill="none" stroke={RED} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${w * 2.6} ${w * 1.9}`} />;

export const Ship: React.FC<{at: P; toLeft: boolean; size?: number}> = ({at: [x, y], toLeft, size = 1}) => (
  <g transform={`translate(${x} ${y - 20}) scale(${toLeft ? size : -size} ${size})`}>
    {[0, 1, 2].map((i) => <circle key={i} cx={34 + i * 46} cy={-150 - i * 26} r={20 + i * 8} fill="#5a4b42" opacity={0.5 - i * 0.13} />)}
    <Part id="funnel" d="M-10 -120 H26 V-50 H-10 Z" fill="#a12a22" light="#d3655b" ink={7} />
    <Line d="M-70 -50 V-150 M82 -50 V-140" w={8} />
    <Part id="deck" d="M-60 -62 H70 V-30 H-60 Z" fill="#f1e6cc" ink={7} />
    <Part id="hull" d="M-128 -36 H120 C118 -2 104 20 84 26 H-78 C-104 18 -122 -8 -128 -36 Z" fill="#3a2d2b" light="#7d6a60" ink={8} />
  </g>
);

/** A place of a map, for things that stand on it. `size` and `at` are the scale and the center of the map on the desk. */
const onMap = ([x, y]: P, size: number, at: P) => ({x: at[0] + size * x, y: at[1] + size * y});
export const shipOnMap = (end: P, toLeft: boolean, show = 1, size = 0.64, at: P = [960, 540]): Stand => ({...onMap(end, size, at), size: 0.95, node: <g opacity={show} transform="translate(0 -50) scale(1.5)"><Ship at={[0, 0]} toLeft={toLeft} /></g>});
