# Taurifier Icons

URL catalogue of site icons for Taurifier-wrapped apps. The builder
resolves icons in this order: user-provided `--icon` → combined index
(`taurifier.helix-origin.club/index.json`) → this repo's raw
`index.json` → icon-provider search (Google favicon services,
DuckDuckGo, Simple Icons CDN, Wikipedia/Wikimedia Commons; verified
PNG ≥144px only) → legacy gitcloud store → bundled Taurifier fallback.

## Layout

- `index.json` — the catalogue: `entries[]` of
  `{ slug, domains[], iconUrl, source }`. Every entry verifiably
  serves a PNG ≥144px. Where a site has a usable official icon
  resource, `iconUrl` is that official URL; nothing is self-hosted.
- `sources/` — our own hosted PNG icons, generated only where no
  usable official/provider PNG ≥144 exists (e.g. nhentai, whose site
  maxes out at a 32px favicon; artwork there is the official logo
  from Wikimedia). Blurry upscales from tiny (<144px) sources are
  never kept.

This repo has no GitHub Pages site — `index.json` is consumed
directly (raw URL / combined index).
