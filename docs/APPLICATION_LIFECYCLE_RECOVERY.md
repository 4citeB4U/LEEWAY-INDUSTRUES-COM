# Application lifecycle and recovery qualification (2026-12-10)

Status key: `SOURCE` (code exists), `ISOLATED` (tested off-production), `LIVE` (observed on a real
service), `PRODUCTION` (independent acceptance — none in this document).

## Lifecycle controls

| Capability | LeeWay Calendar | Excalidraw import |
|---|---|---|
| Persistent application identity | `SOURCE`: `lee-way-calendar` in `calendarApp.ts`; not yet registered in canonical registry | `SOURCE`: candidate appId reserved, not registered; pinned commit `02fbf77…` |
| Interface | `SOURCE + ISOLATED`: `CalendarApp.tsx` with day/week/month/year, CRUD, search, recurrence, timezone, reminder config, import/export, accessible controls, responsive Tailwind layout | `ISOLATED`: upstream built UI served over loopback; not a Tablet window |
| Icon / launch action | Not installed in Tablet | Not installed in Tablet |
| Stop / restart / update / rollback / uninstall | Not available without Tablet/runtime grant; adapter contract to be prepared | Same |
| Runtime status | `ISOLATED`: 35/35 branch tests pass, `tsc --noEmit` pass | `ISOLATED`: pnpm build produced static artifacts; HTTP 200 from loopback |
| Resource measurements | Not measured (no Resource Governor grant) | Build artifact size measured; runtime CPU/memory/network limits not applied |
| Data custody | `ISOLATED`: localStorage adapter + deterministic manifest; Continuum production persistence BLOCKED | `ISOLATED`: upstream local browser storage only; Continuum binding BLOCKED |
| Diagnostics | `SOURCE`: status constant + tests; no live telemetry | `SOURCE`: build/serve readback recorded |

## Recovery procedures (prepared, not production-qualified)

| Failure mode | Calendar procedure | Excalidraw procedure | Required authority to qualify |
|---|---|---|---|
| Application process failure | Reopen from Tablet app registry; state read from Continuum namespace, never from process memory alone | Restart registered runtime; reload last qualified release from GitHub artifact | Runtime Fabric + Master Tablet registration |
| Browser closure | Reopen same app identity; read back event manifest | Reopen app from Tablet; reload saved drawing bytes from Continuum | Continuum |
| Browser replacement | Authenticate as same OIDC subject; Continuum owner index resolves same namespace | Same | Zitadel + Continuum |
| Device replacement | Device enrollment then Continuum reconnect plan (issuer+subject, owner index, replica permission) | Same, plus qualified static runtime on replacement device | Device Bridge + Continuum |
| Interrupted update | Keep previous pinned release; apply rollback action from application registry | Pin previous commit; redeploy verified artifact | GitHub Matrix + Runtime Fabric |
| Failed deployment | Fail closed, report UNAVAILABLE; preserve prior data unchanged | Same | Runtime Fabric |
| Corrupted local cache | Discard only local cache; reconstruct from Continuum readback with SHA-256 | Same | Continuum |
| Temporary network loss | Local draft remains non-authoritative; reconcile on reconnect with conflict handling | Same | Continuum |
| Runtime unavailability | Report DEGRADED/UNAVAILABLE with timestamp; no simulated green indicator | Same | Diagnostics authority |

## Evidence boundaries

- No original application data was deleted during qualification.
- No Continuum namespace was created; no production receipt was issued.
- No "another client" access was demonstrated; that requires Zitadel + Continuum grants.
- No application was installed into the Master Tablet. Adding a file or route is not installation.

## Rollback

Calendar: remove `calendarApp.ts`, `CalendarApp.tsx` and the four Calendar test files from the staged
branch; no production state was touched. Excalidraw: delete the isolated download/build directory;
the temporary server was already stopped. Neither rollback removes historical evidence commits
without an explicit owner decision.
