# Voice, sound and music

You cannot hear. Measure what you can (length, loudness, silence), and ask the user to listen at every gate.

## Voice

One narrator reads the whole film. Offer the user these ways, and let them choose:

| Way | Good | Watch out |
|---|---|---|
| A person records it (phone, quiet room) | warm, free, no rights problem | record all of it in one session, with two quiet seconds between lines |
| ElevenLabs on the web, by the user | good voices, free plan | On 2026-12-10 the free plan allowed no commercial use and wanted "elevenlabs.io" or "11.ai" in the title of the published video. Read the terms again. The user signs in and pastes the text. |
| The Mac's own `say` | works at once, offline | only to test the timing, never for the film |

`cut_narration.py text` writes the text with `<break time="1.5s" />` between the lines, which ElevenLabs understands. For a person, read it as a pause. Then `cut_narration.py` finds the pauses and cuts. Check every line marked `<-- check`: two lines may be in one file.

`film.json` can make a slow voice a little faster and higher (`speed` 1.08, `pitch` 1.06 were good for a deep voice). Test three or four values on one line and let the user pick. Grave lines get `"plain": true`.

Do not use a cloned voice of a real person. Log the voice in `licenses.csv` with kind `ai-voice`, the tool, the voice's name and the terms.

## Sounds

`media/sfx/` already has the library: wharf, waves, gull, ship horn, storm, breeze, night, fire, café, crowds, children, classroom, school bell, steps, gravel, door, knock, creak, clock, pen, pencil, chalk, paper, pages, books, stamp, coins, glass, cough, applause, cheers, gunshot, machine belt, rooster. `sound.json` lists how each one is cut, under `clips`, and where it plays, under `cues`.

```json
"clips": {"pen": {"file": "sfx/pen.ogg", "from": 3, "to": 19, "bed": true}},
"cues": [
  {"shot": "1", "clip": "pen", "db": -8},
  {"shot": "2", "clip": "door", "at": 0.6, "plus": 0.2, "db": -7},
  {"shot": "1", "clip": "cello", "until": "4", "db": -17}
]
```

- A **bed** (`"bed": true`) is a steady sound: it plays to the end of its shot, or of the shot `until`, and fades. Other clips are single sounds and play once.
- `at` is a share of the shot, `plus` adds seconds, `long` limits the length, `db` sets the level.
- All beds are cut to the same loudness, and all single sounds to the same peak. These levels worked under the voice: places -12 to -18, single sounds -6 to -11, music -16 to -20.
- A `filter` (ffmpeg) can place a sound: `lowpass=f=380` puts a horn behind a wall.
- If the sound does not match what is seen, use none. A press that nobody sees is confusing.
- A bed must be long enough for its shots, or the render stops and says so.

**A new sound:** search Wikimedia Commons first (Freesound needs the user's account). Open the file's page and read the author and the license. Ask the user, with the names, licenses and sizes. Then download slowly: one file every 12 seconds, because the server blocks faster ones (error 429), with a generic program name and no personal data. Add the row to `licenses.csv` (`media/sfx/<file>`, kind, page address, author, license, date, `Commons title: ...`), then the clip.

## Music

One piece per act, played by people. Public domain music can still have a protected recording: check the recording's license, not only the composer. The library has a Bach cello prelude, a Satie piano piece, a Spanish guitar romance and a dark drone, all CC0 or public domain.

Music starts with an act and fades with it. It is quiet enough that every word is clear, and it stops a moment before something grave.

## Credits

`python3 scripts/cue_sheet.py` writes `docs/cue_sheet.md`: every cue, every recording, and the exact credits that the CC BY licenses require. Copy those into the end card. It stops with an error if a recording has no license row.
