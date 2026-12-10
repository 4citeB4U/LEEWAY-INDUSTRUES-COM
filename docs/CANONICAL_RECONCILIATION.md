# Canonical reconciliation matrix — Phase 02 / Phase 03

**Date:** 2026-12-09
**New implementation:** `E:\leeway-website-2` (preserved, 150-file checkpoint, manifest SHA-256 `65fee0cb79ce7b9f567267836624084e5d75d1682533a9b9f60ab983709194de`)
**Canonical reference clone:** `C:\Users\Leona\AppData\Local\Temp\opencode\leeway-canonical` (read-only reference; not pushed)

## Phase 02 — Canonical authority established

| Item | Verified value | Evidence |
|---|---|---|
| Repository | `4citeB4U/LEEWAY-INDUSTRUES-COM` | `git ls-remote`, GitHub API `repos/...` |
| Visibility / ownership | Public, owner `4citeB4U` | GitHub API |
| Default branch | `main` | GitHub API `default_branch` |
| Current commit | `67a4edce4bb4b52e72bf23454300027d152da1a2` | `git rev-parse HEAD`, `git ls-remote HEAD` |
| Branches | `main`, `chatgpt/d061-official-domain-deployment` | `git branch -a`, `ls-remote` |
| Pull requests | PR #1 "Directive 061: official leewayindustrues.com deployment foundation" — **merged** 2026-12-08, no open PRs | GitHub API `pulls?state=all` |
| Deployment workflow | `.github/workflows/official-website-pages.yml` — npm ci, lint, `npx tsx --test tests/*.test.ts`, build, Pages artifact, deploy on main | Workflow source |
| GitHub Pages deployment | Deployment `8391285210` at SHA `67a4edc` on `main`: **success**; `environment_url` reported as `https://4citeb4u.github.io/LEEWAY-INDUSTRUES-COM/` | GitHub API deployments + statuses |
| Custom domain | `https://leewayindustrues.com/` returns HTTP 200 with the LeeWay index; `Last-Modified: Tue, 08 Dec 2026 21:02:40 GMT`, matching the HEAD deployment time | `curl -I` and body |
| CNAME in repo | **None** — workflow only conditionally checks `dist/CNAME` | Recursive search of canonical tree |
| Deployed build parity | Live asset `index-S3zm9DsP.js`; fresh local build of `main` HEAD (Node v24) produced `index-DEFRjj5I.js`. CI uses Node 22. Asset-hash parity not established; deployment time matches HEAD. | Live HTML vs `dist/index.html`, `node -v`, workflow `node-version: '22'` |
| Contributors | The Creator (9), LeeWay Copilot (5), Leonard J. Lee (2) | `git shortlog -sne --all` |
| Current website implementation | Client-side React/Three.js prototype; **no `server.ts`**, no API, no ZITADEL, no production identity | Canonical tree + README |
| Master Tablet integration | `MasterTabletOverlay.tsx`, `publicTablet.ts`, external published Tablet iframe — explicitly not an authenticated service | Canonical source + README |
| Service contracts | `serviceBindings` strings in `canonicalApps.ts` are declarations only; no bound services | `src/ecosystem/canonicalApps.ts` |
| Other contributors' work | PR #1 by owner; branch `chatgpt/d061-official-domain-deployment` has no commits ahead of main | `git log main..branch` |

**Deployment conclusion:** the public website is live independently of the Creator's workstation and is
deployed from canonical `main` HEAD. The custom domain works. Exact asset-hash parity remains
unverified because of a Node-version difference between CI and this workstation; this is recorded as
an observation, not a blocker.

## Phase 03 — Source-level reconciliation

