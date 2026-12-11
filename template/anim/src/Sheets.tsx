import {AbsoluteFill} from 'remotion';
import {CAST, POSES} from './characters/cast';
import {Figure} from './characters/Figure';
import {INK, InkDefs} from './characters/ink';
import {PaperGrain} from './look/PaperGrain';

// Sheets for the gates: one character large, the whole cast, and every pose.

const Page: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{backgroundColor: '#dcdad6'}}><svg viewBox="0 0 1920 1080" width="100%" height="100%"><InkDefs />{children}</svg><PaperGrain /></AbsoluteFill>
);

/** One character: front, his or her left side, back. */
export const CharacterSheet: React.FC<{name: string}> = ({name}) => {
  const found = CAST.find(([, who]) => who.name === name);
  if (!found) throw new Error(`No character "${name}" in cast.tsx. There are: ${CAST.map(([, who]) => who.name).join(', ')}`);
  return <Page>{(['front', 'side', 'back'] as const).map((view, i) => <g key={view} transform={`translate(${420 + i * 540} 74)`}><Figure who={found[1]} view={view} /></g>)}</Page>;
};

/** Places n cells of w x h on the page, as large as they can be. Gives the place and the scale of cell i. */
const grid = (n: number, w: number, h: number) => {
  const size = (cols: number) => Math.min(1840 / (cols * w), 1040 / (Math.ceil(n / cols) * h), 0.75);
  const cols = Array.from({length: n}, (_, i) => i + 1).reduce((best, c) => (size(c) > size(best) ? c : best), 1);
  const s = size(cols);
  const [left, top] = [(1920 - cols * w * s) / 2, (1080 - Math.ceil(n / cols) * h * s) / 2];
  return (i: number) => `translate(${left + (i % cols) * w * s} ${top + Math.floor(i / cols) * h * s}) scale(${s})`;
};

/** The whole cast, front and side: 24 people on a page. */
export const CastSheet: React.FC<{page: number}> = ({page}) => {
  const people = CAST.slice(page * 24, page * 24 + 24);
  const at = grid(people.length, 850, 1200);
  return (
    <Page>
      {people.map(([label, who], i) => (
        <g key={who.name} transform={at(i)}>
          <g transform="translate(220 90)"><Figure who={who} view="front" /></g>
          <g transform="translate(630 90)"><Figure who={who} view="side" /></g>
          <text x={425} y={1130} textAnchor="middle" fontFamily="Georgia, serif" fontSize={62} fill={INK}>{label}</text>
        </g>
      ))}
    </Page>
  );
};

/** Every pose, ten on a page. */
export const PoseSheet: React.FC<{page: number}> = ({page}) => {
  const poses = POSES.slice(page * 10, page * 10 + 10);
  const at = grid(poses.length, 780, 1130);
  return (
    <Page>
      {poses.map(({label, who, view, pose, flip, seat}, i) => (
        <g key={label} transform={`${at(i)} translate(390 90)`}>
          {seat ? <rect x={-120 * who.scale} y={960 - 152 * who.scale} width={200 * who.scale} height={152 * who.scale} fill="#8a5a38" stroke={INK} strokeWidth={10} /> : null}
          <g transform={`scale(${flip ? -1 : 1} 1)`}><Figure who={who} view={view} pose={pose} /></g>
          <text y={1024} textAnchor="middle" fontFamily="Georgia, serif" fontSize={38} fill={INK}>{label}</text>
        </g>
      ))}
    </Page>
  );
};
