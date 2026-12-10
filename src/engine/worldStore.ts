import {
  CatalogAssetSpec,
  DEFAULT_MATERIAL_OVERRIDE,
  PlacedObjectRecord,
  WorldEnvironmentPreset,
  WorldRecord,
} from './types';

const WORLDS_STORAGE_KEY = 'leeway_studio_worlds_v6';
const CUSTOM_CATALOG_STORAGE_KEY = 'leeway_studio_custom_catalog_v1';
const RECENT_ASSETS_STORAGE_KEY = 'leeway_studio_recent_assets_v1';

export interface SovereignPortalSpec {
  id: string;
  name: string;
  subtitle: string;
  department: string;
  headAgent: string;
  environment: WorldEnvironmentPreset;
  variantId: string;
  accentColor: string;
  badgeText: string;
  angleDeg: number; // Clockwise angle around the motherboard ring (0 = North / 12 o'clock)
  radius: number;
  referenceImage: string;
  secondaryReferenceImage?: string;
  educationalMission: string;
  productInfo: string;
}

export const SOVEREIGN_WORLD_RING: SovereignPortalSpec[] = [
  {
    id: 'content-foundry-world',
    name: 'Content Foundry World',
    subtitle: 'Emerald Media Campus, Generative Kilns & Production Pipelines',
    department: 'Content Production & Media Engineering',
    headAgent: 'Agent Lee — Foundry Director',
    environment: 'motherboard_cosmos',
    variantId: 'amber',
    accentColor: '#f59e0b',
    badgeText: 'ENTER WORLD',
    angleDeg: 248,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_Content_Foundry_Campus-5_113785aa.png',
    secondaryReferenceImage: './assets/aistudio/Emerald_Content_Foundry_Cityscape-17_3be7aa30.png',
    educationalMission:
      'Teaches structured multimedia authoring—combining editorial architecture, spatial asset pipelines, and real-time audio/video packaging.',
    productInfo:
      'Flagship LeeWay publishing suite for brand cinema, interactive worlds, and verifiable media carrier exports.',
  },
  {
    id: 'agent-skills-world',
    name: 'Agent Skills World',
    subtitle: 'Autonomous Capability Forge, Tooling Registry & Training Campus',
    department: 'Skill Architecture & Agent Training',
    headAgent: 'Agent Lee — Skills Architect',
    environment: 'motherboard_cosmos',
    variantId: 'gold',
    accentColor: '#eab308',
    badgeText: 'ENTER WORLD',
    angleDeg: 270,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_AI_Data_Campus_at_Dusk-6_484d0224.png',
    educationalMission:
      'Explores modular agent skills, tool-use discipline, and deterministic verification loops for reliable autonomous systems.',
    productInfo:
      'Reusable Skill Registry that packages validated workflows, prompt contracts, and runtime permissions across LeeWay agents.',
  },
  {
    id: 'employment-world',
    name: 'Employment World',
    subtitle: 'Emerald Recruitment Hub, Executive Workspaces & Creator Villas',
    department: 'Talent, Workspaces & Career Architecture',
    headAgent: 'Agent Lee — Career Director',
    environment: 'employment_campus',
    variantId: 'emerald',
    accentColor: '#10b981',
    badgeText: 'ENTER WORLD',
    angleDeg: 314,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_Recruitment_Hub_of_Tomorrow-9_95a022dc.png',
    secondaryReferenceImage: './assets/aistudio/image_87d46595.png',
    educationalMission:
      'Guides builders and job seekers through modern AI-assisted career preparation, live portfolio studios, and executive onboarding.',
    productInfo:
      'Interactive LeeWay recruitment campus linking verified talent profiles, interview suites, and Creator residency showcases.',
  },
  {
    id: 'logistics-world',
    name: 'Logistics World',
    subtitle: 'Digital Carrier Transit Hub, Freight Corridors & Packet Routing',
    department: 'Digital Transportation & Packet Logistics',
    headAgent: 'Agent Lee — Transit Commander',
    environment: 'motherboard_cosmos',
    variantId: 'cyan',
    accentColor: '#06b6d4',
    badgeText: 'ENTER WORLD',
    angleDeg: 292,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_AI_Data_Campus_at_Dusk-16_484d0224.png',
    educationalMission:
      'Demonstrates how files, folders, media streams, and applications move across sovereign networks as visible, auditable Data Carriers.',
    productInfo:
      'Digital Transportation Engine with dedicated carriers for PDF, Archive, Audio, Video, Image, App, Folder, and Generic payloads.',
  },
  {
    id: 'model-hub-world',
    name: 'Model Hub World',
    subtitle: 'Futuristic AI Hub Sanctuary, Mechanical LLMs & Neural Cores',
    department: 'AI Model Orchestration & Compute',
    headAgent: 'Agent Lee — Inference Chief',
    environment: 'celestial_void',
    variantId: 'sky',
    accentColor: '#38bdf8',
    badgeText: 'ENTER WORLD',
    angleDeg: 338,
    radius: 25.2,
    referenceImage: './assets/aistudio/Futuristic_AI_Hub_Sanctuary-2_a2a63fd6.png',
    educationalMission:
      'Demystifies foundation models by visualizing weights, tensor memory banks, cooling spires, and real-time multimodal inference cores.',
    productInfo:
      'Sovereign Model Router orchestrating specialized vision, language, audio, and 3D reconstruction engines under one unified governance layer.',
  },
  {
    id: 'office-suites-world',
    name: 'Office Suites World',
    subtitle: 'Emerald Gold Corporate Utopia, Glass Atriums & Executive Lofts',
    department: 'Executive Operations & Client Suites',
    headAgent: 'Agent Lee — Suites Concierge',
    environment: 'employment_campus',
    variantId: 'amber',
    accentColor: '#f59e0b',
    badgeText: 'ENTER WORLD',
    angleDeg: 38,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    secondaryReferenceImage: './assets/aistudio/image_5aa36cf6.png',
    educationalMission:
      'Showcases collaborative executive architecture where Digital Light Beings and human leaders co-design strategy inside walk-in glass suites.',
    productInfo:
      'Enterable 3D boardrooms, ergonomic workstations, and waterfall courtyard plazas tailored for sovereign enterprise teams.',
  },
  {
    id: 'leeway-core-hq-world',
    name: 'LeeWay Core HQ World',
    subtitle: 'Creator Sovereign Sanctuary, Governance Spire & Command Deck',
    department: 'LeeWay Industries Executive Command',
    headAgent: 'Leonard Lee — Creator Authority',
    environment: 'celestial_void',
    variantId: 'gold',
    accentColor: '#fbbf24',
    badgeText: 'CREATOR ONLY',
    angleDeg: 16,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    secondaryReferenceImage: './assets/aistudio/image_6af13174.png',
    educationalMission:
      'Represents executive sovereignty and ethical stewardship—where ecosystem standards, design constitutions, and architecture are approved.',
    productInfo:
      'Creator Command Sanctuary housing the central Sovereign Core, Luxury Creator Residence, and ecosystem-wide revision authority.',
  },
  {
    id: 'ide-world',
    name: 'IDE World',
    subtitle: 'Neon Engineering Metropolis, Holographic Code Decks & Build Labs',
    department: 'Software Engineering & Live Runtime',
    headAgent: 'Agent Lee — Lead Systems Engineer',
    environment: 'motherboard_cosmos',
    variantId: 'emerald',
    accentColor: '#10b981',
    badgeText: 'ENTER WORLD',
    angleDeg: 60,
    radius: 25.2,
    referenceImage: './assets/aistudio/LeeWay_IDE_Neon_Engineering_Metropolis-4_3201da1a.png',
    secondaryReferenceImage: './assets/aistudio/Neon_IDE_Metropolis__Holographic_Engineering_Hub-15_188e3116.png',
    educationalMission:
      'Walks engineers through full-stack architecture: live code editing, GitHub integration, automated testing facilities, and debugging chambers.',
    productInfo:
      'LeeWay Integrated Development Environment—an immersive emerald-gold engineering city uniting AI assistants, CI/CD, and spatial previews.',
  },
  {
    id: 'watch-win-sale-world',
    name: 'Watch-Win-Sale World',
    subtitle: 'Entertainment, Merchants, Advertising, Shopping, Promotional Rewards & Commerce',
    department: 'Sovereign Commerce, Media & Promotional Rewards',
    headAgent: 'Agent Lee — Marketplace Director',
    environment: 'employment_campus',
    variantId: 'gold',
    accentColor: '#f59e0b',
    badgeText: 'ENTER WORLD',
    angleDeg: 82,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    secondaryReferenceImage: './assets/aistudio/image_c9f35888.png',
    educationalMission:
      'Discover entertainment, merchants, advertising, shopping, promotional rewards, and transparent commercial opportunities inside one connected marketplace.',
    productInfo:
      'Watch-Win-Sale World unites creator storefronts, promotional rewards, live interactive showcases, and verified digital commerce.',
  },
  {
    id: 'vision-world',
    name: 'Vision World',
    subtitle: 'Optical Reconstruction Observatory, Image-to-3D & Spatial Scanning',
    department: 'Computer Vision & Spatial Perception',
    headAgent: 'Agent Lee — Optical Specialist',
    environment: 'celestial_void',
    variantId: 'sky',
    accentColor: '#0ea5e9',
    badgeText: 'ENTER WORLD',
    angleDeg: 106,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_AI_Data_Campus_at_Dusk-16_484d0224.png',
    educationalMission:
      'Explains how 2D reference photographs are analyzed for silhouette, material contrast, and structural depth to reconstruct 3D assets.',
    productInfo:
      'Home of the LeeWay Image-to-3D Reconstruction Studio and portable GLB round-trip qualification pipeline.',
  },
  {
    id: 'crm-erp-world',
    name: 'CRM & ERP World',
    subtitle: 'Enterprise Operations Skyline, Ledger Towers & Client Intelligence',
    department: 'Enterprise Resource & Client Intelligence',
    headAgent: 'Agent Lee — Operations Controller',
    environment: 'employment_campus',
    variantId: 'teal',
    accentColor: '#14b8a6',
    badgeText: 'ENTER WORLD',
    angleDeg: 152,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    educationalMission:
      'Maps complex enterprise resource planning, client lifecycles, and financial ledgers into intuitive architectural districts.',
    productInfo:
      'Unified LeeWay CRM & ERP suite giving founders real-time operational clarity across accounts, supply chains, and billing.',
  },
  {
    id: 'voice-fabric-world',
    name: 'Voice Fabric World',
    subtitle: 'Acoustic Resonance Spires, Live Narration & Multimodal Audio',
    department: 'Real-Time Voice & Multimodal Audio',
    headAgent: 'Agent Lee — Voice Conductor',
    environment: 'celestial_void',
    variantId: 'violet',
    accentColor: '#a855f7',
    badgeText: 'ENTER WORLD',
    angleDeg: 129,
    radius: 25.2,
    referenceImage: './assets/aistudio/Neon_Content_Foundry_at_Night-13_22d0ca09.png',
    educationalMission:
      'Explores low-latency voice synthesis, guided audio tours, and conversational interfaces that respect user control and accessibility.',
    productInfo:
      'Powers Agent Lee synchronized voice narration, live audio carriers, and accessible caption fallback across all 16 worlds.',
  },
  {
    id: 'diagnostics-world',
    name: 'Diagnostics World',
    subtitle: 'Emerald AI Data Campus, System Health Towers & Bus Analyzers',
    department: 'Reliability, Security & Runtime Integrity',
    headAgent: 'Agent Lee — Telemetry Auditor',
    environment: 'motherboard_cosmos',
    variantId: 'emerald',
    accentColor: '#10b981',
    badgeText: 'ENTER WORLD',
    angleDeg: 175,
    radius: 25.2,
    referenceImage: './assets/aistudio/Emerald_AI_Data_Campus_at_Dusk-6_484d0224.png',
    secondaryReferenceImage: './assets/aistudio/image_243e4ea8.png',
    educationalMission:
      'Teaches engineering observability—tracking build integrity, SHA-256 asset verification, and hardware bus diagnostics with zero guesswork.',
    productInfo:
      'Continuous verification fabric monitoring GLB export qualification, scene persistence integrity, and WebGL frame pacing.',
  },
  {
    id: 'continuum-world',
    name: 'Continuum World',
    subtitle: 'Tree of Light Nexus, Digital Light Beings & Dimensional Observatory',
    department: 'Dimensional Navigation & Cosmic Archives',
    headAgent: 'Agent Lee — Continuum Navigator',
    environment: 'celestial_void',
    variantId: 'violet',
    accentColor: '#8b5cf6',
    badgeText: 'ENTER WORLD',
    angleDeg: 199,
    radius: 25.2,
    referenceImage: './assets/aistudio/light-beigns_677aea06.jpg',
    secondaryReferenceImage: './assets/aistudio/Leeway__Digital_Light_Beings_Source_Sheet_fdd29819.png',
    educationalMission:
      'Connects human imagination and digital intelligence around the luminous Tree of Light—showing how nested worlds interlock across scales.',
    productInfo:
      'Dimensional routing hub hosting the Continuum Tree of Light, holographic memory archives, and direct links into nested worlds.',
  },
  {
    id: 'agent-roster-world',
    name: 'Agent Roster World',
    subtitle: 'Digital Light Being Citadel, Specialist Council & 8 Archetypes',
    department: 'Autonomous Workforce & Entity Directory',
    headAgent: 'Agent Lee — Roster Commander',
    environment: 'employment_campus',
    variantId: 'indigo',
    accentColor: '#6366f1',
    badgeText: 'ENTER WORLD',
    angleDeg: 356,
    radius: 25.2,
    referenceImage: './assets/aistudio/Leeway__Digital_Light_Beings_Source_Sheet_fdd29819.png',
    educationalMission:
      'Introduces all 8 canonical Digital Light Being archetypes—from Emerald Guardian and Gold Leader to Cyan Engineer and Platinum Explorer.',
    productInfo:
      'Live directory and deployment sanctuary for LeeWay Industries autonomous specialist agents.',
  },
  {
    id: 'content-vault-world',
    name: 'Content Vault World',
    subtitle: 'Encrypted Archive Citadels, Night Foundry & Knowledge Core',
    department: 'Immutable Storage & Media Vaults',
    headAgent: 'Agent Lee — Chief Archivist',
    environment: 'motherboard_cosmos',
    variantId: 'magenta',
    accentColor: '#c026d3',
    badgeText: 'ENTER WORLD',
    angleDeg: 224,
    radius: 25.2,
    referenceImage: './assets/aistudio/Neon_Content_Foundry_at_Night-13_22d0ca09.png',
    educationalMission:
      'Demonstrates immutable revision history, portable JSON world snapshots, and cryptographic SHA-256 verification for digital preservation.',
    productInfo:
      'Encrypted knowledge vault storing world revisions, licensed 3D GLB assets, and curated reference art archives.',
  },
];

export interface OrbitalSphereWorldSpec extends SovereignPortalSpec {
  orbitPosition: [number, number, number];
  isDisconnectedOrbital: true;
}

