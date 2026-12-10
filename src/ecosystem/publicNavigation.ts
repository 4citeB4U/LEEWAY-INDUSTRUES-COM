/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.PUBLIC_EXPERIENCE
TAG: LEEWAY.ECOSYSTEM.PUBLIC_EXPERIENCE.NAVIGATION
5WH:
WHAT = Define accessible public navigation and verified customer-facing product guidance.
WHY = Make the existing 3D preview understandable without presenting missing services as live.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/ecosystem/publicNavigation.ts
WHEN = 2026-12-03
HOW = Provide typed public sections, evidence status, and safe links into existing previews.
LICENSE = No license declaration is present in this repository.
*/

export type PublicGuideAction =
  | 'explore'
  | 'about'
  | 'build'
  | 'onboarding-guide'
  | 'marketplace'
  | 'employment'
  | 'knowledge'
  | 'pricing'
  | 'world-gallery';

export type PublicGuideStatus =
  | 'Preview available'
  | 'Information only'
  | 'Unavailable'
  | 'Approval required';

export interface PublicGuideSection {
  id: string;
  group: 'Explore' | 'Product' | 'Ownership & trust' | 'Help & account';
  label: string;
  title: string;
  status: PublicGuideStatus;
  summary: string;
  facts: string[];
  action?: PublicGuideAction;
  actionLabel?: string;
}

