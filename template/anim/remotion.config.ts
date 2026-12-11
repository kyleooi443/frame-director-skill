import {Config} from '@remotion/cli/config';

// With Chrome's default GL backend, renders on a Mac hung before the first frame. ANGLE works.
Config.setChromiumOpenGlRenderer('angle');
// Serve the media/ folder (not in git) as the public folder, so staticFile('sfx/...') works.
Config.setPublicDir('../media');
// Render at 3840x2160, twice the 1920x1080 layout. For a quick preview, add --scale=0.5 to the command.
Config.setScale(2);
// Higher frame quality than Remotion's default of 80, so ink edges stay clean.
Config.setJpegQuality(95);
Config.setCrf(16);
