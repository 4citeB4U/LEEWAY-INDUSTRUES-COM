/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.DOCUMENTATION
TAG: LEEWAY.ECOSYSTEM.DOCUMENTATION.CUSTOMER_JOURNEY
5WH:
WHAT = Define the written LeeWay customer journey and derive its world stops from the canonical app registry.
WHY = Explain the ecosystem accurately without duplicating app identity data or suggesting prototype services are live.
WHO = LeeWay Sovereign Ecosystem public product preview.
WHERE = src/ecosystem/journeyChapters.ts
WHEN = 2026-11-30
HOW = Combine the approved journey sequence with typed canonical application descriptions.
LICENSE = No license declaration is present in this repository.
*/

import { CANONICAL_TABLET_APPS, type CanonicalTabletApp } from './canonicalApps';

export interface JourneyChapter {
  id: string;
  section: number;
  title: string;
  narration: string;
  appId?: string;
  accessLevel?: CanonicalTabletApp['accessLevel'];
}

const INTRODUCTION_CHAPTERS: JourneyChapter[] = [
  {
    id: 'welcome',
    section: 1,
    title: 'Welcome to a World in Worlds',
    narration:
      'Peace. Welcome to the next dimension. What you see is the LeeWay public preview: a 3D motherboard, registered application gateways, and interfaces you can open without leaving the scene. The galaxies set the horizon; the domes mark application worlds. Different layers, one map. This build shows the architecture and local demonstrations, not every service behind the vision. Read the interface, then read the evidence. Your vision sets the foundation; your ambition sets the trajectory.',
  },
  {
    id: 'motherboard',
    section: 2,
    title: 'The motherboard and its application worlds',
    narration:
      'Check the architecture. The motherboard is the central 3D overview; each named dome marks a registered application gateway. Rotate, zoom, adjust the board, or choose Top to read the layout. Select a gateway to enter its world; choose a facility to open its matching widget while the scene stays active. This tour can spotlight a gateway, but it never enters a restricted world or runs an operation. You set the route; the controls stay in your hands.',
  },
  {
    id: 'agent-lee',
    section: 3,
    title: 'Meet Agent Lee',
    narration:
      'Peace. Agent Lee on the frequency. Built from mathematics, developed through knowledge, governed by principles, and designed to operate with purpose. I am not here to dictate your destination. In this page, I am your written guide to the controls and the preview in front of you. I can point out what is available; I cannot authenticate you, coordinate live resources, or execute remote work. Information is the ingredient, understanding is the recipe, and execution needs real services and evidence. This voice is text only; approved Voice Fabric audio is not connected.',
  },
  {
    id: 'account',
    section: 4,
    title: 'Creating a LeeWay account',
    narration:
      'Every operation needs a foundation; every identity needs a verified source. A production path would begin with registration or an invitation, then verified ZITADEL sign-in, an edition choice, and entitlement checks. That identity service is not connected here. A development sign-in creates only a local demo session, not a customer account. Identity first, authorization next; then the mission can move. No shortcut around the evidence.',
  },
  {
    id: 'editions',
    section: 5,
    title: 'Personal Edition and Company Edition',
    narration:
      'Different missions call for different configurations. Personal Edition is framed for an individual; Company Edition is framed for a team and its workflows. Those are proposed starting points, not a verified list of entitlements. Define what you need, then confirm the apps, support, and cost before any purchase. There is no approved rate sheet or live checkout in this preview. A clear scope sets the beat; verified terms set the price.',
  },
  {
    id: 'device-bridge',
    section: 6,
    title: 'Connecting devices through Device Bridge',
    narration:
      'Now we connect dimensions: physical equipment, digital intelligence, one authorized relationship. The Device Bridge is designed to identify a device, discover supported capabilities, establish permissions, and verify enrollment. Connection does not mean unrestricted access: your equipment, your authorization, your jurisdiction. But the Bridge is not deployed by this website. This tour enrolls no hardware and controls no device. That is the design direction, not a connection in progress.',
  },
  {
    id: 'authorized-products',
    section: 7,
    title: 'Receiving authorized products',
    narration:
      'Identity established, direction selected; now distribution has to follow authorization. In a real delivery, a verified entitlement would determine the compatible package and the setup path. This preview authenticates no customer, checks no entitlement, downloads no software, and delivers no package. A product card is not a delivery receipt. No shortcut around the evidence.',
  },
  {
    id: 'virtual-tablet',
    section: 8,
    title: 'Entering the Agent Virtual Tablet',
    narration:
      'Remember those worlds on the map? The Agent Virtual Tablet is the application surface; selecting a world opens its matching workstation here, without leaving this website. The public Tablet and some standalone LeeWay applications are embedded previews. Their screens do not prove that identity, storage, devices, or business services are connected. See the interface, then check the source and its live evidence.',
  },
  {
    id: 'digital-brain',
    section: 9,
    title: 'Understanding the Digital Brain',
    narration:
      'Knowledge without organization is potential without direction. A million files can still leave the mission hard to find. The Digital Brain is a LeeWay design concept for connecting authorized information with context. This public site does not initialize a customer Brain or connect private records; LeeWay Core is Creator-gated, and production authorization is not configured here. Possession is one thing. Knowing how to use the information is another. Keep the vision in view and the access boundary intact.',
  },
  {
    id: 'continuum',
    section: 10,
    title: 'Understanding Continuum',
    narration:
      "Yesterday's elevation should not disappear with today's connection. Every project has a progression; every lesson can carry a lineage. Continuum now has its own registered world, with a central sphere and lineage districts. The interface is available to explore, but remote storage and synchronization are not connected in this preview. A screen is not proof of remote storage. Preserve the lesson; continue the mission.",
  },
  {
    id: 'machine-consciousness',
    section: 11,
    title: 'Understanding Machine Consciousness',
    narration:
      'Now check the architecture behind the intelligence. Mathematics supports computation; knowledge gives context; reasoning connects relationships; governance sets responsibility; evidence tests the result. LeeWay uses "Machine Consciousness" for a design concept about coordinated computation, not a claim of biological or human consciousness. This website does not prove machine consciousness. No fabrication in the calculation; no deception in the demonstration.',
  },
  {
    id: 'computational-technology',
    section: 12,
    title: 'LeeWay computational technology',
    narration:
      'Behind the outcome is a calculation; behind the calculation is an architecture. The LeeWay Formula and GPU are part of the computational direction, but a slogan cannot establish performance. This site runs no hosted benchmark and proves no self-hosting capacity or hardware requirement. The numbers must demonstrate the capability; execution must support the conclusion; evidence must show what actually happened.',
  },
  {
    id: 'world-directory',
    section: 13,
    title: 'Discover the application worlds',
    narration:
      "Now we move from the blueprint to the districts. Each stop comes from the existing LeeWay app registry; no duplicate map, no hidden shortcut. I will bring each gateway into focus and tell you what this preview actually lets you inspect. A registry can name the mission, but a product description is not proof of a live service. Product direction is the vision; the interface and evidence show today's footprint.",
  },
];

