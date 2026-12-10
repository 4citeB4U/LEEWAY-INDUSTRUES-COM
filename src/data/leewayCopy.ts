export interface SignatureWorldItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  accentColor: string;
}

export interface EcosystemPillar {
  number: string;
  title: string;
  summary: string;
  category: 'Ownership' | 'Intelligence' | 'Creation' | 'Infrastructure';
}

export interface OwnershipPackageRow {
  index: string;
  item: string;
  purpose: string;
  retention: 'Stays Yours' | 'Optional / Renewable' | 'When Provisioned';
}

export interface ComparisonRow {
  dimension: string;
  leeway: string;
  conventional: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface OfficialDocumentItem {
  title: string;
  subtitle: string;
  category: string;
  summary: string;
  href: string;
}

export const OFFICIAL_BRAND_STATEMENTS = {
  mainHeadline: "Don't Just Join the Digital World. Own One.",
  subHeadline: 'Your Intelligence. Your Technology. Your Universe.',
  corePromise:
    'LeeWay is not simply inviting people into our digital world. We are giving them the foundation to create a world of their own.',
  citizenRecruitment: 'You are not just another user. You are the creator of your own world.',
  businessStatement: 'Build It. Own It. Operate It. Grow It.',
  agentLeeStatement: 'More Than an Assistant. Your Digital Companion.',
  connectivityStatement: 'One Identity. One Ecosystem. Endless Possibilities.',
  independenceStatement: 'Technology Designed to Empower, Not Enslave.',
  closingCall: "The Future Isn't Somewhere You Go. It's Something You Create.",
  footerBrand: 'LeeWay Sovereign Ecosystem — A World in Worlds.',
  watermark: 'Powered by Leeway Innovations — A Leeway Industries Product.',
};

export const SIGNATURE_UNIVERSE_WORLDS: SignatureWorldItem[] = [
  {
    id: 'leeway-city-world',
    name: 'LeeWay City',
    tagline: 'Connected Digital Civilization',
    description:
      'Explore a connected digital civilization of businesses, citizens, services, employment, and innovation.',
    accentColor: '#10b981',
  },
  {
    id: 'mountain-world',
    name: 'Mountain World',
    tagline: 'Exploration & Creative Frontiers',
    description:
      'Discover exploration, specialized environments, creativity, and new possibilities beyond the city.',
    accentColor: '#2dd4bf',
  },
  {
    id: 'farm-world',
    name: 'Farm World',
    tagline: 'Cultivation & Sustainability',
    description:
      'Explore cultivation, production, resource management, and sustainable innovation.',
    accentColor: '#84cc16',
  },
  {
    id: 'town-world',
    name: 'Town World',
    tagline: 'Community & Neighborhoods',
    description:
      'Experience community, personal property, local businesses, and neighborhood development.',
    accentColor: '#fbbf24',
  },
  {
    id: 'digital-brain-world',
    name: 'Digital Brain World',
    tagline: 'Knowledge & Agent Lee Architecture',
    description:
      'Journey into knowledge, intelligence, computational learning, and the architecture behind Agent Lee.',
    accentColor: '#c084fc',
  },
  {
    id: 'leeway-gpu-forge-world',
    name: 'LeeWay GPU World',
    tagline: 'Authorized Computational Infrastructure',
    description:
      'Discover the computational infrastructure that powers authorized digital operations.',
    accentColor: '#e879f9',
  },
  {
    id: 'watch-win-sale-world',
    name: 'Watch-Win-Sale World',
    tagline: 'Commerce, Media & Rewards',
    description:
      'Discover entertainment, merchants, advertising, shopping, promotional rewards, and commercial opportunities.',
    accentColor: '#f59e0b',
  },
  {
    id: 'hosting-cloud-world',
    name: 'Sovereign Hosting World',
    tagline: 'Build, Host & Operate',
    description:
      'Infrastructure and tools for developing, hosting, and operating your own applications.',
    accentColor: '#38bdf8',
  },
];

export const TWELVE_ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    number: '01',
    title: 'Your Own Agent Lee',
    summary:
      'A personal digital companion who helps you navigate, learn, organize, design, and build across every world under your direction.',
    category: 'Intelligence',
  },
  {
    number: '02',
    title: 'Your Master Tablet',
    summary:
      'A unified personal command interface connecting your worlds, tools, apps, knowledge, and authorized devices from one place.',
    category: 'Ownership',
  },
  {
    number: '03',
    title: 'Your 3D Digital Universe',
    summary:
      'Living, navigable 3D environments where you can inspect, customize, build homes and offices, and create nested worlds of your own.',
    category: 'Creation',
  },
  {
    number: '04',
    title: 'Your .com Digital Address',
    summary:
      'A personal web identity for your brand, studio, or enterprise (subject to domain availability and ongoing registration renewal).',
    category: 'Ownership',
  },
  {
    number: '05',
    title: 'Your Digital Brain',
    summary:
      'Device-local structured knowledge and learning memory organized around your real goals — portable across models and devices.',
    category: 'Intelligence',
  },
  {
    number: '06',
    title: 'Continuum Recovery & Portability',
    summary:
      'Portable snapshots and recovery checkpoints so your work, world revisions, and personal memory remain under your custody.',
    category: 'Ownership',
  },
  {
    number: '07',
    title: 'Content Vault',
    summary:
      'Private encrypted storage for your documents, media, 3D assets, creative work, and project archives.',
    category: 'Ownership',
  },
  {
    number: '08',
    title: 'GitHub Development Environment',
    summary:
      'Direct repository ownership so the code, websites, and applications you create belong to your own account.',
    category: 'Creation',
  },
  {
    number: '09',
    title: 'Model Hub',
    summary:
      'Access to locally installed licensed AI models and multi-model orchestration without locking your intelligence to one provider.',
    category: 'Intelligence',
  },
  {
    number: '10',
    title: 'LeeWay GPU Software Environment',
    summary:
      'First-party software GPU orchestration with optional host PCIe acceleration pathways for authorized compute and 3D workloads.',
    category: 'Infrastructure',
  },
  {
    number: '11',
    title: 'Self-Hosting & App Studio',
    summary:
      'Build, customize, and self-host your own web apps and 3D worlds, or pair with optional LeeWay managed cloud hosting.',
    category: 'Creation',
  },
  {
    number: '12',
    title: 'Digital Workforce, Security & Diagnostics',
    summary:
      'Coordinated specialist agents, explicit user consent boundaries, independent verification, and built-in system diagnostics.',
    category: 'Infrastructure',
  },
];

