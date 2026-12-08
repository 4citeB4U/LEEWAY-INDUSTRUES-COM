/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.REGISTRY
TAG: LEEWAY.ECOSYSTEM.REGISTRY.CANONICAL_APPLICATIONS
5WH:
WHAT = Declare the canonical Master Tablet application inventory and service relationships.
WHY = Keep application worlds traceable to their registered ecosystem entries.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/ecosystem/canonicalApps.ts
WHEN = 2026-11-30
HOW = Export typed application definitions consumed by world reconciliation.
LICENSE = No license declaration is present in this repository.
*/

export type AppCategory =
  | 'Workplace'
  | 'Workforce'
  | 'Office'
  | 'Creation'
  | 'Business'
  | 'Information'
  | 'Devices'
  | 'Communication'
  | 'Downloadable marketplace';

export type AccessLevel = 'public' | 'member' | 'creator';

export interface CanonicalTabletApp {
  appId: string;
  tabletIndex: number;
  name: string;
  designation: string;
  category: AppCategory;
  version: string;
  iconPath: string;
  accessLevel: AccessLevel;
  story: string;
  purpose: string;
  virtualTabletGuide: string[];
  serviceBindings: string[];
  supportedOperations: string[];
  connections: string[];
  repository?: string;
  isMarketplaceWorld?: boolean;
}

/**
 * Canonical Master Tablet application inventory derived directly from the
 * Master Tablet reference (`Discover-LeeWay-Public_70587d15.html` -> `D.apps` & `D.tabletGallery`).
 */
