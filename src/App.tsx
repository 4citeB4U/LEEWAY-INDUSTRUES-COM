/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.APPLICATION
TAG: LEEWAY.ECOSYSTEM.APPLICATION.SOVEREIGN_EXPERIENCE
5WH:
WHAT = Coordinate authenticated ecosystem state, the 3D universe, and application panels.
WHY = Provide one interface for authorized Master Tablet applications and their worlds.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/App.tsx
WHEN = 2026-11-30
HOW = Compose the React interface with the sovereign store and Three.js scene controller.
LICENSE = No license declaration is present in this repository.
*/

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { ControlDock } from './components/ControlDock';
import { EntryGate } from './components/EntryGate';
import { ExplainModal } from './components/ExplainModal';
import { JourneyOverlay } from './components/JourneyOverlay';
import { PricingNudge } from './components/PricingNudge';
import { PublicNavigationPanel } from './components/PublicNavigationPanel';
import { WorldVisualGallery } from './components/WorldVisualGallery';
import { WorldAssetLibrary } from './components/WorldAssetLibrary';
import { WorkstationModal } from './components/WorkstationModal';
import { WidgetWindow, WidgetWindowMessage } from './components/WidgetWindow';
import { WorldFacilityPanel } from './components/WorldFacilityPanel';
import { SyntheticLightform } from './ecosystem/lightformEngine';
import { CANONICAL_TABLET_APPS } from './ecosystem/canonicalApps';
import { buildJourneyChapters } from './ecosystem/journeyChapters';
import { resolveLocalAgentTabletUrl } from './ecosystem/agentTablet';
import {
  buildPublicAgentTabletUrl,
  getPublicWorkstationLaunch,
} from './ecosystem/publicTablet';
import { SovereignStateSnapshot, sovereignStore } from './ecosystem/sovereignStore';
import { WorldDefinition } from './ecosystem/worldEngine';
import { ComponentSpec } from './world/componentSpecs';
import { WorldFacilityHit } from './world/independentWorldBuilder';
import {
  LeeWayAssetId,
  WorldAssetInstanceRecord,
  WorldAssetPlacementOptions,
} from './world/assetCatalog';
import { PublicGuideAction } from './ecosystem/publicNavigation';
import {
  CameraPresetId,
  UniverseSceneController,
  createUniverseScene,
} from './world/universeScene';

interface WidgetWindowState {
  title: string;
  src: string;
  allow?: string;
  notice?: string;
  message?: WidgetWindowMessage;
  fullScreen?: boolean;
}

const PRODUCT_INSIGHTS = [
  {
    title: 'A GitHub repository can become a Workstation',
    body:
      'The intended path is to find or paste a repository, qualify its source and build, then install it on the Agent Virtual Tablet. This public preview does not clone, qualify, or install repositories.',
  },
  {
    title: 'Self-hosting means the service keeps running',
    body:
      'A customer-owned or approved host should keep Workstations and their state available after a personal device disconnects. This preview does not provision infrastructure or verify independent hosting.',
  },
  {
    title: 'Your own foundation needs its own boundaries',
    body:
      'A real customer setup needs authenticated identity, isolated storage, authorized devices, and recovery. These previews do not create customer accounts or foundations.',
  },
];

type TabletEntryView = 'apps' | 'marketplace' | 'employment' | 'office' | 'modelhub' | 'diagnostics';