export const WHAT_YOU_KEEP_PERMANENTLY: string[] = [
  'Your personal LeeWay Master Tablet installation',
  'Your personal Agent Lee environment and user configurations',
  'Your personal files, documents, and creative media',
  'Your personal Digital Brain knowledge and notes',
  'Your locally installed licensed models',
  'Applications, websites, and code you personally create',
  'Your exported 3D digital world assets and JSON snapshots',
  'Your Continuum recovery and backup data',
  'Your personal GitHub repositories and source history',
];

export const WHAT_YOU_ARE_RESPONSIBLE_FOR: string[] = [
  '.com domain registration and annual renewal fees (subject to availability)',
  'Optional LeeWay managed cloud hosting if you choose hosted convenience over self-hosting',
  'Additional hosted compute, bandwidth, or cloud storage beyond your local hardware',
  'Optional premium applications, marketplace packs, or commercial add-on services',
  'Optional managed maintenance, enterprise support, or paid digital workforce tiers',
  'Authorizing and consenting to every device, microphone, or camera you enroll',
  'Complying with applicable laws, third-party model licenses, and responsible-use rules',
];

export const OWNERSHIP_BOUNDARY_ROWS: {
  area: string;
  belongsToYou: string;
  retainedByLeeWay: string;
}[] = [
  {
    area: 'Identity & Content',
    belongsToYou: 'Your personal files, creative projects, media, business records, and personal knowledge.',
    retainedByLeeWay: 'LeeWay Industries® trademarks, official brand identity, and canonical ecosystem storytelling.',
  },
  {
    area: 'Intelligence & Agents',
    belongsToYou: 'Your personal Agent Lee configuration, prompts, local memory, and workflows.',
    retainedByLeeWay: 'Canonical Agent Lee IP, the L-E-E-W-A-Y Formula, and core platform orchestration technology.',
  },
  {
    area: 'Apps & Worlds',
    belongsToYou: 'Apps, code repositories, custom 3D assets, and personal worlds you author.',
    retainedByLeeWay: 'Core LeeWay runtime engines, LeeWay Standards, and platform-level governance architecture.',
  },
  {
    area: 'Hosting & Continuity',
    belongsToYou: 'Full right to self-host, export Continuum backups, and keep local environments if paid services end.',
    retainedByLeeWay: 'Ongoing managed cloud infrastructure, commercial marketplace ops, and optional paid support.',
  },
];

