"""Cuts one region out of the world's coastlines (Natural Earth, public domain) and puts it in anim/src/film/coast.json for <InkMap region="...">.

Usage: python3 scripts/coastlines.py <ne_50m_land.geojson> <name> <west> <south> <east> <north>
Example, the Mediterranean: python3 scripts/coastlines.py ne_50m_land.geojson mediterranean -- -10 29 42 47

The film shows 2840 x 1740 units, so a region about 1.6 times as wide as it is high (in kilometers) is cut off the least.
The frame-director skill has the geojson file in its library/ folder.
"""
import argparse
import json
from pathlib import Path


def clip(ring, box):
    """Keep the part of a ring inside (west, south, east, north)."""
    for axis, limit, sign in ((0, box[0], 1), (1, box[1], 1), (0, box[2], -1), (1, box[3], -1)):
        out = []
        for a, b in zip(ring, ring[1:] + ring[:1]):
            a_in, b_in = sign * (a[axis] - limit) >= 0, sign * (b[axis] - limit) >= 0
            if a_in:
                out.append(a)
            if a_in != b_in:
                k = (limit - a[axis]) / (b[axis] - a[axis])
                out.append([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])])
        ring = out
    return ring


def simplify(points, tolerance):
    """Douglas-Peucker: drop points that lie closer than `tolerance` degrees to the line."""
    keep, stack = {0, len(points) - 1}, [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        (ax, ay), (bx, by) = points[i], points[j]
        length = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        far, at = 0, None
        for n in range(i + 1, j):
            x, y = points[n]
            d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length if length else ((x - ax) ** 2 + (y - ay) ** 2) ** 0.5
            if d > far:
                far, at = d, n
        if far > tolerance:
            keep.add(at)
            stack += [(i, at), (at, j)]
    return [points[n] for n in sorted(keep)]


def cut(rings, box, tolerance, smallest):
    out = []
    for ring in rings:
        ring = clip([p[:2] for p in ring[:-1]], box)
        if len(ring) < 3 or max(max(p[a] for p in ring) - min(p[a] for p in ring) for a in (0, 1)) < smallest:
            continue
        ring = simplify(ring + ring[:1], tolerance)[:-1]
        if len(ring) > 2:
            out.append([[round(v, 2) for v in p] for p in ring])
    return out


def main():
    args = argparse.ArgumentParser()
    args.add_argument("geojson", type=Path)
    args.add_argument("name")
    args.add_argument("box", type=float, nargs=4, metavar=("west", "south", "east", "north"))
    a = args.parse_args()
    west, south, east, north = a.box
    assert -180 <= west < east <= 180 and -90 <= south < north <= 90, "The box must be west, south, east, north. A map cannot cross the 180th meridian."
    rings = []
    for f in json.loads(a.geojson.read_text())["features"]:
        g = f["geometry"]
        for polygon in [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]:
            rings += polygon
    land = cut(rings, a.box, (east - west) / 1000, (east - west) / 200)
    assert land, "There is no land in this box."
    path = Path(__file__).parent.parent / "anim/src/film/coast.json"
    coast = json.loads(path.read_text()) if path.exists() else {}
    coast[a.name] = {"box": a.box, "land": land}
    path.write_text(json.dumps(coast, separators=(",", ":")) + "\n")
    print(a.name, len(land), "pieces of land,", sum(map(len, land)), "points")


main()
