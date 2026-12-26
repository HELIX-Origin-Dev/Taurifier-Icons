# Security Policy

## Security Posture

**Taurifier Icons** provides icon discovery definitions and the definitions engine data for Taurifier. By design:

- definitions in `index.json` are probed live at wrap-build time; the weekly verification workflow (`scripts/verify-definitions.mjs`) rejects off-domain redirects, parked-domain takeovers, and unverifiable TLS, so a hijacked lookalike domain cannot silently enter the catalogue.
- no secrets or credentials are stored in this repository.

## Reporting a Vulnerability

If you discover a security flaw, please report it responsibly:

- Open a **Private Security Advisory** on [GitHub Security Advisories](https://github.com/HELIX-Origin-Dev/Taurifier-Icons/security/advisories/new).
- Do not publicly disclose vulnerabilities before a fix is published.
- Include your OS, shell version, reproduction steps, and expected vs. actual behavior.