export const TWENTY_FOUR_PACKAGE_ITEMS: OwnershipPackageRow[] = [
  { index: '01', item: 'Personal Agent Lee Companion', purpose: 'Guided navigation, planning, and daily digital assistance', retention: 'Stays Yours' },
  { index: '02', item: 'LeeWay Master Tablet Interface', purpose: 'Unified control center across worlds, files, and tools', retention: 'Stays Yours' },
  { index: '03', item: 'Personal 3D Digital Universe', purpose: 'Editable 3D sanctuary and nested world creation', retention: 'Stays Yours' },
  { index: '04', item: 'Access to Signature LeeWay Worlds', purpose: 'Explore City, Mountain, Farm, Town, Brain, GPU, Commerce & Hosting', retention: 'Stays Yours' },
  { index: '05', item: 'Personal Digital Brain', purpose: 'Device-local structured knowledge and learning memory', retention: 'Stays Yours' },
  { index: '06', item: 'Continuum Recovery & Snapshots', purpose: 'Portable state export and restoration across devices', retention: 'Stays Yours' },
  { index: '07', item: 'Private Content Vault', purpose: 'Encrypted local-first storage for documents and media', retention: 'Stays Yours' },
  { index: '08', item: 'Creator Studio (3D World Builder)', purpose: 'Private authoring for your provisioned personal world through the Creator Master Tablet', retention: 'When Provisioned' },
  { index: '09', item: 'Image-to-3D Reconstruction Studio', purpose: 'Convert reference visuals into portable 3D models', retention: 'Stays Yours' },
  { index: '10', item: 'Portable GLB & JSON Exports', purpose: 'Take your 3D creations and scenes anywhere with SHA-256 verification', retention: 'Stays Yours' },
  { index: '11', item: 'GitHub Repository Ownership', purpose: 'Direct ownership of your personal code and web projects', retention: 'Stays Yours' },
  { index: '12', item: 'Local Model Hub Environment', purpose: 'Organize and run locally installed licensed AI models', retention: 'Stays Yours' },
  { index: '13', item: 'LeeWay GPU Software Environment', purpose: 'First-party software GPU orchestration with optional host PCIe acceleration', retention: 'Stays Yours' },
  { index: '14', item: 'Self-Hosting Toolkit', purpose: 'Deploy and operate your own applications on your hardware', retention: 'Stays Yours' },
  { index: '15', item: 'App Development Studio', purpose: 'Design, test, and package personal or business applications', retention: 'Stays Yours' },
  { index: '16', item: 'Cross-Device Bridge', purpose: 'Connect Windows, Linux, Android, and Apple devices with consent', retention: 'Stays Yours' },
  { index: '17', item: 'Voice & Accessible Caption Guidance', purpose: 'Optional spoken orientation with full visual caption fallback', retention: 'Stays Yours' },
  { index: '18', item: 'System Diagnostics & Integrity Checks', purpose: 'Transparent health monitoring and verification logs', retention: 'Stays Yours' },
  { index: '19', item: 'Security & Consent Governance', purpose: 'Explicit user authorization for devices, streams, and actions', retention: 'Stays Yours' },
  { index: '20', item: 'Personal .com Digital Address', purpose: 'Custom web domain for your world or business (subject to availability)', retention: 'Optional / Renewable' },
  { index: '21', item: 'LeeWay Managed Cloud Hosting', purpose: 'Managed uptime, edge delivery, and SSL for public sites', retention: 'Optional / Renewable' },
  { index: '22', item: 'Extra Hosted Compute & Storage', purpose: 'Scalable cloud resources beyond your local machine', retention: 'Optional / Renewable' },
  { index: '23', item: 'Watch-Win-Sale Commercial Services', purpose: 'Merchant storefronts, promotions, and marketplace distribution', retention: 'Optional / Renewable' },
  { index: '24', item: 'Managed Support & Expanded Workforce', purpose: 'Optional enterprise support and extended digital workforce tiers', retention: 'Optional / Renewable' },
];

