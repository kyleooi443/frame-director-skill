import {AbsoluteFill} from 'remotion';
import {Harborwalk, SeaRoute, Title, Writing} from './scenes';
import {TITLE} from './parts';

/** The picture of every shot, by its id in shots.json. Split the scenes into one file per act when they grow. */
export const VISUALS: Record<string, React.FC> = {
  '0': Title,
  '1': Writing,
  '2': Harborwalk,
  '3': SeaRoute,
};

/** Stands in for a shot that is not drawn yet, so the rest of the film can be watched. */
export const Missing: React.FC<{id: string; plan?: string}> = ({id, plan}) => (
  <AbsoluteFill style={{background: '#2b2320', color: '#efe3c4', fontFamily: TITLE, alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 200}}>
    <div style={{fontSize: 72}}>Shot {id}: not drawn yet</div><div style={{fontSize: 44, marginTop: 30}}>{plan}</div>
  </AbsoluteFill>
);
