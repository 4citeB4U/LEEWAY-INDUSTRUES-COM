# GitHub application qualification — Excalidraw (isolated, not installed)

Date: 2026-12-10. Status: `SOURCE_QUALIFIED_CANDIDATE / NOT_INSTALLED`.

| Field | Observed value | Evidence |
|---|---|---|
| Repository | `https://github.com/excalidraw/excalidraw` | GitHub API `repos/excalidraw/excalidraw` |
| Owner | `excalidraw` (organization), public | GitHub API |
| License | **MIT** (`spdx_id: MIT`) | GitHub API `license` |
| Default branch | `master` | GitHub API |
| Pinned revision | `02fbf77ded170d9405ca7c4b94f30c4652d8278a` | `git ls-remote … refs/heads/master` |
| Last push | `2026-12-09T22:55:25Z` | GitHub API |
| Runtime requirements | `node >=22.13.0`, `pnpm >=11.0.0`, packageManager `pnpm@11.28.12` | `package.json` at pinned revision |
| Build system | pnpm workspace monorepo; `pnpm build` → `excalidraw-app`; Vite 5.4.21, React 19, TypeScript 5.9.3 | `package.json` scripts/devDependencies |
| Dependencies | Large dev toolchain (Playwright 1.58.2, Vitest 3.0.6, ESLint 7.32.0, jsdom 22.1.0); package workspaces `@excalidraw/*` | `package.json` |
| No mandatory Docker | Correct — local pnpm build path exists | scripts `build`, `start:production` |
| Security qualification | **Not completed** — no dependency audit, no pinned tarball hash, no source review of the full tree | — |
| Installation | **NOT performed** — no qualified LeeWay self-hosting runtime grant; no Tablet registration; no Continuum data binding | — |

## Decision

Excalidraw is a plausible MIT-licensed candidate with a non-Docker build path, but it is **not
installed**. An external website iframe or a repository link would not satisfy the mission and was
not used. Installation requires: authorized GitHub source download at the pinned revision, verified
tarball SHA-256, dependency/license/security qualification, a qualified LeeWay Runtime Fabric
deployment with Resource Governor limits, Master Tablet registration through the canonical registry,
and Continuum-backed application data. None of those grants exist in this session.

## Work that can continue without installation

- Pin revision and license evidence (done above).
- Prepare the LeeWay-side registration contract and world entrance mapping (see
  `worldApplicationMap.ts` — the marketplace world is explicitly UNBOUND to GitHub Matrix /
  Application Manager).
- Prepare Continuum-compatible application-data manifest shape and integrity tests (Calendar
  component provides the pattern).
- Add Excalidraw to the canonical registry only after the owning contributor approves an `appId`.

## Rollback

No production change was made. Discard this qualification document if the owner selects another
candidate.
