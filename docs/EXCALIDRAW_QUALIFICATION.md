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

## Isolated source and build qualification actually performed (2026-12-10)

| Step | Command / action | Measured result |
|---|---|---|
| Download | `curl -sL https://codeload.github.com/excalidraw/excalidraw/tar.gz/02fbf77…` | 38,001,628 bytes; SHA-256 `2c5e2fe3a8bed7453328a908cbb99bb3bd3500a2e5f43715f854a8be83977882` |
| Extract | `tar -xzf …` into `C:\Users\Leona\AppData\Local\Temp\opencode\excalidraw-qualification\src\` | Root `excalidraw-02fbf77…`; `LICENSE` = "MIT License / Copyright (c) 2020 Excalidraw"; `pnpm-lock.yaml` present; 12 workflow files |
| Install | `npx -y pnpm@11.28.12 install --ignore-scripts --frozen-lockfile` | Completed in 28.6s; no repository lifecycle scripts executed with privileged credentials |
| Build | `npx -y pnpm@11.28.12 build` | `excalidraw-app/build/` produced; PWA precache 17 entries / 2,320.16 KiB. `build-version.js` printed `fatal: not a git repository` because the tarball has no `.git`; artifacts were still produced |
| Artifact | `index.html` 6,931 bytes; SHA-256 `4f3d866a23594f8d5c678cfe06b275fe8983b4467a8a8a81a26fff3079d4f318`; title `Excalidraw Whiteboard` | Verified |
| Isolated execution | Temporary loopback static server on `127.0.0.1:4321` serving only the build directory, then stopped | `GET /` and `/index.html` → HTTP 200, correct title, 6,931 bytes; server stopped, port closed |
| No Docker | Yes | pnpm/Vite static build served directly |
| Security limitation | Dependency CVE audit, full source review, and network-egress review were **not** completed | No production admission |

This is **isolated build qualification**, not production installation. Nothing was registered in the
Master Tablet, no LeeWay Runtime Fabric grant was used, no Continuum data was bound, and no drawing
was saved through a canonical authority. Excalidraw's own local persistence remains inside its static
build and is not LeeWay Continuum custody.

### Actual browser interaction (2026-12-10)

A headless Chromium (existing local Playwright browser build `chromium_headless_shell-1254`, since the
package's expected 1208 build was absent) loaded the loopback static build, selected the rectangle
tool, drew with a real mouse drag, reloaded the page, and read localStorage back:

```json
{
  "title": "Excalidraw Whiteboard",
  "canvasCount": 2,
  "createdRectangle": true,
  "persistedAfterReload": true,
  "storageBytes": 476,
  "pageErrors": []
}
```

This is **browser-local persistence only**. It proves the built application actually accepts user
input and survives a reload; it is not Continuum custody, cross-device access or Tablet registration.

Build-version provenance: no `.git` directory was created inside the source archive, so the warning
was not "resolved" by pretending a checkout. The archive identity rests on the pinned revision,
GitHub API metadata and the archive SHA-256 above. Owner confirmation of that provenance mechanism
is still required.

## Rollback

Remove the isolated qualification directory; stop any temporary server (already stopped). No
production change was made. Discard this qualification document if the owner selects another
candidate.
