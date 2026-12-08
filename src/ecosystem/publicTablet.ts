export const PUBLIC_AGENT_TABLET_URL =
  'https://4citeb4u.github.io/Leeway-Agent-Virtual-Tablet/';

export type PublicWorkstationLaunch =
  | {
      kind: 'tablet';
      view: string;
      notice?: string;
      allow?: string;
    }
  | {
      kind: 'embedded';
      src: string;
      notice: string;
      allow?: string;
      fullScreen?: boolean;
    };

export const PUBLIC_WORKSTATION_LAUNCHES: Readonly<Record<string, PublicWorkstationLaunch>> = {
  'digital-employment-center': {
    kind: 'tablet',
    view: 'employmentCenter',
  },
  'model-hub': {
    kind: 'embedded',
    src: 'https://4citeb4u.github.io/LeeWay-Model-Hub/',
    notice:
      'Published Model Hub interface. The public model catalog is available; an authenticated LeeWay inference service is not connected here.',
  },
  'office-suites': {
    kind: 'tablet',
    view: 'officeSuite',
  },
  'leeway-ide': {
    kind: 'tablet',
    view: 'leewayIde',
  },
  'content-foundry': {
    kind: 'tablet',
    view: 'contentFoundry',
  },
  'watch-win-sale': {
    kind: 'embedded',
    src: './assets/aistudio/Watch-Win-Sale-Branded_a661f8fb.html',
    notice:
      'Full-screen Watch-Win-Sale preview. Campaign booking, publication, and checkout are not connected.',
    fullScreen: true,
  },
  'content-vault': {
    kind: 'tablet',
    view: 'contentVault',
  },
  continuum: {
    kind: 'tablet',
    view: 'continuum',
  },
  'device-diagnostics': {
    kind: 'tablet',
    view: 'diagnostics',
  },
  'crm-erp': {
    kind: 'tablet',
    view: 'erpCrm',
  },
  'leeway-logistics': {
    kind: 'tablet',
    view: 'logistics',
  },
  'leeway-voice-fabric': {
    kind: 'tablet',
    view: 'voiceFabric',
    allow: 'microphone; autoplay',
    notice:
      'Published Voice Fabric interface. Voice auditions stay in this browser; shared voice publishing requires separate authorization.',
  },
  'leeway-vision': {
    kind: 'tablet',
    view: 'agentVision',
    allow: 'camera; microphone; autoplay',
    notice:
      'Published Vision interface. Camera and microphone access requires your browser permission.',
  },
  'agent-roster': {
    kind: 'tablet',
    view: 'agentRoster',
    notice:
      'Agent Roster preview. The live host observation and Runtime assignments are unavailable in this public session.',
  },
  'agent-skills': {
    kind: 'embedded',
    src: 'https://4citeb4u.github.io/LeeWay-Agent-Skills/',
    notice:
      'Published Grapevine registry interface. Its groupings are not proof that each skill is qualified for every platform.',
  },
  'leeway-core': {
    kind: 'tablet',
    view: 'creatorControl',
    notice:
      'Creator-only LeeWay Core preview. This browser session does not provide production Creator authorization.',
  },
};

export function getPublicWorkstationLaunch(appId: string): PublicWorkstationLaunch | undefined {
  return PUBLIC_WORKSTATION_LAUNCHES[appId];
}

export function buildPublicAgentTabletUrl(view?: string): string {
  const url = new URL(PUBLIC_AGENT_TABLET_URL);
  if (view) {
    url.searchParams.set('view', view);
    url.searchParams.set('leewaySurface', 'widget');
  }
  return url.toString();
}
