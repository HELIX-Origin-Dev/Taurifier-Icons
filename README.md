<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset=".github/branding/banners/readme-banner-1280x320-light.png">
    <img src=".github/branding/banners/readme-banner-1280x320-dark.png" alt="Taurifier Icons Banner" width="100%">
  </picture>
</p>

# Taurifier Icons

<p>
  <a href="https://github.com/HELIX-Origin-Dev/Taurifier-Icons/actions/workflows/weekly-verify.yml"><img src="https://img.shields.io/github/actions/workflow/status/HELIX-Origin-Dev/Taurifier-Icons/weekly-verify.yml?branch=main&amp;label=Weekly%20verification&amp;style=plastic&amp;labelColor=090b12" alt="Weekly verification" height="22" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-38bdf8?style=plastic&amp;labelColor=090b12" alt="License: MIT" height="22" /></a>
</p>

**Icon discovery definitions for Taurifier.** Instead of hardcoded icon URLs, this repo carries per-site probe rules the builder's icon engine executes live at wrap-build time: definition paths first, then generic paths and homepage-linked icons, accepting the largest verified PNG ≥144px, rasterizing SVG, extracting ICO frames (PNG/BMP), and converting WebP/JPEG/GIF/AVIF. No self-hosted icon files — discovery is the source of truth, and Tauri generates the final icon set from the winning master.

- **Taurifier:** [github.com/HELIX-Origin-Dev/Taurifier](https://github.com/HELIX-Origin-Dev/Taurifier)
- **HELIX Origin Portal:** [www.helix-origin.club](https://www.helix-origin.club/)

## How it works

`index.json` (format v2) contains:

- `engine` — discovery config: `minPx`, accepted `formats`, `genericPaths`, provider names.
- `definitions[]` — per-site rules: `{ slug, domains[], paths[], cdnDomains?, note?, status? }`.
- `entries[]` — always empty (combined-index compatibility only).

Builder resolution order: user `--icon` override → this index's definitions engine → icon providers (gstatic, Google s2, DuckDuckGo, Simple Icons, Wikipedia/Wikimedia Commons) → legacy store → bundled Taurifier branding icon.

## Weekly verification

A scheduled workflow (`scripts/verify-definitions.mjs`, Mondays 06:00 UTC) probes every definition live with anti-impostor guards — TLS always verified, final registrable domain must match the declared domains (plus declared CDNs), parked-domain hosts/bodies rejected — stamps `status` back into `index.json`, and opens an issue when a definition dies. Node fetch is tried first, curl as fallback for bot-walled hosts.

## Adding a definition

Add an entry to `definitions[]` with the site's domains and its known icon paths (branding directories, apple-touch/android-chrome paths, `/favicon.ico`). Paths are probed in order; homepage-linked icons are discovered automatically, so most sites need no definition at all — definitions exist for the exceptions.

## License

MIT — see [LICENSE](LICENSE).
