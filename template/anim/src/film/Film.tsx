import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Clean, Overlay} from '../look/Overlay';
import {PaperGrain} from '../look/PaperGrain';
import {Missing, VISUALS} from './visuals';
import {ramp, TITLE, useShot} from './parts';
import board from './board.json';
import film from './film.json';
import shots from './shots.json';
import sound from './sound.json';
import voice from './voice.json';

const FPS = 30;
/** Quiet time before and after each line, in seconds. A line that goes on in the next shot (it ends with a comma) gets a shorter rest. */
const LEAD = 0.4;
const REST = 0.5;
/** A shot melts into the next one for this long. The first shot of an act comes out of black instead. */
const MELT = 0.7;
/** Black between two acts. */
const DARK = 0.4;
const RECORDED: Record<string, number> = voice;
const words = (s: string) => s.split(/[\s—]+/).filter(Boolean).length;
/** Seconds of speech in a shot. Until its line is recorded, it is an estimate at 150 words a minute, so the storyboard does not wait for the voice. */
const spoken = (s: {id: string; line: string}) => RECORDED[s.id] ?? words(s.line) / 2.5;

/**
 * One row of shots.json. `line` is the narration, word for word, and `voice` the recording it comes from.
 * `silence` is extra time without speech, in seconds. `cut` starts the shot with a hard cut. `plain` keeps the natural speed and pitch of the voice.
 */
type Row = {id: string; act: string; voice: string | null; line: string; silence: number; cut?: boolean; plain?: boolean};
const ROWS: Row[] = shots;

/** Each shot lasts as long as its recorded line, plus the rests and any silence from the shot list. `tail` is the time it stays under the next shot. */
let total = 0;
const SHOTS = ROWS.map((s, i) => {
  const next = ROWS[i + 1];
  const opens = i > 0 && ROWS[i - 1].act !== s.act;
  const closes = !next || next.act !== s.act;
  const frames = Math.round(FPS * ((s.line ? LEAD + spoken(s) + (s.line.endsWith(',') ? 0.1 : REST) : 0) + s.silence + (closes ? MELT : 0) + (opens ? DARK : 0)));
  const from = total;
  total += frames;
  return {...s, from, frames, opens, closes, tail: closes || next.cut ? 0 : Math.round(FPS * MELT)};
});
export const FILM_FRAMES = total;

/** The storyboard: what each shot shows, and the moment its picture is taken. */
const PLAN: Record<string, {at: number; action: string}> = board;

/** Splits each sentence into captions of about equal length, at most 64 characters, so no word is left alone. */
const captionsOf = (line: string) =>
  (line.match(/.+?[.?!](?=\s|$)|.+$/g) ?? []).flatMap((sentence) => {
    const rest = sentence.trim();
    const target = rest.length / Math.ceil(rest.length / 60);
    const out: string[] = [];
    for (const w of rest.split(' ')) {
      const last = out[out.length - 1];
      if (last && last.length + w.length / 2 < target) out[out.length - 1] = `${last} ${w}`;
      else out.push(w);
    }
    return out;
  });

const Captions: React.FC<{line: string; seconds: number}> = ({line, seconds}) => {
  const {t} = useShot();
  const parts = captionsOf(line);
  let end = 0;
  const now = t < 0 ? undefined : parts.find((p) => t < (end += (seconds * words(p)) / words(line)));
  return now ? (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
      <span style={{background: 'rgba(15,8,5,0.8)', color: '#fff6e2', font: `46px ${TITLE}`, padding: '10px 28px 14px', borderRadius: 8}}>{now}</span>
    </div>
  ) : null;
};

type Timed = (typeof SHOTS)[number];
/** When the voice starts, in seconds after the start of the shot. */
const speaks = (s: Timed) => LEAD + (s.opens ? DARK : 0);

const Shot: React.FC<{shot: Timed}> = ({shot}) => {
  const Visual = VISUALS[shot.id];
  return (
    <>
      {Visual ? <Visual /> : <Missing id={shot.id} plan={PLAN[shot.id]?.action} />}
      {shot.line ? <Sequence from={Math.round(FPS * speaks(shot))} layout="none"><Overlay><Captions line={shot.line} seconds={spoken(shot)} /></Overlay></Sequence> : null}
    </>
  );
};