/**
 * 8 Independent Far-Off Worlds NOT connected to the Motherboard PCB —
 * floating in outer space around the Sovereign Motherboard, each encased inside
 * its own shimmering protective celestial Sphere!
 */
export const ORBITAL_SPHERE_WORLDS: OrbitalSphereWorldSpec[] = [
  {
    id: 'global-family-connect-world',
    name: 'Global Family Connect',
    subtitle: 'Sovereign Family Sanctuary, Private Shared Spaces & Generational Archives',
    department: 'Family Connectivity & Private Communication',
    headAgent: 'Agent Lee — Family Steward',
    environment: 'employment_campus',
    variantId: 'rose_gold',
    accentColor: '#fb7185',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 320,
    radius: 54,
    orbitPosition: [-50, 26, -34],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    educationalMission:
      'Connects families across distances inside private, ad-free sovereign gathering spaces, shared memories, and real-time voice rooms.',
    productInfo:
      'Encrypted LeeWay Family Hub uniting video calls, photo vaults, event coordination, and elder-friendly Agent Lee guidance.',
  },
  {
    id: 'direct-connect-world',
    name: 'Direct Connect Portal',
    subtitle: 'Peer-to-Peer Encrypted Bridge, Zero-Intermediary Comms & Instant Sync',
    department: 'Sovereign Direct Networking',
    headAgent: 'Agent Lee — Link Coordinator',
    environment: 'celestial_void',
    variantId: 'cyan_emerald',
    accentColor: '#22d3ee',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 35,
    radius: 56,
    orbitPosition: [46, 29, -38],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/light-beigns_677aea06.jpg',
    educationalMission:
      'Demonstrates direct encrypted peer-to-peer tunnels between Creator devices, workspaces, and authorized collaborators.',
    productInfo:
      'Zero-trust Direct Connect Portal enabling instant workspace handoff, live streaming, and sovereign identity verification.',
  },
  {
    id: 'motion-glyph-lab-world',
    name: 'Motion-Glyph-LAB',
    subtitle: 'Kinetic Typography Forge, Procedural Shaders & Spatial Motion Studio',
    department: 'Visual Language & Kinetic Motion Design',
    headAgent: 'Agent Lee — Glyph Choreographer',
    environment: 'celestial_void',
    variantId: 'violet_gold',
    accentColor: '#a855f7',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 292,
    radius: 58,
    orbitPosition: [-58, 20, 6],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Neon_Content_Foundry_at_Night-13_22d0ca09.png',
    educationalMission:
      'Teaches procedural motion graphics, kinetic glyph choreography, and interactive 3D emblem design for sovereign brands.',
    productInfo:
      'Motion-Glyph-LAB suite generating animated badges, billboard cinema reels, and real-time spatial typography.',
  },
  {
    id: 'app-marketplace-world',
    name: 'Application Marketplace',
    subtitle: 'Sovereign App Storefront, Verified Modules & One-Click World Extensions',
    department: 'Commercial Applications & Distribution',
    headAgent: 'Agent Lee — Marketplace Curator',
    environment: 'employment_campus',
    variantId: 'amber_emerald',
    accentColor: '#f59e0b',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 68,
    radius: 56,
    orbitPosition: [56, 22, 4],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Emerald_Recruitment_Hub_of_Tomorrow-9_95a022dc.png',
    educationalMission:
      'Showcases how verified LeeWay applications, Agent Skills, and 3D world packs are discovered, audited, and deployed.',
    productInfo:
      'Curated LeeWay Application Marketplace with transparent provenance, licensing, and instant Virtual Tablet integration.',
  },
  {
    id: 'hosting-cloud-world',
    name: 'Sovereign Hosting World',
    subtitle: 'Infrastructure & Tools for Developing, Hosting & Operating Your Own Applications',
    department: 'Self-Hosting, Cloud Infrastructure & Application Operations',
    headAgent: 'Agent Lee — Infrastructure Marshal',
    environment: 'motherboard_cosmos',
    variantId: 'sapphire_cloud',
    accentColor: '#38bdf8',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 10,
    radius: 62,
    orbitPosition: [14, 34, -56],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Emerald_AI_Data_Campus_at_Dusk-6_484d0224.png',
    educationalMission:
      'Explore the infrastructure and sovereign tools for building, self-hosting, deploying, and operating your own web and 3D applications.',
    productInfo:
      'Sovereign Hosting World combines self-hosting tooling with optional LeeWay managed cloud infrastructure, SSL sovereignty, and Continuum recovery.',
  },
  {
    id: 'device-bridge-world',
    name: 'Device Bridge',
    subtitle: 'Cross-Hardware USB/Wireless Conduit, Mobile-to-Desktop Link & Sensor Sync',
    department: 'Hardware Interoperability & Peripheral Bridge',
    headAgent: 'Agent Lee — Bridge Engineer',
    environment: 'motherboard_cosmos',
    variantId: 'copper_teal',
    accentColor: '#14b8a6',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 252,
    radius: 58,
    orbitPosition: [-46, 18, 34],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/image_243e4ea8.png',
    educationalMission:
      'Demonstrates seamless bridging between phones, tablets, desktops, microphones, and local peripherals via secure local protocols.',
    productInfo:
      'Device Bridge connects the LeeWay Virtual Tablet, local sensors, USB arrays, and sovereign workspaces without cloud lock-in.',
  },
  {
    id: 'leeway-gpu-forge-world',
    name: 'LeeWay GPU World',
    subtitle: 'Computational Infrastructure Powering Authorized Digital Operations & Acceleration',
    department: 'Sovereign GPU Software Environment & Parallel Compute',
    headAgent: 'Agent Lee — Silicon Architect',
    environment: 'motherboard_cosmos',
    variantId: 'solar_magenta',
    accentColor: '#e879f9',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 112,
    radius: 56,
    orbitPosition: [48, 19, 32],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Futuristic_AI_Hub_Sanctuary-2_a2a63fd6.png',
    educationalMission:
      'Discover the computational infrastructure and software GPU environment that powers authorized digital operations, 3D rendering, and local inference.',
    productInfo:
      'Home of the LeeWay Sovereign GPU environment and optional host PCIe acceleration pathways powering authorized digital workloads.',
  },
  {
    id: 'personal-universe-world',
    name: 'Personal Universe',
    subtitle: 'Personal Sovereign Realm Preview · Owner Provisioning Required',
    department: 'Individual Sovereign Space',
    headAgent: 'Agent Lee — Personal Companion',
    environment: 'celestial_void',
    variantId: 'crystal_emerald',
    accentColor: '#34d399',
    badgeText: 'ORBITAL SPHERE',
    angleDeg: 355,
    radius: 64,
    orbitPosition: [-22, 33, -54],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/image_87d46595.png',
    educationalMission:
      'A public preview of the personal-universe concept. A visitor-owned world and its creator tools require separate owner provisioning.',
    productInfo:
      'Personal-universe preview. Creator Studio access is reserved for the Creator Master Tablet and provisioned owner-authorized personal worlds.',
  },
  {
    id: 'leeway-city-world',
    name: 'LeeWay City',
    subtitle: 'Connected Digital Civilization of Businesses, Citizens, Services & Innovation',
    department: 'Flagship Digital Civilization & Civic Economy',
    headAgent: 'Agent Lee — Civic Director',
    environment: 'employment_campus',
    variantId: 'emerald_gold',
    accentColor: '#10b981',
    badgeText: 'SIGNATURE WORLD',
    angleDeg: 332,
    radius: 60,
    orbitPosition: [-36, 36, -44],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    secondaryReferenceImage: './assets/aistudio/Emerald_Recruitment_Hub_of_Tomorrow-9_95a022dc.png',
    educationalMission:
      'Explore a connected digital civilization where independent businesses, citizens, public services, employment, and innovation thrive together.',
    productInfo:
      'LeeWay City brings together commercial towers, civic boulevards, employment hubs, and sovereign enterprises in one living 3D metropolis.',
  },
  {
    id: 'mountain-world',
    name: 'Mountain World',
    subtitle: 'Exploration, Specialized Environments, Creativity & New Possibilities Beyond the City',
    department: 'Alpine Exploration & Creative Frontiers',
    headAgent: 'Agent Lee — Frontier Pathfinder',
    environment: 'employment_campus',
    variantId: 'alpine_teal',
    accentColor: '#2dd4bf',
    badgeText: 'SIGNATURE WORLD',
    angleDeg: 28,
    radius: 61,
    orbitPosition: [34, 38, -46],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/image_809f6d46.png',
    secondaryReferenceImage: './assets/aistudio/Emerald_Content_Foundry_Campus-5_113785aa.png',
    educationalMission:
      'Discover exploration, specialized natural environments, high-altitude observatories, and boundless creative possibilities beyond the city.',
    productInfo:
      'Mountain World offers terraced alpine peaks, emerald waterfall cascades, summit studios, and quiet retreats for deep creative work.',
  },
  {
    id: 'farm-world',
    name: 'Farm World',
    subtitle: 'Cultivation, Production, Resource Management & Sustainable Innovation',
    department: 'Cultivation, Resources & Sustainable Production',
    headAgent: 'Agent Lee — Sustainability Steward',
    environment: 'employment_campus',
    variantId: 'harvest_emerald',
    accentColor: '#84cc16',
    badgeText: 'SIGNATURE WORLD',
    angleDeg: 284,
    radius: 63,
    orbitPosition: [-62, 28, -14],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/image_809f6d46.png',
    secondaryReferenceImage: './assets/aistudio/image_87d46595.png',
    educationalMission:
      'Explore cultivation, sustainable production, intelligent resource management, and clean ecological design across living homesteads.',
    productInfo:
      'Farm World models sustainable resource flows, botanical greenhouses, solar-powered homesteads, and automated supply logistics.',
  },
  {
    id: 'town-world',
    name: 'Town World',
    subtitle: 'Community, Personal Property, Local Businesses & Neighborhood Development',
    department: 'Neighborhoods, Personal Property & Local Commerce',
    headAgent: 'Agent Lee — Community Host',
    environment: 'employment_campus',
    variantId: 'warm_amber',
    accentColor: '#fbbf24',
    badgeText: 'SIGNATURE WORLD',
    angleDeg: 78,
    radius: 63,
    orbitPosition: [62, 28, -14],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/image_87d46595.png',
    secondaryReferenceImage: './assets/aistudio/image_c9f35888.png',
    educationalMission:
      'Experience welcoming community life, personal digital property, neighborhood businesses, and human-scale architecture.',
    productInfo:
      'Town World gives every citizen a neighborhood of customizable homes, local shops, main-street avenues, and community gathering squares.',
  },
  {
    id: 'digital-brain-world',
    name: 'Digital Brain World',
    subtitle: 'Knowledge, Intelligence, Computational Learning & the Architecture Behind Agent Lee',
    department: 'Personal Knowledge & Cognitive Architecture',
    headAgent: 'Agent Lee — Cognitive Architect',
    environment: 'celestial_void',
    variantId: 'neural_violet',
    accentColor: '#c084fc',
    badgeText: 'SIGNATURE WORLD',
    angleDeg: 0,
    radius: 65,
    orbitPosition: [0, 42, -58],
    isDisconnectedOrbital: true,
    referenceImage: './assets/aistudio/Futuristic_AI_Hub_Sanctuary-2_a2a63fd6.png',
    secondaryReferenceImage: './assets/aistudio/light-beigns_677aea06.jpg',
    educationalMission:
      'Journey into sovereign knowledge management, computational learning, portable Continuum memory, and the architecture behind Agent Lee.',
    productInfo:
      'Digital Brain World houses your device-local knowledge graph, structured learning banks, and transparent L-E-E-W-A-Y reasoning architecture.',
  },
];

function obj(
  instanceId: string,
  worldId: string,
  catalogAssetId: string,
  name: string,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
  extra?: Partial<PlacedObjectRecord>
): PlacedObjectRecord {
  return {
    instanceId,
    catalogAssetId,
    assetVersion: '3.2.0',
    worldId,
    parentId: null,
    name,
    position,
    rotation,
    scale,
    materialOverride: { ...DEFAULT_MATERIAL_OVERRIDE },
    collision: true,
    interaction: { type: 'inspect' },
    animation: 'static',
    visible: true,
    ...extra,
  };
}

function makeReturnPortal(worldId: string, pos: [number, number, number] = [-12.5, 0, 8.2]): PlacedObjectRecord {
  return obj(
    `${worldId}-return-mb`,
    worldId,
    'dimensional-portal-ring',
    'Return to Sovereign Motherboard',
    pos,
    [0, 0.65, 0],
    [1.0, 1.0, 1.0],
    {
      animation: 'rotate',
      interaction: {
        type: 'enter_world',
        targetWorldId: 'motherboard-district',
        label: 'Sovereign Motherboard Hub',
        badgeText: 'EXIT TO MOTHERBOARD',
        accentColor: '#fbbf24',
      },
    }
  );
}

function baseWorldMeta(spec: SovereignPortalSpec, now: string): Omit<WorldRecord, 'cameraPosition' | 'cameraTarget' | 'objects'> {
  return {
    id: spec.id,
    name: spec.name,
    subtitle: spec.subtitle,
    department: spec.department,
    headAgent: spec.headAgent,
    environment: spec.environment,
    parentWorldId: 'motherboard-district',
    accentColor: spec.accentColor,
    badgeText: spec.badgeText,
    referenceImage: spec.referenceImage,
    secondaryReferenceImage: spec.secondaryReferenceImage,
    educationalMission: spec.educationalMission,
    productInfo: spec.productInfo,
    revision: 1,
    savedAt: now,
  };
}