export const PUBLIC_GUIDE_SECTIONS: PublicGuideSection[] = [
  {
    id: 'world-gallery',
    group: 'Explore',
    label: 'World Design Gallery',
    title: 'World design gallery',
    status: 'Preview available',
    summary:
      'Browse the local LeeWay visual references alongside the sixteen registered application worlds.',
    facts: [
      'The artwork is a Creator-review reference library, not evidence that a rendered asset or provider export exists.',
      'Each world keeps a distinct architectural identity while preserving the emerald, gold, graphite and titanium visual language.',
    ],
    action: 'world-gallery',
    actionLabel: 'Open world visual gallery',
  },
  {
    id: 'explore',
    group: 'Explore',
    label: 'Explore LeeWay',
    title: 'Explore the 3D preview',
    status: 'Preview available',
    summary:
      'The existing browser experience presents a Three.js motherboard, registered application worlds, and an interactive visual backdrop.',
    facts: [
      'Drag to orbit, scroll to zoom, and use the controls to choose a camera view.',
      'Worlds and widgets are previews; a visual gateway does not prove a connected department service.',
      'The public preview does not create a customer account.',
    ],
    action: 'explore',
    actionLabel: 'Return to the universe',
  },
  {
    id: 'what-is-leeway',
    group: 'Explore',
    label: 'What Is LeeWay?',
    title: 'What is LeeWay?',
    status: 'Preview available',
    summary:
      'LeeWay is presented here as a connected ecosystem concept, with a 3D map used to introduce its registered applications and their relationships.',
    facts: [
      'The current website demonstrates a browser-local interface, not a deployed customer operating system.',
      'Agent Lee is available here as written guide content; public production voice or remote intelligence is not connected.',
      'The supplied public Living Book is educational material, not proof of operational services.',
    ],
    action: 'about',
    actionLabel: 'Open the public overview',
  },
  {
    id: 'what-comes-included',
    group: 'Product',
    label: 'What Comes Included?',
    title: 'Included capabilities and limits',
    status: 'Information only',
    summary:
      'The site does not contain approved product packaging, a customer foundation entitlement, or a verified list of deliverables.',
    facts: [
      'This build includes the 3D preview, 16 registered application-world demonstrations, and browser-local prototype interfaces.',
      'Device Bridge enrollment, customer identity, permanent entitlements, physical storage, remote execution, and production support are not connected in this website.',
      'Any commercial inclusion list requires Creator approval against actual qualified releases.',
    ],
  },
  {
    id: 'build-your-universe',
    group: 'Product',
    label: 'Build Your Universe',
    title: 'Build your universe',
    status: 'Preview available',
    summary:
      'The Agent Virtual Tablet can demonstrate app and world interfaces; it is not a customer provisioning engine.',
    facts: [
      'Local demo records are stored in this browser and can be changed or cleared.',
      'The site does not establish a separate customer tenant or initialize customer-owned infrastructure.',
      'Creator-only prototype actions are not production customer capabilities.',
    ],
    action: 'build',
    actionLabel: 'Open app and world previews',
  },
  {
    id: 'onboarding',
    group: 'Product',
    label: 'How Onboarding Works',
    title: 'Customer onboarding',
    status: 'Unavailable',
    summary:
      'No connected customer onboarding workflow, authenticated account authority, provisioning service, or resumable customer progress store was found in this website.',
    facts: [
      'The Journey is an educational preview, not account registration, infrastructure setup, installation, or operational acceptance.',
      'Do not enter provider credentials here; no provider-account establishment flow is implemented.',
      'A real onboarding path requires the existing authorized identity, entitlement, Device Bridge, provisioning, and Continuum interfaces.',
    ],
    action: 'onboarding-guide',
    actionLabel: 'Read the educational journey (not setup)',
  },
  {
    id: 'installation-center',
    group: 'Product',
    label: 'Installation Center',
    title: 'Installation Center',
    status: 'Unavailable',
    summary:
      'This website has no qualified customer installer catalog or verified production packages for Windows, Linux, Android, or Apple.',
    facts: [
      'No production package version, signing evidence, integrity receipt, or platform qualification is exposed here.',
      'The Device Bridge is not enrolled or installed by this website.',
      'No download action is offered until approved production artifacts and provenance are connected.',
    ],
  },
  {
    id: 'sovereign-hosting',
    group: 'Product',
    label: 'Sovereign Hosting Department',
    title: 'Sovereign Hosting',
    status: 'Information only',
    summary:
      'Hosting architecture and provider availability are not provisioned or verified by this client-side prototype.',
    facts: [
      'The public preview is not a customer workload host or a physical Continuum store.',
      'No customer-owned infrastructure is provisioned and no paid provider service is activated here.',
      'Actual hosting requirements, ownership, charges, and recovery obligations need approved provider and commercial records.',
    ],
  },
  {
    id: 'workstation-marketplace',
    group: 'Product',
    label: 'Workstation Marketplace',
    title: 'Workstation Marketplace',
    status: 'Preview available',
    summary:
      'The Agent Virtual Tablet contains catalog and marketplace demonstrations; product entitlement, checkout, payment, and delivery are not connected.',
    facts: [
      'Displayed products or campaigns are examples, not current offers or purchase confirmations.',
      'Production builds reject checkout and do not issue licenses or fulfill packages.',
      'No product should be treated as commercially available without an approved entitlement and distribution record.',
    ],
    action: 'marketplace',
    actionLabel: 'View the marketplace demonstration',
  },
  {
    id: 'digital-employment',
    group: 'Product',
    label: 'Digital Employment Center',
    title: 'Digital Employment Center',
    status: 'Preview available',
    summary:
      'Employment has a registered world and synthetic Lightform examples, but no live workforce authority or employee acquisition service is connected.',
    facts: [
      'Lightforms in this site are browser-local demonstration profiles, not verified workers or qualified employees.',
      'No employee purchase, subscription, Runtime admission, or production personnel record is created here.',
      'Role, skills, training, performance, and provenance must not be inferred from preview labels.',
    ],
    action: 'employment',
    actionLabel: 'Explore the Employment world preview',
  },
  {
    id: 'ownership',
    group: 'Ownership & trust',
    label: 'Ownership and Responsibilities',
    title: 'Ownership and responsibilities',
    status: 'Approval required',
    summary:
      'No approved customer license, commercial contract, or legal ownership schedule was supplied with this website.',
    facts: [
      'This codebase does not establish transfer of intellectual-property ownership or grant redistribution rights.',
      'Customer-content ownership and LeeWay technology licensing require approved terms before being presented as binding promises.',
      'The repository has no license declaration for this website.',
    ],
  },
  {
    id: 'security-privacy',
    group: 'Ownership & trust',
    label: 'Security and Privacy',
    title: 'Security and privacy',
    status: 'Information only',
    summary:
      'This is a client-side prototype. Browser-local records are not server-side customer isolation or production authorization.',
    facts: [
      'The site has no configured production identity provider, remote database, or customer tenant boundary.',
      'Do not submit secrets or sensitive customer information through demo controls.',
      'No connected support diagnostic-access or customer-data retention service is implemented here.',
    ],
  },
  {
    id: 'maintenance',
    group: 'Ownership & trust',
    label: 'Maintenance and Updates',
    title: 'Maintenance and updates',
    status: 'Unavailable',
    summary:
      'No customer update channel, release entitlement, compatibility service, or rollback service is connected to this website.',
    facts: [
      'The current Vite build is a website preview, not a product update manager.',
      'No end-of-support schedule or update commitment is published here.',
      'Production claims require release authority, qualified artifacts, and approved terms.',
    ],
  },
  {
    id: 'support',
    group: 'Help & account',
    label: 'Customer Support',
    title: 'Customer Support',
    status: 'Unavailable',
    summary:
      'No customer support case-management service or human-support entitlement is connected to this website.',
    facts: [
      'The contact form in the About experience only prepares a local mail draft; it does not submit a case.',
      'No response-time, uptime, or 24-hour human-support commitment is established here.',
      'Do not include credentials, private files, or sensitive diagnostics in an email draft.',
    ],
  },
  {
    id: 'recovery',
    group: 'Help & account',
    label: 'Recovery Center',
    title: 'Recovery Center',
    status: 'Unavailable',
    summary:
      'Account, product, and customer-data recovery are not connected to Continuum or another customer recovery authority in this site.',
    facts: [
      'Browser-local state is not a backup and may be cleared or lost.',
      'Data recovery requires surviving copies, authorized storage, and recovery credentials.',
      'The preview cannot restore destroyed customer data or recover a production account.',
    ],
  },
  {
    id: 'knowledge',
    group: 'Help & account',
    label: 'Knowledge and Learning Center',
    title: 'Knowledge and learning',
    status: 'Preview available',
    summary:
      'The public Journey and Living Book provide educational explanations of the current preview.',
    facts: [
      'The written guide is not a connected live Agent Lee service.',
      'Educational material distinguishes current browser behavior from future service goals.',
      'No private Creator intelligence or customer-specific knowledge is exposed by this guide.',
    ],
    action: 'knowledge',
    actionLabel: 'Open the public learning journey',
  },
  {
    id: 'pricing',
    group: 'Help & account',
    label: 'Pricing and Licensing',
    title: 'Pricing and licensing',
    status: 'Approval required',
    summary:
      'No approved numeric prices, licensing terms, renewal rules, refund terms, or support entitlements were supplied for this build.',
    facts: [
      'A catalog display is not a valid quote, checkout, subscription, or license.',
      'The Journey pricing panel is explanatory and may prepare a mail draft; it does not send an order.',
      'Withhold purchase promises until approved commercial terms and fulfillment are available.',
    ],
    action: 'pricing',
    actionLabel: 'Open the pricing information preview',
  },
  {
    id: 'sign-in',
    group: 'Help & account',
    label: 'Sign In',
    title: 'Sign in',
    status: 'Unavailable',
    summary:
      'Production customer authentication and server-side authorization are not configured in this website.',
    facts: [
      'Development-only local demo sessions do not create or authenticate a real customer account.',
      'No identity credentials should be entered into this preview.',
      'A production sign-in requires the original approved identity authority and entitlement checks.',
    ],
  },
  {
    id: 'customer-portal',
    group: 'Help & account',
    label: 'Customer Portal',
    title: 'Customer Portal',
    status: 'Unavailable',
    summary:
      'No customer account portal, tenant dashboard, billing view, or customer entitlement API is connected to this website.',
    facts: [
      'The separate LeeWay Portal project is a device-pairing, dialer, and email application, not this ecosystem’s customer portal.',
      'This website cannot display authoritative customer devices, hosting, storage, billing, or recovery status.',
      'No customer ownership or access state is inferred from browser-local flags.',
    ],
  },
];