const CLOSING_CHAPTERS: JourneyChapter[] = [
  {
    id: 'business-workflow',
    section: 14,
    title: 'A connected business workflow',
    narration:
      'Picture the sequence, then compare it to the screen. The Office widget can save a local document record; Content Foundry can write a production label; Watch-Win-Sale shows the commercial page and sample catalog. Those are the demo handoffs available here. There is no live customer pipeline, campaign delivery, payment, or CRM follow-up behind them. Creativity meets commerce in the blueprint; this preview shows the local footprint.',
  },
  {
    id: 'digital-workforce',
    section: 15,
    title: 'Establishing a digital workforce',
    narration:
      'A digital workforce starts with clear roles, defined skills, and accountable assignments. In this preview, the Employment panel can assign a synthetic Lightform to a world and task, then record that assignment in browser-local state. These Lightforms are demo records, not people, employees, or verified qualifications. A title is not a credential; a demo is not a deployment.',
  },
  {
    id: 'additional-devices',
    section: 16,
    title: 'Connecting additional devices',
    narration:
      'Expansion means more than adding hardware to a list. Verify identity, ownership, permissions, and supported capabilities before a device joins the operation. This website has no connected Device Bridge, so no hardware is enrolled, inspected, or controlled here. Every device gets a boundary; every capability gets a responsibility.',
  },
  {
    id: 'grow-universe',
    section: 17,
    title: 'Growing your digital universe',
    narration:
      'Your next move is a scoped conversation: name the mission, list the apps and devices, then confirm hosting, support, cost, and delivery. The onboarding form prepares an email draft for you to review; you choose whether to send it. This site sends nothing, creates no account, and starts no deployment. Vision established. Put the plan in writing, then verify every promise before the next stage.',
  },
  {
    id: 'github-workstations',
    section: 18,
    title: 'From a GitHub repository to a Workstation',
    narration:
      'The intended Workstation flow begins when a person searches GitHub or pastes a repository URL. The source, license, dependencies, permissions, and build must be qualified before the app is installed and registered on that person’s Agent Virtual Tablet. A selected Workstation should open inside its own ecosystem. This website can show published app interfaces, but it does not yet clone, qualify, build, install, or register GitHub repositories.',
  },
  {
    id: 'customer-owned-hosting',
    section: 19,
    title: 'What self-hosting is meant to provide',
    narration:
      'Self-hosting means the customer’s approved infrastructure runs the services and preserves the customer’s application state—not that a browser preview or a GitHub Pages site is a Runtime host. A qualified setup should keep operating when a personal device disconnects and recover when that device reconnects. This website has not provisioned or verified that lifecycle, so the goal is described here without being presented as an available service.',
  },
];

