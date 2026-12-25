# Changelog

All notable changes to this project are documented here.

## Unreleased

## [0.1.1] - 2026-12-25

### Changed

- **Dependencies:** chore(deps): bump the actions group across 1 directory with 2 updates (#3) (automated Dependabot patch release)

## [0.1.0] - 2026-12-22

### Added
- Icon discovery definitions (`index.json` format v2): per-site probe rules executed live by Taurifier's icon engine at wrap-build time — no hardcoded icon URLs and no self-hosted icon files.
- Engine config: minimum 144px, accepted formats PNG/SVG/ICO/WebP/JPEG/GIF/AVIF with conversion to verified PNG.
- 42 definitions covering all catalogue profile sites and common majors, each with weekly-verified status stamps.
- Weekly verification workflow (anti-impostor registrable-domain checks, parked-domain rejection, TLS enforced, curl fallback for bot-walled hosts) with issue reporting on dead definitions.
- Complete org-standard repo files and branding kit (stamped Taurifier raster master; banners/socials generated via the org branding generator).
