# Taurifier Icons

Icon **discovery definitions** for Taurifier-wrapped apps. There are no
hardcoded icon URLs and no self-hosted icon files in this repo: the
builder's definitions engine probes each site live (definition paths,
generic paths, homepage-linked icons), accepts the largest verified
PNG ≥144px, rasterizes SVG, extracts ICO frames (PNG/BMP), and
converts WebP/JPEG/GIF/AVIF — then Tauri generates the app icon set
from the winning master.

## Layout (`index.json`, format v2)

- `engine` — discovery config: `minPx`, accepted `formats`,
  `genericPaths`, provider names (gstatic, Google s2, DuckDuckGo,
  Simple Icons, Wikipedia, Wikimedia Commons).
- `definitions[]` — per-site discovery rules:
  `{ slug, domains[], paths[], note? }`. `paths` are probed first on
  the target origin; the engine always also probes generic paths and
  homepage-linked icons.
- `entries[]` — always empty: kept only for combined-index
  compatibility. Discovery is the source of truth.

Builder resolution order: user `--icon` → this index's definitions
engine → icon providers → legacy gitcloud store → bundled Taurifier
branding icon.

This repo has no GitHub Pages site — `index.json` is consumed directly
(raw URL / combined index).
