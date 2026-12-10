# Phase 05 evidence — governance correction

Date: 2026-12-09/10. All tests executed locally against `http://127.0.0.1:3000`.
Test credentials were process-local only and were never written to disk.

## Pre-correction evidence (stale server from prior session, recorded before termination)

| Request | Response |
|---|---|
| `GET /api/health` | `{"ok":true,"geminiConfigured":false}` |
| `GET /api/governance/status` | `{"standards":{...,"status":"declared"},"veritas":{"receiptSigning":false,...}}` — a hard-coded "declared" standards string |
| `POST /api/governance/receipts/verify` with `{"receipt":{"subject":"x"}}` | `{"valid":false}` with no mode/label — self-verification implied Independent Veritas |
| Source | `simsSimulation.ts` emitted `VERITAS-…` from a non-cryptographic FNV-style hash and labelled its stack `LEEWAY-VERITAS · Receipt-Authority` |

## Applied corrections

| File | Change |
|---|---|
| `server.ts` | Removed random receipt-secret fallback (fail-closed); removed `@google/genai` import and `/api/reconstruct-3d` inference; added `mode: 'local-integrity-demo'`, expiry, nonce replay protection, rate limiting, request validation, `GET /api/governance/audit`, `requireCreator` authorization; status now reports `standards: UNVERIFIED`, `rootOfTrust.canonicalRootOfTrust: UNAVAILABLE`, `zitadel: UNAVAILABLE`, `veritas.independent: UNAVAILABLE`, `modelHub: UNAVAILABLE`, `demonstrationMode: true`. |
| `src/engine/simsSimulation.ts` | `VERITAS-…` → `SIM-…`; `computeDeterministicReceipt` → `computeSimulationFingerprint`; `receiptHash` → `fingerprint`; `verifiedReceiptCount` → `completedSimulationCount`; removed `LEEWAY-VERITAS`/`Receipt-Authority` from engine stack. Comments explicitly state it is not verification evidence. |
| `src/engine/autonomousEcosystem.ts` | Identity-card summaries now say "simulation fingerprint … (not verification evidence)" and "simulation checkpoints recorded (not verified receipts)". |
| `src/components/EntityIdCardModal.tsx` | `VERITAS …` badge → `SIM …`. |
| `src/components/SettingsModal.tsx` | Demonstration-mode banner; Independent Veritas, canonical Root of Trust, Zitadel and Model Hub shown as UNAVAILABLE; button renamed "Run Local Integrity Check"; success text states it is not Independent Veritas. |
| `package.json` | Removed `@google/genai` dependency; package identity `react-example` → `leeway-world-studio`. |
| `.env.example` | Replaced Gemini placeholder with governance demonstration variables and explicit UNAVAILABLE integration list. |
| `README.md` | Honest product identity, preserved-provenance note, correction summary and explicit limitations. |

## Post-correction test results (no credentials configured)

| Probe | Result |
|---|---|
| `GET /api/health` | `200` — `deployment: non-canonical-local-scaffold`, `demonstrationMode: true`, `modelHub.status: UNAVAILABLE`, timestamp |
| `GET /api/governance/status` | `200` — `standards.status: UNVERIFIED`; `rootOfTrust.canonicalRootOfTrust: UNAVAILABLE`; `veritas.independent: UNAVAILABLE`; `veritas.localIntegrityReceipts: false`; `modelHub: UNAVAILABLE` |
| `POST /api/governance/receipts` (no cookie) | `401 {"error":"Creator authentication required.","code":"UNAUTHORIZED"}` |
| `POST /api/governance/receipts/verify` (fake receipt) | `200 {"valid":false,"mode":"local-integrity-demo","independentVeritas":"UNAVAILABLE",...}` |
| `POST /api/reconstruct-3d` | `503 {"code":"MODEL_HUB_UNAVAILABLE",...}` — no fabricated blueprint |
| `GET /api/governance/audit` (no cookie) | `401 UNAUTHORIZED` |

## Post-correction test results (local test-only credentials)

| Probe | Result |
|---|---|
| `POST /api/governance/creator/login` wrong password | `401 UNAUTHORIZED` |
| `POST /api/governance/creator/login` correct password | `200 {"authenticated":true,"mode":"local-demonstration"}` + HttpOnly/SameSite=Strict cookie |
| `POST /api/governance/receipts` with cookie | `201` — receipt `mode: local-integrity-demo`, `nonce`, `expiresAt` (+15 min), `independentVeritas: UNAVAILABLE` |
| `POST /api/governance/receipts/verify` first presentation | `200 {"valid":true,"mode":"local-integrity-demo"}` |
| Same receipt presented again (replay) | `200 {"valid":false,...}` — nonce consumed |
| `GET /api/governance/audit` with cookie | `200` — records: `auth.denied`, `auth.granted`, `receipt.issued`, `receipt.checked valid=true`, `receipt.checked valid=false` with ISO timestamps |
| 10 repeated failed logins | attempts 1-6 `401`; attempts 7-10 `429 RATE_LIMITED` (limit 8 / 15 min) |

## Validation commands

```powershell
npm run lint    # PASS (tsc --noEmit)
npm run build   # PASS (Vite build, 1691 modules; asset index-mGOKS44k.js)
```

## Evidence AGAINST / remaining gaps

- Independent Veritas, Receipt Authority, canonical Root of Trust, Zitadel, Continuum,
  Model Hub and Device Bridge remain UNAVAILABLE — no canonical service contract is bound.
- Session store, nonce store, rate-limit buckets and audit log remain in memory; they are
  lost on restart. This is acceptable for a labelled demonstration, not for production.
- Local password authentication is a competing identity authority and must be removed when
  reconciled into the canonical repository (Mission §06).
- No CSRF token, no session revocation endpoint, no remote audit custody.
- `npm run build` emits a Vite chunk-size warning (1.55 MB bundle); not a compliance failure but
  a performance concern.
- Two browser warnings from Three.js deprecations (`THREE.Clock`, `PCFSoftShadowMap`) observed
  in dev console.

Rollback: restore the pre-correction paths listed from `checkpoints/2026-12-09-preservation/manifest.sha256`.
The corrected implementation is staged in canonical integration branch `integration/29-world-studio`
at staging commit `24b8718785f99f55dd4091f0071fae06aad75180`, refreshed at `c3e611b2cd26c91604c264dd96ed63c3d30a8ed4` (local only, not pushed).
