# {{TITLE}}

A drawn history film: 2D ink characters in solid 3D sets, made in code with Remotion and three.js. Every AI agent reads this file first, then `PROGRESS.md` and `lessons.md`. The `frame-director` skill has the stages and the guides.

## The film

Fill this in at stage 1, and keep it true.

| Item | Decision |
|------|----------|
| Goal and audience | |
| Script | `script/` |
| Length and deadline | |
| Format | 4K, 3840x2160, 30 fps, and a 1080p copy. The layout is 1920x1080. |
| Tone | Respectful. No jokes about suffering, no graphic violence. |
| Voice | |
| Music | |
| AI disclosure | |
| Who approves | |

## Rules

1. Explain things simply, step by step.
2. Ask before you install, download, upload, or use a service that costs money or credits.
3. Never invent facts, sources or tool features. If you are not sure, say so and check.
4. The script belongs to the person who wrote it. Flag problems; do not change a word of the narration.
5. Stop at every gate. Only a clear "yes" from the person who approves opens the next stage. Record it in `approvals.jsonl` with the sha256 of each approved file.
6. Do not change an approved character without a new approval.
7. Use only public domain, CC0 and CC BY files (no NC, no ND). Log each one in `licenses.csv` before you use it. Sound effects are real recordings.
8. Time comes from the frame number only (`useCurrentFrame`), and every random number has a fixed seed. Otherwise two renders of the same frame differ.
9. Keep secrets, `media/`, `renders/` and `node_modules/` out of git.
10. When something fails, add a dated rule to `lessons.md`.

## Commands

| Do this | Command |
|---|---|
| Check the types | `cd anim && npx tsc --noEmit` |
| Draw one character | `cd anim && npx remotion still CharacterSheet ../renders/characters/<name>.png --props='{"name":"<name>"}'` |
| Draw the cast, the poses | `cd anim && npx remotion still CastSheet ../renders/characters/cast.png` (or `PoseSheet`) |
| Make the storyboard | `sh scripts/storyboard.sh` |
| See the camera moves | `sh scripts/moves.sh` |
| Draw one frame | `cd anim && npx remotion still Film ../renders/tests/a.png --frame=120 --scale=1` |
| Cut the voice | `python3 scripts/cut_narration.py text`, record, then `python3 scripts/cut_narration.py` |
| Cut the sounds, list their licenses | `python3 scripts/cut_sounds.py`, then `python3 scripts/cue_sheet.py` |
| Render a preview with sound | `cd anim && npx remotion render Film ../renders/preview.mp4 --scale=0.5` |
| Render the 4K film | `python3 scripts/render_final.py` |
| Render the clean clips | `python3 scripts/render_final.py clips` |

## Where things are

| Path | Contents |
|---|---|
| `anim/src/film/` | The film: `shots.json` (narration), `board.json` (storyboard), `visuals.tsx` (which scene each shot shows), `scenes.tsx`, `sound.json`, `film.json` (title) |
| `anim/src/characters/` | `cast.tsx` (the people of this film), and the puppet and the clothes they are made of |
| `anim/src/look/` | Camera, light, materials, furniture |
| `docs/` | Fact check, shot list, narration texts, cue sheet, end card |
| `media/`, `renders/` | Sounds, pictures and voice; everything that is rendered. Not in git. |