export const LEEWAY_VS_CONVENTIONAL: ComparisonRow[] = [
  {
    dimension: 'Ownership of Your Work',
    leeway: 'Your files, code, knowledge, local models, and exported 3D worlds remain yours permanently.',
    conventional: 'Locked inside proprietary cloud silos; access stops the day you stop paying.',
  },
  {
    dimension: 'What Happens If You Cancel',
    leeway: 'You keep your local Master Tablet, Agent Lee environment, files, Continuum backups, and apps.',
    conventional: 'Account suspension, lost workflows, or costly data-extraction hurdles.',
  },
  {
    dimension: 'Role of the User',
    leeway: 'You are the owner and creator of your own sovereign digital world and business.',
    conventional: 'You are a tenant or monetized data profile inside someone else’s walled garden.',
  },
  {
    dimension: 'Device & Model Freedom',
    leeway: 'Designed to work across Windows, Linux, Android, and Apple with portable mission identity.',
    conventional: 'Single-vendor lock-in tied to one cloud model or one hardware brand.',
  },
  {
    dimension: 'Transparency & Consent',
    leeway: 'Explicit device consent, verifiable diagnostics, and honest distinction between live and in-progress tools.',
    conventional: 'Opaque background data collection and silent terms changes.',
  },
];

export const LEEWAY_METHOD_STEPS = [
  { letter: 'L', word: 'Logic', detail: 'Structured reasoning grounded in clear goals rather than guesswork.' },
  { letter: 'E', word: 'Ethics', detail: 'Human dignity, explicit consent, and respect for lawful ownership.' },
  { letter: 'E', word: 'Evidence', detail: 'Observed execution and verifiable results instead of unverified claims.' },
  { letter: 'W', word: 'Workflow', detail: 'Practical step-by-step execution that turns ideas into finished work.' },
  { letter: 'A', word: 'Adaptation', detail: 'Continuously evolving alongside your needs across devices and worlds.' },
  { letter: 'Y', word: 'Yield', detail: 'Real, lasting value you own — from creative projects to living businesses.' },
];

export const SIX_REQUIRED_FUNCTIONS = [
  {
    code: '01',
    title: 'Human & Identity',
    summary: 'Preserve user purpose, authorized choice, and portable identity across model or device changes.',
  },
  {
    code: '02',
    title: 'Governance',
    summary: 'Single root of trust, explicit grant/denial permissions, and independent verification custody.',
  },
  {
    code: '03',
    title: 'Cognition & Memory',
    summary: 'Device-local Digital Brain & Diagnostics paired with portable Continuum backups.',
  },
  {
    code: '04',
    title: 'Work & Product',
    summary: 'Digital workers, 3D experiences, CRM/ERP, IDE, and Office tools delivering tangible results.',
  },
  {
    code: '05',
    title: 'Sensing & Device',
    summary: 'Authenticated Device Bridge, Voice, Vision, and consented streams on real user hardware.',
  },
  {
    code: '06',
    title: 'Computing & Delivery',
    summary: 'First-party software GPU & Model Hub with optional host PCIe acceleration and provenance.',
  },
];

export const CROSS_DEVICE_PLATFORMS = [
  { name: 'Windows', role: 'Full desktop studio, local models, and Motherboard command.' },
  { name: 'Linux', role: 'Self-hosting servers, developer IDE workflows, and sovereign compute.' },
  { name: 'Android', role: 'Portable Master Tablet companion and on-the-go Agent Lee guidance.' },
  { name: 'Apple', role: 'Seamless macOS and iOS web/companion continuity across your worlds.' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: '1. What actually belongs to me in the LeeWay Ecosystem?',
    answer:
      'Your personal Master Tablet installation, personal Agent Lee environment, files, documents, Digital Brain knowledge, locally installed licensed models, apps and websites you personally create, exported 3D world assets, Continuum recovery backups, and your personal GitHub repositories belong to you.',
  },
  {
    question: '2. What happens if I cancel optional paid services?',
    answer:
      'You do not lose your foundation. Even if you stop paying for optional managed cloud hosting, extra hosted compute, or premium commercial services, you retain your personal local installation, files, personal knowledge, locally installed licensed models, self-created apps, world snapshots, and Continuum recovery data.',
  },
  {
    question: '3. What ongoing costs or responsibilities do I handle myself?',
    answer:
      'You are responsible for optional or renewable items you choose to maintain: .com domain registration and renewals (subject to availability), optional LeeWay managed cloud hosting, additional hosted compute or storage, optional premium marketplace apps or commercial services, managed support tiers, and complying with applicable laws and third-party model licenses.',
  },
  {
    question: '4. What does LeeWay Industries retain?',
    answer:
      'LeeWay Industries retains canonical Agent Lee intellectual property, the L-E-E-W-A-Y Formula, core platform runtime technology, official trademarks, and LeeWay Standards — while you retain ownership of your personal creations, data, and configured environment.',
  },
  {
    question: '5. Who is Agent Lee, and does Agent Lee listen without permission?',
    answer:
      'Agent Lee is your personal digital companion designed to guide, organize, and help you build across every world. Microphone and voice features always require your explicit permission, and you can continue with full visual and text captions anytime without enabling a microphone.',
  },
  {
    question: '6. Can I use LeeWay across multiple devices?',
    answer:
      'Yes. The ecosystem is architected for continuity across Windows, Linux, Android, and Apple devices so your identity, Master Tablet interface, and portable Continuum backups move with you.',
  },
  {
    question: '7. Do I need a dedicated GPU card to run LeeWay?',
    answer:
      'No. LeeWay uses a first-party software GPU environment so optional physical GPU hardware is never a boot gate. Optional host PCIe GPU acceleration enhances performance where available and qualified.',
  },
  {
    question: '8. Can I build a real business or applications inside LeeWay?',
    answer:
      'Yes — "Build It. Own It. Operate It. Grow It." You can design 3D spaces, build web applications in your own GitHub repositories, self-host or use optional managed hosting, and connect with commercial opportunities such as Watch-Win-Sale World as commercial programs roll out.',
  },
  {
    question: '9. What is live right now versus currently in development?',
    answer:
      'Live right now in this public, read-only web experience: the 3D Sovereign Motherboard, enterable worlds, the enlarged Dual GPU architecture, autonomous citizens and data carriers, Virtual Tablet preview, and Agent Lee voice/caption guidance. Creator Studio and world editing are not available to public visitors; those tools are reserved for the Creator Master Tablet and provisioned private worlds. Commercial hosting tiers, domain provisioning, hardware PCIe bridge qualification, and multi-device Continuum sync remain under active development and verification.',
  },
];

