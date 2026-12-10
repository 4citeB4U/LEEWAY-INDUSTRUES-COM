<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.DOCUMENTATION
TAG: LEEWAY.ECOSYSTEM.DOCUMENTATION.PROJECT_GUIDE
5WH:
WHAT = Document the LeeWay Sovereign Ecosystem application's purpose, operation, and current limits.
WHY = Give users and maintainers an accurate guide to the working application and its prototype status.
WHO = LeeWay Sovereign Ecosystem project under Creator authority.
WHERE = README.md
WHEN = 2026-11-30
HOW = Describe the repository and observed implementation without claiming unavailable integrations or approvals.
LICENSE = No license declaration is present in this repository.
-->

<div align="center">
  <img src="public/assets/leeway-watch-win-sale-creator.webp" alt="LeeWay Creator Emblem" width="220" />
  <h1>LeeWay World Studio</h1>
  <p><strong>The Website 2 interactive 3D world-building experience.</strong></p>
</div>

> The default `/` route now serves LeeWay World Studio. GitHub Pages deploys the static build to the custom domain as well as the repository Pages URL. This remains a browser-side prototype; it does not imply production backend services.

## Previous ecosystem experience (documentation only)

LeeWay Sovereign Ecosystem is a React and Three.js experience that presents a central 3D motherboard and a collection of navigable application worlds through a Master Tablet interface. Users can explore the visual ecosystem, inspect application facilities, and use prototype workflows for ecosystem records, products, and advertising.

The experience is intended to make a broad suite of LeeWay services easier to understand as one connected environment. Its value today is visual discovery and interactive prototyping; it is **not** a production marketplace, advertising network, or hosted business service.

## Previous ecosystem imagery

The motherboard artwork below is bundled with the app and is also available in its optional reference-image panel.

<p align="center">
  <img src="public/assets/aistudio/image_6deeb86f.png" alt="Motherboard circuit-board artwork used in the application reference panel" width="800" />
</p>

The Master Tablet uses the following application artwork:

| Home | Model Hub | Content Vault |
|---|---|---|
| ![Home application icon](public/assets/tablet-icons/home.webp) | ![Model Hub application icon](public/assets/tablet-icons/model-hub.webp) | ![Content Vault application icon](public/assets/tablet-icons/content-vault.webp) |

## Previously documented ecosystem capabilities

- **3D Motherboard overview:** the default hero view frames the central ecosystem board with three nearby galaxies; orbiting and zooming reveal the remaining shell. The board has application domes, gateways, readable outward-facing world banners, and scene controls. Large moving markers are directory folders; small markers are PDF and image files. They follow the existing roads and are visual scene markers, not connected filesystem objects.
- **Cosmic backdrop:** the motherboard view starts orbiting counterclockwise. Eight supplied galaxy images sit at evenly distributed points on an invisible spherical shell and spin counterclockwise at different rates and orientations. The sun and moon orbit closer to the board, slow comets travel on an intermediate shell, and four dense star clusters plus thousands of distant stars and individually twinkling stars fill the space between. The world camera widens its view so the celestial bodies can appear in the sky during exploration.
- **Independent application worlds:** the 16 canonical apps each have a gateway and city-map world with a distinct visual theme, themed facility silhouettes, elevated cloud bands, and a clickable 3D centerpiece. Agent Roster's constellation registry and Agent Skills' simulation academy are read-only visual previews, not live worker identities, training, or certifications. Voice Fabric has an acoustic sphere and tuning dials; Vision has an optical lens and lightfield rays; Continuum has its own lineage sphere; Model Hub, LeeWay GPU Diagnostics, and the other apps have distinct representative landmarks. Large folders and small PDF/image markers continue along the roads inside each world.
- **World navigation:** drag to orbit 360 degrees, scroll to zoom, and use WASD or the arrow keys to walk the map. Shift runs; F toggles flight, with Space/C controlling height while flying.
- **Accessible public guide:** use **Explore LeeWay** for a conventional, keyboard-operable list of the requested product and customer-help destinations without navigating the 3D scene. The guide links to existing public previews and labels unavailable onboarding, production sign-in, installation, customer portal, support, and recovery integrations explicitly. Ownership, licensing, pricing, and support commitments remain subject to approved terms; the guide does not create accounts, cases, orders, entitlements, or provisioning.
- **Master Tablet:** browse the separate app entries and prototype ecosystem panels, including Office, Content Vault, Continuum, Model Hub, products, and Watch-Win-Sale.
- **The LeeWay Journey — A World in Worlds:** first-time visitors without a session enter a public, no-sign-in preview with a written 17-part customer story and one additional stop for each application in the canonical registry. Agent Lee's original voice uses conscious hip-hop storytelling, purposeful cadence, and technical wordplay without imitating an individual artist or sacrificing clarity. Each application stop separates its registry mission from the browser-local interface actually demonstrated, and the synthetic Lightforms have distinct preview introductions. The tour highlights gateways without entering worlds or running operations; manual scene controls interrupt it immediately.
- **Accessible product onboarding:** pause, resume, restart, manually navigate chapters, adjust reading pace and text size, or open the complete transcript. Reduced-motion preferences disable guided camera travel. From a local HTTP loopback preview, visitors can hear the current chapter and open the local Agent Tablet for spoken Q&A; narration uses its selected LeeWay Voice Fabric binding, and microphone transcription stays on the local LeeWay path. Browser speech-recognition fallback is disabled.
- **Pricing and next steps:** the journey explains Personal and Company editions and prepares a human-reviewed onboarding/quote request. No numeric service pricing was supplied for this build. The form only creates a `mailto:` draft after the visitor chooses to open it; the site does not send, save, charge, provision, or download anything.
- **Proposed onboarding sequence:** agree scope and terms; use a future verified identity and entitlement flow; receive authorized product delivery; install and permission Device Bridge; establish a device identity and verify connectivity; then activate only services included in the agreed scope. ZITADEL and Device Bridge are not connected in this website.
- **Display panel and in-world widgets:** open the About experience, Agent Virtual Tablet, Continuum, Voice Fabric, or Vision over the 3D scene. Widget windows can be moved, resized, minimized, maximized, restored, and closed without leaving the world; failed embedded loads show an explicit status and a direct-open link instead of a blank frame. Voice and Vision have separate worlds and launch their matching previews. Voice auditions stay in the published Studio's browser-local draft; publishing a shared Agent Lee voice requires a separate authorized owner session. Vision camera use starts only after the visitor chooses it and grants browser permission. These previews do not update the Creator Tablet. Facility buttons open their matching application UI while the 3D world stays visible; Watch-Win-Sale opens its full commercial HTML page. Development uses the Agent Virtual Tablet on port 3217 with the current loopback hostname; production points to its published site.
- **Watch-Win-Sale advertising concept:** view commercial options for 15-, 30-, and 60-second spots, proposed one-week placements, and the campaign submission preview. The submitted material is currently stored only in the browser's local IndexedDB; it is not uploaded, published, or charged.
- **Local ecosystem state:** the browser prototype supports member/Creator roles, application records, synthetic Lightforms, and other demonstration data.
- **Content Vault boundary:** Vault actions create browser-local metadata records only. They do not read or preserve file bytes, calculate integrity hashes, create immutable backups, or connect to a physical Continuum filesystem.