/** Lets a shot appear over the one before it, or out of black, and lets the last shot of an act go dark. */
const Melt: React.FC<{shot: Timed; children: React.ReactNode}> = ({shot: {cut, from, opens, closes}, children}) => {
  const {t, dur} = useShot();
  const opacity = (from === 0 || cut ? 1 : opens ? ramp(t, DARK, DARK + MELT) : ramp(t, 0, MELT)) * (closes ? 1 - ramp(t, dur - MELT, dur - 0.05) : 1);
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

/**
 * One sound effect or piece of music from sound.json. It starts at the share `at` of its shot, moved by `plus` seconds. It lasts `long` seconds.
 * Without `long`, a steady background sound (a bed) lasts until the end of the shot, or of the shot `until`, and a single sound plays once.
 */
type Cue = {shot: string; clip: string; at?: number; plus?: number; long?: number; until?: string; db: number};
type Clip = {from: number; to: number; bed?: boolean; fade?: number};
const CLIPS: Record<string, Clip> = sound.clips;
const CUES = sound.cues as Cue[];

const Effect: React.FC<{cue: Cue}> = ({cue: {shot, clip, at = 0, plus = 0, long, until = shot, db}}) => {
  const [first, last] = [shot, until].map((id) => SHOTS.find((s) => s.id === id)!);
  const {bed, from: a, to: b, fade: soft = MELT} = CLIPS[clip];
  const start = first.from + Math.round((first.frames + first.tail) * at + FPS * plus);
  const frames = long || !bed ? Math.round(FPS * (long ?? b - a)) : last.from + last.frames + last.tail - start;
  if (frames > Math.ceil(FPS * (b - a))) throw new Error(`Sound "${clip}" in shot ${shot} is too short: ${frames / FPS} s needed.`);
  const fade = FPS * (bed ? Math.min(soft, frames / FPS / 4) : 0.1);
  return (
    <Sequence name={`sound ${clip}`} from={start} durationInFrames={frames} layout="none">
      <Audio src={staticFile(`sfx/clips/${clip}.wav`)} volume={(f) => 10 ** (db / 20) * Math.min(1, bed ? f / fade : 1, (frames - f) / fade)} />
    </Sequence>
  );
};

/** Voice and effects. It is also a composition of its own, so the sound can be checked without drawing the picture. */
export const Soundtrack: React.FC = () => (
  <>
    {SHOTS.map((s) => (s.line && s.id in RECORDED ? <Sequence key={s.id} name={`voice ${s.id}`} from={s.from + Math.round(FPS * speaks(s))} layout="none"><Audio src={staticFile(`voice/${s.id}.wav`)} /></Sequence> : null))}
    {CUES.map((cue, i) => <Effect key={i} cue={cue} />)}
  </>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map((s) => <Sequence key={s.id} name={s.id} from={s.from} durationInFrames={s.frames + s.tail}><Melt shot={s}><Shot shot={s} /></Melt></Sequence>)}
    <Soundtrack />
    <PaperGrain opacity={0.1} />
  </AbsoluteFill>
);

/** The picture alone, for editing: no captions, names or labels, no sound, and no melting. Every shot starts at the same frame as in the film, so the clips in order fit the narration. */
export const Clips: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SHOTS.find((x) => frame < x.from + x.frames)!;
  return (
    <Clean.Provider value>
      <AbsoluteFill style={{background: '#000'}}>
        <Sequence key={s.id} from={s.from} durationInFrames={s.frames + s.tail}><Shot shot={s} /></Sequence>
        <PaperGrain opacity={0.1} />
      </AbsoluteFill>
    </Clean.Provider>
  );
};

/** One still with every shot of an act, for review. `at` is the moment shown, as a share of each shot's length. */
export const FilmSheet: React.FC<{act: string; at: number}> = ({act, at}) => {
  const list = SHOTS.filter((s) => s.act === act);
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {list.map((s, i) => (
        <div key={s.id} style={{position: 'absolute', left: (i % 4) * 480, top: Math.floor(i / 4) * 270, width: 1920, height: 1080, transform: 'scale(0.245)', transformOrigin: '0 0', overflow: 'hidden'}}>
          <Sequence from={-Math.floor(s.frames * at)} durationInFrames={s.frames}><Shot shot={s} /></Sequence>
          <div style={{position: 'absolute', left: 0, top: 0, background: '#000', color: '#fff', font: '54px sans-serif', padding: '4px 16px'}}>{s.id}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Review frames: three moments of every shot, so the route of the camera can be seen. Frame 3n, 3n + 1 and 3n + 2 are the start, middle and end of shot n. */
export const Moves: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SHOTS[Math.min(SHOTS.length - 1, Math.floor(frame / 3))];
  const at = Math.round((s.frames - 1) * [0.07, 0.5, 0.93][frame % 3]);
  return <Sequence key={frame} from={frame - at} durationInFrames={s.frames}><Shot shot={s} /></Sequence>;
};

/** Storyboard pictures: frame n is shot n, at the moment set in board.json as a share of the shot's length. */
export const Board: React.FC = () => {
  const n = useCurrentFrame();
  const s = SHOTS[n];
  return s ? <Sequence key={s.id} from={n - Math.floor(s.frames * (PLAN[s.id]?.at ?? 0.6))} durationInFrames={s.frames}><Shot shot={s} /><PaperGrain opacity={0.1} /></Sequence> : null;
};

/** One storyboard page per act. It reads the pictures that scripts/storyboard.sh rendered into media/board/. */
export const BoardPage: React.FC<{act: string}> = ({act}) => (
  <AbsoluteFill style={{background: '#efe9dc', color: '#17100e', fontFamily: TITLE}}>
    <div style={{position: 'absolute', left: 30, top: 14, fontSize: 34, fontWeight: 700}}>{film.title}: storyboard, {act}</div>
    {SHOTS.filter((s) => s.act === act).map((s, i) => (
      <div key={s.id} style={{position: 'absolute', left: 30 + (i % 4) * 468, top: 68 + Math.floor(i / 4) * 338, width: 452}}>
        <Img src={staticFile(`board/${SHOTS.indexOf(s)}.jpeg`)} style={{width: 452, height: 254, display: 'block', outline: '3px solid #17100e'}} />
        <div style={{display: 'flex', gap: 10, marginTop: 8, fontSize: 17.5, lineHeight: 1.18}}><b style={{fontSize: 24, lineHeight: 1}}>{s.id}</b><span>{PLAN[s.id]?.action}</span></div>
      </div>
    ))}
  </AbsoluteFill>
);