export const OFFICIAL_LEEWAY_DOCUMENTS: OfficialDocumentItem[] = [
  {
    title: 'The Constellation of One: The Origin of Agent Lee',
    subtitle: 'Official Origin Novel',
    category: 'Story & Philosophy',
    summary:
      'The complete narrative origin of Agent Lee and the human vision behind building technology that empowers rather than replaces people.',
    href: './assets/aistudio/The_Constellation_of_One_Agent_Lee_Origin_Novel_55be2673.pdf',
  },
  {
    title: 'LeeWay Ecosystem Vision',
    subtitle: 'Public Vision Overview',
    category: 'Ecosystem Overview',
    summary:
      'Accessible introduction to the LeeWay Sovereign Ecosystem, personal ownership principles, and the World-in-Worlds experience.',
    href: './assets/aistudio/Leeway_Ecosystem_Vision_b1c0966c.pdf',
  },
  {
    title: 'The LeeWay Ecosystem: Founding Vision (Edition 03)',
    subtitle: 'Canonical Architecture & Governance Edition',
    category: 'Founding Architecture',
    summary:
      'Detailed founding blueprint covering Human & Identity, Governance, Digital Brain, Continuum, Sovereign Hosting, and Workspaces.',
    href: './assets/aistudio/LeeWay_Ecosystem_Founding_Vision_Edition_03_6cdee339.pdf',
  },
  {
    title: 'The LeeWay Ecosystem: Research Monograph 01',
    subtitle: 'Founding Vision Research Monograph',
    category: 'Research Monograph',
    summary:
      'Deep research study documenting the architectural foundations, ethical safeguards, and systemic design of the LeeWay Ecosystem.',
    href: './assets/aistudio/LeeWay_Ecosystem_Founding_Vision_Research_Monograph_3097d819.pdf',
  },
  {
    title: 'LeeWay Sovereign GPU & PCIe Bridge Architecture',
    subtitle: 'Scientific Discovery & Technical Monograph',
    category: 'Compute & Silicon',
    summary:
      'Technical monograph detailing the first-party software GPU architecture, truthful compute pathways, and optional host PCIe bridge design.',
    href: './assets/aistudio/LeeWay_Sovereign_GPU___PCIe_Bridge__Scientific_Discovery_and_Technical_Monograph_1c120b88.pdf',
  },
  {
    title: 'LeeWay Executive Inspection Sheet',
    subtitle: 'One Vision. Six Functions. Proven Work.',
    category: 'Verification Standard',
    summary:
      'The Creator’s verification rubric: six required functions, evidence maturity stages (M0–M7), and strict honesty gates against unverified claims.',
    href: './assets/aistudio/LeeWay_Executive_Inspection_Sheet_2026-11-17_f0802f4c.pdf',
  },
];
