# Changelog

All notable changes to Taurifier Icons are documented here.

## Unreleased

## 0.1.0 - 2026-12-22

Initial versioned release.

- Icon discovery definitions (`index.json` format v2): per-site probe
  rules executed live by Taurifier's icon engine at wrap-build time —
  no hardcoded icon URLs and no self-hosted icon files.
- Engine config: minimum 144px, accepted formats PNG/SVG/ICO/WebP/
  JPEG/GIF/AVIF with conversion to verified PNG.
- 42 definitions covering all catalogue profile sites and common
  majors, each with weekly-verified status stamps.
- Weekly verification workflow (anti-impostor registrable-domain
  checks, parked-domain rejection, TLS enforced, curl fallback for
  bot-walled hosts) with issue reporting on dead definitions.
- Complete org-standard repo files and branding kit (stamped
  Taurifier raster master; banners/socials generated via the org
  branding generator).