| Dimension | Canonical website | New 29-world implementation |
|---|---|---|
| Identity | `react-example` / "LeeWay Sovereign Ecosystem"; 5WH headers in source | Was `react-example` / "LeeWay World Studio" AI Studio scaffold; now `leeway-world-studio` |
| Frontend | React 19, Vite, Three.js, Tailwind | React 19, Vite, Three.js, Tailwind — compatible |
| Backend | None (static Pages) | Express `server.ts` (cannot run on static Pages) |
| Worlds | 16 canonical apps, each with gateway + city world; motherboard | 29 worlds (28 + motherboard hub), procedural street nodes, sims |
| Source files | `src/world/*`, `src/ecosystem/*`, `src/components/*`, 852-line `App.tsx` | `src/engine/*`, `src/components/*`, `src/data/*`, 2300+ line `App.tsx` |
| Assets | 41 assets incl. 8 galaxies, tablet icons, Watch-Win-Sale HTML | 36 AI Studio assets incl. PDFs, world images, source sheets |
| Persistence | localStorage + IndexedDB (Watch-Win-Sale), explicitly browser-local | localStorage keys `leeway_studio_worlds_v6` etc. |
| Governance | Client-side demo roles rejected in production; no server auth | Local password demo + self-issued HMAC receipts (now fail-closed and labelled demo) |
| Deploy | GitHub Actions Pages workflow, tests, custom domain | No deployment config; runs via `tsx server.ts` |
| Tests | 3 test files run in CI | None |
| Intelligence | Owner-local Agent Lee iframe on `127.0.0.1:8890`, disabled on public HTTPS | `@google/genai` removed; inference now UNAVAILABLE |
| Acceptance | No compliance report | `ACCEPTANCE_REPORT.md` (0/26, honest baseline) |

### Features unique to canonical
- Typed 16-app registry (`canonicalApps.ts`) derived from the Master Tablet reference.
- "The LeeWay Journey — A World in Worlds" guided 17-part tour with accessible controls/transcript.
- `PublicNavigationPanel` that explicitly labels unavailable onboarding/sign-in/portal/support/recovery.
- Production guards that reject local sign-in and creator actions.
- CI tests and a working Pages deployment to the intended custom domain.
- 5WH source headers and explicit prototype-status documentation.

### Features unique to the new website
- 29 enterable worlds with distinct environments and navigation mechanisms.
- Creator Studio (placement, PBR overrides, undo/redo, world creation, JSON export).
- GLB import/export pipeline with qualification report and SHA-256.
- Autonomous citizen/sims simulation and identity cards.
- Image-to-3D interface and image reference atlas.
- Governance demonstration server with rate limits, replay protection and audit log.
- 26 source files and 36 visual assets preserved in the checkpoint.

### Duplicate / conflicting architecture
- Both implement a motherboard + worlds 3D experience with different world registries (16 apps vs 29 worlds).
- Both use localStorage with different keys and incompatible world schemas.
- Canonical is static-only; the new implementation requires an Express server — governance endpoints
  cannot be deployed to Pages without a canonical backend contract.
- Both started with `react-example` identity; canonical source headers are absent from the new tree.
- Canonical production explicitly denies local sign-in; the new tree permits a local demo session.
  These must never be merged into one authorization model without canonical Root of Trust.
- Branding strings overlap but are defined in different files (`leewayCopy.ts` vs canonical constants).

### Security defects identified
- Canonical: client-side role guards are not server-validated (documented by canonical README); local
  Agent Lee iframe must not be exposed publicly.
- New tree (before correction): random per-process receipt secret, self-issued/self-verified receipts,
  in-memory sessions, no rate limits or replay protection, fabricated `VERITAS-…` simulation hashes,
  external Gemini inference dependency. **Corrected in this pass** — see Phase 05 notes in `README.md`.
- Both: no Zitadel, no customer isolation, no CSRF/session revocation, no privileged-operation
  authorization bound to canonical services.

### Deployment incompatibility
Pages can only serve static assets. The new Express governance endpoints, GLB upload handling and any
future Continuum/customer operations require canonical service contracts; until those exist they must
report `UNAVAILABLE`, as the corrected server now does.

### Recoverable assets
All 150 files are captured in the checkpoint manifest. The 36 AI Studio assets and 26 source files can
be staged into an integration branch without overwriting canonical files.

## Integration decision

- Branch created locally in the canonical reference clone: `integration/29-world-studio` from `main` HEAD.
- Staging commit `24b8718785f99f55dd4091f0071fae06aad75180`; evidence/refresh commit `c3e611b2cd26c91604c264dd96ed63c3d30a8ed4`.
- New implementation staged under `src/world-studio/` and `public/assets/world-studio/` — a namespaced
  staging area, **not** an overwrite of canonical files.