const TABLET_VIEW_BY_ENTRY: Record<TabletEntryView, string | undefined> = {
  apps: undefined,
  marketplace: 'watch-win-sale',
  employment: 'employmentCenter',
  office: 'officeSuite',
  modelhub: 'modelHub',
  diagnostics: 'diagnostics',
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<UniverseSceneController | null>(null);
  const agentSpeechRequestRef = useRef(0);

  const [snapshot, setSnapshot] = useState<SovereignStateSnapshot>(() =>
    sovereignStore.getSnapshot(),
  );
  const [publicPreview, setPublicPreview] = useState(() => !sovereignStore.getSnapshot().session);
  const [entryGateOpen, setEntryGateOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [journeyPlaying, setJourneyPlaying] = useState(false);
  const [journeyIndex, setJourneyIndex] = useState(0);
  const [journeyPanel, setJourneyPanel] = useState<'story' | 'pricing' | 'onboarding'>('story');
  const [collapsed, setCollapsed] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [explode, setExplode] = useState(0);
  const [pulseEnabled, setPulseEnabled] = useState(true);
  const [highGlow, setHighGlow] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [insightIndex, setInsightIndex] = useState<number | null>(null);
  const [insightCount, setInsightCount] = useState(0);
  const [insightsDismissed, setInsightsDismissed] = useState(false);

  const [activeWorld, setActiveWorld] = useState<WorldDefinition | null>(null);
  const [modalLightform, setModalLightform] = useState<SyntheticLightform | null>(null);
  const [explainOpen, setExplainOpen] = useState(false);
  const [publicNavigationOpen, setPublicNavigationOpen] = useState(false);
  const [worldGalleryOpen, setWorldGalleryOpen] = useState(false);
  const [assetLibraryOpen, setAssetLibraryOpen] = useState(false);
  const [widgetWindow, setWidgetWindow] = useState<WidgetWindowState | null>(null);

  const [selectedFacility, setSelectedFacility] = useState<WorldFacilityHit | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<ComponentSpec | null>(null);
  const [authAlert, setAuthAlert] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const journeyChapters = useMemo(() => buildJourneyChapters(CANONICAL_TABLET_APPS), []);
  const activeWorlds = useMemo(() => sovereignStore.getWorlds(false), [snapshot]);
  const allWorlds = useMemo(() => sovereignStore.getWorlds(true), [snapshot]);
  const placedWorldInstances = activeWorld
    ? snapshot.worldAssetInstances.filter((instance) => instance.worldId === activeWorld.worldId)
    : [];
  const isCreator = snapshot.session?.role === 'creator';
  const agentTabletUrl = resolveLocalAgentTabletUrl(
    window.location.hostname,
    window.location.protocol,
  );

  // Subscribe to shared Sovereign Ecosystem state across Master Tablet & 3D Worlds
  useEffect(() => {
    return sovereignStore.subscribe(() => {
      setSnapshot(sovereignStore.getSnapshot());
    });
  }, []);

  useEffect(() => {
    if (snapshot.session) {
      setPublicPreview(false);
      setEntryGateOpen(false);
    }
  }, [snapshot.session]);

  // Push live ecosystem changes into the active Three.js scene
  useEffect(() => {
    controllerRef.current?.syncEcosystem(activeWorlds, snapshot.lightforms, isCreator);
  }, [activeWorlds, snapshot.lightforms, isCreator]);

  // Mount Three.js scene once the user passes the EntryGate
  useEffect(() => {
    if (!snapshot.session && !publicPreview) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const initialWorlds = sovereignStore.getWorlds(false);
    const initialSnap = sovereignStore.getSnapshot();
    const initialCreator = initialSnap.session?.role === 'creator';

    const controller = createUniverseScene(
      container,
      initialWorlds,
      initialSnap.lightforms,
      initialCreator,
      {
        onEnterWorld: (world) => {
          setActiveWorld(world);
          if (world) {
            const instances = sovereignStore.getWorldAssetInstances(world.worldId);
            controllerRef.current?.loadWorldAssetInstances(instances);
            handleOpenWorldWidget(world);
          } else {
            setIsFlying(false);
          }
        },
        onManualNavigation: () => {
          setJourneyPlaying(false);
          controllerRef.current?.clearWorldFocus();
        },
        onGatewayDenied: (_world, reason) => {
          setAuthAlert(reason);
        },
        onSelectLightform: (lf) => {
          if (lf) setModalLightform(lf);
        },
        onSelectFacility: (hit) => {
          if (hit) {
            handleOpenWorldWidget(hit.world);
          } else {
            setSelectedFacility(null);
          }
        },
        onSelectComponent: (spec) => {
          setSelectedComponent(spec);
        },
        onFlightModeChange: (flying) => {
          setIsFlying(flying);
        },
        onSaveRecovery: (worldId, pt) => {
          sovereignStore.saveRecoveryLocation(worldId, pt);
        },
        onContextLost: (lost) => {
          setContextLost(lost);
        },
      },
    );

    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [Boolean(snapshot.session) || publicPreview]);

  useEffect(() => {
    if (
      insightsDismissed ||
      insightCount >= 3 ||
      insightIndex !== null ||
      journeyOpen ||
      entryGateOpen ||
      widgetWindow ||
      publicNavigationOpen ||
      explainOpen ||
      selectedFacility ||
      modalLightform
    ) {
      return;
    }

    const timer = window.setTimeout(
      () => {
        setInsightIndex(Math.floor(Math.random() * PRODUCT_INSIGHTS.length));
        setInsightCount((count) => count + 1);
      },
      18_000 + Math.random() * 24_000,
    );
    return () => window.clearTimeout(timer);
  }, [
    entryGateOpen,
    explainOpen,
    insightCount,
    insightIndex,
    insightsDismissed,
    journeyOpen,
    modalLightform,
    publicNavigationOpen,
    selectedFacility,
    widgetWindow,
  ]);

  useEffect(() => {
    if (insightIndex === null) return;
    const timer = window.setTimeout(() => setInsightIndex(null), 22_000);
    return () => window.clearTimeout(timer);
  }, [insightIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (publicNavigationOpen) {
          setPublicNavigationOpen(false);
        } else if (widgetWindow) {
          setWidgetWindow(null);
        } else if (explainOpen) {
          setExplainOpen(false);
        } else if (selectedFacility) {
          setSelectedFacility(null);
        } else if (modalLightform) {
          setModalLightform(null);
        } else if (journeyOpen) {
          setJourneyOpen(false);
          setJourneyPlaying(false);
          controllerRef.current?.clearWorldFocus();
        } else if (activeWorld) {
          controllerRef.current?.exitToOverworld();
        }
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        if (publicNavigationOpen) return;
        if (
          document.activeElement instanceof HTMLInputElement ||
          document.activeElement instanceof HTMLTextAreaElement ||
          document.activeElement instanceof HTMLSelectElement
        ) {
          return;
        }
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [publicNavigationOpen, widgetWindow, explainOpen, selectedFacility, modalLightform, journeyOpen, activeWorld]);

  const handleEnterWorld = (world: WorldDefinition) => {
    setJourneyPlaying(false);
    controllerRef.current?.clearWorldFocus();
    const auth = sovereignStore.canAccessWorld(world);
    if (!auth.allowed) {
      setAuthAlert(auth.reason ?? 'Creator authorization required.');
      return;
    }
    setAuthAlert(null);
    setSelectedFacility(null);
    setSelectedComponent(null);
    const recoveryPt = sovereignStore.getRecoveryLocation(world);
    controllerRef.current?.enterWorld(world, recoveryPt);
  };

  const handlePlaceWorldAsset = (
    assetId: LeeWayAssetId,
    rotationDegrees: number,
    options?: WorldAssetPlacementOptions,
  ): WorldAssetInstanceRecord | null => {
    const instance = controllerRef.current?.placeAsset(assetId, rotationDegrees, options) ?? null;
    if (!instance) return null;
    try {
      sovereignStore.saveWorldAssetInstance(instance);
      return instance;
    } catch (error) {
      controllerRef.current?.removeWorldAssetInstance(instance.instanceId);
      throw error;
    }
  };

  const handleUpdateWorldAsset = (instance: WorldAssetInstanceRecord): WorldAssetInstanceRecord | null => {
    const previous = sovereignStore
      .getWorldAssetInstances(instance.worldId)
      .find((saved) => saved.instanceId === instance.instanceId);
    const updated = controllerRef.current?.updateWorldAssetInstance(instance) ?? null;
    if (!updated) return null;
    try {
      sovereignStore.saveWorldAssetInstance(updated);
      return updated;
    } catch (error) {
      if (previous) controllerRef.current?.updateWorldAssetInstance(previous);
      throw error;
    }
  };

  const handleRemoveWorldAsset = (instanceId: string): WorldAssetInstanceRecord | null => {
    const instance = sovereignStore
      .getSnapshot()
      .worldAssetInstances.find((saved) => saved.instanceId === instanceId);
    if (!instance) return null;
    const removed = controllerRef.current?.removeWorldAssetInstance(instanceId) ?? null;
    if (!removed) return null;
    try {
      sovereignStore.removeWorldAssetInstance(instanceId);
      return removed;
    } catch (error) {
      controllerRef.current?.addWorldAssetInstance(instance);
      throw error;
    }
  };

  const handleRestoreWorldAsset = (instance: WorldAssetInstanceRecord): WorldAssetInstanceRecord | null => {
    const existing = sovereignStore
      .getWorldAssetInstances(instance.worldId)
      .find((saved) => saved.instanceId === instance.instanceId);
    try {
      if (existing) {
        const updated = controllerRef.current?.updateWorldAssetInstance(instance) ?? null;
        if (!updated) return null;
        sovereignStore.saveWorldAssetInstance(updated);
        return updated;
      }
      if (!controllerRef.current?.addWorldAssetInstance(instance)) return null;
      sovereignStore.saveWorldAssetInstance(instance);
      return instance;
    } catch (error) {
      if (existing) controllerRef.current?.updateWorldAssetInstance(existing);
      else controllerRef.current?.removeWorldAssetInstance(instance.instanceId);
      throw error;
    }
  };

  const handleSaveWorldDraft = (): { revision: number; savedAt: string } => {
    if (!activeWorld) throw new Error('Enter a world before saving its draft.');
    return sovereignStore.saveWorldDraft(activeWorld.worldId);
  };

  const handleExitWorld = () => {
    setJourneyPlaying(false);
    setSelectedFacility(null);
    setCameraPreset('hero');
    controllerRef.current?.exitToOverworld();
  };

  const handleSelectCamera = (preset: CameraPresetId) => {
    setJourneyPlaying(false);
    controllerRef.current?.clearWorldFocus();
    setCameraPreset(preset);
    setSelectedFacility(null);
    controllerRef.current?.setCameraPreset(preset);
  };

  const handleOpenMasterTablet = (tab: TabletEntryView = 'apps') => {
    if (tab === 'marketplace') {
      handleOpenWatchWinSale();
      return;
    }

    if (tab === 'modelhub') {
      const launch = getPublicWorkstationLaunch('model-hub');
      if (launch?.kind === 'embedded') {
        setJourneyPlaying(false);
        setJourneyOpen(false);
        setInsightIndex(null);
        controllerRef.current?.clearWorldFocus();
        setWidgetWindow({
          title: 'LeeWay Model Hub',
          src: launch.src,
          notice: launch.notice,
        });
        return;
      }
    }

    setJourneyPlaying(false);
    setJourneyOpen(false);
    setInsightIndex(null);
    controllerRef.current?.clearWorldFocus();
    setWidgetWindow({
      title: 'LeeWay Agent Virtual Tablet',
      src: buildPublicAgentTabletUrl(TABLET_VIEW_BY_ENTRY[tab]),
      allow: 'camera; microphone; autoplay',
      notice:
        'Live preview of the published Agent Virtual Tablet. This public view does not create a customer session or provision services.',
    });
  };

  const handleOpenWatchWinSale = (
    title = 'Watch-Win-Sale · Commercials & Advertising',
  ) => {
    setJourneyPlaying(false);
    setJourneyOpen(false);
    setInsightIndex(null);
    controllerRef.current?.clearWorldFocus();
    setWidgetWindow({
      title,
      src: './assets/aistudio/Watch-Win-Sale-Branded_a661f8fb.html',
      fullScreen: true,
      notice:
        'Full-screen Watch-Win-Sale preview. Campaign booking, publication, and checkout are not connected.',
    });
    setExplainOpen(false);
    setSelectedFacility(null);
  };

  const handleOpenJourney = (panel: 'story' | 'pricing' | 'onboarding' = 'story') => {
    setEntryGateOpen(false);
    setExplainOpen(false);
    setJourneyPanel(panel);
    setJourneyOpen(true);
    setJourneyPlaying(panel === 'story');
  };

  const handleCloseJourney = () => {
    setJourneyOpen(false);
    setJourneyPlaying(false);
    controllerRef.current?.clearWorldFocus();
  };

  const handleJourneyFocus = useCallback((appId: string | null) => {
    if (appId) {
      controllerRef.current?.focusWorld(appId);
    } else {
      controllerRef.current?.clearWorldFocus();
    }
  }, []);

  const handleRequestAccess = () => {
    setJourneyPlaying(false);
    controllerRef.current?.clearWorldFocus();
    setEntryGateOpen(true);
  };

  const handleReturnToPreview = (openOnboarding: boolean) => {
    setEntryGateOpen(false);
    setPublicPreview(true);
    setJourneyOpen(true);
    setJourneyPanel(openOnboarding ? 'onboarding' : 'story');
    setJourneyPlaying(!openOnboarding);
  };

  const handleOpenVirtualTablet = (view: string, title: string, notice?: string) => {
    if (view === 'watch-win-sale') {
      handleOpenWatchWinSale(title);
      return;
    }

    setJourneyPlaying(false);
    setJourneyOpen(false);
    setInsightIndex(null);
    controllerRef.current?.clearWorldFocus();
    const previewNotice =
      'Live preview of the published Agent Virtual Tablet. This public view does not create a customer session or provision services.';
    const defaultNotice =
      view === 'voiceFabric'
        ? `${previewNotice} Voice auditions stay in this browser; publishing a shared Agent Lee voice requires separate authorization.`
        : view === 'agentVision'
          ? `${previewNotice} Camera and microphone access requires your browser permission.`
          : previewNotice;
    setWidgetWindow({
      title,
      src: buildPublicAgentTabletUrl(view),
      allow:
        view === 'voiceFabric'
          ? 'microphone; autoplay'
          : view === 'agentVision'
            ? 'camera; microphone; autoplay'
            : 'camera; microphone; autoplay',
      notice: notice ? `${previewNotice} ${notice}` : defaultNotice,
    });
    setExplainOpen(false);
    setSelectedFacility(null);
  };

  const handleOpenWorldWidget = (world: WorldDefinition) => {
    const launch = getPublicWorkstationLaunch(world.appId);
    const title =
      world.appId === 'content-vault'
        ? 'Content Vault · Artifact Archive'
        : world.appId === 'continuum'
          ? 'Continuum · Interactive Sphere'
          : world.appDesignation;
    if (!launch) {
      setAuthAlert(`${world.appDesignation} has no verified in-site workstation preview.`);
      return;
    }
    if (launch.kind === 'tablet') {
      handleOpenVirtualTablet(launch.view, title, launch.notice);
      return;
    }
    if (world.appId === 'watch-win-sale') {
      handleOpenWatchWinSale(title);
      return;
    }

    setJourneyPlaying(false);
    setJourneyOpen(false);
    setInsightIndex(null);
    controllerRef.current?.clearWorldFocus();
    setWidgetWindow({
      title,
      src: launch.src,
      allow: launch.allow ?? 'camera; microphone; autoplay',
      notice: launch.notice,
      fullScreen: launch.fullScreen,
    });
    setExplainOpen(false);
    setSelectedFacility(null);
  };

  const handleOpenAgentLee = (message?: WidgetWindowMessage) => {
    if (!agentTabletUrl) return;
    setJourneyPlaying(false);
    controllerRef.current?.clearWorldFocus();
    setWidgetWindow({
      title: 'Agent Lee · Local Agent Tablet',
      src: agentTabletUrl,
      allow: 'microphone; autoplay',
      message,
    });
  };

  const handleSnapshot = () => {
    const dataUrl = controllerRef.current?.captureSnapshot();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `leeway-ecosystem-${activeWorld ? activeWorld.appId : cameraPreset}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handlePublicNavigation = (action: PublicGuideAction) => {
    switch (action) {
      case 'world-gallery':
        setWorldGalleryOpen(true);
        break;
      case 'explore':
        handleExitWorld();
        handleSelectCamera('hero');
        break;
      case 'about':
        setExplainOpen(true);
        break;
      case 'build':
        handleOpenMasterTablet('apps');
        break;
      case 'onboarding-guide':
        handleOpenJourney('onboarding');
        break;
      case 'marketplace':
        handleOpenMasterTablet('marketplace');
        break;
      case 'employment':
        handleOpenMasterTablet('employment');
        break;
      case 'knowledge':
        handleOpenJourney('story');
        break;
      case 'pricing':
        handleOpenJourney('pricing');
        break;
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020408] select-none">
      {/* Public preview never creates a session; the entry gate appears only when requested. */}
      {entryGateOpen && !snapshot.session && (
        <EntryGate
          onAuthenticated={() => {
            setAuthAlert(null);
            setEntryGateOpen(false);
          }}
          onExplorePreview={handleReturnToPreview}
        />
      )}

      {/* Dedicated Isolated Full-Screen WebGL Viewport (Zero Top-of-Screen Text) */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Interactive 3D LeeWay Sovereign Ecosystem Motherboard and Independent Application Worlds"
      />

      {publicPreview && !entryGateOpen && (
        <div className="fixed right-3 top-3 z-20 rounded-full border border-cyan-300/30 bg-[#06111c]/85 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-cyan-100 shadow-lg backdrop-blur">
          PUBLIC PREVIEW · NO ACCOUNT
        </div>
      )}

      {!entryGateOpen && (
        <PublicNavigationPanel
          open={publicNavigationOpen}
          onOpen={() => setPublicNavigationOpen(true)}
          onClose={() => setPublicNavigationOpen(false)}
          onNavigate={handlePublicNavigation}
        />
      )}

      <WorldVisualGallery
        open={worldGalleryOpen}
        worlds={allWorlds}
        onClose={() => setWorldGalleryOpen(false)}
        onOpenAssetLibrary={() => {
          setWorldGalleryOpen(false);
          setAssetLibraryOpen(true);
        }}
      />

      <WorldAssetLibrary
        open={assetLibraryOpen}
        activeWorldName={activeWorld?.worldDesignation}
        worlds={activeWorlds}
        placedInstances={placedWorldInstances}
        draft={activeWorld ? snapshot.worldDrafts[activeWorld.worldId] : undefined}
        onClose={() => setAssetLibraryOpen(false)}
        onEnterWorld={handleEnterWorld}
        onPlace={handlePlaceWorldAsset}
        onUpdate={handleUpdateWorldAsset}
        onRemove={handleRemoveWorldAsset}
        onRestore={handleRestoreWorldAsset}
        onSave={handleSaveWorldDraft}
      />

      {activeWorld && !entryGateOpen && !widgetWindow && (
        <button
          type="button"
          onClick={() => handleOpenWorldWidget(activeWorld)}
          aria-label={`Open ${activeWorld.appDesignation} widget`}
          title={`Open ${activeWorld.worldDesignation} widget`}
          className="fixed right-4 top-1/2 z-30 flex -translate-y-1/2 items-center gap-2 rounded-full border border-cyan-300/45 bg-[#071522]/95 py-2 pl-2 pr-4 text-left text-xs font-semibold text-cyan-50 shadow-[0_8px_28px_rgba(0,0,0,.5)] backdrop-blur transition hover:border-cyan-200 hover:bg-[#0b2232]"
          style={{ borderColor: `${activeWorld.visualIdentity.accentHex}80` }}
        >
          <img
            src={activeWorld.authenticLogoPath}
            alt=""
            aria-hidden="true"
            className="h-9 w-9 rounded-full border border-cyan-200/40 object-cover"
            style={{ borderColor: `${activeWorld.visualIdentity.accentHex}80` }}
          />
          <span>
            <span
              className="block text-[9px] uppercase tracking-[0.16em]"
              style={{ color: activeWorld.visualIdentity.accentHex }}
            >
              In-world widget
            </span>
            <span className="block max-w-36 truncate">Open {activeWorld.appDesignation}</span>
          </span>
        </button>
      )}

      {(publicPreview || snapshot.session) && (
        <PricingNudge hidden={journeyOpen || entryGateOpen} onOpen={() => handleOpenJourney('pricing')} />
      )}

      {insightIndex !== null &&
        !journeyOpen &&
        !entryGateOpen &&
        !widgetWindow &&
        !publicNavigationOpen &&
        !explainOpen &&
        !selectedFacility &&
        !modalLightform && (
          <aside
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-30 w-[min(360px,calc(100vw-2.5rem))] rounded-2xl border border-cyan-300/35 bg-[#06111c]/95 p-4 text-slate-100 shadow-[0_12px_42px_rgba(0,0,0,.65)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-300">
                  A quick LeeWay note
                </p>
                <h2 className="mt-1 text-sm font-bold">{PRODUCT_INSIGHTS[insightIndex].title}</h2>
              </div>
              <button
                type="button"
                aria-label="Dismiss LeeWay explanations"
                onClick={() => {
                  setInsightIndex(null);
                  setInsightsDismissed(true);
                }}
                className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {PRODUCT_INSIGHTS[insightIndex].body}
            </p>
            <button
              type="button"
              onClick={() => {
                setInsightIndex(null);
                handleOpenJourney('story');
              }}
              className="mt-3 rounded-lg border border-cyan-300/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/20"
            >
              Explore the guide
            </button>
          </aside>
        )}

      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#020408]/95 p-6">
          <div className="max-w-md rounded-2xl border border-white/10 bg-[#0a1118] p-6 text-center">
            <h2 className="text-base font-semibold text-white">Graphics Context Paused</h2>
            <p className="mt-2 text-sm text-slate-400">
              WebGL rendering was temporarily interrupted by your browser. Refresh the page to
              restore the interactive 3D ecosystem.
            </p>
          </div>
        </div>
      )}

      {/* Creator / Authorization Denial Alert Toast */}
      {authAlert && (
        <div
          role="alert"
          className="fixed bottom-44 left-1/2 z-30 flex max-w-lg -translate-x-1/2 items-center gap-3 rounded-xl border border-amber-400/50 bg-[#1a1106]/95 px-4 py-3 text-xs text-amber-100 shadow-2xl"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="flex-1">{authAlert}</span>
          <button
            type="button"
            onClick={() => setAuthAlert(null)}
            aria-label="Dismiss authorization alert"
            className="rounded p-1 text-amber-300 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Optional Reference Circuit Image Compare Card */}
      {showReference && !collapsed && (
        <aside
          className="fixed bottom-44 left-5 z-20 w-[min(720px,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-amber-300/25 bg-[#080e14]/95 shadow-2xl"
          aria-label="LeeWay local world visual reference board"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
            <div>
              <span className="text-xs font-semibold text-slate-100">LeeWay visual reference board</span>
              <span className="ml-2 text-[10px] text-amber-200/80">Local concept reference · not a rendered scene</span>
            </div>
            <button
              type="button"
              onClick={() => setShowReference(false)}
              aria-label="Close visual reference board"
              className="rounded p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid max-h-[44vh] grid-cols-1 gap-2 overflow-y-auto p-2 sm:grid-cols-3">
            {[
              ['./assets/leeeway-motherboard-reference.webp', 'Motherboard scale', 'Emerald substrate · gold traces · processor citadel'],
              ['./assets/leeeway-cpu-reference.webp', 'CPU detail', 'Authentic emblem · package layers · gold contacts'],
              ['./assets/leeway-light-beings-reference.png', 'Digital Light Beings', 'Hollow · faceless · flowing luminous filaments'],
            ].map(([src, title, detail]) => (
              <figure key={src} className="overflow-hidden rounded-xl border border-white/10 bg-black/20">
                <img
                  src={src}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="p-2.5">
                  <div className="text-[11px] font-bold text-slate-100">{title}</div>
                  <div className="mt-1 text-[9px] leading-relaxed text-slate-400">{detail}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </aside>
      )}

      {/* In-World Facility & Virtual Master Tablet Explainer Modal */}
      <WorldFacilityPanel
        hit={selectedFacility}
        snapshot={snapshot}
        worlds={activeWorlds}
        onClose={() => setSelectedFacility(null)}
        onOpenWidget={handleOpenWorldWidget}
        onOpenMasterTablet={() =>
          handleOpenMasterTablet(
            selectedFacility?.world.visualIdentity.theme === 'marketplace'
              ? 'marketplace'
              : 'apps',
          )
        }
      />

      {/* Explain Modal: About (Living Book HTML), FAQ & Contact */}
      <ExplainModal
        open={explainOpen}
        onClose={() => setExplainOpen(false)}
        onStartJourney={() => handleOpenJourney('story')}
      />

      <JourneyOverlay
        open={journeyOpen && !entryGateOpen}
        chapters={journeyChapters}
        activeIndex={journeyIndex}
        playing={journeyPlaying}
        initialPanel={journeyPanel}
        onActiveIndexChange={setJourneyIndex}
        onPlayingChange={setJourneyPlaying}
        onClose={handleCloseJourney}
        onFocusApp={handleJourneyFocus}
        agentTabletAvailable={agentTabletUrl !== null}
        onOpenAgent={() => handleOpenAgentLee()}
        onSpeakChapter={(text) =>
          handleOpenAgentLee({
            type: 'leeway:journey-narration',
            requestId: ++agentSpeechRequestRef.current,
            text,
          })
        }
      />

      {widgetWindow && (
        <WidgetWindow
          title={widgetWindow.title}
          src={widgetWindow.src}
          allow={widgetWindow.allow}
          notice={widgetWindow.notice}
          message={widgetWindow.message}
          fullScreen={widgetWindow.fullScreen}
          onClose={() => setWidgetWindow(null)}
        />
      )}

      {/* Synthetic Lightform Greeting & License Card Modal */}
      <WorkstationModal
        lightform={modalLightform}
        lightforms={snapshot.lightforms}
        worlds={activeWorlds}
        isCreator={isCreator}
        onClose={() => setModalLightform(null)}
        onSelectLightform={(lf) => setModalLightform(lf)}
        onEnterWorld={handleEnterWorld}
        onExitToOverworld={handleExitWorld}
      />

      {/* Unified Collapsible Bottom Control Dock + LeeWay Sovereign Brand Footer */}
      {(snapshot.session || publicPreview) && (
        <ControlDock
          collapsed={collapsed}
          suppressDisplayHint={journeyOpen || entryGateOpen}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          cameraPreset={cameraPreset}
          onSelectCamera={handleSelectCamera}
          explode={explode}
          onExplodeChange={(val) => {
            setExplode(val);
            controllerRef.current?.setExplode(val);
          }}
          pulseEnabled={pulseEnabled}
          onTogglePulse={() =>
            setPulseEnabled((prev) => {
              const next = !prev;
              controllerRef.current?.setPulseEnabled(next);
              return next;
            })
          }
          highGlow={highGlow}
          onToggleGlow={() =>
            setHighGlow((prev) => {
              const next = !prev;
              controllerRef.current?.setGlowIntensity(next);
              return next;
            })
          }
          autoRotate={autoRotate}
          onToggleAutoRotate={() =>
            setAutoRotate((prev) => {
              const next = !prev;
              controllerRef.current?.setAutoRotate(next);
              return next;
            })
          }
          showReference={showReference}
          onToggleReference={() => setShowReference((r) => !r)}
          isFlying={isFlying}
          onToggleFlight={() => {
            controllerRef.current?.toggleFlightMode();
          }}
          worlds={activeWorlds}
          activeWorld={activeWorld}
          onEnterWorld={handleEnterWorld}
          onExitWorld={handleExitWorld}
          onOpenLightforms={() => setModalLightform(snapshot.lightforms[0] ?? null)}
          onOpenMasterTablet={(t) => handleOpenMasterTablet(t ?? 'apps')}
          onOpenVirtualTablet={handleOpenVirtualTablet}
          onOpenExplain={() => {
            setJourneyPlaying(false);
            setExplainOpen(true);
          }}
          onOpenJourney={() => handleOpenJourney('story')}
          onOpenPricing={() => handleOpenJourney('pricing')}
          onRequestAccess={handleRequestAccess}
          onSignOut={() => {
            handleExitWorld();
            sovereignStore.signOut();
            setPublicPreview(true);
            setJourneyIndex(0);
            setJourneyPanel('story');
            setJourneyOpen(true);
            setJourneyPlaying(true);
          }}
          onSnapshot={handleSnapshot}
          session={snapshot.session}
          selectedFacility={selectedFacility}
          selectedComponent={selectedComponent}
          onClearSelection={() => {
            setSelectedFacility(null);
            setSelectedComponent(null);
          }}
        />
      )}
    </main>
  );
}