function buildSpecializedNestedWorld(spec: SovereignPortalSpec, now: string): WorldRecord {
  const wid = spec.id;
  const meta = baseWorldMeta(spec, now);

  // 1. IDE WORLD — Neon Engineering Metropolis (LeeWay_IDE_Neon_Engineering_Metropolis-4)
  if (wid === 'ide-world') {
    return {
      ...meta,
      cameraPosition: [0, 8.5, 22],
      cameraTarget: [0, 3.2, -3],
      objects: [
        obj('ide-cpu-core', wid, 'leeway-central-cpu', 'LeeWay IDE Core Processor', [0, 0, -9.5], [0, 0, 0], [1.22, 1.22, 1.22], { animation: 'pulse' }),
        obj('ide-spire', wid, 'heatsink-skyscraper', 'IDE Central Engineering Spire', [0, 0, -17.5], [0, 0, 0], [1.15, 1.22, 1.15], { variantId: 'cryo_fin' }),
        obj('ide-dome-left', wid, 'sovereign-world-dome', 'Build & Deploy Chamber', [-11.5, 0, -6.5], [0, 0.4, 0], [1.25, 1.25, 1.25], { variantId: 'emerald', animation: 'orbit' }),
        obj('ide-dome-right', wid, 'sovereign-world-dome', 'Debugging & Testing Facility', [11.5, 0, -6.5], [0, -0.4, 0], [1.25, 1.25, 1.25], { variantId: 'gold', animation: 'orbit' }),
        obj('ide-console-l1', wid, 'holographic-command-station', 'Code Editor Console Alpha', [-5.8, 0, 4.2], [0, 0.55, 0], [1.15, 1.15, 1.15]),
        obj('ide-console-r1', wid, 'holographic-command-station', 'GitHub Matrix Console Beta', [5.8, 0, 4.2], [0, -0.55, 0], [1.15, 1.15, 1.15], { variantId: 'gold_telemetry' }),
        obj('ide-console-l2', wid, 'holographic-command-station', 'Trace & Diagnostics Deck', [-7.2, 0, -0.8], [0, 0.85, 0], [1.05, 1.05, 1.05]),
        obj('ide-console-r2', wid, 'holographic-command-station', 'Extensions & AI Assistants Deck', [7.2, 0, -0.8], [0, -0.85, 0], [1.05, 1.05, 1.05], { variantId: 'cyan_holo' }),
        obj('ide-road', wid, 'circuit-trace-road', 'Central Compiler Corridor', [0, 0, 3.2], [0, 0, 0], [1.1, 1, 1.2], { variantId: 'fiber_cyan', collision: false }),
        obj('ide-bridge', wid, 'circuit-skybridge', 'Deployment Skybridge', [0, 0, -3.2], [0, 0, 0], [1.15, 1.05, 1.0], { variantId: 'cyan_span' }),
        obj('ide-app-carrier', wid, 'carrier-app', 'Live Build App Carrier', [0, 0.65, 9.2], [0, 0, 0], [1.1, 1.1, 1.1], { animation: 'carrier_glide', interaction: { type: 'launch_carrier' } }),
        obj('ide-lee', wid, 'agent-lee-entity', 'Agent Lee — Lead Systems Engineer', [0, 0, 1.8], [0, 0, 0], [1.15, 1.15, 1.15], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('ide-eng-1', wid, 'digital-light-being', 'Cyan Systems Engineer', [-4.1, 0, 4.4], [0, -0.9, 0], [1.02, 1.02, 1.02], { variantId: 'cyan_engineer', animation: 'hover' }),
        obj('ide-eng-2', wid, 'digital-light-being', 'Gold Build Architect', [4.1, 0, 4.4], [0, 0.9, 0], [1.02, 1.02, 1.02], { variantId: 'gold_leader', animation: 'hover' }),
        obj('ide-android-1', wid, 'mechanical-android-model', 'CodeGen-70B Coding Android', [-3.4, 0, -2.5], [0, 0.35, 0], [1.08, 1.08, 1.08], { variantId: 'code_emerald', animation: 'pulse' }),
        obj('ide-android-2', wid, 'mechanical-android-model', 'Integrity-Audit Compiler Android', [3.4, 0, -2.5], [0, -0.35, 0], [1.08, 1.08, 1.08], { variantId: 'llm_cyan', animation: 'pulse' }),
        obj('ide-street-1', wid, 'civic-street-avenue', 'Compiler Main Avenue', [0, 0, 6.2], [0, 0, 0], [1, 1, 1], { collision: false }),
        obj('ide-signal-1', wid, 'traffic-signal-post', 'IDE Intersection Signal', [-2.9, 0, 8.8], [0, 0, 0], [0.95, 0.95, 0.95]),
        obj('ide-cypress-1', wid, 'conifer-cypress-tree', 'Courtyard Cypress W', [-10.5, 0, 4.8], [0, 0, 0], [1.05, 1.05, 1.05]),
        obj('ide-cypress-2', wid, 'conifer-cypress-tree', 'Courtyard Cypress E', [10.5, 0, 4.8], [0, 0.6, 0], [1.05, 1.05, 1.05]),
        makeReturnPortal(wid, [-12.5, 0, 9.5]),
      ],
    };
  }

  // 2. MODEL HUB WORLD — Futuristic AI Hub Sanctuary (Mechanical Computational Android Civilization)
  if (wid === 'model-hub-world') {
    return {
      ...meta,
      cameraPosition: [18, 11, 22],
      cameraTarget: [0, 2.8, -1.5],
      objects: [
        obj('mh-llm-main', wid, 'mechanical-llm-machine', 'Prime Multimodal Inference Engine', [0, 0, -4.5], [0, 0, 0], [1.28, 1.28, 1.28], { animation: 'rotate' }),
        obj('mh-llm-west', wid, 'mechanical-llm-machine', 'Neural Brain Scanner Pod', [-9.8, 0, 1.2], [0, 0.55, 0], [0.95, 0.95, 0.95], { variantId: 'cryo_core', animation: 'rotate' }),
        obj('mh-android-lang', wid, 'mechanical-android-model', 'Sovereign-LLM-72B Android', [-3.6, 0, 2.6], [0, 0.25, 0], [1.15, 1.15, 1.15], { variantId: 'llm_cyan', animation: 'pulse' }),
        obj('mh-android-code', wid, 'mechanical-android-model', 'CodeForge-34B Android', [3.6, 0, 2.6], [0, -0.25, 0], [1.15, 1.15, 1.15], { variantId: 'code_emerald', animation: 'pulse' }),
        obj('mh-android-vis', wid, 'mechanical-android-model', 'OptiVision-VL Android', [-6.4, 0, -2.6], [0, 0.5, 0], [1.12, 1.12, 1.12], { variantId: 'vision_gold', animation: 'pulse' }),
        obj('mh-android-aud', wid, 'mechanical-android-model', 'VoiceSynth-XL Android', [6.4, 0, -2.6], [0, -0.5, 0], [1.12, 1.12, 1.12], { variantId: 'audio_violet', animation: 'pulse' }),
        obj('mh-street-c', wid, 'civic-street-avenue', 'Research Campus Avenue', [0, 0, 7.6], [0, 0, 0], [1, 1, 1], { variantId: 'campus_slate', collision: false }),
        obj('mh-signal-c', wid, 'traffic-signal-post', 'Campus Data Crossing Signal', [-2.8, 0, 9.8], [0, 0, 0], [0.92, 0.92, 0.92]),
        obj('mh-waterfall-l', wid, 'emerald-waterfall-plaza', 'Sanctuary West Cascade', [-7.5, 0, -8.5], [0, 0.35, 0], [0.92, 0.92, 0.92]),
        obj('mh-waterfall-r', wid, 'emerald-waterfall-plaza', 'Sanctuary East Cascade', [7.5, 0, -8.5], [0, -0.35, 0], [0.92, 0.92, 0.92]),
        obj('mh-orrery-globe', wid, 'celestial-orrery-spire', 'Holographic Neural Globe', [7.8, 0, 4.5], [0, 0, 0], [0.85, 0.85, 0.85], { animation: 'orbit' }),
        obj('mh-ram-1', wid, 'memory-dimm-bank', 'Weight Cache Bank A', [11.2, 0, -1.5], [0, Math.PI / 2, 0], [1.15, 1.15, 1.15], { animation: 'pulse' }),
        obj('mh-heatsink', wid, 'heatsink-skyscraper', 'Emerald Thermal Spire', [10.8, 0, -11.5], [0, 0, 0], [0.95, 1.05, 0.95], { variantId: 'cryo_fin' }),
        obj('mh-console', wid, 'holographic-command-station', 'Model Router Console', [-2.2, 0, 6.2], [0, 0.25, 0], [1.1, 1.1, 1.1], { variantId: 'cyan_holo' }),
        obj('mh-cypress-1', wid, 'conifer-cypress-tree', 'Sanctuary Cypress W', [-12.5, 0, -3.5], [0, 0.2, 0]),
        obj('mh-cypress-2', wid, 'conifer-cypress-tree', 'Sanctuary Cypress E', [12.5, 0, 4.5], [0, 1.2, 0]),
        obj('mh-lee', wid, 'agent-lee-entity', 'Agent Lee — Inference Chief', [1.8, 0, 6.4], [0, -0.2, 0], [1.12, 1.12, 1.12], { variantId: 'continuum_cyan', animation: 'hover', interaction: { type: 'guide' } }),
        obj('mh-scholar', wid, 'digital-light-being', 'Sapphire Model Scholar', [-4.6, 0, 3.2], [0, 0.6, 0], [1, 1, 1], { variantId: 'sapphire_scholar', animation: 'hover' }),
        makeReturnPortal(wid, [-12.2, 0, 8.8]),
      ],
    };
  }

  // 3. CONTENT FOUNDRY WORLD — Emerald Content Foundry Campus (Emerald_Content_Foundry_Campus-5)
  if (wid === 'content-foundry-world') {
    return {
      ...meta,
      cameraPosition: [18, 12, 22],
      cameraTarget: [0, 2.5, -2],
      objects: [
        obj('cf-tower', wid, 'futuristic-office-tower', 'Content Foundry Flagship Tower', [0, 0, -11.5], [0, 0, 0], [1.18, 1.18, 1.18], { variantId: 'amber' }),
        obj('cf-waterfall', wid, 'emerald-waterfall-plaza', 'Foundry Botanical Waterfall', [-7.2, 0, -5.2], [0, 0.4, 0], [1.1, 1.1, 1.1]),
        obj('cf-pavilion', wid, 'enterable-office-pavilion', 'Media Production Studio Pavilion', [8.4, 0, -3.5], [0, -0.45, 0], [1.08, 1.08, 1.08]),
        obj('cf-console-1', wid, 'holographic-command-station', 'Cinema & Broadcast Deck', [-2.5, 0, 4.5], [0, 0.3, 0], [1.15, 1.15, 1.15], { variantId: 'gold_telemetry' }),
        obj('cf-console-2', wid, 'holographic-command-station', 'Spatial Asset Authoring Deck', [3.6, 0, 4.5], [0, -0.3, 0], [1.15, 1.15, 1.15]),
        obj('cf-video', wid, 'carrier-video', '4K Broadcast Video Carrier', [-5.8, 0.6, 7.6], [0, 0.35, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('cf-audio', wid, 'carrier-audio', 'Master Audio Carrier', [6.2, 0.6, 7.4], [0, -0.35, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('cf-image', wid, 'carrier-image', 'Editorial Visual Carrier', [0, 0.6, 8.8], [0, 0, 0], [1.1, 1.1, 1.1], { animation: 'hover' }),
        obj('cf-cypress-1', wid, 'conifer-cypress-tree', 'Foundry Cypress NW', [-12.2, 0, -2.0], [0, 0, 0], [1.1, 1.1, 1.1]),
        obj('cf-cypress-2', wid, 'conifer-cypress-tree', 'Foundry Cypress NE', [12.8, 0, -8.2], [0, 0.7, 0], [1.15, 1.15, 1.15]),
        obj('cf-flowers', wid, 'luminous-flower-cluster', 'Emerald Garden Bed', [0, 0, 1.5], [0, 0, 0], [1.3, 1.3, 1.3], { animation: 'pulse' }),
        obj('cf-lee', wid, 'agent-lee-entity', 'Agent Lee — Foundry Director', [0.5, 0, 5.2], [0, 0, 0], [1.12, 1.12, 1.12], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('cf-creator', wid, 'digital-light-being', 'Violet Creative Director', [-4.4, 0, 2.5], [0, 0.5, 0], [1.04, 1.04, 1.04], { variantId: 'violet_creator', animation: 'hover' }),
        obj('cf-messenger', wid, 'digital-light-being', 'Magenta Broadcast Messenger', [5.4, 0, 2.2], [0, -0.5, 0], [1.04, 1.04, 1.04], { variantId: 'magenta_messenger', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 8.8]),
      ],
    };
  }

  // 4. EMPLOYMENT WORLD — Emerald Recruitment Hub & Creator Luxury Pool Villa
  if (wid === 'employment-world') {
    return {
      ...meta,
      cameraPosition: [18, 11.5, 21],
      cameraTarget: [0, 2.0, -1],
      objects: [
        obj('emp-office-hq', wid, 'futuristic-office-tower', 'Emerald Recruitment Hub Tower', [-7.8, 0, -8.5], [0, 0.32, 0], [1.1, 1.1, 1.1]),
        obj('emp-pavilion', wid, 'enterable-office-pavilion', 'Interview & Onboarding Glass Suite', [0, 0, -3.2], [0, 0, 0], [1.12, 1.12, 1.12]),
        obj('emp-house', wid, 'modern-two-story-house', 'Creator Luxury Pool Villa', [10.4, 0, -2.8], [0, -0.42, 0], [1.08, 1.08, 1.08]),
        obj('emp-waterfall', wid, 'emerald-waterfall-plaza', 'Campus Waterfall Terrace', [2.4, 0, -11.5], [0, 0, 0], [1.05, 1.05, 1.05]),
        obj('emp-workstation', wid, 'office-workstation', 'Executive Studio Desk', [-2.2, 0, 4.8], [0, 0.25, 0], [1.1, 1.1, 1.1]),
        obj('emp-chair', wid, 'ergonomic-office-chair', 'Ergonomic Task Chair', [-1.9, 0, 5.95], [0, Math.PI + 0.25, 0], [1.1, 1.1, 1.1]),
        obj('emp-console', wid, 'holographic-command-station', 'Career Matching Hologram', [4.2, 0, 4.8], [0, -0.35, 0], [1.05, 1.05, 1.05]),
        obj('emp-tree-1', wid, 'detailed-oak-tree', 'Courtyard Oak Tree', [6.4, 0, 6.2], [0, 0.4, 0], [1.05, 1.05, 1.05]),
        obj('emp-cypress-1', wid, 'conifer-cypress-tree', 'Campus Cypress West', [-9.2, 0, 3.2], [0, 0.4, 0], [1.1, 1.1, 1.1]),
        obj('emp-cypress-2', wid, 'conifer-cypress-tree', 'Campus Cypress East', [14.8, 0, 4.2], [0, 1.1, 0], [1.05, 1.05, 1.05]),
        obj('emp-flowers', wid, 'luminous-flower-cluster', 'Plaza Botanical Bed', [1.2, 0, 5.4], [0, 0, 0], [1.25, 1.25, 1.25], { animation: 'pulse' }),
        obj('emp-mtn-back', wid, 'mountain-terrain-peak', 'Northern Horizon Ridge', [-12, 0, -23], [0, 0.5, 0], [1.6, 1.4, 1.4]),
        obj('emp-mtn-east', wid, 'mountain-terrain-peak', 'Eastern Summit', [15, 0, -21], [0, -0.8, 0], [1.4, 1.25, 1.3]),
        obj('emp-rocks', wid, 'boulder-outcrop', 'Garden Basalt Outcrop', [11.5, 0, 6.4], [0, 0.4, 0], [1.1, 1.1, 1.1]),
        obj('emp-agent-lee', wid, 'agent-lee-entity', 'Agent Lee — Career Director', [1.4, 0, 2.2], [0, -0.3, 0], [1.08, 1.08, 1.08], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('emp-guardian', wid, 'digital-light-being', 'Emerald Talent Guardian', [-4.8, 0, 2.0], [0, 0.5, 0], [1.04, 1.04, 1.04], { variantId: 'emerald_guardian', animation: 'hover' }),
        makeReturnPortal(wid, [-12.2, 0, 7.8]),
      ],
    };
  }

  // 5. OFFICE SUITES WORLD — Emerald Gold Corporate Utopia (Emerald_Gold_Corporate_Utopia-12)
  if (wid === 'office-suites-world') {
    return {
      ...meta,
      cameraPosition: [17, 10.5, 20],
      cameraTarget: [0, 2.4, -1.5],
      objects: [
        obj('os-tower-center', wid, 'futuristic-office-tower', 'Emerald Gold Utopia Tower', [0, 0, -13.5], [0, 0, 0], [1.22, 1.25, 1.22], { variantId: 'amber' }),
        obj('os-waterfall', wid, 'emerald-waterfall-plaza', 'Atrium Cascading Waterfall', [-1.2, 0, -6.5], [0, 0, 0], [1.18, 1.18, 1.18]),
        obj('os-pavilion-l', wid, 'enterable-office-pavilion', 'Circular Glass Boardroom Suite', [-9.2, 0, 1.5], [0, 0.48, 0], [1.14, 1.14, 1.14], { variantId: 'warm' }),
        obj('os-pavilion-r', wid, 'enterable-office-pavilion', 'Executive Operations Loft', [9.2, 0, 1.0], [0, -0.45, 0], [1.14, 1.14, 1.14]),
        obj('os-orrery', wid, 'celestial-orrery-spire', 'Sovereign Plaza Ring Sculpture', [3.2, 0, 2.4], [0, 0, 0], [0.78, 0.78, 0.78], { animation: 'orbit' }),
        obj('os-desk', wid, 'office-workstation', 'Glass Boardroom Table', [-8.8, 0, 1.8], [0, 0.48, 0], [1.1, 1.1, 1.1], { variantId: 'walnut' }),
        obj('os-chair', wid, 'ergonomic-office-chair', 'Executive Leather Chair', [-7.8, 0, 2.7], [0, Math.PI + 0.48, 0], [1.08, 1.08, 1.08], { variantId: 'cognac' }),
        obj('os-cypress-1', wid, 'conifer-cypress-tree', 'Terrace Cypress W', [-12.5, 0, -5.8], [0, 0, 0]),
        obj('os-cypress-2', wid, 'conifer-cypress-tree', 'Terrace Cypress E', [12.5, 0, -5.8], [0, 0.8, 0]),
        obj('os-flowers', wid, 'luminous-flower-cluster', 'Gold-Rim Atrium Planter', [3.2, 0, 5.8], [0, 0, 0], [1.3, 1.3, 1.3]),
        obj('os-lee', wid, 'agent-lee-entity', 'Agent Lee — Suites Concierge', [-0.6, 0, 4.8], [0, 0.15, 0], [1.1, 1.1, 1.1], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('os-dlb-1', wid, 'digital-light-being', 'Emerald Executive Partner', [5.2, 0, 4.8], [0, -0.35, 0], [1.04, 1.04, 1.04], { variantId: 'emerald_guardian', animation: 'hover' }),
        obj('os-dlb-2', wid, 'digital-light-being', 'Amber Strategy Advisor', [6.8, 0, 5.4], [0, -0.55, 0], [1.02, 1.02, 1.02], { variantId: 'amber_healer', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 8.8]),
      ],
    };
  }

  // 6. CONTINUUM WORLD — Tree of Light & Digital Light Beings (light-beigns.jpg)
  if (wid === 'continuum-world') {
    return {
      ...meta,
      cameraPosition: [0, 7.5, 22],
      cameraTarget: [0, 5.2, -1],
      objects: [
        obj('con-tree-of-light', wid, 'continuum-light-tree', 'Continuum Tree of Light', [0, 0, -2.5], [0, 0, 0], [1.28, 1.28, 1.28], { animation: 'orbit' }),
        obj('con-tower-nw', wid, 'modular-skyscraper', 'Continuum Archive Spire NW', [-13.5, 0, -9.5], [0, 0.35, 0], [0.95, 1.1, 0.95]),
        obj('con-tower-ne', wid, 'modular-skyscraper', 'Continuum Archive Spire NE', [13.5, 0, -9.5], [0, -0.35, 0], [0.95, 1.1, 0.95], { variantId: 'gold' }),
        obj('con-gate-hq', wid, 'dimensional-gateway-arch', 'Gateway to Core HQ', [12.0, 0, 1.5], [0, -1.0, 0], [1, 1, 1], {
          animation: 'pulse',
          interaction: {
            type: 'enter_world',
            targetWorldId: 'leeway-core-hq-world',
            label: 'LeeWay Core HQ World',
            badgeText: 'CREATOR ONLY',
            accentColor: '#fbbf24',
          },
        }),
        obj('con-nested', wid, 'nested-world-entrance', 'Model Hub Dimensional Link', [0, 0, -14.0], [0, 0, 0], [1.1, 1.1, 1.1], {
          animation: 'orbit',
          interaction: {
            type: 'enter_world',
            targetWorldId: 'model-hub-world',
            label: 'Model Hub World',
            badgeText: 'ENTER WORLD',
            accentColor: '#38bdf8',
          },
        }),
        // Circle of luminous Digital Light Beings gazing at the Tree of Light
        obj('con-lee', wid, 'agent-lee-entity', 'Agent Lee — Continuum Navigator', [0, 0, 8.8], [0, Math.PI, 0], [1.14, 1.14, 1.14], { variantId: 'continuum_cyan', animation: 'hover', interaction: { type: 'guide' } }),
        obj('con-dlb-1', wid, 'digital-light-being', 'Emerald Guardian', [-5.8, 0, 7.2], [0, 2.55, 0], [1.05, 1.05, 1.05], { variantId: 'emerald_guardian', animation: 'hover' }),
        obj('con-dlb-2', wid, 'digital-light-being', 'Cyan Engineer', [-2.8, 0, 8.4], [0, 2.85, 0], [1.02, 1.02, 1.02], { variantId: 'cyan_engineer', animation: 'hover' }),
        obj('con-dlb-3', wid, 'digital-light-being', 'Sapphire Scholar', [2.8, 0, 8.4], [0, -2.85, 0], [1.02, 1.02, 1.02], { variantId: 'sapphire_scholar', animation: 'hover' }),
        obj('con-dlb-4', wid, 'digital-light-being', 'Violet Creator', [5.8, 0, 7.2], [0, -2.55, 0], [1.05, 1.05, 1.05], { variantId: 'violet_creator', animation: 'hover' }),
        obj('con-dlb-5', wid, 'digital-light-being', 'Platinum Explorer', [-8.4, 0, 3.8], [0, 2.0, 0], [1.0, 1.0, 1.0], { variantId: 'platinum_explorer', animation: 'hover' }),
        obj('con-dlb-6', wid, 'digital-light-being', 'Gold Leader', [8.4, 0, 3.8], [0, -2.0, 0], [1.0, 1.0, 1.0], { variantId: 'gold_leader', animation: 'hover' }),
        obj('con-carrier-1', wid, 'carrier-archive', 'Dimensional Archive Holo', [-6.4, 2.4, -2.5], [0, 0.5, 0], [1.1, 1.1, 1.1], { animation: 'hover' }),
        obj('con-carrier-2', wid, 'carrier-app', 'Continuum Runtime Holo', [6.4, 2.6, -2.5], [0, -0.5, 0], [1.1, 1.1, 1.1], { animation: 'hover' }),
        makeReturnPortal(wid, [-12.2, 0, 8.5]),
      ],
    };
  }

  // 7. LEEWAY CORE HQ WORLD — Creator Sovereign Sanctuary (CREATOR ONLY)
  if (wid === 'leeway-core-hq-world') {
    return {
      ...meta,
      cameraPosition: [19, 13, 21],
      cameraTarget: [0, 2.8, 0],
      objects: [
        obj('hq-cpu', wid, 'leeway-central-cpu', 'Creator Sovereign Core', [0, 0, 0], [0, 0, 0], [1.22, 1.22, 1.22], { animation: 'pulse' }),
        obj('hq-spire', wid, 'modular-skyscraper', 'LeeWay Sovereign Spire', [0, 0, -13.0], [0, 0, 0], [1.15, 1.2, 1.15], { variantId: 'gold' }),
        obj('hq-villa', wid, 'modern-two-story-house', 'Creator Executive Pool Villa', [-10.5, 0, -4.5], [0, 0.45, 0], [1.02, 1.02, 1.02]),
        obj('hq-pavilion', wid, 'enterable-office-pavilion', 'Creator Executive Suite', [10.2, 0, -3.5], [0, -0.5, 0], [1.1, 1.1, 1.1], { variantId: 'warm' }),
        obj('hq-waterfall', wid, 'emerald-waterfall-plaza', 'Sovereign Sanctuary Falls', [0, 0, -7.2], [0, 0, 0], [0.95, 0.95, 0.95]),
        obj('hq-desk', wid, 'office-workstation', 'Creator Command Desk', [2.6, 0, 6.8], [0, -0.25, 0], [1.15, 1.15, 1.15], { variantId: 'walnut' }),
        obj('hq-chair', wid, 'ergonomic-office-chair', 'Creator Throne Chair', [2.8, 0, 8.0], [0, Math.PI - 0.25, 0], [1.15, 1.15, 1.15], { variantId: 'cognac' }),
        obj('hq-orrery', wid, 'celestial-orrery-spire', 'Sovereign Dominion Orrery', [-9.8, 0, -11.5], [0, 0, 0], [1.0, 1.0, 1.0], { animation: 'orbit' }),
        obj('hq-lee', wid, 'agent-lee-entity', 'Agent Lee — Chief of Staff', [-2.6, 0, 6.4], [0, 0.3, 0], [1.16, 1.16, 1.16], { animation: 'hover', interaction: { type: 'guide' } }),
        makeReturnPortal(wid, [-12.0, 0, 7.5]),
      ],
    };
  }

  // 8. WATCH-WIN-SALE MARKETPLACE WORLD — Sovereign Commerce & Auctions
  if (wid === 'watch-win-sale-world') {
    return {
      ...meta,
      cameraPosition: [18, 11.5, 22],
      cameraTarget: [0, 2.2, -1],
      objects: [
        obj('wws-pavilion', wid, 'enterable-office-pavilion', 'Watch-Win-Sale Showcase Pavilion', [0, 0, -4.5], [0, 0, 0], [1.22, 1.22, 1.22], { variantId: 'warm' }),
        obj('wws-tower-l', wid, 'futuristic-office-tower', 'Live Auction Spire West', [-10.5, 0, -8.5], [0, 0.35, 0], [1.05, 1.05, 1.05], { variantId: 'amber' }),
        obj('wws-tower-r', wid, 'silicon-midrise-block', 'Verified Creator Storefronts', [10.5, 0, -7.2], [0, -0.35, 0], [1.1, 1.1, 1.1], { variantId: 'gold_block' }),
        obj('wws-waterfall', wid, 'emerald-waterfall-plaza', 'Commerce Courtyard Falls', [0, 0, -12.5], [0, 0, 0], [1.05, 1.05, 1.05]),
        obj('wws-console-1', wid, 'holographic-command-station', 'Live Bid & Settlement Deck', [-4.6, 0, 4.2], [0, 0.4, 0], [1.1, 1.1, 1.1], { variantId: 'gold_telemetry' }),
        obj('wws-console-2', wid, 'holographic-command-station', 'GLB Asset Licensing Terminal', [4.6, 0, 4.2], [0, -0.4, 0], [1.1, 1.1, 1.1]),
        obj('wws-carrier-app', wid, 'carrier-app', 'Digital Asset Delivery Pod', [0, 0.6, 7.2], [0, 0, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('wws-cypress-1', wid, 'conifer-cypress-tree', 'Plaza Cypress W', [-11.5, 0, 2.5], [0, 0, 0]),
        obj('wws-cypress-2', wid, 'conifer-cypress-tree', 'Plaza Cypress E', [11.5, 0, 2.5], [0, 0.9, 0]),
        obj('wws-lee', wid, 'agent-lee-entity', 'Agent Lee — Marketplace Director', [0, 0, 3.6], [0, 0, 0], [1.12, 1.12, 1.12], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('wws-leader', wid, 'digital-light-being', 'Gold Commerce Steward', [6.8, 0, 1.5], [0, -0.6, 0], [1.04, 1.04, 1.04], { variantId: 'gold_leader', animation: 'hover' }),
        obj('wws-explorer', wid, 'digital-light-being', 'Platinum Buyer Concierge', [-6.8, 0, 1.5], [0, 0.6, 0], [1.04, 1.04, 1.04], { variantId: 'platinum_explorer', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 8.5]),
      ],
    };
  }

  // 9. AGENT ROSTER WORLD — All 8 Digital Light Beings Source Sheet Gallery
  if (wid === 'agent-roster-world') {
    const archetypes: [string, string, number, number][] = [
      ['emerald_guardian', 'Emerald Guardian', -8.4, 3.0],
      ['gold_leader', 'Gold Leader', -6.0, 1.4],
      ['cyan_engineer', 'Cyan Engineer', -3.6, 0.4],
      ['violet_creator', 'Violet Creator', -1.2, 0.0],
      ['magenta_messenger', 'Magenta Messenger', 1.2, 0.0],
      ['sapphire_scholar', 'Sapphire Scholar', 3.6, 0.4],
      ['amber_healer', 'Amber Healer', 6.0, 1.4],
      ['platinum_explorer', 'Platinum Explorer', 8.4, 3.0],
    ];
    return {
      ...meta,
      cameraPosition: [0, 8.0, 20],
      cameraTarget: [0, 2.2, -1],
      objects: [
        obj('ar-waterfall', wid, 'emerald-waterfall-plaza', 'Council Sanctuary Cascade', [0, 0, -9.2], [0, 0, 0], [1.22, 1.22, 1.22]),
        obj('ar-pavilion', wid, 'enterable-office-pavilion', 'Agent Commissioning Hall', [-11.5, 0, -6.5], [0, 0.45, 0], [1.05, 1.05, 1.05]),
        obj('ar-tower', wid, 'futuristic-office-tower', 'Roster Command Spire', [11.5, 0, -7.5], [0, -0.4, 0], [1.05, 1.05, 1.05]),
        ...archetypes.map(([vId, label, x, z]) =>
          obj(`ar-dlb-${vId}`, wid, 'digital-light-being', label, [x, 0, z], [0, -Math.atan2(x, 12), 0], [1.1, 1.1, 1.1], {
            variantId: vId,
            animation: 'hover',
          })
        ),
        obj('ar-lee', wid, 'agent-lee-entity', 'Agent Lee — Roster Commander', [0, 0, 6.2], [0, 0, 0], [1.18, 1.18, 1.18], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('ar-cypress-1', wid, 'conifer-cypress-tree', 'Council Cypress W', [-12.0, 0, 3.2], [0, 0, 0]),
        obj('ar-cypress-2', wid, 'conifer-cypress-tree', 'Council Cypress E', [12.0, 0, 3.2], [0, 0.8, 0]),
        makeReturnPortal(wid, [-12.5, 0, 9.0]),
      ],
    };
  }

  // 10. LOGISTICS WORLD — All 8 Digital Data Carriers & Transit Hub
  if (wid === 'logistics-world') {
    return {
      ...meta,
      cameraPosition: [21, 14, 23],
      cameraTarget: [0, 2.2, 0],
      objects: [
        obj('log-station-c', wid, 'data-transport-station', 'Central Packet Terminal', [0, 0, 0], [0, 0, 0], [1.3, 1.3, 1.3], { animation: 'pulse' }),
        obj('log-road-n', wid, 'circuit-trace-road', 'North Freight Lane', [0, 0, -8.5], [0, 0, 0], [1, 1, 1], { variantId: 'fiber_cyan', collision: false }),
        obj('log-road-s', wid, 'circuit-trace-road', 'South Express Lane', [0, 0, 8.5], [0, 0, 0], [1, 1, 1], { collision: false }),
        obj('log-bridge', wid, 'circuit-skybridge', 'Logistics Skybridge', [0, 0, 8.5], [0, 0, 0], [1.1, 1, 1], { variantId: 'cyan_span' }),
        obj('log-pdf', wid, 'carrier-pdf', 'PDF Express Shuttle', [-1.4, 0.5, 6.2], [0, 0, 0], [1.15, 1.15, 1.15], { animation: 'carrier_glide', interaction: { type: 'launch_carrier' } }),
        obj('log-file', wid, 'carrier-generic-file', 'Binary Stream Shuttle', [1.4, 0.5, -5.8], [0, Math.PI, 0], [1.15, 1.15, 1.15], { animation: 'carrier_glide', interaction: { type: 'launch_carrier' } }),
        obj('log-folder', wid, 'carrier-folder', 'Folder Freight Container', [-6.5, 0.5, 1.5], [0, Math.PI / 2, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('log-image', wid, 'carrier-image', 'Image Media Shuttle', [6.5, 0.5, -1.5], [0, -Math.PI / 2, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('log-audio', wid, 'carrier-audio', 'Audio Stream Carrier', [-6.5, 0.5, -3.8], [0, Math.PI / 2, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('log-video', wid, 'carrier-video', 'Video Broadcast Carrier', [6.5, 0.5, 3.6], [0, -Math.PI / 2, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('log-archive', wid, 'carrier-archive', 'ZIP Archive Carrier', [-3.8, 0.5, -9.5], [0, 0, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('log-app', wid, 'carrier-app', 'Executable App Carrier', [3.8, 0.5, -9.5], [0, 0, 0], [1.15, 1.15, 1.15], { animation: 'hover' }),
        obj('log-tower-e', wid, 'silicon-midrise-block', 'Dispatch Operations Center', [11.2, 0, -6.5], [0, 0, 0], [1.1, 1.1, 1.1]),
        obj('log-tower-w', wid, 'heatsink-skyscraper', 'Routing Control Tower', [-11.2, 0, -8.0], [0, 0, 0], [0.95, 0.95, 0.95], { variantId: 'cryo_fin' }),
        obj('log-lee', wid, 'agent-lee-entity', 'Agent Lee — Transit Commander', [4.5, 0, 6.8], [0, -0.4, 0], [1.08, 1.08, 1.08], { animation: 'hover', interaction: { type: 'guide' } }),
        makeReturnPortal(wid, [-12.0, 0, 8.2]),
      ],
    };
  }

  // 11. LEEWAY CITY — Connected Digital Civilization of Businesses, Citizens, Services & Innovation
  if (wid === 'leeway-city-world') {
    return {
      ...meta,
      cameraPosition: [21, 13, 24],
      cameraTarget: [0, 2.8, -1.5],
      objects: [
        obj('lwc-tower-c', wid, 'futuristic-office-tower', 'LeeWay Civic Exchange Tower', [0, 0, -13.5], [0, 0, 0], [1.24, 1.28, 1.24], { variantId: 'amber' }),
        obj('lwc-tower-w', wid, 'modular-skyscraper', 'Enterprise Innovation Tower West', [-11.5, 0, -8.5], [0, 0.25, 0], [1.06, 1.16, 1.06]),
        obj('lwc-tower-e', wid, 'heatsink-skyscraper', 'Digital Services Hub East', [11.5, 0, -8.5], [0, -0.25, 0], [1.02, 1.12, 1.02], { variantId: 'cryo_fin' }),
        obj('lwc-pavilion', wid, 'enterable-office-pavilion', 'Civic Commons & Business Center', [-8.5, 0, 2.2], [0, 0.35, 0], [1.14, 1.14, 1.14], { variantId: 'warm' }),
        obj('lwc-villa', wid, 'modern-two-story-house', 'Executive City Residence', [10.4, 0, 2.6], [0, -0.4, 0], [1.08, 1.08, 1.08]),
        obj('lwc-waterfall', wid, 'emerald-waterfall-plaza', 'LeeWay City Fountain Plaza', [0, 0, -5.2], [0, 0, 0], [1.15, 1.15, 1.15]),
        obj('lwc-street-1', wid, 'civic-street-avenue', 'Innovation Boulevard', [0, 0, 7.6], [0, 0, 0], [1.05, 1, 1.05], { collision: false }),
        obj('lwc-signal-1', wid, 'traffic-signal-post', 'Civic Plaza Signal', [-3.1, 0, 9.8], [0, 0, 0], [0.95, 0.95, 0.95]),
        obj('lwc-oak-1', wid, 'detailed-oak-tree', 'Boulevard Oak West', [-13.0, 0, 6.2], [0, 0.4, 0], [1.1, 1.1, 1.1]),
        obj('lwc-oak-2', wid, 'detailed-oak-tree', 'Boulevard Oak East', [13.0, 0, 6.2], [0, 1.1, 0], [1.1, 1.1, 1.1]),
        obj('lwc-carrier', wid, 'carrier-app', 'City Services Shuttle', [2.6, 0.55, 8.2], [0, 0, 0], [1.1, 1.1, 1.1], { animation: 'carrier_glide', interaction: { type: 'launch_carrier' } }),
        obj('lwc-lee', wid, 'agent-lee-entity', 'Agent Lee — Civic Director', [0, 0, 3.2], [0, 0, 0], [1.15, 1.15, 1.15], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('lwc-dlb-1', wid, 'digital-light-being', 'Emerald City Steward', [-4.6, 0, 4.4], [0, 0.5, 0], [1.04, 1.04, 1.04], { variantId: 'emerald_guardian', animation: 'hover' }),
        obj('lwc-dlb-2', wid, 'digital-light-being', 'Gold Business Founder', [4.8, 0, 4.2], [0, -0.5, 0], [1.04, 1.04, 1.04], { variantId: 'gold_leader', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 9.2]),
      ],
    };
  }

  // 12. MOUNTAIN WORLD — Alpine Exploration, Specialized Environments & Creative Frontiers
  if (wid === 'mountain-world') {
    return {
      ...meta,
      cameraPosition: [20, 13.5, 24],
      cameraTarget: [0, 3.4, -4],
      objects: [
        obj('mtn-peak-n', wid, 'mountain-terrain-peak', 'Sovereign Crown Summit', [0, 0, -21.5], [0, 0.2, 0], [2.1, 2.0, 1.8]),
        obj('mtn-peak-nw', wid, 'mountain-terrain-peak', 'Emerald Glacier Peak', [-16.5, 0, -15.5], [0, 0.7, 0], [1.8, 1.75, 1.6]),
        obj('mtn-peak-ne', wid, 'mountain-terrain-peak', 'Sunrise Granite Ridge', [16.5, 0, -15.0], [0, -0.6, 0], [1.85, 1.7, 1.6]),
        obj('mtn-peak-w', wid, 'mountain-terrain-peak', 'Western Alpine Crag', [-20.5, 0, -2.5], [0, 1.1, 0], [1.5, 1.4, 1.4]),
        obj('mtn-peak-e', wid, 'mountain-terrain-peak', 'Eastern Lookout Spire', [20.5, 0, -2.0], [0, -1.1, 0], [1.5, 1.4, 1.4]),
        obj('mtn-waterfall', wid, 'emerald-waterfall-plaza', 'Highland Crystal Falls', [0, 0, -9.2], [0, 0, 0], [1.26, 1.26, 1.26]),
        obj('mtn-observatory', wid, 'enterable-office-pavilion', 'Alpine Creative Observatory', [-8.8, 0, -1.5], [0, 0.42, 0], [1.1, 1.1, 1.1], { variantId: 'warm' }),
        obj('mtn-lodge', wid, 'modern-two-story-house', 'Summit Explorer Chalet', [9.6, 0, -1.8], [0, -0.45, 0], [1.08, 1.08, 1.08]),
        obj('mtn-rocks-1', wid, 'boulder-outcrop', 'Granite Trail Outcrop W', [-6.2, 0, 6.2], [0, 0.5, 0], [1.3, 1.3, 1.3]),
        obj('mtn-rocks-2', wid, 'boulder-outcrop', 'Granite Trail Outcrop E', [7.2, 0, 5.8], [0, -0.7, 0], [1.25, 1.25, 1.25]),
        obj('mtn-pine-1', wid, 'conifer-cypress-tree', 'Alpine Pine NW', [-13.5, 0, 3.2], [0, 0.2, 0], [1.25, 1.3, 1.25]),
        obj('mtn-pine-2', wid, 'conifer-cypress-tree', 'Alpine Pine NE', [13.5, 0, 3.6], [0, 0.9, 0], [1.25, 1.35, 1.25]),
        obj('mtn-pine-3', wid, 'conifer-cypress-tree', 'Ridge Cypress W', [-11.0, 0, -8.8], [0, 0.4, 0], [1.2, 1.25, 1.2]),
        obj('mtn-pine-4', wid, 'conifer-cypress-tree', 'Ridge Cypress E', [11.0, 0, -8.8], [0, 1.4, 0], [1.2, 1.25, 1.2]),
        obj('mtn-flowers', wid, 'luminous-flower-cluster', 'Alpine Meadow Flora', [0, 0, 2.5], [0, 0, 0], [1.35, 1.35, 1.35], { animation: 'pulse' }),
        obj('mtn-lee', wid, 'agent-lee-entity', 'Agent Lee — Frontier Pathfinder', [0, 0, 5.6], [0, 0, 0], [1.14, 1.14, 1.14], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('mtn-explorer', wid, 'digital-light-being', 'Platinum Mountain Explorer', [4.5, 0, 3.8], [0, -0.5, 0], [1.05, 1.05, 1.05], { variantId: 'platinum_explorer', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 8.8]),
      ],
    };
  }

  // 13. FARM WORLD — Cultivation, Production, Resource Management & Sustainable Innovation
  if (wid === 'farm-world') {
    return {
      ...meta,
      cameraPosition: [19, 12, 22],
      cameraTarget: [0, 2.2, -1],
      objects: [
        obj('farm-homestead', wid, 'modern-two-story-house', 'Sovereign Agritech Homestead', [-9.8, 0, -5.5], [0, 0.35, 0], [1.12, 1.12, 1.12]),
        obj('farm-greenhouse', wid, 'enterable-office-pavilion', 'Hydroponic Glass Greenhouse', [0, 0, -5.2], [0, 0, 0], [1.2, 1.2, 1.2]),
        obj('farm-silo-1', wid, 'capacitor-tower', 'Harvest Resource Silo A', [11.2, 0, -8.2], [0, 0, 0], [1.18, 1.25, 1.18]),
        obj('farm-silo-2', wid, 'capacitor-tower', 'Water & Bio-Energy Silo B', [14.2, 0, -6.2], [0, 0.4, 0], [1.1, 1.18, 1.1], { variantId: 'cobalt_can' }),
        obj('farm-depot', wid, 'data-transport-station', 'Sustainable Distribution Depot', [10.4, 0, 3.4], [0, -0.45, 0], [1.08, 1.08, 1.08], { animation: 'pulse' }),
        obj('farm-waterfall', wid, 'emerald-waterfall-plaza', 'Irrigation Spring Terrace', [-1.2, 0, -13.2], [0, 0, 0], [1.15, 1.15, 1.15]),
        obj('farm-crop-1', wid, 'luminous-flower-cluster', 'Cultivation Plot West', [-6.4, 0, 3.8], [0, 0.2, 0], [1.55, 1.35, 1.55], { animation: 'pulse' }),
        obj('farm-crop-2', wid, 'luminous-flower-cluster', 'Cultivation Plot Center', [-1.8, 0, 4.4], [0, 0.8, 0], [1.55, 1.35, 1.55], { animation: 'pulse' }),
        obj('farm-crop-3', wid, 'luminous-flower-cluster', 'Cultivation Plot East', [3.2, 0, 4.0], [0, 1.3, 0], [1.55, 1.35, 1.55], { animation: 'pulse' }),
        obj('farm-oak-1', wid, 'detailed-oak-tree', 'Orchard Canopy Oak W', [-13.8, 0, 2.2], [0, 0.3, 0], [1.18, 1.18, 1.18]),
        obj('farm-oak-2', wid, 'detailed-oak-tree', 'Orchard Canopy Oak NE', [7.8, 0, -12.2], [0, 1.0, 0], [1.15, 1.15, 1.15]),
        obj('farm-cypress-1', wid, 'conifer-cypress-tree', 'Windbreak Cypress W', [-14.2, 0, -11.5], [0, 0, 0], [1.15, 1.15, 1.15]),
        obj('farm-carrier', wid, 'carrier-folder', 'Harvest Logistics Shuttle', [6.2, 0.55, 7.2], [0, -0.35, 0], [1.12, 1.12, 1.12], { animation: 'hover' }),
        obj('farm-lee', wid, 'agent-lee-entity', 'Agent Lee — Sustainability Steward', [0, 0, 7.2], [0, 0, 0], [1.12, 1.12, 1.12], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('farm-healer', wid, 'digital-light-being', 'Amber Cultivation Specialist', [-4.2, 0, 6.6], [0, 0.45, 0], [1.04, 1.04, 1.04], { variantId: 'amber_healer', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 9.0]),
      ],
    };
  }

  // 14. TOWN WORLD — Community, Personal Property, Local Businesses & Neighborhood Development
  if (wid === 'town-world') {
    return {
      ...meta,
      cameraPosition: [18, 11.5, 22],
      cameraTarget: [0, 2.2, -1],
      objects: [
        obj('town-home-nw', wid, 'modern-two-story-house', 'Oakridge Citizen Residence', [-10.5, 0, -7.2], [0, 0.38, 0], [1.08, 1.08, 1.08]),
        obj('town-home-ne', wid, 'modern-two-story-house', 'Sunview Neighborhood Home', [10.5, 0, -7.2], [0, -0.38, 0], [1.08, 1.08, 1.08]),
        obj('town-home-se', wid, 'modern-two-story-house', 'Courtyard Family Residence', [11.2, 0, 4.2], [0, -0.55, 0], [1.04, 1.04, 1.04]),
        obj('town-shop', wid, 'enterable-office-pavilion', 'Main Street Local Business Hub', [0, 0, -7.8], [0, 0, 0], [1.16, 1.16, 1.16], { variantId: 'warm' }),
        obj('town-block', wid, 'silicon-midrise-block', 'Neighborhood Studio & Lofts', [-10.8, 0, 3.4], [0, 0.3, 0], [0.95, 0.92, 0.95], { variantId: 'gold_block' }),
        obj('town-street', wid, 'civic-street-avenue', 'Town Square Main Street', [0, 0, 3.8], [0, 0, 0], [1.05, 1, 1.05], { collision: false }),
        obj('town-signal', wid, 'traffic-signal-post', 'Main Street Crossing Signal', [-3.0, 0, 6.2], [0, 0, 0], [0.94, 0.94, 0.94]),
        obj('town-oak-1', wid, 'detailed-oak-tree', 'Town Square Oak W', [-5.8, 0, -1.8], [0, 0.5, 0], [1.12, 1.12, 1.12]),
        obj('town-oak-2', wid, 'detailed-oak-tree', 'Town Square Oak E', [5.8, 0, -1.8], [0, 1.2, 0], [1.12, 1.12, 1.12]),
        obj('town-flowers', wid, 'luminous-flower-cluster', 'Community Garden Square', [0, 0, -1.8], [0, 0, 0], [1.35, 1.35, 1.35], { animation: 'pulse' }),
        obj('town-lamp-1', wid, 'circuit-street-lamp', 'Main Street Lamp W', [-3.2, 0, 1.4], [0, 0, 0], [1, 1, 1], { collision: false }),
        obj('town-lamp-2', wid, 'circuit-street-lamp', 'Main Street Lamp E', [3.2, 0, 1.4], [0, 0, 0], [1, 1, 1], { collision: false }),
        obj('town-lee', wid, 'agent-lee-entity', 'Agent Lee — Community Host', [0.4, 0, 6.4], [0, 0, 0], [1.12, 1.12, 1.12], { animation: 'hover', interaction: { type: 'guide' } }),
        obj('town-neighbor', wid, 'digital-light-being', 'Emerald Neighborhood Guide', [4.4, 0, 5.4], [0, -0.4, 0], [1.04, 1.04, 1.04], { variantId: 'emerald_guardian', animation: 'hover' }),
        makeReturnPortal(wid, [-12.5, 0, 8.8]),
      ],
    };
  }

  // 15. DIGITAL BRAIN WORLD — Knowledge, Intelligence, Learning & Agent Lee's Cognitive Architecture
  if (wid === 'digital-brain-world') {
    return {
      ...meta,
      cameraPosition: [0, 9.5, 23],
      cameraTarget: [0, 4.2, -2],
      objects: [
        obj('db-tree', wid, 'continuum-light-tree', 'Sovereign Synaptic Knowledge Tree', [0, 0, -4.5], [0, 0, 0], [1.26, 1.26, 1.26], { animation: 'orbit' }),
        obj('db-llm-w', wid, 'mechanical-llm-machine', 'Left Hemisphere Reasoning Core', [-9.8, 0, -5.2], [0, 0.55, 0], [1.08, 1.08, 1.08], { animation: 'rotate' }),
        obj('db-llm-e', wid, 'mechanical-llm-machine', 'Right Hemisphere Creative Core', [9.8, 0, -5.2], [0, -0.55, 0], [1.08, 1.08, 1.08], { variantId: 'cryo_core', animation: 'rotate' }),
        obj('db-cpu', wid, 'leeway-central-cpu', 'Agent Lee Cognitive Matrix', [0, 0, 2.2], [0, 0, 0], [1.08, 1.08, 1.08], { animation: 'pulse' }),
        obj('db-orrery-w', wid, 'celestial-orrery-spire', 'Memory Graph Orrery W', [-11.5, 0, 3.8], [0, 0, 0], [0.88, 0.88, 0.88], { animation: 'orbit' }),
        obj('db-orrery-e', wid, 'celestial-orrery-spire', 'Ethics & Integrity Orrery E', [11.5, 0, 3.8], [0, 0, 0], [0.88, 0.88, 0.88], { animation: 'orbit' }),
        obj('db-ram-n', wid, 'memory-dimm-bank', 'Long-Term Continuum Memory Bank', [0, 0, -14.2], [0, 0, 0], [1.22, 1.22, 1.22], { animation: 'pulse' }),
        obj('db-android-1', wid, 'mechanical-android-model', 'L-E-E-W-A-Y Logic Verifier', [-5.2, 0, 1.5], [0, 0.45, 0], [1.1, 1.1, 1.1], { variantId: 'llm_cyan', animation: 'pulse' }),
        obj('db-android-2', wid, 'mechanical-android-model', 'Adaptive Learning Synthesizer', [5.2, 0, 1.5], [0, -0.45, 0], [1.1, 1.1, 1.1], { variantId: 'audio_violet', animation: 'pulse' }),
        obj('db-scholar-1', wid, 'digital-light-being', 'Sapphire Knowledge Scholar', [-4.4, 0, 6.4], [0, 0.4, 0], [1.04, 1.04, 1.04], { variantId: 'sapphire_scholar', animation: 'hover' }),
        obj('db-scholar-2', wid, 'digital-light-being', 'Violet Memory Architect', [4.4, 0, 6.4], [0, -0.4, 0], [1.04, 1.04, 1.04], { variantId: 'violet_creator', animation: 'hover' }),
        obj('db-lee', wid, 'agent-lee-entity', 'Agent Lee — Cognitive Architect', [0, 0, 8.2], [0, 0, 0], [1.18, 1.18, 1.18], { variantId: 'continuum_cyan', animation: 'hover', interaction: { type: 'guide' } }),
        makeReturnPortal(wid, [-12.5, 0, 9.2]),
      ],
    };
  }

  // Remaining tailored worlds (Agent Skills, Vision, CRM & ERP, Voice Fabric, Diagnostics, Content Vault)
  const isCampus = spec.environment === 'employment_campus';
  const isCelestial = spec.environment === 'celestial_void';
  const objs: PlacedObjectRecord[] = [
    makeReturnPortal(wid, [-12.2, 0, 8.2]),
    obj(`${wid}-lee`, wid, 'agent-lee-entity', spec.headAgent, [0, 0, 6.4], [0, 0, 0], [1.1, 1.1, 1.1], {
      variantId: isCelestial ? 'continuum_cyan' : 'sovereign_gold',
      animation: 'hover',
      interaction: { type: 'guide', label: `Speak with ${spec.headAgent}` },
    }),
  ];

  if (isCampus) {
    objs.push(
      obj(`${wid}-hq`, wid, 'futuristic-office-tower', `${spec.name} Tower`, [-7.2, 0, -8.2], [0, 0.25, 0], [1.08, 1.08, 1.08]),
      obj(`${wid}-pav`, wid, 'enterable-office-pavilion', `${spec.name} Pavilion`, [1.5, 0, -3.2], [0, 0, 0], [1.12, 1.12, 1.12]),
      obj(`${wid}-waterfall`, wid, 'emerald-waterfall-plaza', `${spec.name} Cascade`, [9.2, 0, -8.0], [0, -0.4, 0], [1.0, 1.0, 1.0]),
      obj(`${wid}-console`, wid, 'holographic-command-station', `${spec.name} Command Deck`, [-3.2, 0, 3.8], [0, 0.3, 0], [1.08, 1.08, 1.08], { variantId: 'gold_telemetry' }),
      obj(`${wid}-cypress`, wid, 'conifer-cypress-tree', 'Courtyard Cypress', [7.2, 0, 4.5], [0, 0.4, 0], [1.1, 1.1, 1.1]),
      obj(`${wid}-dlb`, wid, 'digital-light-being', `${spec.name} Specialist`, [4.8, 0, 1.8], [0, -0.5, 0], [1.04, 1.04, 1.04], { variantId: 'emerald_guardian', animation: 'hover' })
    );
  } else if (isCelestial) {
    objs.push(
      obj(`${wid}-orrery`, wid, 'celestial-orrery-spire', `${spec.name} Resonance Core`, [0, 0, -2.0], [0, 0, 0], [1.22, 1.22, 1.22], { animation: 'orbit' }),
      obj(`${wid}-tower-l`, wid, 'modular-skyscraper', 'West Telemetry Spire', [-9.8, 0, -7.2], [0, 0.35, 0], [0.95, 1.05, 0.95], { variantId: 'gold' }),
      obj(`${wid}-tower-r`, wid, 'futuristic-office-tower', 'East Signal Tower', [9.8, 0, -6.8], [0, -0.35, 0], [0.95, 1.05, 0.95]),
      obj(`${wid}-console`, wid, 'holographic-command-station', `${spec.name} Observatory Console`, [0, 0, 3.2], [0, 0, 0], [1.1, 1.1, 1.1], { variantId: 'cyan_holo' }),
      obj(`${wid}-carrier`, wid, wid === 'voice-fabric-world' ? 'carrier-audio' : 'carrier-image', `${spec.name} Shuttle`, [6.0, 0.6, 4.2], [0, -0.5, 0], [1.12, 1.12, 1.12], { animation: 'hover' }),
      obj(`${wid}-dlb-1`, wid, 'digital-light-being', `${spec.name} Weaver`, [-5.4, 0, 2.2], [0, 0.6, 0], [1.04, 1.04, 1.04], { variantId: 'violet_creator', animation: 'hover' }),
      obj(`${wid}-dlb-2`, wid, 'digital-light-being', `${spec.name} Steward`, [5.4, 0, -2.5], [0, -0.6, 0], [1.04, 1.04, 1.04], { variantId: 'sapphire_scholar', animation: 'hover' })
    );
  } else {
    objs.push(
      obj(`${wid}-core`, wid, 'heatsink-skyscraper', `${spec.name} Citadel`, [0, 0, -9.2], [0, 0, 0], [1.1, 1.1, 1.1]),
      obj(`${wid}-mid-w`, wid, 'silicon-midrise-block', 'West Data Campus Wing', [-10.0, 0, -4.0], [0, 0.2, 0], [1.08, 1.08, 1.08]),
      obj(`${wid}-mid-e`, wid, 'futuristic-office-tower', 'East Systems Tower', [10.0, 0, -4.5], [0, -0.2, 0], [1.05, 1.05, 1.05], { variantId: 'amber' }),
      obj(`${wid}-waterfall`, wid, 'emerald-waterfall-plaza', 'Cooling Waterfall Plaza', [-7.2, 0, -11.5], [0, 0.4, 0], [0.95, 0.95, 0.95]),
      obj(`${wid}-console`, wid, 'holographic-command-station', `${spec.name} Telemetry Deck`, [0, 0, 1.8], [0, 0, 0], [1.12, 1.12, 1.12]),
      obj(`${wid}-ram`, wid, 'memory-dimm-bank', 'High-Speed Cache Array', [8.4, 0, 4.4], [0, Math.PI / 2, 0], [1.08, 1.08, 1.08], { animation: 'pulse' }),
      obj(`${wid}-cap`, wid, 'capacitor-tower', 'Power Substation', [8.8, 0, -11.0], [0, 0, 0], [1.08, 1.08, 1.08]),
      obj(`${wid}-carrier`, wid, wid === 'content-vault-world' ? 'carrier-archive' : 'carrier-folder', `${spec.name} Carrier`, [3.6, 0.55, 4.8], [0, -0.3, 0], [1.1, 1.1, 1.1], { animation: 'hover' }),
      obj(`${wid}-dlb`, wid, 'digital-light-being', `${spec.name} Engineer`, [-4.8, 0, 3.6], [0, 0.5, 0], [1.04, 1.04, 1.04], { variantId: 'cyan_engineer', animation: 'hover' })
    );
  }

  return {
    ...meta,
    cameraPosition: [19, 13, 22],
    cameraTarget: [0, 2.4, 0],
    objects: objs,
  };
}

export function createCanonicalWorlds(): WorldRecord[] {
  const now = new Date().toISOString();

  // Build all 16 Socketed Sovereign World-Within-Worlds Portal Domes around the Motherboard Ring
  const ringPortalObjects: PlacedObjectRecord[] = SOVEREIGN_WORLD_RING.map((spec) => {
    const rad = (spec.angleDeg * Math.PI) / 180;
    const x = Number((Math.sin(rad) * spec.radius).toFixed(2));
    const z = Number((-Math.cos(rad) * spec.radius).toFixed(2));
    return obj(
      `mb-portal-${spec.id}`,
      'motherboard-district',
      'sovereign-world-dome',
      spec.name,
      [x, 0, z],
      [0, -rad, 0],
      [1.08, 1.08, 1.08],
      {
        variantId: spec.variantId,
        animation: 'orbit',
        interaction: {
          type: 'enter_world',
          targetWorldId: spec.id,
          label: spec.name,
          badgeText: spec.badgeText,
          accentColor: spec.accentColor,
        },
      }
    );
  });

  // Build all 8 Far-Off Outer-Space Disconnected Worlds (Encased in Protective Celestial Spheres!)
  const orbitalSphereObjects: PlacedObjectRecord[] = ORBITAL_SPHERE_WORLDS.map((spec) =>
    obj(
      `mb-orbital-${spec.id}`,
      'motherboard-district',
      'orbital-sphere-world',
      spec.name,
      spec.orbitPosition,
      [0, 0, 0],
      [1.18, 1.18, 1.18],
      {
        variantId: spec.variantId,
        animation: 'hover',
        interaction: {
          type: 'enter_world',
          targetWorldId: spec.id,
          label: spec.name,
          badgeText: 'ORBITAL SPHERE',
          accentColor: spec.accentColor,
        },
      }
    )
  );

  const cpuPadApothem = 6.05 * 1.32 * Math.cos(Math.PI / 8);
  const stargateBaseHalfDepth = (1.5 * 0.86) / 2;
  const stargateCenterOffset = cpuPadApothem + stargateBaseHalfDepth;
  const stargateDiagonalOffset = stargateCenterOffset * Math.SQRT1_2;

  // HUB WORLD: LEEWAY SOVEREIGN MOTHERBOARD ("A WORLD IN WORLDS" + EMERALD-GOLD MOTHERBOARD CITY)
  const motherboard: WorldRecord = {
    id: 'motherboard-district',
    name: 'LeeWay Sovereign Motherboard',
    subtitle: 'A World in Worlds — Central CPU, Multi-Color Dual GPU, USB Arrays, 16 Socketed Worlds & 13 Outer Sphere Worlds',
    department: 'LeeWay Sovereign Ecosystem',
    headAgent: 'Agent Lee',
    environment: 'motherboard_cosmos',
    parentWorldId: null,
    accentColor: '#f59e0b',
    badgeText: 'MOTHERBOARD HUB',
    referenceImage: './assets/aistudio/image_6af13174.png',
    secondaryReferenceImage: './assets/aistudio/image_243e4ea8.png',
    educationalMission:
      'Welcome to LeeWay Industries — an interactive 3D digital civilization uniting 16 motherboard-socketed worlds and 13 outer orbital sphere worlds around a living processor and enlarged Dual Integrated GPU.',
    productInfo:
      '29 interconnected and orbital Sovereign Worlds, the enlarged multi-color Dual Integrated GPU, USB edge arrays, autonomous citizens, and a Sun/Moon day-night cycle. This public motherboard is read-only.',
    revision: 1,
    savedAt: now,
    // Hero dramatic perspective matching image_6af13174.png: central gold CPU, 16 glowing world domes, skyline & cosmic planet/nebula
    cameraPosition: [0, 21.5, 42.5],
    cameraTarget: [0, 3.6, -5.5],
    objects: [
      // === CENTRAL GOLDEN LEEWAY CPU CORE ===
      obj('mb-cpu-core', 'motherboard-district', 'leeway-central-cpu', 'LeeWay Central CPU Core', [0, 0, 0], [0, 0, 0], [1.32, 1.32, 1.32], {
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Inspect LeeWay Core Processor' },
      }),
      obj('mb-agent-lee', 'motherboard-district', 'agent-lee-entity', 'Agent Lee — Ecosystem Guide', [0, 0, 7.8], [0, 0, 0], [1.2, 1.2, 1.2], {
        animation: 'hover',
        interaction: { type: 'guide', label: 'Meet Agent Lee' },
      }),

      // Four connected Stargates touch the CPU pad; their approaches remain pedestrian-only.
      obj('mb-stargate-north', 'motherboard-district', 'dimensional-portal-ring', 'Northwest Stargate — Content Foundry', [-stargateDiagonalOffset, 0, -stargateDiagonalOffset], [0, Math.PI / 4, 0], [0.86, 0.86, 0.86], {
        collision: false,
        interaction: {
          type: 'enter_world',
          targetWorldId: 'content-foundry-world',
          label: 'Stargate to Content Foundry World',
          badgeText: 'STARGATE',
          accentColor: '#f59e0b',
        },
      }),
      obj('mb-stargate-east', 'motherboard-district', 'dimensional-portal-ring', 'Northeast Stargate — Model Hub', [stargateDiagonalOffset, 0, -stargateDiagonalOffset], [0, -Math.PI / 4, 0], [0.86, 0.86, 0.86], {
        collision: false,
        interaction: {
          type: 'enter_world',
          targetWorldId: 'model-hub-world',
          label: 'Stargate to Model Hub World',
          badgeText: 'STARGATE',
          accentColor: '#38bdf8',
        },
      }),
      obj('mb-stargate-south', 'motherboard-district', 'dimensional-portal-ring', 'Southeast Stargate — Watch-Win-Sale', [stargateDiagonalOffset, 0, stargateDiagonalOffset], [0, (5 * Math.PI) / 4, 0], [0.86, 0.86, 0.86], {
        collision: false,
        interaction: {
          type: 'enter_world',
          targetWorldId: 'watch-win-sale-world',
          label: 'Stargate to Watch-Win-Sale World',
          badgeText: 'STARGATE',
          accentColor: '#f472b6',
        },
      }),
      obj('mb-stargate-west', 'motherboard-district', 'dimensional-portal-ring', 'Southwest Stargate — LeeWay GPU', [-stargateDiagonalOffset, 0, stargateDiagonalOffset], [0, (3 * Math.PI) / 4, 0], [0.86, 0.86, 0.86], {
        collision: false,
        interaction: {
          type: 'enter_world',
          targetWorldId: 'leeway-gpu-forge-world',
          label: 'Stargate to LeeWay GPU World',
          badgeText: 'STARGATE',
          accentColor: '#22d3ee',
        },
      }),

      // === LEEWAY GPU POWER PLANT & MOTHERBOARD EDGE I/O ===
      obj('mb-dual-gpu', 'motherboard-district', 'dual-integrated-gpu', 'LeeWay Advanced Digital GPU', [-31.5, 0, 48.0], [0, 0, 0], [2.35, 2.45, 1.75], {
        variantId: 'sovereign_dual',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'LeeWay Advanced Digital GPU' },
      }),
      obj('mb-usb-south-center', 'motherboard-district', 'usb-io-backplane', 'South-East Sovereign USB-C & Thunderbolt Ports', [6.5, 0, 64.2], [0, 0, 0], [1.18, 1.18, 1.18], {
        variantId: 'gold_usb',
        interaction: { type: 'inspect', label: 'South Sovereign USB 3.2 & Thunderbolt Edge Ports' },
      }),
      obj('mb-usb-west', 'motherboard-district', 'usb-io-backplane', 'West SuperSpeed USB & Thunderbolt Edge Array', [-64.2, 0, 14.0], [0, -Math.PI / 2, 0], [1.18, 1.18, 1.18], {
        variantId: 'titanium_usb',
        interaction: { type: 'inspect', label: 'West Motherboard USB 3.2 & USB-C Edge Array' },
      }),
      obj('mb-usb-east', 'motherboard-district', 'usb-io-backplane', 'East Sovereign USB & Display Edge Array', [64.2, 0, -18.0], [0, Math.PI / 2, 0], [1.18, 1.18, 1.18], {
        variantId: 'gold_usb',
        interaction: { type: 'inspect', label: 'East Sovereign USB-C & Bus Edge Array' },
      }),
      obj('mb-usb-north-west', 'motherboard-district', 'usb-io-backplane', 'North-West Rear USB 3.2 & USB-C I/O Bank', [-24.0, 0, -64.2], [0, Math.PI, 0], [1.18, 1.18, 1.18], {
        variantId: 'titanium_usb',
        interaction: { type: 'inspect', label: 'North-West Rear USB 3.2 & USB-C Edge Bank' },
      }),
      obj('mb-usb-north-east', 'motherboard-district', 'usb-io-backplane', 'North-East Rear Sovereign USB & Thunderbolt Bank', [24.0, 0, -64.2], [0, Math.PI, 0], [1.18, 1.18, 1.18], {
        variantId: 'gold_usb',
        interaction: { type: 'inspect', label: 'North-East Rear USB & Thunderbolt Edge Bank' },
      }),

      // === INNER MACRO MOTHERBOARD HARDWARE RING (Heatsinks, RAM Banks, Electrolytic Capacitors — image_243e4ea8.png) ===
      obj('mb-ram-east', 'motherboard-district', 'memory-dimm-bank', 'DDR Bus Bank East', [8.8, 0, 0], [0, Math.PI / 2, 0], [1.12, 1.12, 1.12], { animation: 'pulse' }),
      obj('mb-ram-west', 'motherboard-district', 'memory-dimm-bank', 'DDR Bus Bank West', [-8.8, 0, 0], [0, Math.PI / 2, 0], [1.12, 1.12, 1.12], { variantId: 'carbon_gold', animation: 'pulse' }),
      obj('mb-cap-ne', 'motherboard-district', 'capacitor-tower', 'Electrolytic Bank NE', [8.6, 0, -8.6], [0, 0, 0], [1.08, 1.14, 1.08]),
      obj('mb-cap-nw', 'motherboard-district', 'capacitor-tower', 'Electrolytic Bank NW', [-8.6, 0, -8.6], [0, 0, 0], [1.08, 1.14, 1.08], { variantId: 'cobalt_can' }),
      obj('mb-cap-se', 'motherboard-district', 'capacitor-tower', 'Electrolytic Bank SE', [8.6, 0, 8.6], [0, 0, 0], [1.06, 1.1, 1.06]),
      obj('mb-cap-sw', 'motherboard-district', 'capacitor-tower', 'Electrolytic Bank SW', [-8.6, 0, 8.6], [0, 0, 0], [1.06, 1.1, 1.06], { variantId: 'cobalt_can' }),

      // === EMBEDDED TECHNOLOGY REGIONS (physical visuals; service claims remain unconnected) ===
      obj('mb-tech-neural', 'motherboard-district', 'motherboard-neural-accelerator', 'Neural Accelerator Region', [11.8, 0, -7.2], [0, Math.PI / 2, 0], [0.9, 0.9, 0.9], {
        variantId: 'neural_cyan',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Neural Accelerator · VISUAL_ONLY' },
      }),
      obj('mb-tech-vision', 'motherboard-district', 'motherboard-machine-vision', 'Machine Vision & Optical Processor', [-11.8, 0, -7.2], [0, -Math.PI / 2, 0], [0.9, 0.9, 0.9], {
        variantId: 'vision_cyan',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Machine Vision Processor · VISUAL_ONLY' },
      }),
      obj('mb-tech-robotics', 'motherboard-district', 'motherboard-robotics-controller', 'Robotics & Precision Motion Controller', [-11.8, 0, 7.2], [0, -Math.PI / 2, 0], [0.9, 0.9, 0.9], {
        variantId: 'motion_gold',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Robotics Controller · VISUAL_ONLY' },
      }),
      obj('mb-tech-communications', 'motherboard-district', 'motherboard-communications', 'Wireless & Continuum Communications', [11.8, 0, 7.2], [0, Math.PI / 2, 0], [0.9, 0.9, 0.9], {
        variantId: 'continuum_green',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Continuum Communications · VISUAL_ONLY' },
      }),
      obj('mb-tech-engineering', 'motherboard-district', 'motherboard-engineering', 'Embedded Engineering Interface', [19.5, 0, -10.5], [0, Math.PI / 2, 0], [0.86, 0.86, 0.86], {
        variantId: 'engineering_violet',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Engineering Interface · VISUAL_ONLY' },
      }),
      obj('mb-tech-diagnostics', 'motherboard-district', 'motherboard-diagnostics', 'Thermal & Diagnostics Controller', [-19.5, 0, 10.5], [0, -Math.PI / 2, 0], [0.86, 0.86, 0.86], {
        variantId: 'diagnostic_red',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Diagnostics Controller · VISUAL_ONLY' },
      }),
      obj('mb-tech-microcontroller', 'motherboard-district', 'motherboard-microcontroller-array', 'Embedded Microcontroller Array', [17.0, 0, -9.0], [0, Math.PI / 2, 0], [0.82, 0.82, 0.82], {
        variantId: 'mcu_teal',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Microcontroller Array · VISUAL_ONLY' },
      }),
      obj('mb-tech-power', 'motherboard-district', 'motherboard-voltage-regulator', 'Voltage Regulation Assembly', [17.0, 0, 9.0], [0, Math.PI / 2, 0], [0.82, 0.82, 0.82], {
        variantId: 'power_copper',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Voltage Regulators · VISUAL_ONLY' },
      }),
      obj('mb-tech-network', 'motherboard-district', 'motherboard-network-controller', 'Network Controller Chip', [-17.0, 0, -9.0], [0, -Math.PI / 2, 0], [0.82, 0.82, 0.82], {
        variantId: 'network_cyan',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Network Controller · VISUAL_ONLY' },
      }),
      obj('mb-tech-wireless', 'motherboard-district', 'motherboard-wireless-chip', 'Wireless Communication Chip', [-17.0, 0, 9.0], [0, -Math.PI / 2, 0], [0.82, 0.82, 0.82], {
        variantId: 'wireless_violet',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Wireless Chip · VISUAL_ONLY' },
      }),
      obj('mb-tech-sensor', 'motherboard-district', 'motherboard-sensor-controller', 'Sensor & Environmental Controller', [23.0, 0, -15.0], [0, Math.PI / 2, 0], [0.78, 0.78, 0.78], {
        variantId: 'sensor_lime',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Sensor Controller · VISUAL_ONLY' },
      }),
      obj('mb-tech-storage', 'motherboard-district', 'motherboard-storage-module', 'Embedded Storage Module', [-23.0, 0, -15.0], [0, -Math.PI / 2, 0], [0.78, 0.78, 0.78], {
        variantId: 'storage_slate',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Embedded Storage · VISUAL_ONLY' },
      }),
      obj('mb-tech-pcie', 'motherboard-district', 'motherboard-pcie-interface', 'PCIe Communication Interface', [23.0, 0, 15.0], [0, Math.PI / 2, 0], [0.78, 0.78, 0.78], {
        variantId: 'pcie_gold',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'PCIe Interface · VISUAL_ONLY' },
      }),
      obj('mb-tech-heatsink', 'motherboard-district', 'motherboard-heatsink-assembly', 'Thermal Cooling Assembly', [-23.0, 0, 15.0], [0, -Math.PI / 2, 0], [0.78, 0.78, 0.78], {
        variantId: 'cooling_cyan',
        animation: 'pulse',
        interaction: { type: 'inspect', label: 'Cooling Assembly · VISUAL_ONLY' },
      }),

      // === INNER MOTHERBOARD CITY DISTRICTS (Emerald-Gold Architecture between CPU Core & 16 World Domes) ===
      obj('mb-ne-heatsink', 'motherboard-district', 'heatsink-skyscraper', 'Thermal Fin Citadel NE', [14.0, 0, -12.0], [0, 0, 0], [0.96, 0.96, 0.96]),
      obj('mb-ne-office', 'motherboard-district', 'futuristic-office-tower', 'Commerce Spire NE', [16.5, 0, -5.2], [0, -0.3, 0], [0.88, 0.92, 0.88], { variantId: 'amber' }),
      obj('mb-ne-midrise', 'motherboard-district', 'silicon-midrise-block', 'East Circuit Arcade', [6.6, 0, -16.8], [0, 0, 0], [0.92, 0.96, 0.92], { variantId: 'gold_block' }),

      obj('mb-nw-heatsink', 'motherboard-district', 'heatsink-skyscraper', 'Cryo-Fin Compute Tower NW', [-14.0, 0, -12.0], [0, 0, 0], [0.96, 0.96, 0.96], { variantId: 'cryo_fin' }),
      obj('mb-nw-sky', 'motherboard-district', 'modular-skyscraper', 'Continuum Spire NW', [-16.5, 0, -5.2], [0, 0.25, 0], [0.85, 0.88, 0.85]),
      obj('mb-nw-midrise', 'motherboard-district', 'silicon-midrise-block', 'Data Fabric Block NW', [-6.6, 0, -16.8], [0, 0, 0], [0.92, 0.96, 0.92]),

      obj('mb-sw-station', 'motherboard-district', 'data-transport-station', 'Central Data Transit Station', [-13.0, 0, 11.6], [0, 0.35, 0], [1.0, 1.0, 1.0], { animation: 'pulse' }),
      obj('mb-sw-pavilion', 'motherboard-district', 'enterable-office-pavilion', 'Creator Welcome Pavilion', [-16.0, 0, 5.0], [0, 0.2, 0], [0.9, 0.9, 0.9]),
      obj('mb-sw-midrise', 'motherboard-district', 'silicon-midrise-block', 'South Tech Lofts SW', [-6.8, 0, 15.5], [0, 0, 0], [0.92, 0.92, 0.92], { variantId: 'gold_block' }),

      obj('mb-se-heatsink', 'motherboard-district', 'heatsink-skyscraper', 'Apex Gold Megatower SE', [14.0, 0, 12.0], [0, 0, 0], [0.96, 0.96, 0.96]),
      obj('mb-se-office', 'motherboard-district', 'futuristic-office-tower', 'Sovereign Exchange Tower', [16.5, 0, 5.2], [0, -0.35, 0], [0.88, 0.92, 0.88], { variantId: 'cobalt' }),
      obj('mb-se-midrise', 'motherboard-district', 'silicon-midrise-block', 'Commerce Terrace SE', [6.8, 0, 15.5], [0, 0, 0], [0.92, 0.92, 0.92]),

      // Connected Real Civic Street Avenues, Crosswalks, Functional Traffic Signals & Skybridges (Separate from PCB traces!)
      obj('mb-street-s', 'motherboard-district', 'civic-street-avenue', 'South Sovereign Boulevard', [0, 0, 13.5], [0, 0, 0], [1, 1, 1], { collision: false }),
      obj('mb-street-e', 'motherboard-district', 'civic-street-avenue', 'East Commerce Avenue', [14.5, 0, 0], [0, Math.PI / 2, 0], [1, 1, 1], { collision: false }),
      obj('mb-street-w', 'motherboard-district', 'civic-street-avenue', 'West Continuum Avenue', [-14.5, 0, 0], [0, Math.PI / 2, 0], [1, 1, 1], { collision: false }),
      obj('mb-signal-s', 'motherboard-district', 'traffic-signal-post', 'South Boulevard Traffic Signal', [-3.1, 0, 17.8], [0, 0, 0], [0.95, 0.95, 0.95]),
      obj('mb-signal-e', 'motherboard-district', 'traffic-signal-post', 'East Commerce Traffic Signal', [18.5, 0, 3.1], [0, -Math.PI / 2, 0], [0.95, 0.95, 0.95], { variantId: 'gold_signal' }),
      obj('mb-bridge-s', 'motherboard-district', 'circuit-skybridge', 'South Core Skybridge', [0, 0, 15.4], [0, 0, 0], [0.96, 0.96, 0.96]),
      obj('mb-bridge-n', 'motherboard-district', 'circuit-skybridge', 'North Compute Skybridge', [0, 0, -17.2], [0, 0, 0], [0.96, 0.96, 0.96], { variantId: 'cyan_span' }),
      obj('mb-lamp-1', 'motherboard-district', 'circuit-street-lamp', 'Core Lamp SE', [2.8, 0, 10.8], [0, 0, 0], [1, 1, 1], { collision: false }),
      obj('mb-lamp-2', 'motherboard-district', 'circuit-street-lamp', 'Core Lamp SW', [-2.8, 0, 10.8], [0, 0, 0], [1, 1, 1], { collision: false }),
      obj('mb-lamp-3', 'motherboard-district', 'circuit-street-lamp', 'Core Lamp NE', [2.8, 0, -14.8], [0, 0, 0], [1, 1, 1], { variantId: 'cool_cyan', collision: false }),
      obj('mb-lamp-4', 'motherboard-district', 'circuit-street-lamp', 'Core Lamp NW', [-2.8, 0, -14.8], [0, 0, 0], [1, 1, 1], { variantId: 'cool_cyan', collision: false }),

      // Active Digital Data Carriers gliding along the motherboard avenues (stopping at red signals!)
      obj('mb-carrier-pdf', 'motherboard-district', 'carrier-pdf', 'PDF Carrier Unit 01', [-1.1, 0.45, 13.8], [0, 0, 0], [1, 1, 1], { animation: 'carrier_glide', interaction: { type: 'launch_carrier' } }),
      obj('mb-carrier-app', 'motherboard-district', 'carrier-app', 'App Carrier Unit 02', [1.1, 0.45, 11.2], [0, Math.PI, 0], [1, 1, 1], { animation: 'carrier_glide', interaction: { type: 'launch_carrier' } }),
      obj('mb-carrier-folder', 'motherboard-district', 'carrier-folder', 'Vault Folder Carrier', [-14.0, 0.5, 0.9], [0, Math.PI / 2, 0], [1, 1, 1], { animation: 'hover' }),
      obj('mb-carrier-video', 'motherboard-district', 'carrier-video', 'Foundry Video Carrier', [14.0, 0.5, -0.9], [0, -Math.PI / 2, 0], [1, 1, 1], { animation: 'hover' }),

      // Hollow Digital Light Being Stewards & Mechanical Computational Android around Central CPU Plaza
      obj('mb-dlb-1', 'motherboard-district', 'digital-light-being', 'Emerald Guardian Steward', [5.0, 0, 6.4], [0, -0.5, 0], [1.05, 1.05, 1.05], { variantId: 'emerald_guardian', animation: 'hover' }),
      obj('mb-dlb-2', 'motherboard-district', 'digital-light-being', 'Cyan Systems Engineer', [-5.0, 0, 6.2], [0, 0.6, 0], [1.05, 1.05, 1.05], { variantId: 'cyan_engineer', animation: 'hover' }),
      obj('mb-android-gpu', 'motherboard-district', 'mechanical-android-model', 'Quantum-GPU Compute Android', [6.2, 0, -10.8], [0, -0.8, 0], [1.1, 1.1, 1.1], { variantId: 'llm_cyan', animation: 'pulse' }),

      // === ALL 16 SOVEREIGN "WORLD WITHIN WORLDS" PORTAL DOMES ON THE MOTHERBOARD RING ===
      ...ringPortalObjects,

      // === ALL 8 FAR-OFF DISCONNECTED ORBITAL WORLDS ENCASED IN PROTECTIVE CELESTIAL SPHERES ===
      ...orbitalSphereObjects,
    ],
  };

  // Build all 16 connected nested worlds + 13 orbital sphere worlds = 29 Sovereign Worlds!
  const nestedWorlds = SOVEREIGN_WORLD_RING.map((spec) => buildSpecializedNestedWorld(spec, now));
  const orbitalWorlds = ORBITAL_SPHERE_WORLDS.map((spec) => {
    const base = buildSpecializedNestedWorld(spec, now);
    if (spec.id === 'leeway-gpu-forge-world') {
      base.cameraPosition = [0, 14, 46];
      base.cameraTarget = [0, 1.5, -2.5];
      base.objects.push(
        obj('gpu-forge-dual', spec.id, 'dual-integrated-gpu', 'Prime Sovereign GPU Power Plant', [0, 0, -2.5], [0, 0, 0], [2.3, 2.4, 1.8], { variantId: 'quantum_cyan', animation: 'pulse' }),
        obj('gpu-forge-android', spec.id, 'mechanical-android-model', 'Shader-Compute Android', [6.2, 0, 4.2], [0, -0.4, 0], [1.15, 1.15, 1.15], { variantId: 'code_emerald', animation: 'pulse' })
      );
    } else if (spec.id === 'device-bridge-world') {
      base.objects.push(
        obj('bridge-usb-hub', spec.id, 'usb-io-backplane', 'Universal USB-C / Thunderbolt Bridge', [0, 0, -3.5], [0, 0, 0], [1.25, 1.25, 1.25], { variantId: 'titanium_usb' })
      );
    } else if (spec.id === 'personal-universe-world') {
      base.objects.push(
        obj('pu-villa', spec.id, 'modern-two-story-house', 'Personal Sovereign Pool Villa', [7.2, 0, -2.5], [0, -0.4, 0], [1.08, 1.08, 1.08])
      );
    }
    return base;
  });

  return [motherboard, ...nestedWorlds, ...orbitalWorlds];
}

export function loadSavedWorlds(): WorldRecord[] {
  try {
    const raw = localStorage.getItem(WORLDS_STORAGE_KEY);
    if (!raw) return createCanonicalWorlds();
    const parsed = JSON.parse(raw) as WorldRecord[];
    if (!Array.isArray(parsed) || parsed.length < 24) {
      return createCanonicalWorlds();
    }

    const canonical = createCanonicalWorlds();
    const canonicalById = new Map(canonical.map((w) => [w.id, w]));

    // Non-destructive migration: add any new canonical signature worlds & sync renamed flagship titles
    const renamedIds = new Set(['watch-win-sale-world', 'hosting-cloud-world', 'leeway-gpu-forge-world']);
    parsed.forEach((w) => {
      if (renamedIds.has(w.id)) {
        const ref = canonicalById.get(w.id);
        if (ref) {
          w.name = ref.name;
          w.subtitle = ref.subtitle;
          w.educationalMission = ref.educationalMission;
          w.productInfo = ref.productInfo;
        }
      }
      if (w.id === 'leeway-gpu-forge-world' && Array.isArray(w.objects)) {
        if (
          w.cameraPosition[0] === 19 &&
          w.cameraPosition[1] === 13 &&
          w.cameraPosition[2] === 22 &&
          w.cameraTarget[0] === 0 &&
          w.cameraTarget[1] === 2.4 &&
          w.cameraTarget[2] === 0
        ) {
          w.cameraPosition = [0, 14, 46];
          w.cameraTarget = [0, 1.5, -2.5];
        }
        const innerGpu = w.objects.find((o) => o.instanceId === 'gpu-forge-dual');
        if (innerGpu && innerGpu.scale[0] < 2.25) {
          innerGpu.scale = [2.3, 2.4, 1.8];
        }
      }
    });

    const existingIds = new Set(parsed.map((w) => w.id));
    canonical.forEach((cw) => {
      if (!existingIds.has(cw.id)) {
        parsed.push(cw);
      }
    });

    // Non-destructive edge-hardware & orbital sphere migration on Motherboard Hub
    const hub = parsed.find((w) => w.id === 'motherboard-district' || w.parentWorldId === null);
    const canonicalHub = canonicalById.get('motherboard-district');
    if (hub && Array.isArray(hub.objects)) {
      hub.objects = hub.objects.filter((o) => o.instanceId !== 'mb-usb-south-west');
      const gpu = hub.objects.find((o) => o.instanceId === 'mb-dual-gpu');
      if (gpu) {
        if (
          Math.abs(gpu.position[0] + 31.5) > 0.1 ||
          Math.abs(gpu.position[2] - 48.0) > 0.1 ||
          gpu.scale[0] < 2.25
        ) {
          gpu.position = [-31.5, 0, 48.0];
          gpu.rotation = [0, 0, 0];
          gpu.scale = [2.35, 2.45, 1.75];
        }
        gpu.name = 'LeeWay Advanced Digital GPU';
        gpu.interaction = { type: 'inspect', label: 'LeeWay Advanced Digital GPU' };
      }
      const usbWest = hub.objects.find((o) => o.instanceId === 'mb-usb-west');
      if (usbWest && Math.abs(usbWest.position[0]) < 55) {
        usbWest.position = [-64.2, 0, 14.0];
        usbWest.rotation = [0, -Math.PI / 2, 0];
      }
      const usbEast = hub.objects.find((o) => o.instanceId === 'mb-usb-east');
      if (usbEast && Math.abs(usbEast.position[0]) < 55) {
        usbEast.position = [64.2, 0, -18.0];
        usbEast.rotation = [0, Math.PI / 2, 0];
      }
      const edgeUsbAdditions: PlacedObjectRecord[] = [
        obj('mb-usb-south-center', 'motherboard-district', 'usb-io-backplane', 'South-East Sovereign USB-C & Thunderbolt Ports', [6.5, 0, 64.2], [0, 0, 0], [1.18, 1.18, 1.18], {
          variantId: 'gold_usb',
          interaction: { type: 'inspect', label: 'South Sovereign USB 3.2 & Thunderbolt Edge Ports' },
        }),
        obj('mb-usb-north-west', 'motherboard-district', 'usb-io-backplane', 'North-West Rear USB 3.2 & USB-C I/O Bank', [-24.0, 0, -64.2], [0, Math.PI, 0], [1.18, 1.18, 1.18], {
          variantId: 'titanium_usb',
          interaction: { type: 'inspect', label: 'North-West Rear USB 3.2 & USB-C Edge Bank' },
        }),
        obj('mb-usb-north-east', 'motherboard-district', 'usb-io-backplane', 'North-East Rear Sovereign USB & Thunderbolt Bank', [24.0, 0, -64.2], [0, Math.PI, 0], [1.18, 1.18, 1.18], {
          variantId: 'gold_usb',
          interaction: { type: 'inspect', label: 'North-East Rear USB & Thunderbolt Edge Bank' },
        }),
      ];
      edgeUsbAdditions.forEach((usbObj) => {
        if (!hub.objects.some((o) => o.instanceId === usbObj.instanceId)) {
          hub.objects.push(usbObj);
        }
      });

      // Ensure new signature orbital sphere portals & renamed labels exist on the Motherboard
      if (canonicalHub) {
        canonicalHub.objects.forEach((co) => {
          if (
            co.instanceId.startsWith('mb-orbital-') ||
            co.instanceId.startsWith('mb-portal-') ||
            co.instanceId.startsWith('mb-stargate-') ||
            co.instanceId.startsWith('mb-tech-')
          ) {
            const existing = hub.objects.find((o) => o.instanceId === co.instanceId);
            if (!existing) {
              hub.objects.push(co);
            } else if (co.instanceId.startsWith('mb-stargate-')) {
              existing.name = co.name;
              existing.catalogAssetId = co.catalogAssetId;
              existing.position = co.position;
              existing.rotation = co.rotation;
              existing.scale = co.scale;
              existing.collision = co.collision;
              existing.interaction = { ...existing.interaction, ...co.interaction };
            } else if (co.interaction?.targetWorldId && renamedIds.has(co.interaction.targetWorldId)) {
              existing.name = co.name;
              existing.interaction = { ...existing.interaction, label: co.interaction.label };
            }
          }
        });
      }
    }

    persistWorlds(parsed);
    return parsed;
  } catch {
    return createCanonicalWorlds();
  }
}

export function persistWorlds(worlds: WorldRecord[]): boolean {
  try {
    localStorage.setItem(WORLDS_STORAGE_KEY, JSON.stringify(worlds));
    return true;
  } catch {
    return false;
  }
}

export function loadCustomCatalogAssets(): CatalogAssetSpec[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CATALOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CatalogAssetSpec[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistCustomCatalogAssets(assets: CatalogAssetSpec[]): boolean {
  try {
    localStorage.setItem(CUSTOM_CATALOG_STORAGE_KEY, JSON.stringify(assets));
    return true;
  } catch {
    return false;
  }
}

export function loadRecentAssetIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_ASSETS_STORAGE_KEY);
    if (!raw) {
      return [
        'modern-two-story-house',
        'holographic-command-station',
        'emerald-waterfall-plaza',
        'continuum-light-tree',
        'sovereign-world-dome',
      ];
    }
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [
      'modern-two-story-house',
      'holographic-command-station',
      'emerald-waterfall-plaza',
      'continuum-light-tree',
    ];
  }
}

export function persistRecentAssetIds(ids: string[]) {
  try {
    localStorage.setItem(RECENT_ASSETS_STORAGE_KEY, JSON.stringify(ids.slice(0, 8)));
  } catch {
    // ignore storage quota
  }
}
