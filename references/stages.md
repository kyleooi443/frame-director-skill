# The stages

1. [Brief](#1-brief-fact-check-and-shot-list)
2. [Characters](#2-characters)
3. [Storyboard](#3-storyboard)
4. [Voice](#4-voice)
5. [Animation](#5-animation)
6. [Sound and music](#6-sound-and-music)
7. [Final render](#7-final-render)

A seven-minute film had 52 shots. Plan with that: a shot lasts 4 to 10 seconds and carries one sentence or half of one.

## 1. Brief: fact check and shot list

**Make**

- `docs/factcheck.md`. List every claim of the script with a source you have opened yourself. Sort them: *fix* (the sources contradict it), *check* (sources disagree, or none was found), *OK*. Give a short suggestion for each problem. `examples/accidental-radical/docs/factcheck.md` is a model.
- `docs/shotlist.md`. One row per shot: id, narration word for word, what we see, the kind of scene, the sound. `shots.json` gets the same lines. Cut where the picture should change, not only at sentence ends.
- `anim/src/film/shots.json`: `id`, `act`, `voice` (a name such as `N1`, or `null`), `line`, `silence` (extra quiet seconds). Optional: `"cut": true` for a hard cut, `"plain": true` for a grave line that keeps the natural voice.

Keep an act to twelve shots or fewer, so its storyboard fits on one page. Mark three to five shots as the key scenes, where the acting matters most. They get the most time, and if time runs short, simplify them last.

**Stop and ask** when a fact is wrong or unsourced, when the length does not fit the script (about 150 words a minute), or when the script needs something we may not show.

**Gate:** "Do you approve the shot list, and how do you want to handle these doubtful facts?"

## 2. Characters

Read `characters.md`.

1. List everyone who appears, in which shots, and their age and name there (a woman may have another name before she marries).
2. Look for portraits on Wikimedia Commons. Check each license and log it, even if the picture is never shown in the film.
3. Build each person in `cast.tsx` from the kit. Draw own hair, beard and clothes for the two or three main characters.
4. List the poses the shots need in `POSES`.
5. Render `CharacterSheet` for each main character, then `CastSheet` and `PoseSheet`. Look at each one beside the portrait.

**Gate:** show the cast sheet, the main characters' sheets and the poses. Say who is a likeness, who is a type and which clothes are guesses. "Do you approve the cast?" After a yes the files are locked.

## 3. Storyboard

Read `scenes.md` and `quality.md`.

1. Write `board.json`: for every shot one sentence on what happens, and `at`, the moment (0 to 1) of its picture.
2. Draw every shot as a real scene, with its set, light and camera path. Work in story order. Each shot is one component, entered in `visuals.tsx`. A shot without one shows "not drawn yet".
3. Run `sh scripts/storyboard.sh` and look at every page. No face behind a label, no caption over something important, not the same set and angle twice in a row.

The voice does not exist yet, so lengths are estimates. Write moments as shares of the shot (`dur * 0.4`), and the scene still fits when the voice arrives.

**Gate:** show the pages. "Do you approve the storyboard?" Expect changes here. This is the cheapest place for them.

## 4. Voice

Read `sound.md`. Settle the doubtful facts of stage 1 before anybody records.

1. `python3 scripts/cut_narration.py text` writes the text to record, in pieces.
2. The user records it, or makes it with the voice tool they chose. Two or three sample voices first: the user picks by ear.
3. Save the recordings in `media/voice/takes/` and run `python3 scripts/cut_narration.py`. Every shot now has its real length.
4. Log the voice and its terms in `licenses.csv`.

**Gate:** send the user the recording. "Do you approve the voice?"

## 5. Animation

Read `scenes.md` and `quality.md` again: this is where a flat film and a rich one part ways.

1. Key scenes first. Give people something to do, and time it to the words.
2. Every shot: a camera that travels, a main light with a direction, and something in the foreground.
3. `sh scripts/moves.sh` shows the start, middle and end of every shot. Look at each page for feet that slide, things that float, hands that miss what they hold, and faces that go dark.
4. Render the film once at half size (`npx remotion render Film ../renders/preview.mp4 --scale=0.5`). Stills miss errors on other frames.
5. For one movement, render its frames and lay them out: `ffmpeg -ss 12 -t 4 -i ../renders/preview.mp4 -vf "fps=4,scale=480:-2,tile=4x4" -frames:v 1 strip.jpg`.

**Gate:** send the preview. "Do you approve the picture?" The user must watch it, because you cannot see motion.

## 6. Sound and music

Read `sound.md`.

1. Give every shot a sound: the place (a bed) and what happens in it (single sounds).
2. Use the library first. If a sound is missing, ask before you download it.
3. One piece of music per act, quiet under the voice. Silence where the story is grave.
4. `python3 scripts/cut_sounds.py`, then `python3 scripts/cue_sheet.py`: it stops if a license is missing.
5. Render only the sound to check it: `npx remotion render Soundtrack ../renders/sound.wav`.

**Gate:** send the preview with sound and the cue sheet. "Do you approve the sound?"

## 7. Final render

1. Write `docs/end_card.md`: how AI was used, the credits that the licenses require, the sources.
2. Draw five or six frames in full size and look at them closely.
3. Tell the user how long it will take. The 6:46 film took 69 minutes on an M3 Mac with 8 GB; the computer must stay plugged in and awake.
4. `python3 scripts/render_final.py` in the background. It draws shot by shot, and goes on where it stopped. To change one shot, delete its file and the next one in `renders/film_parts/`, because shots melt into each other.
5. Check the result, not only the exit code: frame count, decode the whole file (`ffmpeg -v error -i film.mp4 -f null -`), black only where planned (`blackdetect`), loudness about -16 LUFS with a peak under -1.5 dBFS (`ffmpeg -nostats -i film.mp4 -af ebur128=peak=true:framelog=quiet -f null -`), and look at a sheet of frames from the whole film.
6. If the user wants to edit the film elsewhere, `python3 scripts/render_final.py clips` makes one silent 4K file per shot with no captions, names or labels.
7. Deliver. The 4K file is large (about 240 MB a minute). Send the 1080p copy, and keep the rest in `renders/final/`.

**Gate:** "Do you approve the final film?" Publishing is the user's step. Remind them of the credits, and of the rules of the voice tool about the title.