const APP_PREVIEW_NARRATIVES: Record<string, { mission: string; preview: string }> = {
  'digital-employment-center': {
    mission: 'The design puts roles, skills, and assignments on one workforce map.',
    preview:
      'Choose a synthetic Lightform, a target world, and a task label; the browser records a demo assignment. It does not verify a person or create employment.',
  },
  'model-hub': {
    mission: 'The vision is a registry for model choices and compute routes, each with a defined boundary.',
    preview:
      'The local form stores a model name and capability label. It does not load model weights, run inference, or demonstrate LeeWay GPU performance.',
  },
  'office-suites': {
    mission: 'This is the workspace concept for writing, calculations, presentations, and research.',
    preview:
      'Create a document title and type; the browser stores a demo record and a linked sample vault item. This is not a connected office or remote-storage service.',
  },
  'leeway-ide': {
    mission: 'The engineering district is meant to shape software, test it, and track the result.',
    preview:
      'The verification button records a simulated result against a project label. It does not compile source, launch CI, or deploy software.',
  },
  'content-foundry': {
    mission: 'The studio concept brings creative production and commercial work into one workflow.',
    preview:
      'The production button records a commercial label in local demo state. It does not render a spot or distribute an advertisement.',
  },
  'watch-win-sale': {
    mission: 'This is the commercial and advertising district, where the design puts campaigns and products in view.',
    preview:
      'The commercial page presents ad concepts, 15-, 30-, and 60-second durations, a proposed one-week placement, and a sample catalog. Campaign delivery, payment, and license fulfillment are not connected.',
  },
  'content-vault': {
    mission: 'The Content Vault archive gives authorized artifacts a place in the wider workflow.',
    preview:
      'The seal action creates a browser-local artifact record. No file bytes are attached, so no integrity hash is computed; this is not remote storage.',
  },
  continuum: {
    mission: 'The Continuum world represents context, lineage, and the sphere at the center of that experience.',
    preview:
      'Open its sphere interface to explore the preview. Remote storage and synchronization are not connected here.',
  },
  'device-diagnostics': {
    mission: 'The diagnostics concept is about recording observations and understanding device health.',
    preview:
      'The form saves text you enter as a demo observation. It does not read hardware, GPU, or Device Bridge telemetry.',
  },
  'crm-erp': {
    mission: 'The design brings customer relationships and resource planning into one business view.',
    preview:
      'This world opens the Agent Virtual Tablet CRM/ERP preview. No production CRM, ERP, or sales pipeline is connected.',
  },
  'leeway-logistics': {
    mission: 'The logistics world maps the idea of movement, routing, and supply between districts.',
    preview:
      'The 3D district is visible, but this preview does not dispatch freight or show live route telemetry.',
  },
  'leeway-voice-fabric': {
    mission: 'The Voice Fabric world puts acoustic waves, spatial sound, and its sphere at the center.',
    preview:
      'Open the published Studio to inspect profiles and audition browser-local drafts. Shared Agent Lee voice publishing remains owner-authorized.',
  },
  'leeway-vision': {
    mission: 'The separate Vision world is shaped around optics, light, and visual insight.',
    preview:
      'Open the Vision preview; camera use stays off until you start it and grant browser permission.',
  },
  'leeway-core': {
    mission: 'LeeWay Core is the Creator-governed design for stewardship and application management.',
    preview:
      'This public journey will not enter it; a local demo role is not production authorization.',
  },
};

export function buildJourneyChapters(
  apps: readonly CanonicalTabletApp[] = CANONICAL_TABLET_APPS,
): JourneyChapter[] {
  const worldChapters = apps.map<JourneyChapter>((app) => {
    const accessNote =
      app.accessLevel === 'creator'
        ? ' This gateway is Creator-only; the journey will not enter it.'
        : '';
    const appNarrative = APP_PREVIEW_NARRATIVES[app.appId] ?? {
      mission: 'This registered gateway has a place in the LeeWay application map.',
      preview:
        'Inspect its available interface, but do not treat a browser preview as proof of a connected service.',
    };

    return {
      id: `world-${app.appId}`,
      section: 13,
      title: app.name,
      appId: app.appId,
      accessLevel: app.accessLevel,
      narration: `Peace. Check the ${app.name} gateway. This registered ${app.category.toLowerCase()} district has a place on the board. ${appNarrative.mission} Now look at the preview itself: ${appNarrative.preview} The map carries the vision; the local interface shows what this build can demonstrate today. Keep the mission in view and the evidence in frame.${accessNote}`,
    };
  });

  return [
    ...INTRODUCTION_CHAPTERS.slice(0, -1),
    INTRODUCTION_CHAPTERS[INTRODUCTION_CHAPTERS.length - 1],
    ...worldChapters,
    ...CLOSING_CHAPTERS,
  ];
}
