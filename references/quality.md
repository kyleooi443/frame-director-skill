# What good looks like

These are the user's own choices from the first film, most of them made after seeing a weaker version. Use them as defaults, so the next film starts where that one ended. The user can change any of them.

## The picture

- **Flat people, solid world.** Characters are 2D ink drawings. Everything around them is real 3D: walls with windows that let light through, furniture with edges, ground with texture. The first version had flat painted backgrounds, and the user asked for more depth.
- **The camera travels in every shot,** from one place to another, slowly, and comes to rest at both ends. Parallax between a near thing, the person and the background makes the depth visible. Two shots in a row should not move the same way.
- **Light has a source.** Name it: the sun through the back window, a candle on the desk, two torches at the gate. One strong warm light, one weak cool one, dark corners. Windows bloom, sunbeams fall through dust, the flame flickers.
- **Rooms are lived in.** A bookcase, a rug, papers on the table, a picture on the wall, a crate in the corner. If a place looks empty, it looks unfinished.
- **Papers and maps lie on a real desk** (`Stage`), seen by the same kind of moving camera. Never a flat card filling the screen.
- **Real pictures only on things:** a book cover, a newspaper, a framed map. Never a full-screen photo.
- **Labels are few.** A name strip follows a real person the first time they appear. No year or place in the corners: the user took them out. A drawn document says "Illustration", a map says "Simplified map", so nobody takes them for real ones.

## The rhythm

- A shot lasts as long as its line, with a short rest before and after.
- Shots melt into each other. Between two acts the picture goes black for a moment. A hard cut is rare, and it means something.
- The picture shows what the line says at the moment it says it. Put the turn of the scene at the word that carries it.
- Vary the kinds of shot: a room, a close desk, outdoors, a map, a group, an empty place. Look at the whole storyboard page for monotony.

## The sound

- One narrator for the whole film. Two voices did not go well together.
- Every shot has sound, and all of it is recorded, not generated.
- Music sits well under the voice, and stops for grave moments.
- Captions are burned in, word for word, one short line at a time.

## Check every picture for this

- [ ] Can you tell in one second who and what it is about?
- [ ] Faces are bright, sharp and not covered by a caption (the lowest 130 units of the frame), a label or a prop.
- [ ] Feet are on the ground, hands touch what they hold, seats are under the people who sit.
- [ ] There is something near, something in the middle and something far.
- [ ] The light comes from somewhere you can point at.
- [ ] No text is cut off, and every text in the picture is spelled right.
- [ ] Nothing in it is a fact that you made up: no invented dates, names, signatures or flags.

## What went wrong before

| It looked like this | Because | Do this |
|---|---|---|
| Faces white and washed out in front of a window | `power` of the window above 2 | Keep it near 1.2 |
| A person looks thin or turned away | the `Cutout` was inside a moved `<group>` | Give it its place in the world directly |
| Gold and brass look brown or black | metal has nothing to reflect | Keep `metal` under 0.2 |
| Ragged, blurry ink lines, slow renders | SVG noise filters on a character | `wobble` in `ink.tsx` bends the line instead |
| A flat map is stretched, or a route crosses land | guessed coordinates | `coastlines.py`, and points read from a map |
| The film stops rendering at some frame | only stills were tested | Render the whole film once at half size |
| A render fails at once | a scale that gives a fractional height, such as 0.3333 | Use 0.5, 1 or 2 |
| A change in one shot shows in the next | shots melt for 0.7 s | Draw both again |
| A scan turned out to be a modern remake | it was not opened before use | Look at every scan, and check its date |