export const CANONICAL_TABLET_APPS: CanonicalTabletApp[] = [
  {
    appId: 'digital-employment-center',
    tabletIndex: 4,
    name: 'Digital Employment Center',
    designation: 'Employment',
    category: 'Workforce',
    version: '2.4.0',
    iconPath: './assets/tablet-icons/digital-employment-center.webp',
    accessLevel: 'member',
    story: 'Establish digital roles, verified qualifications, and cross-world worker assignments.',
    purpose:
      'Coordinates recruitment, synthetic Lightform onboarding, training academies, and authorized operational assignments across the LeeWay Sovereign Ecosystem.',
    virtualTabletGuide: [
      'Open Employment on the Agent Virtual Tablet or enter Recruitment HQ inside the Employment World.',
      'Inspect a Lightform worker’s permanent ID, specialization, and origin world.',
      'Assign or transfer a Lightform to any authorized target world—changes sync immediately to the Tablet.',
    ],
    serviceBindings: ['employment.roster', 'employment.assignments', 'lightform.identity'],
    supportedOperations: ['assign-worker', 'certify-skill', 'inspect-roster'],
    connections: ['model-hub', 'leeway-ide', 'content-foundry', 'crm-erp'],
  },
  {
    appId: 'model-hub',
    tabletIndex: 43,
    name: 'Model Hub',
    designation: 'Model Hub',
    category: 'Devices',
    version: '3.1.0',
    iconPath: './assets/tablet-icons/model-hub.webp',
    accessLevel: 'member',
    story: 'Manage eligible model capabilities, weights, and computational intelligence routes.',
    purpose:
      'Registers, benchmarks, and serves authorized intelligence models backed exclusively by LeeWay GPU execution.',
    virtualTabletGuide: [
      'Select Model Hub on the Agent Virtual Tablet or visit the Neural Tensor Spire in Model Hub World.',
      'Register a model capability or inspect active inference nodes.',
      'Registered models appear simultaneously in the Agent Virtual Tablet and the Model Hub 3D Labs.',
    ],
    serviceBindings: ['modelhub.registry', 'leeway.gpu', 'diagnostics.telemetry'],
    supportedOperations: ['register-model', 'benchmark-node', 'toggle-model-state'],
    connections: ['leeway-ide', 'digital-employment-center', 'device-diagnostics'],
  },
  {
    appId: 'office-suites',
    tabletIndex: 11,
    name: 'Office Suites',
    designation: 'Office Suites',
    category: 'Office',
    version: '2.8.2',
    iconPath: './assets/tablet-icons/office-suites.webp',
    accessLevel: 'public',
    story: 'Create and manage manuscripts, spreadsheets, presentations, and PDF research workspaces.',
    purpose:
      'Unified productivity suite (Writer, Calc, Impress, Draw, PDF Workspace, Research Notebook, Base) with browser-local document demonstrations; no remote Vault storage is connected.',
    virtualTabletGuide: [
      'Launch Office Suites on the Agent Virtual Tablet or walk inside the Document Atrium in Office Suite World.',
      'Author a manuscript, budget sheet, or technical brief directly from either interface.',
      'The preview creates browser-local demo records; it does not upload documents to Content Vault.',
    ],
    serviceBindings: ['office.documents', 'vault.storage', 'continuum.experiences'],
    supportedOperations: ['create-document', 'archive-to-vault', 'publish-brief'],
    connections: ['content-vault', 'content-foundry', 'crm-erp'],
  },
  {
    appId: 'leeway-ide',
    tabletIndex: 22,
    name: 'LeeWay IDE',
    designation: 'IDE',
    category: 'Creation',
    version: '4.0.1',
    iconPath: './assets/tablet-icons/leeway-ide.webp',
    accessLevel: 'member',
    story: 'Develop software, web applications, and sovereign ecosystem modules.',
    purpose:
      'Combines LeeCode, Terminal Gateway, and live Preview testing labs backed by LeeWay GPU and multi-CPU compilation.',
    virtualTabletGuide: [
      'Use LeeWay IDE on the Tablet or step inside the Compiler Citadel in IDE World.',
      'Queue a build verification or test suite run inside the Engineering District.',
      'All build statuses and test telemetry flow bidirectionally between IDE World and Tablet.',
    ],
    serviceBindings: ['ide.projects', 'ide.builds', 'modelhub.registry'],
    supportedOperations: ['run-build', 'execute-tests', 'deploy-preview'],
    connections: ['model-hub', 'digital-employment-center', 'content-vault'],
  },
  {
    appId: 'content-foundry',
    tabletIndex: 26,
    name: 'Content Foundry',
    designation: 'Content Foundry',
    category: 'Creation',
    version: '2.6.0',
    iconPath: './assets/tablet-icons/content-foundry.webp',
    accessLevel: 'member',
    story: 'Produce multimedia artifacts, commercials, and visual studio releases.',
    purpose:
      'Coordinates Creative Studio, Commercials, and Motion-Glyph-LAB asset pipelines for distribution through Watch-Win-Sale.',
    virtualTabletGuide: [
      'Open Content Foundry on the Tablet or tour the Soundstage Studios in Foundry World.',
      'Trigger a media production job or review rendered assets from Office briefs.',
      'Completed commercial artifacts flow directly into Watch-Win-Sale Marketplace.',
    ],
    serviceBindings: ['foundry.productions', 'vault.storage', 'marketplace.catalog'],
    supportedOperations: ['render-media', 'publish-commercial', 'export-glyph'],
    connections: ['watch-win-sale', 'office-suites', 'content-vault'],
  },
  {
    appId: 'watch-win-sale',
    tabletIndex: 63,
    name: 'Watch-Win-Sale',
    designation: 'Watch-Win-Sale Marketplace',
    category: 'Downloadable marketplace',
    version: '3.2.0',
    iconPath: './assets/tablet-icons/small.webp',
    accessLevel: 'public',
    isMarketplaceWorld: true,
    story: 'Let the work meet the world through commercials, advertisements, official promotions, and LeeWay product sales.',
    purpose:
      'Official commercial and advertising marketplace (WATCH discovery, WIN authorized rewards, SALE storefront checkout) showcasing branded campaigns and selling downloadable LeeWay apps, licenses, and hardware editions.',
    virtualTabletGuide: [
      'Enter the Watch-Win-Sale Marketplace World or open Marketplace on the Agent Virtual Tablet.',
      'Walk up to any 3D Product Showroom Pavilion to inspect LeeWay Global Family Connect, Direct Connect Portal, Motion-Glyph-LAB, or Pro Suites.',
      'Add products to your Sovereign Cart and complete checkout directly inside the world or Tablet.',
    ],
    serviceBindings: ['marketplace.catalog', 'marketplace.orders', 'crm.sales'],
    supportedOperations: ['browse-products', 'add-to-cart', 'complete-purchase'],
    connections: ['content-foundry', 'crm-erp', 'leeway-logistics'],
    repository: 'https://github.com/larrylee2912-ux/Watch-Win-Sale',
  },
  {
    appId: 'content-vault',
    tabletIndex: 35,
    name: 'Content Vault',
    designation: 'Content Vault',
    category: 'Information',
    version: '2.9.0',
    iconPath: './assets/tablet-icons/content-vault.webp',
    accessLevel: 'member',
    story: 'Explore a metadata-only, browser-local Content Vault preview.',
    purpose:
      'Visual archive prototype associated with Continuum; this website does not connect to encrypted physical storage or remote preservation.',
    virtualTabletGuide: [
      'Open Content Vault on the Tablet or explore the Archive Monoliths in Vault World.',
      'Inspect browser-local artifact metadata; file integrity hashes are not computed without file bytes.',
      'Demo records use this browser profile and are not a Continuum-backed archive.',
    ],
    serviceBindings: [],
    supportedOperations: ['create-local-demo-record'],
    connections: ['office-suites', 'content-foundry', 'leeway-ide'],
  },
  {
    appId: 'continuum',
    tabletIndex: 36,
    name: 'LeeWay Continuum',
    designation: 'Continuum',
    category: 'Information',
    version: '2.9.0',
    iconPath: './assets/tablet-icons/continuum.webp',
    accessLevel: 'member',
    story: 'Carry authorized artifacts, context, and lineage forward across the work.',
    purpose:
      'A continuity experience for connecting approved work and its provenance over time, paired with Content Vault storage.',
    virtualTabletGuide: [
      'Open Continuum on the Agent Virtual Tablet or enter the Continuum Sphere World.',
      'Explore the sphere and its lineage controls in the Continuum interface.',
      'This website preview does not claim that remote storage or synchronization is connected.',
    ],
    serviceBindings: ['continuum.experiences', 'vault.storage'],
    supportedOperations: ['preserve-context', 'inspect-lineage'],
    connections: ['content-vault', 'office-suites', 'leeway-ide'],
  },
  {
    appId: 'device-diagnostics',
    tabletIndex: 41,
    name: 'Device Diagnostics',
    designation: 'Diagnostics',
    category: 'Devices',
    version: '3.0.4',
    iconPath: './assets/tablet-icons/device-diagnostics.webp',
    accessLevel: 'member',
    story: 'Inspect live hardware telemetry, LeeWay GPU loads, and device health.',
    purpose:
      'Monitors LeeWay GPU execution authority, multi-CPU cores, VRAM leases, thermal profiles, and connected Device Bridge nodes.',
    virtualTabletGuide: [
      'Open Diagnostics on the Agent Virtual Tablet or inspect the LeeWay GPU Reactor in Diagnostics World.',
      'Report a real hardware/device observation or run a thermal & memory probe.',
      'Every diagnostic event is synchronized simultaneously in both the Tablet and Diagnostics World.',
    ],
    serviceBindings: ['diagnostics.telemetry', 'leeway.gpu', 'device.bridge'],
    supportedOperations: ['log-diagnostic', 'run-gpu-probe', 'resolve-alert'],
    connections: ['model-hub', 'leeway-core', 'leeway-ide'],
  },
  {
    appId: 'crm-erp',
    tabletIndex: 64,
    name: 'CRM & ERP',
    designation: 'CRM & ERP',
    category: 'Workplace',
    version: '2.5.0',
    iconPath: './assets/tablet-icons/crm-erp.webp',
    accessLevel: 'member',
    story: 'Relationships on one side, enterprise resources on the other.',
    purpose:
      'Combined customer relationship and enterprise resource operations connected directly to Marketplace orders and Logistics dispatches.',
    virtualTabletGuide: [
      'Open CRM & ERP on the Tablet or enter the Commerce Exchange Hall in CRM & ERP World.',
      'Track incoming Marketplace orders, customer accounts, and supply allocations.',
      'Orders placed in Watch-Win-Sale World immediately register inside CRM & ERP.',
    ],
    serviceBindings: ['crm.sales', 'erp.resources', 'marketplace.orders'],
    supportedOperations: ['inspect-orders', 'allocate-resource', 'record-followup'],
    connections: ['watch-win-sale', 'leeway-logistics', 'office-suites'],
  },
  {
    appId: 'leeway-logistics',
    tabletIndex: 33,
    name: 'LeeWay Logistics',
    designation: 'Logistics',
    category: 'Business',
    version: '2.3.1',
    iconPath: './assets/tablet-icons/leeway-logistics.webp',
    accessLevel: 'member',
    story: 'Coordinate autonomous freight corridors and geographic delivery routing.',
    purpose:
      'Manages fleet freighters, LeeWay Maps routing corridors, and inter-world supply transport between districts.',
    virtualTabletGuide: [
      'Open Logistics on the Tablet or visit the Freight Dispatch Terminal in Logistics World.',
      'Dispatch a supply convoy between ecosystem hubs and monitor route telemetry.',
      'Transport lines visible across the Motherboard represent live Logistics routes.',
    ],
    serviceBindings: ['logistics.dispatch', 'maps.routing', 'erp.resources'],
    supportedOperations: ['dispatch-convoy', 'inspect-routes', 'confirm-delivery'],
    connections: ['crm-erp', 'watch-win-sale', 'content-vault'],
  },
  {
    appId: 'leeway-voice-fabric',
    tabletIndex: 51,
    name: 'LeeWay Voice Fabric',
    designation: 'Voice Fabric',
    category: 'Communication',
    version: '2.7.0',
    iconPath: './assets/tablet-icons/leeway-voice.webp',
    accessLevel: 'public',
    story: 'Shape and preview LeeWay voice experiences, spatial audio, and Agent Lee narration.',
    purpose:
      'Provides a dedicated environment for Voice Fabric profiles, acoustic controls, and voice-preview workflows.',
    virtualTabletGuide: [
      'Launch Voice Fabric on the Agent Virtual Tablet or enter the Acoustic Sphere World.',
      'Open the Voice Fabric Studio to inspect profiles and audition browser-local previews.',
      'Shared Agent Lee voice publishing remains owner-authorized and is not changed by this preview.',
    ],
    serviceBindings: ['voice.fabric', 'audio.spatial'],
    supportedOperations: ['audition-voice', 'test-voice-relay'],
    connections: ['leeway-vision', 'model-hub', 'leeway-core'],
  },
  {
    appId: 'leeway-vision',
    tabletIndex: 52,
    name: 'Agent Lee Vision',
    designation: 'Vision',
    category: 'Communication',
    version: '2.7.0',
    iconPath: './assets/tablet-icons/leeway-vision.webp',
    accessLevel: 'public',
    story: 'Explore LeeWay optical input, light, and visual insight in a dedicated world.',
    purpose:
      'Provides a separate Vision environment for camera-preview and visual-interpretation interfaces.',
    virtualTabletGuide: [
      'Launch Vision on the Agent Virtual Tablet or enter the Lightfield Observatory World.',
      'Open the Vision preview and start the camera only when you choose to grant browser permission.',
      'This website preview does not update the Creator Tablet or claim a live scan is running.',
    ],
    serviceBindings: ['vision.pipeline'],
    supportedOperations: ['run-vision-scan', 'inspect-lightfield'],
    connections: ['leeway-voice-fabric', 'model-hub', 'device-diagnostics'],
  },
  {
    appId: 'agent-roster',
    tabletIndex: 65,
    name: 'Agent Roster',
    designation: 'Agent Roster',
    category: 'Workforce',
    version: '0.1.0-preview',
    iconPath: './assets/tablet-icons/agent-roster.webp',
    accessLevel: 'public',
    story: 'Explore a public demonstration of the synthetic Lightform identity registry.',
    purpose:
      'A distinct, read-only roster preview. Entries are illustrative and are not live worker identities or assignments.',
    virtualTabletGuide: [
      'Enter the Agent Roster World to explore its constellation registry landmark.',
      'The public preview contains no active workforce records or assignment controls.',
      'Live identity and assignment services are not connected in this website.',
    ],
    serviceBindings: [],
    supportedOperations: [],
    connections: ['digital-employment-center'],
  },
  {
    appId: 'agent-skills',
    tabletIndex: 66,
    name: 'Agent Skills',
    designation: 'Agent Skills',
    category: 'Workforce',
    version: '0.1.0-preview',
    iconPath: './assets/tablet-icons/agent-skills.webp',
    accessLevel: 'public',
    story: 'Explore a public demonstration of synthetic-agent learning and simulation facilities.',
    purpose:
      'A distinct, read-only skills preview. Training outcomes and qualifications are illustrative, not active certifications.',
    virtualTabletGuide: [
      'Enter Agent Skills World to explore its academy and simulation grounds.',
      'The public preview does not issue qualifications or change worker records.',
      'Live training and certification services are not connected in this website.',
    ],
    serviceBindings: [],
    supportedOperations: [],
    connections: ['digital-employment-center'],
  },
  {
    appId: 'leeway-core',
    tabletIndex: 0,
    name: 'LeeWay Core',
    designation: 'LeeWay Core HQ',
    category: 'Workplace',
    version: '5.0.0',
    iconPath: './assets/tablet-icons/digital-brain.webp',
    accessLevel: 'creator',
    story: 'Creator-authorized sovereign enterprise headquarters, Digital Brain, and Runtime control.',
    purpose:
      'Exclusive Creator command center governing Digital Brain context, Continuum preservation, application provisioning, and ecosystem security.',
    virtualTabletGuide: [
      'Sign in with an authorized Creator session to unlock LeeWay Core HQ.',
      'Inside Core World, step into the Sovereign Sanctuary to provision new applications, upgrade world versions, or audit identity continuity.',
      'Non-Creator sessions are strictly blocked from entering or mutating Creator Core records.',
    ],
    serviceBindings: ['core.governance', 'digital.brain', 'registry.provisioning'],
    supportedOperations: ['provision-app', 'upgrade-app', 'audit-continuity'],
    connections: ['device-diagnostics', 'digital-employment-center', 'model-hub'],
  },
];
