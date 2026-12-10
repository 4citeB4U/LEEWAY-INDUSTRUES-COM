# Licensing decision for Creator review (2026-12-10)

## Finding

- `LEEWAY-INDUSTRUES-COM` `main` (`67a4edc`) contains **no `LICENSE` file** and declares no license in `package.json`.
- `integration/29-world-studio` likewise contains **no `LICENSE` file**; no license was added by this work.
- The website's README states "No license declaration is present", and the canonical README states no external certification or legal authorization is claimed.

## Decision required from the Creator

LeeWay source is proprietary/owner-controlled. No MIT, GPL, Apache or any other license has been
assigned to it by this session. The Creator must issue an explicit written decision:

1. **Proprietary / all rights reserved** — no public license; public website remains a published
   interface only, source not granted for reuse.
2. **Published website code under a named license** — specify exact license, scope, and exclusions.
3. **Mixed boundary** — specify which frontend/documentation files are distributable and which
   backend, Formula, governance and operational files remain protected.

Until that decision is recorded, **do not add a `LICENSE` file** to the integration branch and do not
claim redistribution rights. `package.json` has `"private": true`.

## Third-party notices that must be preserved

| Dependency / component | License (observed) | Source |
|---|---|---|
| React, ReactDOM, Three, Express, Vite, TSX, Tailwind, Motion | MIT | installed `node_modules/*/package.json` |
| lucide-react | ISC | installed package metadata |
| dotenv | BSD-2-Clause | installed package metadata |
| Excalidraw (candidate, pinned `02fbf77…`) | MIT, Copyright (c) 2020 Excalidraw | downloaded `LICENSE` from GitHub tarball |
| LeeWay Agent Virtual Tablet | Apache-2.0 | `leeway-tablet-src/apps/agent-tablet/LICENSE` (existing repo, unchanged) |

No third-party notice was removed or rewritten. The Excalidraw tarball and its license remain in an
isolated qualification directory, not in the public website bundle.

## Public distribution boundary

- Public website artifact: static Vite `dist/` served by GitHub Pages. Verified deployment JS is
  byte-identical to a controlled local `main` build (SHA-256 `5a1011fc…`).
- Excluded from public artifact: real credentials (`.env*` placeholders only), private receipts,
  customer data, protected Formula/backend implementations, owner-local service source trees.
- Governance demonstration server (`server.ts`) is staged for canonical review; it is **not** deployed
  to the public Pages site and cannot be reached by public visitors.
- The staged 29-world assets under `public/assets/world-studio/` are large AI Studio-generated images
  and PDFs; they are intended for owner review, not necessarily public publication. The Creator's
  licensing decision should state whether these are public assets.

## Rollback

No licensing file was created or changed. If a decision is issued, apply it only to the integration
branch through the authorized contributor; do not retroactively license historical commits.
