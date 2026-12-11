# Building scenes

1. [A shot is one component](#a-shot-is-one-component)
2. [Space and camera](#space-and-camera)
3. [Light](#light)
4. [Sets, furniture and materials](#sets-furniture-and-materials)
5. [People in the set](#people-in-the-set)
6. [Papers and maps on the desk](#papers-and-maps-on-the-desk)
7. [Text and pictures](#text-and-pictures)
8. [How to work](#how-to-work)

## A shot is one component

It takes no props, gets its time from `useShot()` (`t` in seconds, `dur` the length of the shot), and returns a `World` (a place) or a `Stage` (the desk).

```tsx
export const Letter: React.FC = () => {
  const {t, dur} = useShot();
  const gives = ramp(t, dur * 0.45, dur * 0.55);   // 0 to 1, smoothly, at the word that matters
  return (
    <World
      path={[{p: [-2.3, 1.2, 3.3], look: [-1.2, 1.15, -1.2]}, {p: [0.9, 1.25, 3.2], look: [0.25, 1.08, -0.8]}]}
      focus={[0, 1, 0.2]}
      sun={{from: [6.4, 6, -8], to: [1.1, 0.2, 0], color: '#ffe6ba', power: 1.5, area: 6}}
      sky={['#e0d8c8', '#7a5a40', 0.5]} lens={{haze: 0.12}}
      over={(on) => <Name on={on} at={[-0.5, 0, 0]}>Ada Lovelace</Name>}
    >
      <Study>{/* furniture */}</Study>
      <Cutout who={Ada} view="side" flip position={[-0.5, 0, 0]} pose={{...idle(t), armL: [10 + 50 * gives, 30]}} />
    </World>
  );
};
```

`template/anim/src/film/scenes.tsx` has one full example of each kind. The 52 scenes in `examples/accidental-radical/film/` cover most situations: a crowd (`Uprising`), a trial (`Court`), a lesson outdoors (`DapitanClass`), a book whose figures stand up (`OutOfTheBook`), an object alone (`Lamp`, `GlassCase`), a chart on paper (`ClassroomAndChart`), phones (`HoaxFeed`), then and now (`ThenAndNow`), a page being written (`Passport`, `Ledger`). Read the closest one before you write yours.

## Space and camera

- Meters. The floor is y = 0, x goes right, z comes toward the viewer. An adult is 1.61 m, a table 0.54 to 0.66, a seat 0.24 to 0.28.
- `path` has two or three stops: `p` (where the camera stands), `look` (what it looks at), `at` (when, 0 to 1) and `fov` (34 by default).
- Good heights are 1.0 to 1.5 m, level with the faces. Good distances to a person are 2.2 to 4.5 m. At 2.2 m a head fills a third of the picture.
- Start on something that tells where we are, and end on the face or the thing that the line is about.
- The camera eases by itself and never rushes: in a short shot it travels only the last part of its path.
- At the start and the end of the path, no face is cut by the edge of the frame: a person is either well inside or outside.
- `focus` stays sharp and the rest blurs (`lens.blur`, 0.012 to 0.02). Put it on the person who acts.

## Light

| What | Typical values |
|---|---|
| `sun` through a window | `from` behind the window, `to` on the floor in front of it, `power` 1.2 to 1.5, `area` 6 |
| `sun` outdoors | `from` [±6, 8, 5], `power` 1.1, `area` 9 to 11 |
| candle or lamp in `bulbs` | at the flame, `color` '#ffab52', `power` `1.45 * flicker(t)`, `reach` 1, `shadow: true`. One or two bulbs with a shadow at most: they are slow. |
| moonlight from a window | a second bulb, '#8fb0f0', `power` 1, `reach` 1.1, no shadow |
| `sky` (light from everywhere) | [from above, from below, strength]. Day 0.5, room 0.4, night 0.26 |
| `lens` | `haze` 0.08 to 0.12 for sunbeams, `vignette` 0.72 for night, `bloom` 0.42 |
| `dust` | a color for indoor air, `false` outdoors and over the sea |

`sets.tsx` exports a fitting sun for many places (`COUNTRY_SUN`, `SHOP_SUN`, `EVENING_SUN` and more).

## Sets, furniture and materials

See what exists before you build: `grep -n -A1 "/\*\*" anim/src/film/sets.tsx anim/src/look/props.tsx`.

- **Places** (`sets.tsx`): `Room` (any room: walls, floor, ceiling, openings), `Study`, `Palace`, `NightRoom`, `Cafe`, `PrintShop`, `School`, `Harbor`, `Arcade`, `CityWall`, `Gate`, `Country`, `Shore`, `Plaza`, `StoneHouse`, `Fence`, `NightView`. Change their colors, wall materials, windows and furniture, so two scenes in `Study` do not look like the same room.
- **Furniture and nature** (`props.tsx`): tables, chairs, bookcases, books, candles, lamps, pictures, bottles, rugs, papers, presses, crates, barrels, trees, palms, cane, grass, hills, clouds, sea, roofs, huts, banners, blackboards.
- **Own pieces:** `Block`, `Round`, `Ball`, `Wall` (with real openings), `Ground` and `Many` (hundreds of copies) from `World.tsx` and `props.tsx`. Most furniture is three to ten blocks. `of` picks the material: planks, boards, crate, wood, brick, stone, ashlar, cobbles, plaster, concrete, checker, tiles, terracotta, grass, field, earth, sand, thatch, sawali, wallpaper, damask, roof, trunk, hull, cabin, plain (`surfaces.ts` has the full list).
- A thing seen against a window is dark on our side. Give it a faint `glow` of its own color (`glowPower` 0.4), or a lamp in front.
- Machines and other moving things: compute every turn from `t`, and group the parts that turn together.
- Check the period. No electric lamps in 1850, no steamers in 1700. If you are not sure what a place looked like, look for a picture of the time, and say what is a guess.

## People in the set

- `Cutout` turns toward the camera by itself. Place it directly in the `World`, never inside a moved or turned `<group>`.
- Feet are at `position`. Somebody who sits needs a `Chair` at the same place, about 0.06 m behind, and `...SIT`.
- Two people who talk stand 1.1 to 1.4 m apart, in side view, one with `flip`.
- A crowd: the front row from behind, large and dark (`tone="#6a4a40"`), the people who matter behind it in the light.
- `Name` follows a person while the camera moves. Use it once per real person.
- Not more than about ten people in a shot: each is a drawing that is made again for every frame. For people far away use `sharpness={1}`.

## Papers and maps on the desk

`Stage` is a desk by candlelight (`on="desk"`), by day (`"day"`) or in the dark (`"dark"`, for phones). Its children are SVG, laid out at 1920x1080. `focus` and `zoom` say where the camera goes, `tilt` from which side it comes. `solid` puts 3D things on the desk, and `stand` makes drawings stand up on the paper. Nothing solid can cover the drawing.

- **Paper** (`parts.tsx`): `Doc` (a sheet), `Text`, `Written` (handwriting that appears), `Stamp` (lands at a moment), `Scribble` (lines too small to read), `Pic` (a real picture from `media/props/`). Put `<Illustration />` beside a drawn document that looks real.
- **Maps** (`maps.tsx`): cut the region once with `python3 scripts/coastlines.py <skill>/library/ne_50m_land.geojson <name> <west> <south> <east> <north>`, then `<InkMap region="<name>" places={...} />`. `route(projectionOf('<name>'), points, show)` gives a line that grows, and its moving end for a ship or a person. Read the points of a route from a real map; ships stay on the water. For a small area without a coastline, draw on a `MapSheet`.
- **Charts:** draw them as ink on a `Doc`. Only published numbers, with the source on the paper.

## Text and pictures

- Fonts: `TITLE` for print, `TYPED` for official papers, `HAND` for handwriting. Nothing smaller than 34 units at 1920x1080.
- Everything that is laid over the picture (names, titles, cards, labels) goes into `over` or `Overlay`. The clean clips leave those out. Text that is written on a thing in the scene stays.
- A blackboard takes `lines`, and `paint` draws any flag, poster or page on a canvas.

## How to work

1. Write down in one line what the viewer should notice, and where the light comes from.
2. Set, light and camera first. Draw one frame: `npx remotion still Film ../renders/tests/x.png --frame=<n> --scale=0.5`. `FilmSheet` shows a whole act at once: `--props='{"act":"Act I","at":0.6}'`.
3. Then the people, then the small things, then the motion.
4. Look at the picture after every step, and compare it with the checklist in `quality.md`.
5. Run `npx tsc --noEmit` before you render more than a frame.

When `scenes.tsx` gets longer than about 400 lines, split it into one file per act.
