#!/bin/sh
# Starts a new film from the template.
# Usage: sh new_film.sh <new folder> "<Title>" [a node_modules folder to copy]
# It installs nothing: without the last argument, run `npm ci` in <new folder>/anim (ask the user first).
set -e
skill=$(cd "$(dirname "$0")/.." && pwd)
[ -n "$2" ] || { sed -n 2,4p "$0"; exit 1; }
[ ! -e "$1" ] || { echo "$1 already exists. Nothing was changed."; exit 1; }
mkdir -p "$(dirname "$1")"
cp -R "$skill/template" "$1"
cd "$1"
mv gitignore .gitignore
mkdir -p media/props media/voice/takes renders docs/characters script
# -c makes copies that share their space on a Mac's disk. Other systems make ordinary copies.
cp -c -R "$skill/library/sfx" "$skill/library/music" media/ 2>/dev/null || cp -R "$skill/library/sfx" "$skill/library/music" media/
TITLE=$2 python3 - <<'PY'
import json, os, re, unicodedata
from pathlib import Path
title = os.environ["TITLE"]
slug = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode().lower()).strip("-") or "film"
film = Path("anim/src/film/film.json")
film.write_text(json.dumps({**json.loads(film.read_text()), "title": title, "slug": slug}, indent=2, ensure_ascii=False) + "\n")
for name in ("AGENTS.md", "PROGRESS.md"):
    Path(name).write_text(Path(name).read_text().replace("{{TITLE}}", title))
PY
if [ -n "$3" ]; then
  cp -c -R "$3" anim/node_modules 2>/dev/null || cp -R "$3" anim/node_modules
fi
git init -q
echo "Created $PWD"
if [ -d anim/node_modules ]; then echo "Next: sh scripts/textures.sh && python3 scripts/cut_sounds.py"; else echo "Next (ask the user first): cd anim && npm ci. Then: sh scripts/textures.sh && python3 scripts/cut_sounds.py"; fi
