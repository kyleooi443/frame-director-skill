# Drawing people

The style: a large, plain, off-white head with two small dark eyes under heavy lids, short thick brows, no nose and no mouth. **Likeness comes only from hair, beard, hat and clothes.** Lines are dark brown-black, thick and slightly uneven. Colors are flat, with a soft shade at the lower left and a light edge at the upper right. Look at `examples/accidental-radical/pictures/` (`rizal_2d_sheet.jpg`, `teodora_2d_sheet.jpg`, `cast.jpg`, `poses.jpg`).

All people share one puppet (`Figure.tsx`), so every motion works for everyone. A person has three views: `front`, `side` (facing the viewer's left; `flip` turns it) and `back`.

## The quick way: the kit

For most people, combine a head and clothes in `cast.tsx`:

```tsx
export const Printer: Character = {name: 'printer', scale: 1, ...inShirt('#e6dcc2', '#fbf6e8', '#c9bb98', '#4a4438', false), Head: face('crop', {mustache: 'full', brow: 10})};
```

| Part | Choices |
|---|---|
| `face(hair, {mustache, goatee, brow, old, round}, color, band, [hat, color, light])` | hair: `part`, `crop`, `bald`, `long`. mustache: `thin`, `full`, `curled`. `round` eyes are for children. hat: `cap`, `bowler`, `straw`, `skullcap`. `...GRAY_HAIR` gives gray hair. |
| `bunHead(color, band, {brow, old})` | a woman's hair with a center part and a bun |
| `inSuit(colors)` | `DARK`, `BROWN`, `GRAY`, `WHITE`, or your own `SuitColors`; `bow` for a bow tie, `braid` for trimmed lapels |
| `inShirt(color, light, band, trousers, bareFoot)` | loose shirt without a collar |
| `inDress(colors, shawl)` | blouse and long skirt |
| `inUniform(color, light, general)` | `general` adds gold shoulders, medals and a sash |
| `inRobe(color, light, bishop)` | a priest's robe; also good for other long robes |

`scale` is the height against a man of 1.61 m (`1`). A woman is about 0.93 to 0.96, a ten-year-old 0.72 to 0.74 with `headScale: 1.14`.

Six people with the same hair look like copies. Change the hair, the beard, the hat, the height and the color together.

## The main characters: draw them yourself

A main character is on screen for minutes, so the kit is not enough. `examples/accidental-radical/characters/Rizal.tsx` is the model: about 190 lines, most of them hair.

1. Describe the portrait in words first: where the part is, how the hair falls, what the ears and the forehead do, the beard, the collar, the coat. Write that description at the top of the file, with the source.
2. Draw the hair three times, for `front`, `side` and `back`. Each is one closed path in `Part`, then one to three lighter bands (`<path fill={BAND}>`), then five to eight `Line` strands that follow the fall of the hair.
3. Draw the beard, and the clothes if the kit has nothing close. The clothes in `suit.tsx`, `dress.tsx` and `shirt.tsx` show how.
4. Render the sheet, put it beside the portrait, and correct it. Two or three rounds are normal.

A head from the kit can also carry one strong mark of its own, which is often enough for a second lead: wrap it, as in `Head: (p) => <><Hair {...p} />{p.view === 'side' ? <Flowers /> : null}</>`, where `Hair = bunHead(...)`. `Over` does the same for clothes: a collar, a sash, a medal.

Units: an adult is 960 high, x = 0 is the middle, y = 0 the top of the head.

| Place | Where |
|---|---|
| Skull, front | x -151 to 151, y 40 to 366 |
| Skull, side | x -168 to 154, y 38 to 366. The face looks to the left. |
| Eyes, brows | y 226 and y 192; x -48 and 52 in front, x -110 from the side |
| Mustache | y 255 to 292 |
| Ears | front: x ±140 to ±182, y 176 to 264. Side: x 14 to 62, y 186 to 262 |
| Hair | from the temples (±150, 230) up and over the top, to y -40 for high hair |
| Collar | y 330 to 408 |
| Shoulders | (±130, 402) in front, (12, 404) from the side |
| Hips | (±60, 698) |
| Hem of a coat, of a robe | y 764, y 928 |

A person's order, from back to front: arms and legs on the far side, legs, `Body`, near arm, `Over` (a shawl, shoulder pieces), `Head`. In `Head`: `Skull`, `Eyes`, beard, hair, then `SideEar` in the side view, then the hat.

`Part` and `Line` understand only these path commands: absolute `M L H V C Z` and relative `h v`. Every `Part` needs its own `id` within the person.

## Poses and motion

A `Pose` is a set of angles in degrees: `head`, `armL`, `armR`, `legL`, `legR` as `[shoulder, elbow]` or `[hip, knee]`. Positive swings a limb outward from the front, and forward from the side. Also `blink`, `look` (turn only the head), `y` (sink), `holdL` and `holdR`.

Ready motions in `motions.ts`: `walk(t)`, `idle(t)`, `write(t)`, `talk(t, amount)`, `climb(t)`, `SIT`, `blinks(t, ...times)`. Add to them with a spread: `{...idle(t), armR: [56 * shown, 30], blink: blinks(t, 1.2, 3.8)}`.

- **Walking:** tie the steps to the distance, not to the time, or the feet slide: `walk(distance * 1.57)`.
- **Standing people still live:** `idle` with a different `shift` for each one, and blinks at different times.
- **Things in hand:** (0, 40) is the palm. `held.tsx` has `Suitcase`, `Pen`, `Pointer`, `Book`, `Sheet`, `Hoe` and `Wreath`. `hangs: true` keeps a thing upright while the arm swings.
- **A long dress does not bend.** A woman who sits looks right only behind a table or with the camera above the knees.
- **Acting** is one clear action per shot: hand over a letter, look up, put a hand on a shoulder, turn away. Start it on the word that matters.