## Run locally

### Requirements

- Node.js and npm versions supported by the installed Vite release.
- A modern browser with WebGL support for the 3D scene.

### Install

From the repository root:

```powershell
npm install --legacy-peer-deps
```

The legacy peer-dependency option may be needed with this project's current Vite/esbuild dependency tree.

### Start the development server

```powershell
npm run dev -- --port 3002 --host 127.0.0.1
```

Open the local URL printed by Vite. Choose another available port if `3002` is already in use.

### Build, preview, and check

```powershell
npm run lint
npx tsx --test tests/ecosystem.test.ts
npm run build
npm run preview -- --port 4173 --host 127.0.0.1
```

`npm run lint` runs the TypeScript no-emit check. The ecosystem test command runs the Node test suite. The preview server serves the production build after `npm run build`.

## Technical outline

- **UI:** React 19, TypeScript, Tailwind CSS, and Lucide icons.
- **3D:** Three.js, including the motherboard, independent worlds, scene entities, camera controls, and cosmic backdrop.
- **Application data:** typed canonical application definitions and an in-browser sovereign store.
- **Persistence:** ecosystem state is stored in this browser's `localStorage`; Watch-Win-Sale submission previews use browser-local IndexedDB.
- **Build and development:** Vite.

## Prototype status, security, and integrations

This repository currently contains a **client-side prototype**. Treat all local data and access decisions as demo behavior:

- Sign-in and Creator shortcuts are available only in the Vite development build and create local demo sessions. Production builds reject local sign-in, discard any locally stored demo session, and deny Creator-only actions. These client-side guards are not server-validated authentication or authorization and must not be used to protect real accounts, services, or data; no ZITADEL integration is configured.
- Browser `localStorage` and IndexedDB are not a shared or managed service. Data remains local to the browser profile and can be changed or removed by the user.
- Watch-Win-Sale campaign intake is a local preview only. There is no active upload, campaign publishing, ad-delivery, subscription, or payment backend. Development checkout records are explicitly local demo records; production checkout is rejected and no payment or license delivery occurs.
- A GitHub Pages deployment pipeline is configured. No production API, remote database, or hosted identity provider is configured in this repository.
- **Agent Lee local preview:** the Journey can open the existing Machine Consciousness UI on `127.0.0.1:8890`; the UI owns its runtime response and Voice Fabric routes. This owner-local iframe is not a public customer service and does not provide production identity, authorization, remote access, or privileged website operations. Public/HTTPS visitors see the connection as unavailable rather than being routed to an external AI or voice provider. Physical speaker audibility has not been independently verified.
- Formula and device-bridge runtime integrations are not active application services in this build.
- The proposed self-hosting / remote-hosting model and the goal of avoiding customer-owned GPU hardware have not been verified or provisioned by this application. Hosting, capacity, and support must be confirmed for any actual offer.
- No environment variable or API key is required to run the current application. Do not add real credentials to client-side code.

The one-week campaign duration and the advertised spot lengths are product-preview terms, not guarantees of a live service or placement. Agent Lee narration and conversation are available only when this preview runs in the Creator's local HTTP loopback browser; this does not establish a remote or production Agent Lee service.

## Governance and licensing

Source files include LeeWay 5WH headers describing their purpose, scope, location, and applicable licensing status. This project makes no claim of external standards certification, production approval, or legal authorization. **No `LICENSE` file or license declaration is present**, so permissions for reuse or distribution have not been established here; obtain direction from the project owner before redistributing.
# LEEWAY-INDUSTRUES-COM