- No force-push, no history rewrite, no production modification.
- **Push is BLOCKED:** no push credentials/authorization are available in this environment. The branch
  is local evidence only and must be reviewed and pushed by the owning contributor.

## Phase 06 — Creator decision: EXTEND the canonical 16-app registry

The Creator decision is implemented as a binding map, not a second registry:
`src/engine/worldApplicationMap.ts` (staged at `src/world-studio/engine/worldApplicationMap.ts`).
`CANONICAL_TABLET_APPS` remains the single application registry.

- All 16 canonical `appId` values preserved and bound one-to-one to their immersive worlds.
- 30 world records observed in the Studio (the earlier "29 worlds" figure excluded one record;
  discrepancy recorded rather than silently corrected).
- 14 hub/infrastructure/exploration worlds are explicitly
  `UNBOUND_IMMERSIVE_ENVIRONMENT` with a named owning authority — they do not create new apps.
- `resolveWorldDestination()` returns one canonical app, one unbound environment with owner, or
  `UNKNOWN_WORLD`; `validateAgainstCanonicalRegistry()` fails closed on missing/extra ids or
  duplicate world ids.
- Launch surface is `both` for 14 apps and `world` for `agent-roster` and `agent-skills`, matching
  the canonical registry's read-only preview status.
- Branch validation: `npm run lint` PASS; 27/27 tests PASS, including four new binding tests.
- Phase 04–05 corrections were re-inspected in the branch, not assumed: all eleven listed items
  present; corrected `.env.example` added at commit `ea56d9e`.
- Service-contract discovery is recorded separately in `SERVICE_CONTRACT_DISCOVERY.md`, including
  six live runtime readbacks and the specific owner actions still required.

Branch custody: no push/PR/merge was performed. An authorized contributor receives a verified Git
bundle and patch plus exact inspection/push commands in `handoff/BRANCH_TRANSFER.md`.

## Continuation 03 corrections to earlier reconciliation

- **World count resolved:** the earlier "30 vs 29" discrepancy is 29 enterable worlds plus one
  motherboard hub record (`TOTAL_IDS=30`, `HUB_RECORDS=1`, `NON_HUB=29`, no duplicates). No world was
  deleted or renamed. The registry map now explicitly supports multiple worlds per canonical app via
  `additionalWorldIds`, so no permanent one-to-one restriction is imposed.
- **Deployment hash finding corrected:** the live filename difference is not a Node-version effect.
  Controlled builds of `main` on Node 22 and Node 24 both produced `index-DEFRjj5I.js`. A 12-commit
  bisect produced no local build with the live filename `S3zm9DsP`. However, the **deployed JS bytes
  are SHA-256-identical** to the local `main` build (`5a1011fc…`, 1,184,494 bytes). CSS is the same
  size but has a different SHA. Filename mismatch remains an unexplained bundler-naming observation.
- **Licensing:** neither the canonical repo nor the integration branch contains a `LICENSE` file.
  Third-party dependency licenses observed from installed packages: React/ReactDOM/Three/Express/
  Vite/TSX/Tailwind/Motion MIT, lucide-react ISC, dotenv BSD-2-Clause. No license grant is asserted.
- **Calendar and Excalidraw:** isolated Calendar component tested (31 tests total in branch);
  Excalidraw qualified at pinned MIT revision but not installed. See `CREATOR_AUTHORIZATION_REPORT.md`
  for the exact owner actions required for the website→Tablet→Continuum→Fabric transaction.

## Blocked phases requiring Creator intervention

Phases 06-19 cannot be honestly completed in this environment. Each is blocked by a specific,
evidenced gap rather than by implementation choice:

- No canonical Root of Trust / Zitadel / Independent Veritas / Receipt Authority / Continuum /
  Model Hub / Device Bridge / Master Tablet service contracts are present or reachable here.
- No credentials to push to the canonical repository or modify Pages/DNS.
- No licensed GitHub application installation environment or qualified release manifests.
- No production diagnostic telemetry or customer records.

Nothing in those phases has been marked complete or simulated as successful.
