// LEX
// HEADER — WHO / WHAT / WHEN / WHERE / HOW / WHY
// Who: Lex (Codex)
// What: Connect the Agent Lee public conversation integration
// When: 2026-12-17 10:00 CST check-in cycle
// Where: src/App.tsx
// How: Preserve existing source and add the scoped integration
// Why: Keep the original carrier shared across website and tablet
// Engineering Loop Maintained: INVESTIGATE → DIAGNOSE → PLAN → IMPLEMENT → TEST → VALIDATE → REPAIR → RETEST → VERIFY → EVIDENCE → CHECKPOINT → CONTINUE
// LeeWay Standards Upheld: Zero overwrite, scoped access, honest evidence
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Box,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  CircleUserRound,
  Cpu,
  Eye,
  Footprints,
  Grid,
  Headphones,
  ImagePlus,
  Info,
  Layers,
  LayoutGrid,
  LockKeyhole,
  Maximize2,
  Mic,
  MicOff,
  Moon,
  Move,
  Orbit,
  PanelLeftOpen,
  PanelRightOpen,
  Play,
  Redo2,
  RotateCw,
  Save,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Tablet,
  Tag,
  Undo2,
  X,
} from 'lucide-react';
import { CANONICAL_ASSET_CATALOG } from './engine/catalog';
import {
  CatalogAssetSpec,
  DEFAULT_MATERIAL_OVERRIDE,
  GlbQualificationReport,
  PlacedObjectRecord,
  TransformMode,
  WorldEnvironmentPreset,
  WorldRecord,
} from './engine/types';
import {
  createCanonicalWorlds,
  loadCustomCatalogAssets,
  loadRecentAssetIds,
  loadSavedWorlds,
  ORBITAL_SPHERE_WORLDS,
  persistCustomCatalogAssets,
  persistRecentAssetIds,
  persistWorlds,
} from './engine/worldStore';
import {
  exportAndQualifyGlb,
  inspectUploadedGlbFile,
  registerImportedGlbBuffer,
} from './engine/glbPipeline';
import { InfoSheetTopic, LeeWayInfoModal } from './components/LeeWayInfoModal';
import {
  OFFICIAL_BRAND_STATEMENTS,
  SIGNATURE_UNIVERSE_WORLDS,
} from './data/leewayCopy';
import { WorldViewport3D, WorldViewportHandle } from './components/WorldViewport3D';
import { CatalogPanel } from './components/CatalogPanel';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ImageTo3DModal } from './components/ImageTo3DModal';
import { WorldCreateModal } from './components/WorldCreateModal';
import { LeeWayMedallion } from './components/LeeWayMedallion';
import { AgentLeeHologram } from './components/AgentLeeHologram';
import { AgentLeeConversation } from './components/AgentLeeConversation';
import { FloatingTabletWidget } from './components/FloatingTabletWidget';
import { MicPermissionState, SettingsModal } from './components/SettingsModal';
import { EntityIdCardModal } from './components/EntityIdCardModal';
import { CinematicStudio } from './components/CinematicStudio';
import { LW01_YOUR_WORLD_SEQUENCE } from './engine/cinematicStudio';
import { AutonomousActorInspection } from './engine/autonomousEcosystem';

interface ReferenceAtlasItem {
  title: string;
  subtitle: string;
  image: string;
  targetWorldId?: string;
  category: 'Core Ecosystem' | 'Sovereign Worlds' | 'Asset Families';
}

const REFERENCE_ATLAS_ITEMS: ReferenceAtlasItem[] = [
  {
    title: 'LeeWay Industries — Website Shell & Motherboard City',
    subtitle: 'Approved emerald-gold UI shell, central CPU, ringed planet & cosmic nebula',
    image: './assets/aistudio/image_6af13174.png',
    targetWorldId: 'motherboard-district',
    category: 'Core Ecosystem',
  },
  {
    title: 'Macro Motherboard Architecture',
    subtitle: 'Stacked gold edge busbars, heatsinks, capacitor banks & central die',
    image: './assets/aistudio/image_243e4ea8.png',
    targetWorldId: 'motherboard-district',
    category: 'Core Ecosystem',
  },
  {
    title: 'World-Within-Worlds Radial Ecosystem Map',
    subtitle: '16 nested Sovereign Worlds orbiting the central LeeWay processor',
    image: './assets/aistudio/image_56ad934c.png',
    targetWorldId: 'motherboard-district',
    category: 'Core Ecosystem',
  },
  {
    title: 'Sovereign Ecosystem World Map',
    subtitle: 'Complete visual directory of the LeeWay digital civilization',
    image: './assets/aistudio/Leeway_Sovereign_Ecosystem_World_Map-4_93c4868a.png',
    targetWorldId: 'motherboard-district',
    category: 'Core Ecosystem',
  },
  {
    title: 'Digital Light Beings Source Sheet (8 Archetypes)',
    subtitle: 'Hollow luminous filament figures: Guardian, Leader, Engineer, Creator, Messenger, Scholar, Healer, Explorer',
    image: './assets/aistudio/Leeway__Digital_Light_Beings_Source_Sheet_fdd29819.png',
    targetWorldId: 'agent-roster-world',
    category: 'Asset Families',
  },
  {
    title: 'IDE World — Neon Engineering Metropolis',
    subtitle: 'Holographic code decks, Build & Deploy dome, Debugging Chamber & emerald skyline',
    image: './assets/aistudio/LeeWay_IDE_Neon_Engineering_Metropolis-4_3201da1a.png',
    targetWorldId: 'ide-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Model Hub World — Futuristic AI Sanctuary',
    subtitle: 'Mechanical LLM inference core, neural scanner pods & emerald waterfalls',
    image: './assets/aistudio/Futuristic_AI_Hub_Sanctuary-2_a2a63fd6.png',
    targetWorldId: 'model-hub-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Office Suites & Core HQ — Emerald Gold Corporate Utopia',
    subtitle: 'Enterable curved glass boardrooms, cascading courtyard waterfalls & executive towers',
    image: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
    targetWorldId: 'office-suites-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Content Foundry World — Emerald Media Campus',
    subtitle: 'Generative media kilns, botanical terraces & broadcast carrier pipelines',
    image: './assets/aistudio/Emerald_Content_Foundry_Campus-5_113785aa.png',
    targetWorldId: 'content-foundry-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Employment World — Recruitment Hub of Tomorrow',
    subtitle: 'Talent onboarding suites, career architecture & Creator luxury pool residence',
    image: './assets/aistudio/Emerald_Recruitment_Hub_of_Tomorrow-9_95a022dc.png',
    targetWorldId: 'employment-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Diagnostics & Agent Skills — Emerald AI Data Campus',
    subtitle: 'Telemetry towers, cooling cascades & sovereign bus analyzers at dusk',
    image: './assets/aistudio/Emerald_AI_Data_Campus_at_Dusk-6_484d0224.png',
    targetWorldId: 'diagnostics-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Continuum World — Tree of Light & Digital Light Beings',
    subtitle: 'Towering luminous Tree of Light surrounded by holographic archives and Light Beings',
    image: './assets/aistudio/light-beigns_677aea06.jpg',
    targetWorldId: 'continuum-world',
    category: 'Sovereign Worlds',
  },
  {
    title: 'Luxury Two-Story Pool Villa Reference',
    subtitle: 'Multi-layered hip roofs, limestone pillars, double-height glass stairwell & lit turquoise pool',
    image: './assets/aistudio/image_87d46595.png',
    targetWorldId: 'employment-world',
    category: 'Asset Families',
  },
  {
    title: 'Architectural City Block Reference',
    subtitle: 'Mid-rise modular residential & commercial block geometry',
    image: './assets/aistudio/image_c9f35888.png',
    targetWorldId: 'watch-win-sale-world',
    category: 'Asset Families',
  },
  {
    title: 'Vegetation & Basalt Rocks Reference',
    subtitle: 'Conifer cypresses, canopy oaks, botanical flowers & faceted boulders',
    image: './assets/aistudio/image_809f6d46.png',
    targetWorldId: 'employment-world',
    category: 'Asset Families',
  },
  {
    title: 'Executive Office Furniture Reference',
    subtitle: 'Ergonomic task chairs, walnut workstations & multi-monitor studio desks',
    image: './assets/aistudio/image_5aa36cf6.png',
    targetWorldId: 'office-suites-world',
    category: 'Asset Families',
  },
];

interface DescentStageSpec {
  stepNumber: number;
  eyebrow: string;
  title: string;
  body: string;
  highlights?: { heading: string; points: string[] }[];
  footnote?: string;
  agentLabel: string;
  agentNarration: string;
  targetProgress: number;
}

const DESCENT_STAGES: DescentStageSpec[] = [
  {
    stepNumber: 1,
    eyebrow: 'LEEWAY SOVEREIGN ECOSYSTEM · A WORLD IN WORLDS',
    title: OFFICIAL_BRAND_STATEMENTS.mainHeadline,
    body: `${OFFICIAL_BRAND_STATEMENTS.subHeadline} ${OFFICIAL_BRAND_STATEMENTS.corePromise}`,
    agentLabel: 'AGENT LEE ONBOARDING',
    agentNarration:
      'Welcome to LeeWay Industries. This public website is for exploring LeeWay worlds. Creator Studio is reserved for the Creator Master Tablet and provisioned private worlds. Grant microphone access or continue with captions as you descend.',
    targetProgress: 0.0,
  },
  {
    stepNumber: 2,
    eyebrow: 'WHAT WE GIVE YOU · PERMANENT USER OWNERSHIP',
    title: 'What Belongs to You — And Stays Yours',
    body: 'We give you the complete foundation to build, organize, and own your digital world — even if you ever cancel optional paid services.',
    highlights: [
      {
        heading: 'Included Personal Foundation',
        points: [
          'Your own Agent Lee companion, Master Tablet & 3D Digital Universe',
          'Device-local Digital Brain, Content Vault & Continuum recovery backups',
          'GitHub code ownership, Model Hub, App Studio & LeeWay GPU software environment',
        ],
      },
      {
        heading: 'Stays Yours Even If You Leave Paid Tiers',
        points: [
          'Personal Tablet install, Agent Lee setup, files, documents & knowledge',
          'Locally installed licensed models, apps you built & exported 3D world assets',
        ],
      },
    ],
    agentLabel: 'TRUE DIGITAL OWNERSHIP',
    agentNarration:
      'Your files, personal knowledge, self-created apps, Continuum backups, and locally installed licensed models stay yours permanently — even if you cancel optional paid hosting.',
    targetProgress: 0.24,
  },
  {
    stepNumber: 3,
    eyebrow: 'DIRECT & TRANSPARENT · NO FINE PRINT',
    title: 'What You Are Responsible For',
    body: 'So there is never any confusion, here is exactly what you control and handle yourself versus what LeeWay Industries retains.',
    highlights: [
      {
        heading: 'Your Ongoing Choices & Responsibilities',
        points: [
          '.com domain registration & annual renewals (subject to availability)',
          'Optional LeeWay managed cloud hosting, extra cloud compute/storage, or paid support',
          'Device consent, lawful use, and respecting third-party model licenses',
        ],
      },
      {
        heading: 'What LeeWay Industries Retains',
        points: [
          'Canonical Agent Lee IP, L-E-E-W-A-Y Formula, core platform tech & LeeWay Standards',
        ],
      },
    ],
    footnote:
      'Explore the public 3D motherboard and worlds. Creator tools are reserved for the Creator Master Tablet and provisioned private worlds.',
    agentLabel: 'CLEAR RESPONSIBILITIES',
    agentNarration:
      'You only pay for optional cloud services or domain renewals you choose to keep. LeeWay retains core platform standards while you own your personal work.',
    targetProgress: 0.46,
  },
  {
    stepNumber: 4,
    eyebrow: 'ONE ECOSYSTEM · WINDOWS, LINUX, ANDROID & APPLE',
    title: 'Explore 8 Signature Worlds — Plus 21 Connected Realms',
    body: 'From imagination to enterprise, move freely across LeeWay City, Mountain World, Farm World, Town World, Digital Brain World, LeeWay GPU World, Watch-Win-Sale World, and Sovereign Hosting World.',
    highlights: [
      {
        heading: 'Built Around Five Enduring Values',
        points: [
          'Ownership · Freedom · Intelligence · Creation · Independence',
          'Build It. Own It. Operate It. Grow It. — across every device you own',
        ],
      },
    ],
    agentLabel: 'EXPLORE THE LEEWAY UNIVERSE',
    agentNarration:
      'Every world has its own purpose — from LeeWay City, Mountain World, Farm World, and Town World to Digital Brain World, LeeWay GPU World, Watch-Win-Sale World, and Sovereign Hosting World.',
    targetProgress: 0.69,
  },
  {
    stepNumber: 5,
    eyebrow: 'FINAL APPROACH · TOUCHING DOWN ON THE MOTHERBOARD',
    title: OFFICIAL_BRAND_STATEMENTS.closingCall,
    body: 'Inspect the enlarged multi-color-ring Dual Integrated GPU, 6 USB edge arrays, live connected streets, roaming citizens, and Agent Lee. Close either sidebar anytime for an unobstructed view.',
    agentLabel: 'LANDING ON MOTHERBOARD',
    agentNarration:
      'Keep scrolling just a little further to land on the Sovereign Motherboard. Your navigation sidebars will slide into place as we touch down.',
    targetProgress: 0.87,
  },
];

const SIGNATURE_WORLD_ID_SET = new Set(SIGNATURE_UNIVERSE_WORLDS.map((w) => w.id));

const ORBITAL_WORLD_ID_SET = new Set(ORBITAL_SPHERE_WORLDS.map((w) => w.id));

const ENTITY_CARD_ASSET_IDS = new Set([
  'agent-lee-entity',
  'digital-light-being',
  'mechanical-android-model',
  'mechanical-llm-machine',
]);

export default function App() {
  // Persistent Worlds & Custom Catalog
  const [worlds, setWorlds] = useState<WorldRecord[]>(() => loadSavedWorlds());
  const [activeWorldId, setActiveWorldId] = useState<string>(
    () => loadSavedWorlds()[0]?.id ?? 'motherboard-district'
  );
  const [customCatalog, setCustomCatalog] = useState<CatalogAssetSpec[]>(() =>
    loadCustomCatalogAssets()
  );
  const [recentIds, setRecentIds] = useState<string[]>(() => loadRecentAssetIds());

  // Shell State & Independently Closeable Side Panels (Hidden during initial space descent; auto-appear on arrival)
  const [studioMode, setStudioMode] = useState(false);
  const [cinematicStudioOpen, setCinematicStudioOpen] = useState(false);
  // Fail closed until this public site can verify a canonical Master Tablet or owner-world entitlement.
  const creatorStudioAccess = false;
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [agentLeeVisible, setAgentLeeVisible] = useState(true);
  const [showPortalLabels, setShowPortalLabels] = useState(false);
  const [exploreDrawerOpen, setExploreDrawerOpen] = useState(false);
  const [referenceAtlasOpen, setReferenceAtlasOpen] = useState(false);
  const [image3DOpen, setImage3DOpen] = useState(false);
  const [tabletOpen, setTabletOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inspectedEntityId, setInspectedEntityId] = useState<string | null>(null);
  const [inspectedAutonomousActor, setInspectedAutonomousActor] =
    useState<AutonomousActorInspection | null>(null);
  const [infoSheet, setInfoSheet] = useState<InfoSheetTopic | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [worldModalState, setWorldModalState] = useState<{ open: boolean; nested: boolean }>({
    open: false,
    nested: false,
  });

  // Scroll-Driven Descending Space Onboarding State (0 = high deep space, 1 = arrived at Motherboard)
  const [descentProgress, setDescentProgress] = useState(0);
  const descentTargetRef = useRef(0);
  const hasAutoRevealedPanelsRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  // Agent Lee Permissions & Audio
  const [micPermission, setMicPermission] = useState<MicPermissionState>('prompt');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [permissionsAcknowledged, setPermissionsAcknowledged] = useState(false);

  // Sun & Moon Day/Night Orbit & Cosmos Controls
  const [dayNightAutoOrbit, setDayNightAutoOrbit] = useState(true);
  const [dayNightSpeed, setDayNightSpeed] = useState(1);
  const [manualTimeOfDay, setManualTimeOfDay] = useState<number | null>(null);
  const [liveTimeOfDay, setLiveTimeOfDay] = useState(0.18);
  const [timePhase, setTimePhase] = useState<'dawn' | 'day' | 'dusk' | 'night'>('day');
  const [showFarOffGalaxies, setShowFarOffGalaxies] = useState(true);

  // Selection, Placement, Transform & History
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [placementTarget, setPlacementTarget] = useState<{
    spec: CatalogAssetSpec;
    variantId?: string;
  } | null>(null);
  const [transformMode, setTransformMode] = useState<TransformMode>('translate');
  const [groundSnap, setGroundSnap] = useState(true);
  const [isDirty, setIsDirty] = useState(false);

  // Per-world Undo / Redo Stacks
  const [undoStack, setUndoStack] = useState<PlacedObjectRecord[][]>([]);
  const [redoStack, setRedoStack] = useState<PlacedObjectRecord[][]>([]);

  // Portable GLB Export state
  const [isExportingGlb, setIsExportingGlb] = useState(false);
  const [glbReport, setGlbReport] = useState<GlbQualificationReport | null>(null);

  // Non-blocking feedback toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const viewportRef = useRef<WorldViewportHandle | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const speakOnboardingLine = useCallback(
    (line: string) => {
      if (!voiceEnabled) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(line);
        utter.rate = 0.99;
        utter.pitch = 0.96;
        window.speechSynthesis.speak(utter);
      } catch {
        // Speech synthesis unavailable in current browser environment
      }
    },
    [voiceEnabled]
  );

  const handleRequestMicPermission = useCallback(async () => {
    setPermissionsAcknowledged(true);
    setVoiceEnabled(true);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicPermission('unsupported');
      notify('Microphone API unavailable here — Agent Lee voice narration enabled.');
      speakOnboardingLine(DESCENT_STAGES[1].agentNarration);
      descentTargetRef.current = Math.max(descentTargetRef.current, 0.32);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicPermission('granted');
      notify('Agent Lee microphone & voice permissions granted — scroll to descend.');
      speakOnboardingLine(
        'Permissions confirmed. I am Agent Lee. Scroll downward now as we descend through the outer galaxies and orbital sphere worlds toward the LeeWay Motherboard.'
      );
      descentTargetRef.current = Math.max(descentTargetRef.current, 0.32);
    } catch {
      setMicPermission('denied');
      notify('Microphone declined — continuing onboarding with visual & text guidance.');
      descentTargetRef.current = Math.max(descentTargetRef.current, 0.32);
    }
  }, [notify, speakOnboardingLine]);

  const handleContinueWithoutMic = useCallback(() => {
    setPermissionsAcknowledged(true);
    descentTargetRef.current = Math.max(descentTargetRef.current, 0.32);
    notify('Scroll downward to descend toward the LeeWay Motherboard.');
  }, [notify]);

  const landOnMotherboard = useCallback(() => {
    descentTargetRef.current = 1;
    setDescentProgress(1);
    setPermissionsAcknowledged(true);
    if (!hasAutoRevealedPanelsRef.current) {
      hasAutoRevealedPanelsRef.current = true;
      setLeftOpen(true);
      setRightOpen(false);
    }
  }, []);

  const closeSidebarForClearView = useCallback(() => {
    setLeftOpen(false);
    setRightOpen(false);
    setAgentLeeVisible(false);
  }, []);

  const replaySpaceDescent = useCallback(() => {
    setActiveWorldId('motherboard-district');
    setStudioMode(false);
    setPreviewMode(false);
    setLeftOpen(false);
    setRightOpen(false);
    setAgentLeeVisible(true);
    hasAutoRevealedPanelsRef.current = false;
    descentTargetRef.current = 0;
    setDescentProgress(0);
    notify('Replaying Deep-Space Descent — scroll down to approach the Motherboard.');
  }, [notify]);

  const handleTimeOfDayPhase = useCallback(
    (phase: 'dawn' | 'day' | 'dusk' | 'night', timeOfDay: number) => {
      setTimePhase(phase);
      setLiveTimeOfDay(timeOfDay);
    },
    []
  );

  const fullCatalog = useMemo(
    () => [...customCatalog, ...CANONICAL_ASSET_CATALOG],
    [customCatalog]
  );

  const catalogMap = useMemo(() => {
    const map = new Map<string, CatalogAssetSpec>();
    fullCatalog.forEach((spec) => map.set(spec.id, spec));
    return map;
  }, [fullCatalog]);

  const activeWorld = useMemo(
    () => worlds.find((w) => w.id === activeWorldId) ?? worlds[0],
    [worlds, activeWorldId]
  );

  const selectedObject = useMemo(
    () => activeWorld.objects.find((o) => o.instanceId === selectedInstanceId) ?? null,
    [activeWorld, selectedInstanceId]
  );

  const selectedSpec = useMemo(
    () => (selectedObject ? catalogMap.get(selectedObject.catalogAssetId) ?? null : null),
    [selectedObject, catalogMap]
  );

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedWorlds = worlds
      .filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.department.toLowerCase().includes(q) ||
          w.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 6);
    const matchedAssets = creatorStudioAccess
      ? fullCatalog
          .filter(
            (a) =>
              a.name.toLowerCase().includes(q) ||
              a.category.toLowerCase().includes(q) ||
              a.catalogCode.toLowerCase().includes(q)
          )
          .slice(0, 6)
      : [];
    return { matchedWorlds, matchedAssets };
  }, [globalSearch, worlds, fullCatalog, creatorStudioAccess]);

  useEffect(() => {
    setGlbReport(null);
  }, [selectedInstanceId]);

  const mutateObjects = useCallback(
    (updater: (prev: PlacedObjectRecord[]) => PlacedObjectRecord[], recordHistory = true) => {
      setWorlds((prevWorlds) =>
        prevWorlds.map((w) => {
          if (w.id !== activeWorld.id) return w;
          if (recordHistory) {
            setUndoStack((u) => [...u.slice(-29), w.objects]);
            setRedoStack([]);
          }
          return {
            ...w,
            objects: updater(w.objects),
          };
        })
      );
      setIsDirty(true);
    },
    [activeWorld.id]
  );

  const handleSaveWorld = useCallback(() => {
    if (!creatorStudioAccess) {
      notify('This public world is read-only. Creator Studio access is private to the Creator Master Tablet and owner-authorized worlds.');
      return;
    }
    const savedAt = new Date().toISOString();
    let nextRev = activeWorld.revision + 1;
    setWorlds((prevWorlds) => {
      const updated = prevWorlds.map((w) => {
        if (w.id !== activeWorld.id) return w;
        nextRev = w.revision + 1;
        return {
          ...w,
          revision: nextRev,
          savedAt,
        };
      });
      persistWorlds(updated);
      return updated;
    });
    setIsDirty(false);
    notify(`Saved "${activeWorld.name}" — Revision ${nextRev} persisted locally.`);
  }, [activeWorld.id, activeWorld.name, activeWorld.revision, creatorStudioAccess, notify]);

  const handleReopenSavedWorld = useCallback(() => {
    if (!creatorStudioAccess) return;
    const reloaded = loadSavedWorlds();
    setWorlds(reloaded);
    setUndoStack([]);
    setRedoStack([]);
    setSelectedInstanceId(null);
    setIsDirty(false);
    notify('Reopened last saved world revision from local storage.');
  }, [creatorStudioAccess, notify]);

  const handleResetWorldToCanonical = useCallback(() => {
    if (!creatorStudioAccess) {
      notify('This public world is read-only. Creator Studio access is private to the Creator Master Tablet and owner-authorized worlds.');
      return;
    }
    const canonical = createCanonicalWorlds();
    const match = canonical.find((c) => c.id === activeWorld.id);
    if (!match) {
      mutateObjects(() => []);
      notify(`Cleared objects in "${activeWorld.name}".`);
      return;
    }
    setWorlds((prev) => {
      const next = prev.map((w) => (w.id === activeWorld.id ? match : w));
      persistWorlds(next);
      return next;
    });
    setUndoStack([]);
    setRedoStack([]);
    setSelectedInstanceId(null);
    setIsDirty(false);
    notify(`Restored canonical layout for "${activeWorld.name}".`);
  }, [activeWorld.id, activeWorld.name, creatorStudioAccess, mutateObjects, notify]);

  const handleExportWorldJson = useCallback(() => {
    if (!creatorStudioAccess) return;
    const blob = new Blob([JSON.stringify(activeWorld, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeWorld.id}-rev${activeWorld.revision}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${activeWorld.name} JSON snapshot.`);
  }, [activeWorld, creatorStudioAccess, notify]);

  const handleSwitchWorld = useCallback(
    (nextWorldId: string) => {
      if (nextWorldId === activeWorld.id) return;
      setWorlds((prev) => {
        persistWorlds(prev);
        return prev;
      });
      setActiveWorldId(nextWorldId);
      setSelectedInstanceId(null);
      setInspectedEntityId(null);
      setInspectedAutonomousActor(null);
      setPlacementTarget(null);
      setUndoStack([]);
      setRedoStack([]);
      setIsDirty(false);
      setGlobalSearch('');
      const target = worlds.find((w) => w.id === nextWorldId);
      if (target) notify(`Entered ${target.name}`);
    },
    [activeWorld.id, worlds, notify]
  );

  const handlePlaceAtPoint = useCallback(
    (position: [number, number, number]) => {
      if (!creatorStudioAccess) return;
      if (!placementTarget) return;
      const { spec, variantId } = placementTarget;
      const instanceId = `obj-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
      const newRec: PlacedObjectRecord = {
        instanceId,
        catalogAssetId: spec.id,
        assetVersion: spec.version,
        variantId: variantId ?? spec.variants[0]?.id,
        worldId: activeWorld.id,
        parentId: null,
        name: spec.name,
        position,
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        materialOverride: { ...DEFAULT_MATERIAL_OVERRIDE },
        collision: spec.collisionDefault,
        interaction: { type: spec.defaultInteraction },
        animation: spec.defaultAnimation,
        visible: true,
      };
      mutateObjects((prev) => [...prev, newRec]);
      setSelectedInstanceId(instanceId);
      setPlacementTarget(null);
      setStudioMode(true);
      setRightOpen(true);

      setRecentIds((prev) => {
        const next = [spec.id, ...prev.filter((id) => id !== spec.id)].slice(0, 8);
        persistRecentAssetIds(next);
        return next;
      });
      notify(`Placed ${spec.name} at (${position[0]}, ${position[2]})`);
    },
    [placementTarget, activeWorld.id, creatorStudioAccess, mutateObjects, notify]
  );

  const handleTransformCommit = useCallback(
    (
      instanceId: string,
      position: [number, number, number],
      rotation: [number, number, number],
      scale: [number, number, number]
    ) => {
      if (!creatorStudioAccess) return;
      mutateObjects((prev) =>
        prev.map((o) =>
          o.instanceId === instanceId ? { ...o, position, rotation, scale } : o
        )
      );
    },
    [creatorStudioAccess, mutateObjects]
  );

  const handleUpdateObject = useCallback(
    (instanceId: string, patch: Partial<PlacedObjectRecord>) => {
      mutateObjects((prev) =>
        prev.map((o) => (o.instanceId === instanceId ? { ...o, ...patch } : o))
      );
    },
    [mutateObjects]
  );

  const handleDuplicateObject = useCallback(
    (instanceId: string) => {
      if (!creatorStudioAccess) return;
      const source = activeWorld.objects.find((o) => o.instanceId === instanceId);
      if (!source) return;
      const dupId = `obj-${Date.now().toString(36)}-dup`;
      const dup: PlacedObjectRecord = {
        ...source,
        instanceId: dupId,
        name: `${source.name} Copy`,
        position: [source.position[0] + 2.0, source.position[1], source.position[2] + 1.5],
        materialOverride: { ...source.materialOverride },
        interaction: { ...source.interaction },
      };
      mutateObjects((prev) => [...prev, dup]);
      setSelectedInstanceId(dupId);
      notify(`Duplicated ${source.name}`);
    },
    [activeWorld.objects, creatorStudioAccess, mutateObjects, notify]
  );

  const handleDeleteObject = useCallback(
    (instanceId: string) => {
      if (!creatorStudioAccess) return;
      const target = activeWorld.objects.find((o) => o.instanceId === instanceId);
      mutateObjects((prev) => prev.filter((o) => o.instanceId !== instanceId));
      if (selectedInstanceId === instanceId) setSelectedInstanceId(null);
      if (target) notify(`Removed ${target.name}`);
    },
    [activeWorld.objects, creatorStudioAccess, mutateObjects, selectedInstanceId, notify]
  );

  const handleUndo = useCallback(() => {
    if (!creatorStudioAccess) return;
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, activeWorld.objects]);
    setWorlds((prevWorlds) =>
      prevWorlds.map((w) => (w.id === activeWorld.id ? { ...w, objects: previous } : w))
    );
    setIsDirty(true);
    notify('Undid last scene edit');
  }, [undoStack, activeWorld.id, activeWorld.objects, creatorStudioAccess, notify]);

  const handleRedo = useCallback(() => {
    if (!creatorStudioAccess) return;
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, activeWorld.objects]);
    setWorlds((prevWorlds) =>
      prevWorlds.map((w) => (w.id === activeWorld.id ? { ...w, objects: next } : w))
    );
    setIsDirty(true);
    notify('Redid scene edit');
  }, [redoStack, activeWorld.id, activeWorld.objects, creatorStudioAccess, notify]);

  const handleDoubleClickInstance = useCallback(
    (record: PlacedObjectRecord) => {
      if (record.interaction.type === 'enter_world' && record.interaction.targetWorldId) {
        handleSwitchWorld(record.interaction.targetWorldId);
      } else if (record.interaction.type === 'guide') {
        setAgentLeeVisible(true);
      } else if (record.interaction.type === 'launch_carrier') {
        handleUpdateObject(record.instanceId, { animation: 'carrier_glide' });
        notify(`Dispatched ${record.name} along circuit transit corridor.`);
      } else {
        setInspectedEntityId(record.instanceId);
      }
    },
    [handleSwitchWorld, handleUpdateObject, notify]
  );

  const handleExportGlb = useCallback(async () => {
    if (!creatorStudioAccess) return;
    if (!selectedObject) return;
    const obj3d = viewportRef.current?.getObject3D(selectedObject.instanceId);
    if (!obj3d) {
      notify('Selected 3D mesh is not yet mounted in viewport.');
      return;
    }
    setIsExportingGlb(true);
    try {
      const report = await exportAndQualifyGlb(obj3d, selectedObject.name);
      setGlbReport(report);
      notify(
        `Exported ${report.fileName} (${(report.byteLength / 1024).toFixed(1)} KB) — GLTFLoader round-trip verified.`
      );
    } catch (err) {
      notify(
        err instanceof Error ? `GLB export failed: ${err.message}` : 'GLB export failed.'
      );
    } finally {
      setIsExportingGlb(false);
    }
  }, [selectedObject, creatorStudioAccess, notify]);

  const handleRegisterCustomAsset = useCallback(
    (spec: CatalogAssetSpec) => {
      if (!creatorStudioAccess) return;
      setCustomCatalog((prev) => {
        const next = [spec, ...prev];
        persistCustomCatalogAssets(next);
        return next;
      });
      setPlacementTarget({ spec, variantId: spec.variants[0]?.id });
      setStudioMode(true);
      setLeftOpen(true);
      notify(`Registered "${spec.name}" (${spec.catalogCode}) — click 3D ground to place.`);
    },
    [creatorStudioAccess, notify]
  );

  const handleImportGlbFile = useCallback(
    async (file: File) => {
      if (!creatorStudioAccess) return;
      try {
        const info = await inspectUploadedGlbFile(file);
        const id = `glb-${Date.now().toString(36)}`;
        registerImportedGlbBuffer(id, info.buffer);
        const cleanName = file.name.replace(/\.(glb|gltf)$/i, '');
        const spec: CatalogAssetSpec = {
          id,
          catalogCode: `LW-GLB-${String(Math.floor(100 + Math.random() * 899))}`,
          name: cleanName || 'Imported GLB Asset',
          category: 'Buildings',
          status: 'Imported GLB',
          version: '1.0.0',
          description: `External portable GLB mesh (${info.meshCount} meshes, SHA-256 ${info.sha256.slice(0, 12)}...).`,
          dimensions: info.dimensions,
          defaultAnimation: 'static',
          defaultInteraction: 'inspect',
          collisionDefault: true,
          provenance: `Imported file: ${file.name}`,
          license: 'User Imported',
          accentHex: '#38bdf8',
          variants: [{ id: 'native', label: 'Native GLB', primaryColor: '#475569', accentColor: '#38bdf8' }],
          importedGlbBase64: info.base64,
          glbSha256: info.sha256,
        };
        handleRegisterCustomAsset(spec);
      } catch (err) {
        notify(
          err instanceof Error ? `Could not import GLB: ${err.message}` : 'Failed to parse GLB file.'
        );
      }
    },
    [creatorStudioAccess, handleRegisterCustomAsset, notify]
  );

  const handleCreateWorld = useCallback(
    (payload: {
      name: string;
      subtitle: string;
      department: string;
      headAgent: string;
      environment: WorldEnvironmentPreset;
      isNested: boolean;
    }) => {
      if (!creatorStudioAccess) {
        notify('Personal-world creation is not available on the public LeeWay website.');
        return;
      }
      const newWorldId = `world-${Date.now().toString(36)}`;
      const returnPortal: PlacedObjectRecord = {
        instanceId: `ret-${Date.now().toString(36)}`,
        catalogAssetId: 'dimensional-portal-ring',
        assetVersion: '3.2.0',
        worldId: newWorldId,
        parentId: null,
        name: `Return to ${activeWorld.name}`,
        position: [-8, 0, 5],
        rotation: [0, 0.7, 0],
        scale: [1, 1, 1],
        materialOverride: { ...DEFAULT_MATERIAL_OVERRIDE },
        collision: true,
        interaction: {
          type: 'enter_world',
          targetWorldId: activeWorld.id,
          label: `Return to ${activeWorld.name}`,
          badgeText: 'EXIT WORLD',
          accentColor: '#f5c352',
        },
        animation: 'rotate',
        visible: true,
      };
      const agentLee: PlacedObjectRecord = {
        instanceId: `lee-${Date.now().toString(36)}`,
        catalogAssetId: 'agent-lee-entity',
        assetVersion: '3.2.0',
        worldId: newWorldId,
        parentId: null,
        name: `${payload.headAgent} — Host`,
        position: [0, 0, 3.5],
        rotation: [0, 0, 0],
        scale: [1.05, 1.05, 1.05],
        materialOverride: { ...DEFAULT_MATERIAL_OVERRIDE },
        collision: true,
        interaction: { type: 'guide' },
        animation: 'hover',
        visible: true,
      };

      const newWorld: WorldRecord = {
        id: newWorldId,
        name: payload.name,
        subtitle: payload.subtitle,
        department: payload.department,
        headAgent: payload.headAgent,
        environment: payload.environment,
        parentWorldId: payload.isNested ? activeWorld.id : null,
        accentColor: '#10b981',
        badgeText: 'ENTER WORLD',
        referenceImage: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
        educationalMission: `Custom Creator world built inside ${activeWorld.name}.`,
        productInfo: 'A private owner-authorized world; creation tools require Creator Master Tablet provisioning.',
        revision: 1,
        savedAt: new Date().toISOString(),
        cameraPosition: [16, 11, 18],
        cameraTarget: [0, 1.8, 0],
        objects: [returnPortal, agentLee],
      };

      setWorlds((prev) => {
        let updated = prev;
        if (payload.isNested) {
          const entranceObj: PlacedObjectRecord = {
            instanceId: `nested-gate-${Date.now().toString(36)}`,
            catalogAssetId: 'nested-world-entrance',
            assetVersion: '3.2.0',
            worldId: activeWorld.id,
            parentId: null,
            name: `Entrance: ${payload.name}`,
            position: [0, 0, 16.5],
            rotation: [0, Math.PI, 0],
            scale: [1, 1, 1],
            materialOverride: { ...DEFAULT_MATERIAL_OVERRIDE },
            collision: true,
            interaction: {
              type: 'enter_world',
              targetWorldId: newWorldId,
              label: `Enter ${payload.name}`,
              badgeText: 'ENTER WORLD',
              accentColor: '#10b981',
            },
            animation: 'orbit',
            visible: true,
          };
          updated = prev.map((w) =>
            w.id === activeWorld.id ? { ...w, objects: [...w.objects, entranceObj] } : w
          );
        }
        const finalWorlds = [...updated, newWorld];
        persistWorlds(finalWorlds);
        return finalWorlds;
      });

      setActiveWorldId(newWorldId);
      setSelectedInstanceId(null);
      setIsDirty(false);
      notify(
        payload.isNested
          ? `Created nested world "${payload.name}" and linked gateway in ${activeWorld.name}.`
          : `Created world "${payload.name}".`
      );
    },
    [activeWorld.id, activeWorld.name, creatorStudioAccess, notify]
  );

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveWorld();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (e.key === 'Escape') {
        if (placementTarget) setPlacementTarget(null);
        else if (settingsOpen) setSettingsOpen(false);
        else if (inspectedEntityId) setInspectedEntityId(null);
        else if (inspectedAutonomousActor) setInspectedAutonomousActor(null);
        else if (tabletOpen) setTabletOpen(false);
        else if (referenceAtlasOpen) setReferenceAtlasOpen(false);
        else if (exploreDrawerOpen) setExploreDrawerOpen(false);
        else if (infoSheet) setInfoSheet(null);
        else setSelectedInstanceId(null);
      } else if (e.key.toLowerCase() === 'g' && studioMode) {
        setTransformMode('translate');
      } else if (e.key.toLowerCase() === 'r' && studioMode) {
        setTransformMode('rotate');
      } else if (e.key.toLowerCase() === 's' && studioMode && selectedInstanceId) {
        setTransformMode('scale');
      } else if (e.key.toLowerCase() === 'h') {
        setPreviewMode((p) => !p);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedInstanceId && studioMode) {
        handleDeleteObject(selectedInstanceId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleSaveWorld,
    handleUndo,
    handleRedo,
    placementTarget,
    settingsOpen,
    inspectedEntityId,
    inspectedAutonomousActor,
    tabletOpen,
    referenceAtlasOpen,
    exploreDrawerOpen,
    infoSheet,
    selectedInstanceId,
    studioMode,
    handleDeleteObject,
  ]);

  const isMotherboard = activeWorld.id === 'motherboard-district';
  const hasArrived = !isMotherboard || descentProgress >= 0.95;

  const activeDescentStageIndex = useMemo(() => {
    if (descentProgress < 0.2) return 0;
    if (descentProgress < 0.42) return 1;
    if (descentProgress < 0.64) return 2;
    if (descentProgress < 0.83) return 3;
    return 4;
  }, [descentProgress]);

  const activeDescentStage = DESCENT_STAGES[activeDescentStageIndex];

  const inspectedEntityRecord = useMemo(
    () =>
      inspectedEntityId
        ? activeWorld.objects.find((o) => o.instanceId === inspectedEntityId) ?? null
        : null,
    [activeWorld.objects, inspectedEntityId]
  );

  // Smooth RAF interpolation of scroll-driven descentProgress + auto-reveal sidebars on Motherboard landing
  useEffect(() => {
    if (!isMotherboard) return;
    let raf = 0;
    const tick = () => {
      setDescentProgress((prev) => {
        const target = descentTargetRef.current;
        const diff = target - prev;
        if (Math.abs(diff) < 0.0015) {
          return target;
        }
        return prev + diff * 0.12;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isMotherboard]);

  // Auto-reveal BOTH Left & Right sidebars the moment the user arrives at the Motherboard
  useEffect(() => {
    if (isMotherboard && descentProgress >= 0.95 && !hasAutoRevealedPanelsRef.current) {
      hasAutoRevealedPanelsRef.current = true;
      descentTargetRef.current = 1;
      setDescentProgress(1);
      setLeftOpen(true);
      setRightOpen(true);
      notify('Welcome to the LeeWay Motherboard — sidebars unlocked. Close either side anytime.');
    }
  }, [isMotherboard, descentProgress, notify]);

  // When switching into any non-motherboard world, ensure sidebars are available & descent is complete
  useEffect(() => {
    if (!isMotherboard && !hasAutoRevealedPanelsRef.current) {
      hasAutoRevealedPanelsRef.current = true;
      descentTargetRef.current = 1;
      setDescentProgress(1);
      setLeftOpen(true);
      setRightOpen(true);
    }
  }, [isMotherboard]);

  // Wheel, Touch, & ArrowDown/ArrowUp listeners during deep-space descent (before OrbitControls handoff)
  useEffect(() => {
    if (!isMotherboard || descentProgress >= 0.99) return;
    const modalOpen =
      settingsOpen || tabletOpen || exploreDrawerOpen || referenceAtlasOpen || Boolean(infoSheet);
    if (modalOpen) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.sign(e.deltaY) * Math.min(0.11, Math.max(0.035, Math.abs(e.deltaY) / 950));
      descentTargetRef.current = Math.max(0, Math.min(1, descentTargetRef.current + delta));
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const y = e.touches[0]?.clientY ?? touchStartYRef.current;
      const dy = touchStartYRef.current - y;
      touchStartYRef.current = y;
      const delta = dy / 420;
      descentTargetRef.current = Math.max(0, Math.min(1, descentTargetRef.current + delta));
    };

    const onKeyDescent = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        descentTargetRef.current = Math.min(1, descentTargetRef.current + 0.18);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        descentTargetRef.current = Math.max(0, descentTargetRef.current - 0.18);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDescent);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDescent);
    };
  }, [
    isMotherboard,
    descentProgress,
    settingsOpen,
    tabletOpen,
    exploreDrawerOpen,
    referenceAtlasOpen,
    infoSheet,
  ]);

  const openCreatorStudio = () => {
    if (!creatorStudioAccess) {
      notify('Creator Studio is private to the Creator Master Tablet and owner-authorized personal worlds.');
      return;
    }
    landOnMotherboard();
    setStudioMode(true);
    setPreviewMode(false);
    setLeftOpen(true);
    setRightOpen(true);
    setAgentLeeVisible(false);
  };

  const enterMotherboardCity = () => {
    if (activeWorld.id !== 'motherboard-district') {
      handleSwitchWorld('motherboard-district');
    }
    landOnMotherboard();
    setTimeout(() => {
      viewportRef.current?.focusCameraPreset('cpu');
    }, 60);
    notify('Entered the LeeWay Motherboard — drag to orbit, scroll to zoom, or use WASD to walk.');
  };

  const enterWalkMode = () => {
    landOnMotherboard();
    setLeftOpen(false);
    setRightOpen(false);
    setAgentLeeVisible(false);
    viewportRef.current?.focusCameraPreset('walk');
    notify('Eye-level Walk Mode — use WASD or Arrow keys to explore.');
  };

  const motherboardWorldsList = useMemo(
    () =>
      worlds.filter(
        (w) => w.id !== 'motherboard-district' && !ORBITAL_WORLD_ID_SET.has(w.id)
      ),
    [worlds]
  );

  const orbitalWorldsList = useMemo(
    () => worlds.filter((w) => ORBITAL_WORLD_ID_SET.has(w.id)),
    [worlds]
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#030a08] text-emerald-50">
      {/* FULL-BLEED LIVE 3D WORLD VIEWPORT */}
      <div className="absolute inset-0 z-0">
        <WorldViewport3D
          ref={viewportRef}
          worldId={activeWorld.id}
          environment={activeWorld.environment}
          cameraInitialPos={activeWorld.cameraPosition}
          cameraInitialTarget={activeWorld.cameraTarget}
          objects={activeWorld.objects}
          catalogMap={catalogMap}
          selectedInstanceId={studioMode ? selectedInstanceId : null}
          placementSpec={placementTarget?.spec ?? null}
          placementVariantId={placementTarget?.variantId}
          transformMode={transformMode}
          groundSnap={groundSnap}
          previewMode={previewMode || !studioMode}
          showPortalLabels={showPortalLabels && !placementTarget}
          isHubWorld={isMotherboard}
          descentProgress={isMotherboard ? descentProgress : 1}
          dayNightAutoOrbit={dayNightAutoOrbit}
          dayNightSpeed={dayNightSpeed}
          manualTimeOfDay={manualTimeOfDay}
          showFarOffGalaxies={showFarOffGalaxies}
          onTimeOfDayPhase={handleTimeOfDayPhase}
          onSelectInstance={(id) => {
            setInspectedAutonomousActor(null);
            if (!id) {
              setSelectedInstanceId(null);
              return;
            }
            const rec = activeWorld.objects.find((o) => o.instanceId === id);
            if (!studioMode && rec) {
              if (rec.interaction.type === 'enter_world' && rec.interaction.targetWorldId) {
                landOnMotherboard();
                handleSwitchWorld(rec.interaction.targetWorldId);
                return;
              }
              if (ENTITY_CARD_ASSET_IDS.has(rec.catalogAssetId)) {
                setInspectedEntityId(id);
                return;
              }
            }
            setInspectedEntityId(id);
          }}
          onSelectAutonomousActor={(actor) => {
            setInspectedEntityId(null);
            setInspectedAutonomousActor(actor);
          }}
          onEnterWorld={(worldId) => {
            landOnMotherboard();
            handleSwitchWorld(worldId);
          }}
          onTransformCommit={handleTransformCommit}
          onPlaceAtPoint={handlePlaceAtPoint}
          onDoubleClickInstance={handleDoubleClickInstance}
        />
      </div>

      {/* =====================================================================
          WEBSITE SHELL OVERLAY
          ===================================================================== */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between">
        {/* TOP ROW: Angled Left Brand Tab + Optional Studio Toolbar + Floating Right Search & Icons */}
        <div className="leeway-shell-header pointer-events-auto grid items-center gap-2 shrink-0">
          <svg className="leeway-circuit-trim" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="headerCircuitGold" x1="0" x2="1">
                <stop offset="0" stopColor="#95651d" />
                <stop offset="0.5" stopColor="#f4d276" />
                <stop offset="1" stopColor="#8e611e" />
              </linearGradient>
            </defs>
            <path d="M14 24 L28 10 H1172 L1186 24 V76 L1172 90 H28 L14 76 Z" />
            <path d="M20 28 L32 16 H106 L120 28 H346 L364 14 H426 M20 72 L32 84 H106 L120 72 H346 L364 86 H426" />
            <path d="M438 18 H466 L480 8 H620 L634 18 H704 M438 82 H466 L480 92 H620 L634 82 H704" />
            <path d="M720 18 H830 L846 8 H990 L1004 18 H1168 M720 82 H830 L846 92 H990 L1004 82 H1168" />
            <path className="leeway-circuit-accent" d="M372 24 L386 12 H424 M372 76 L386 88 H424 M644 28 L658 18 H700 M644 72 L658 82 H700 M1020 28 H1084 L1096 18 H1160 M1020 72 H1084 L1096 82 H1160" />
            <circle cx="44" cy="23" r="3" />
            <circle cx="1156" cy="23" r="3" />
            <circle className="leeway-circuit-dot" cx="674" cy="12" r="3" />
          </svg>
          {/* TOP-LEFT ANGLED BEVELED BRAND TAB (Exact silhouette of image_6af13174.png) */}
          <div className="leeway-header-brand-slot relative min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => {
                handleSwitchWorld('motherboard-district');
                setStudioMode(false);
                setAgentLeeVisible(true);
                viewportRef.current?.focusCameraPreset('overview');
              }}
              className="leeway-header-brand px-3 sm:px-4 py-2 flex items-center gap-2.5 sm:gap-3.5 text-left group"
            >
              <span className="leeway-brand-medallion"><LeeWayMedallion size={42} /></span>
              <div className="leeway-header-brand-copy leading-none">
                <div className="leeway-brand-title font-display text-sm font-extrabold tracking-[0.11em] text-white group-hover:text-amber-200 uppercase whitespace-nowrap">
                  LEEWAY INDUSTRIES<span className="text-[8px] align-super">®</span>
                </div>
                <div className="leeway-brand-tagline text-[10px] font-bold tracking-[0.2em] text-teal-300 uppercase mt-1 whitespace-nowrap">
                  A WORLD IN WORLDS
                </div>
              </div>
            </button>
          </div>

          {/* CENTER: Compact Floating Studio Toolbar ONLY when Creator Studio is Active */}
          {creatorStudioAccess && studioMode && !previewMode && (
            <div className="pointer-events-auto hidden lg:flex items-center gap-1.5 mt-2.5 px-2.5 py-1.5 rounded-full leeway-glass-card border border-amber-400/40">
              <div className="flex items-center gap-0.5">
                {(
                  [
                    ['translate', Move, 'Move (G)'],
                    ['rotate', RotateCw, 'Rotate (R)'],
                    ['scale', Maximize2, 'Scale (S)'],
                  ] as const
                ).map(([m, Icon, title]) => (
                  <button
                    key={m}
                    type="button"
                    title={title}
                    onClick={() => setTransformMode(m)}
                    className={`p-1.5 rounded-full transition-colors ${
                      transformMode === m
                        ? 'bg-amber-400 text-[#07120e]'
                        : 'text-emerald-200 hover:text-white hover:bg-emerald-950'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCinematicStudioOpen(true)}
                title="Open LW01 Cinematic Studio"
                className="p-1.5 rounded-full text-amber-200 hover:text-white hover:bg-emerald-950"
              >
                <Clapperboard className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-emerald-400/25 mx-0.5" />
              <button
                type="button"
                onClick={() => setGroundSnap((g) => !g)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium ${
                  groundSnap ? 'bg-amber-400/20 text-amber-200' : 'text-emerald-200/70 hover:text-white'
                }`}
              >
                <Grid className="w-3 h-3" />
                <span>Snap</span>
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                title="Undo (Ctrl+Z)"
                className="p-1.5 rounded-full text-emerald-200 hover:text-white disabled:opacity-35"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                title="Redo (Ctrl+Shift+Z)"
                className="p-1.5 rounded-full text-emerald-200 hover:text-white disabled:opacity-35"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-emerald-400/25 mx-0.5" />
              <button
                type="button"
                onClick={() => setImage3DOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-amber-200 hover:bg-amber-400/15 whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Image-to-3D</span>
              </button>
              <button
                type="button"
                onClick={handleSaveWorld}
                className="flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold leeway-gold-btn whitespace-nowrap"
              >
                <Save className="w-3 h-3" />
                <span>{isDirty ? 'Save' : `Rev ${activeWorld.revision}`}</span>
              </button>
              <button
                type="button"
                onClick={() => setRightOpen((r) => !r)}
                title="Toggle Properties Inspector"
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
                  rightOpen ? 'bg-amber-400/20 text-amber-200' : 'text-emerald-200/80 hover:text-white'
                }`}
              >
                <PanelRightOpen className="w-3.5 h-3.5" />
                <span>Inspector</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioMode(false);
                  setPlacementTarget(null);
                  setSelectedInstanceId(null);
                }}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium text-emerald-200/80 hover:text-white hover:bg-emerald-950 whitespace-nowrap"
              >
                Exit Studio
              </button>
            </div>
          )}

          {/* TOP-RIGHT FLOATING SEARCH PILL + UTILITIES */}
          <div className="leeway-header-utilities flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
            <div className="relative w-[280px]">
              <Search className="w-3.5 h-3.5 text-emerald-200/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search LeeWay..."
                className="w-full pl-9 pr-7 py-1.5 rounded-lg text-xs bg-[#061813]/90 border border-amber-300/35 text-white placeholder:text-emerald-200/75 focus:outline-none focus:border-amber-300/70"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-200/70 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchResults && (
                <div className="absolute left-0 right-0 top-10 rounded-xl studio-panel-strong border border-amber-400/40 shadow-2xl p-2 space-y-2 z-50 max-h-[340px] overflow-y-auto studio-scroll">
                  {searchResults.matchedWorlds.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        Sovereign Worlds
                      </div>
                      {searchResults.matchedWorlds.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => {
                            landOnMotherboard();
                            handleSwitchWorld(w.id);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-emerald-950/90 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-medium text-emerald-50 truncate">{w.name}</span>
                          <span className="text-[10px] text-emerald-300/75 shrink-0">Enter</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {creatorStudioAccess && searchResults.matchedAssets.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        3D Catalog Assets
                      </div>
                      {searchResults.matchedAssets.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            if (!creatorStudioAccess) return;
                            landOnMotherboard();
                            setPlacementTarget({ spec: a, variantId: a.variants[0]?.id });
                            setStudioMode(true);
                            setLeftOpen(true);
                            setGlobalSearch('');
                            notify(`Ready to place ${a.name} — click the 3D ground.`);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-emerald-950/90 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-emerald-50 truncate">{a.name}</span>
                          <span className="text-[10px] font-mono-data text-amber-300 shrink-0">
                            {a.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Try Virtual Tablet Quick Button */}
            <button
              type="button"
              onClick={() => setTabletOpen((t) => !t)}
              title="Try LeeWay Agent Virtual Tablet (Live GitHub Pages)"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                tabletOpen
                  ? 'bg-amber-400 text-[#07120e]'
                  : 'text-emerald-100/85 hover:text-amber-200 hover:bg-[#08221b]/80'
              }`}
            >
              <Tablet className="w-4 h-4" />
            </button>

            {/* Bell Notifications / Revisions */}
            <div className="relative leeway-header-notification">
              <button
                type="button"
                onClick={() => setNotifOpen((n) => !n)}
                title="Ecosystem Activity & World Revisions"
                className="w-8 h-8 rounded-full flex items-center justify-center text-emerald-100/85 hover:text-amber-200 hover:bg-[#08221b]/80 transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10 w-[270px] rounded-xl studio-panel-strong border border-emerald-400/30 p-3 shadow-2xl z-50 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-amber-200">Ecosystem Status</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-emerald-300/70 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-100/80 leading-relaxed">
                    Active World: <strong className="text-white">{activeWorld.name}</strong> (Rev {activeWorld.revision}) · {activeWorld.objects.length} 3D objects · {worlds.length - 1} Sovereign Worlds.
                  </p>
                  <div className="flex items-center justify-between gap-1.5 pt-1">
                    <span className="text-[10px] text-emerald-100/55">Public view · read only</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPortalLabels((v) => !v);
                        setNotifOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] studio-surface border text-emerald-100"
                    >
                      {showPortalLabels ? 'Hide Labels' : 'Show Labels'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3x3 App / Worlds Launcher Grid Icon */}
            <button
              type="button"
              onClick={() => setExploreDrawerOpen((o) => !o)}
              title={`Open All ${worlds.length} Sovereign Worlds Grid`}
              className={`leeway-header-launcher w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                exploreDrawerOpen
                  ? 'bg-emerald-500/25 text-amber-200'
                  : 'text-emerald-100/85 hover:text-amber-200 hover:bg-[#08221b]/80'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            {/* Settings Gear Icon */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Ecosystem Settings (Mic, Sun/Moon Cycle, Side Panels)"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                settingsOpen
                  ? 'bg-amber-400 text-[#07120e]'
                  : 'text-emerald-100/85 hover:text-amber-200 hover:bg-[#08221b]/80'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {/* Creator Account / Studio Toggle Icon */}
            <button
              type="button"
              disabled={!creatorStudioAccess}
              onClick={() => {
                if (studioMode) {
                  setStudioMode(false);
                  setPlacementTarget(null);
                } else {
                  openCreatorStudio();
                }
              }}
              title={creatorStudioAccess ? (studioMode ? 'Return to Explore Mode' : 'Open Creator Studio') : 'Creator Studio is private to the Creator Master Tablet and owner-authorized personal worlds'}
              aria-label="Creator Studio is locked on the public website"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                studioMode
                  ? 'bg-amber-400 text-[#07120e]'
                  : 'text-emerald-100/85 hover:text-amber-200 hover:bg-[#08221b]/80'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <CircleUserRound className="w-4 h-4" />
                <LockKeyhole className="absolute -right-1 -bottom-1 w-2.5 h-2.5 rounded-full bg-[#07120e] p-px text-amber-200" />
              </span>
            </button>
          </div>
        </div>

        {/* MIDDLE WORKSPACE: Closeable Left Nav + Center Descent/Hero & Agent Lee Foreground + Closeable Right Panel */}
        <div className="flex-1 min-h-0 flex items-stretch justify-between px-3.5 py-2.5 gap-4 relative">
          {/* LEFT FLOATING ROUNDED NAVIGATION CARD — Appears upon reaching Motherboard & Closeable on Left Edge! */}
          {!previewMode && hasArrived && (
            leftOpen ? (
              creatorStudioAccess && studioMode ? (
                <div className="pointer-events-auto h-full rounded-2xl overflow-hidden border border-emerald-400/30 shadow-2xl flex flex-col">
                  <CatalogPanel
                    isOpen={true}
                    onClose={() => setLeftOpen(false)}
                    catalog={fullCatalog}
                    recentIds={recentIds}
                    activePlacementSpec={placementTarget?.spec ?? null}
                    activePlacementVariantId={placementTarget?.variantId}
                    onStartPlacement={(spec, variantId) =>
                      setPlacementTarget({ spec, variantId })
                    }
                    onCancelPlacement={() => setPlacementTarget(null)}
                    onOpenImageTo3D={() => setImage3DOpen(true)}
                    onImportGlbFile={handleImportGlbFile}
                  />
                </div>
              ) : (
                <aside
                  aria-label="LeeWay Industries Sidebar Navigation"
                  className="pointer-events-auto leeway-sidebar-shell w-[244px] max-w-[76vw] h-full rounded-2xl leeway-glass-card border border-emerald-300/28 flex flex-col overflow-hidden text-emerald-50 select-none shrink-0"
                >
                  <div className="leeway-sidebar-top-crest" aria-hidden="true"><span>∞</span></div>
                  <div className="flex-1 overflow-y-auto studio-scroll px-3 py-2.5 space-y-2.5">
                    {/* EXPLORE LEEWAY — Primary Navigation (Zero Duplicates) */}
                    <div className="leeway-sidebar-section leeway-sidebar-explore">
                      <div className="px-2 pb-1.5 flex items-center justify-between">
                        <span className="leeway-sidebar-kicker text-[9.5px] font-semibold tracking-[0.18em] uppercase">
                          Explore LeeWay
                        </span>
                        <button
                          type="button"
                          onClick={closeSidebarForClearView}
                          title="Close Sidebar for Clear Motherboard View"
                          aria-label="Close Sidebar"
                          className="w-6 h-6 rounded-md bg-emerald-950/90 border border-emerald-300/25 flex items-center justify-center text-emerald-200 hover:text-white"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            handleSwitchWorld('motherboard-district');
                            viewportRef.current?.focusCameraPreset('overview');
                          }}
                          className={`leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12.5px] font-medium transition-colors ${
                            isMotherboard
                              ? 'leeway-nav-active text-white'
                              : 'text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white border border-transparent'
                          }`}
                        >
                          <Cpu className="w-4 h-4 text-emerald-300 shrink-0" />
                          <span>Motherboard</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExploreDrawerOpen(true)}
                          className="leeway-sidebar-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <Layers className="w-4 h-4 text-emerald-300/80 shrink-0" />
                            <span>All {worlds.length} Worlds</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-emerald-300/60" />
                        </button>

                        <button
                          type="button"
                          disabled={!creatorStudioAccess}
                          onClick={openCreatorStudio}
                          title="Reserved for the Creator Master Tablet and owner-authorized personal worlds"
                          className="leeway-nav-locked leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium disabled:cursor-not-allowed"
                        >
                          <LockKeyhole className="w-4 h-4 shrink-0" />
                          <span className="flex-1 text-left">Creator Studio</span>
                          <span className="text-[8px] font-bold tracking-[0.12em]">PRIVATE</span>
                        </button>
                      </div>
                    </div>

                    <div className="leeway-sidebar-divider" />

                    {/* CONTROLS & VIEWS — Consolidated Under-Header Actions (Each Listed Once) */}
                    <div className="leeway-sidebar-section">
                      <div className="leeway-sidebar-kicker px-2 pb-1.5 text-[9.5px] font-semibold tracking-[0.18em] uppercase">
                        Controls &amp; Views
                      </div>
                      <div className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => setRightOpen((r) => !r)}
                          className={`leeway-sidebar-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                            rightOpen
                              ? 'text-amber-200 bg-emerald-950/60'
                              : 'text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Eye className="w-4 h-4 text-emerald-300/80 shrink-0" />
                            <span>Welcome Overview</span>
                          </span>
                          <span className={`leeway-mini-switch ${rightOpen ? 'is-on' : ''}`} aria-label={rightOpen ? 'On' : 'Off'} />
                        </button>

                        <button
                          type="button"
                          onClick={enterWalkMode}
                          className="leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Footprints className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>Walk Mode (WASD)</span>
                        </button>

                        <button
                          type="button"
                          onClick={replaySpaceDescent}
                          className="leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Orbit className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>Space View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowPortalLabels((v) => !v)}
                          className={`leeway-sidebar-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                            showPortalLabels
                              ? 'text-amber-200 bg-emerald-950/60'
                              : 'text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Tag className="w-4 h-4 text-emerald-300/80 shrink-0" />
                            <span>World Labels</span>
                          </span>
                          <span className={`leeway-mini-switch ${showPortalLabels ? 'is-on' : ''}`} aria-label={showPortalLabels ? 'On' : 'Off'} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const next = !agentLeeVisible;
                            setAgentLeeVisible(next);
                            if (next) viewportRef.current?.focusCameraPreset('agent_lee');
                          }}
                          className={`leeway-sidebar-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                            agentLeeVisible
                              ? 'text-amber-200 bg-emerald-950/60'
                              : 'text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Sparkles className="w-4 h-4 text-amber-300/90 shrink-0" />
                            <span>Agent Lee Guide</span>
                          </span>
                          <span className={`leeway-mini-switch ${agentLeeVisible ? 'is-on' : ''}`} aria-label={agentLeeVisible ? 'On' : 'Off'} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setTabletOpen(true)}
                          className="leeway-sidebar-row leeway-sidebar-tablet w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-amber-200 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Tablet className="w-4 h-4 text-amber-300 shrink-0" />
                          <span>Try Virtual Tablet</span>
                        </button>
                      </div>
                    </div>

                    <div className="leeway-sidebar-divider" />

                    {/* DISCOVER */}
                    <div className="leeway-sidebar-section">
                      <div className="leeway-sidebar-kicker px-2 pb-1.5 text-[9.5px] font-semibold tracking-[0.18em] uppercase">
                        Discover
                      </div>
                      <div className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => setInfoSheet('about')}
                          className="leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Info className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>About LeeWay</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInfoSheet('included')}
                          className="leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Box className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>What&apos;s Included</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setReferenceAtlasOpen(true)}
                          className="leeway-sidebar-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <Layers className="w-4 h-4 text-emerald-300/80 shrink-0" />
                            <span>Visual Atlas</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-emerald-300/60" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setInfoSheet('how')}
                          className="leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Share2 className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>How It Works</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInfoSheet('support')}
                          className="leeway-sidebar-row w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-white transition-colors"
                        >
                          <Headphones className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>Customer Support</span>
                        </button>
                      </div>
                    </div>

                    <div className="leeway-sidebar-divider" />

                    {/* SYSTEM */}
                    <div className="leeway-sidebar-section leeway-sidebar-system">
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(true)}
                        className="leeway-sidebar-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-emerald-100/85 hover:bg-emerald-950/70 hover:text-amber-200 transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <SlidersHorizontal className="w-4 h-4 text-emerald-300/80 shrink-0" />
                          <span>Settings</span>
                        </span>
                        <span className="leeway-time-pill"><Moon className="w-3 h-3" />{timePhase}</span>
                      </button>
                    </div>
                    <div className="leeway-sidebar-bottom-crest" aria-hidden="true"><span>∞</span></div>
                  </div>
                </aside>
              )
            ) : (
              <button
                type="button"
                onClick={() => setLeftOpen(true)}
                className="pointer-events-auto self-start mt-1 px-3.5 py-1.5 rounded-full leeway-glass-card border border-emerald-300/35 text-xs font-semibold text-amber-200 flex items-center gap-1.5 hover:border-amber-300/65 shrink-0"
              >
                <PanelLeftOpen className="w-3.5 h-3.5" />
                <span>{studioMode ? 'Catalog' : 'Explore'}</span>
              </button>
            )
          )}

          {/* CENTER CANVAS OVERLAY: Centered Text Under Header (Moves out of way on arrival so Motherboard is 100% Clear!) */}
          <div className="flex-1 min-w-0 relative flex flex-col justify-between pointer-events-none">
            {/* CENTERED UNDER-HEADER TEXT (Only during space descent or active sub-world when sidebar is open — ZERO clutter on Motherboard!) */}
            {!studioMode && !previewMode && (
              <div className="w-full flex flex-col items-center text-center pt-2 px-4">
                {isMotherboard && !hasArrived ? (
                  /* SCROLL-DRIVEN DESCENDING ONBOARDING — Bold pro-website typography centered under header & smoothly clearing as user scrolls! */
                  <div className="w-full max-w-[820px] flex flex-col items-center space-y-4 transition-all duration-300">
                    {activeDescentStageIndex === 0 ? (
                      <div
                        style={{
                          transform: `translateY(${-Math.round(descentProgress * 120)}px)`,
                          opacity: Math.max(0, 1 - descentProgress * 5.0),
                        }}
                        className="w-full flex flex-col items-center space-y-4 transition-opacity"
                      >
                        <div className="flex items-center justify-center gap-3">
                          <span className="h-px w-10 bg-amber-300/60" />
                          <span className="font-display text-xs sm:text-sm font-bold tracking-[0.18em] text-amber-300 uppercase whitespace-nowrap">
                            {activeDescentStage.eyebrow}
                          </span>
                          <span className="h-px w-10 bg-amber-300/60" />
                        </div>
                        <h1 className="font-display text-[36px] sm:text-[52px] lg:text-[62px] font-extrabold tracking-[-0.025em] text-white leading-[1.03] text-balance drop-shadow-[0_6px_26px_rgba(0,0,0,0.9)]">
                          {activeDescentStage.title}
                        </h1>
                        <p className="text-base sm:text-lg lg:text-[20px] font-normal text-emerald-50/95 leading-[1.55] max-w-[660px] drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
                          {activeDescentStage.body}
                        </p>
                        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={enterMotherboardCity}
                            className="flex items-center gap-2 px-6 py-3 rounded-full text-sm sm:text-[15px] font-bold leeway-gold-btn transition-transform active:scale-[0.98] whitespace-nowrap"
                          >
                            <span>Enter the Motherboard</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setInfoSheet('included')}
                            className="flex items-center gap-2 px-5 py-3 rounded-full text-sm sm:text-[15px] font-semibold bg-[#061813]/92 border border-amber-300/50 text-amber-200 hover:bg-[#0b2921] hover:border-amber-300/80 transition-colors whitespace-nowrap"
                          >
                            <Info className="w-4 h-4 text-amber-300" />
                            <span>What You Own</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTabletOpen(true)}
                            className="flex items-center gap-2 px-5 py-3 rounded-full text-sm sm:text-[15px] font-semibold bg-[#061813]/90 border border-emerald-300/45 text-emerald-50 hover:bg-[#0b2921] hover:border-amber-300/70 transition-colors whitespace-nowrap"
                          >
                            <Tablet className="w-4 h-4 text-amber-300" />
                            <span>Try Tablet</span>
                          </button>
                        </div>

                        {/* AGENT LEE INITIAL ONBOARDING PERMISSIONS CARD */}
                        <div className="pointer-events-auto mt-2 w-full max-w-[540px] rounded-2xl leeway-glass-card border border-amber-400/45 px-5 py-4 space-y-2.5 text-center">
                          <div className="flex items-center justify-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
                              {micPermission === 'granted' ? (
                                <Mic className="w-4 h-4" />
                              ) : (
                                <MicOff className="w-4 h-4" />
                              )}
                            </span>
                            <div className="text-left">
                              <div className="font-display text-sm font-bold tracking-[0.06em] text-amber-200">
                                Agent Lee Voice &amp; Permissions
                              </div>
                              <div className="text-xs sm:text-[13px] text-emerald-100/85">
                                Scroll down to read what you own &amp; descend onto the Motherboard
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-0.5">
                            <button
                              type="button"
                              onClick={handleRequestMicPermission}
                              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold leeway-gold-btn"
                            >
                              <Mic className="w-4 h-4" />
                              <span>
                                {micPermission === 'granted'
                                  ? 'Mic Connected — Descend'
                                  : 'Allow Mic & Start Descent'}
                              </span>
                            </button>
                            {!permissionsAcknowledged && (
                              <button
                                type="button"
                                onClick={handleContinueWithoutMic}
                                className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#041410]/92 border border-emerald-300/35 text-emerald-100 hover:text-white"
                              >
                                Continue Without Mic
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* SEQUENTIAL OWNERSHIP & SYSTEM EXPLANATION CARDS DURING DESCENT (Pro Editorial Scale!) */
                      <div className="pointer-events-auto w-full max-w-[740px] rounded-2xl leeway-glass-card border border-emerald-300/40 p-5 sm:p-7 space-y-3.5 shadow-2xl text-center">
                        <div className="flex items-center justify-center gap-2.5 text-xs sm:text-[13px]">
                          <span className="font-display font-bold tracking-[0.14em] text-amber-300 uppercase">
                            {activeDescentStage.eyebrow}
                          </span>
                          <span className="text-emerald-300/45">·</span>
                          <span className="font-mono-data tabular-nums text-emerald-200/90 font-semibold">
                            {activeDescentStage.stepNumber} / {DESCENT_STAGES.length}
                          </span>
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl lg:text-[36px] font-extrabold tracking-[-0.02em] text-white leading-[1.12] text-balance">
                          {activeDescentStage.title}
                        </h2>
                        <p className="text-sm sm:text-base lg:text-[17px] text-emerald-50/92 leading-[1.6] max-w-[60ch] mx-auto">
                          {activeDescentStage.body}
                        </p>

                        {activeDescentStage.highlights && activeDescentStage.highlights.length > 0 && (
                          <div
                            className={`grid gap-3 pt-1 text-left ${
                              activeDescentStage.highlights.length > 1
                                ? 'grid-cols-1 sm:grid-cols-2'
                                : 'grid-cols-1'
                            }`}
                          >
                            {activeDescentStage.highlights.map((block) => (
                              <div
                                key={block.heading}
                                className="rounded-xl bg-[#041510]/88 border border-emerald-400/25 p-4 space-y-2"
                              >
                                <div className="font-display text-sm sm:text-[15px] font-bold text-amber-300">
                                  {block.heading}
                                </div>
                                <ul className="space-y-1.5 text-[13px] sm:text-sm text-emerald-50/92 leading-relaxed">
                                  {block.points.map((pt) => (
                                    <li key={pt} className="flex items-start gap-2">
                                      <span className="text-emerald-400 font-bold shrink-0">·</span>
                                      <span>{pt}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        )}

                        {activeDescentStage.footnote && (
                          <p className="text-xs sm:text-[13px] text-emerald-200/85 leading-relaxed pt-0.5">
                            {activeDescentStage.footnote}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              const nextTarget =
                                activeDescentStageIndex < DESCENT_STAGES.length - 1
                                  ? DESCENT_STAGES[activeDescentStageIndex + 1].targetProgress
                                  : 1;
                              descentTargetRef.current = nextTarget;
                            }}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold leeway-gold-btn"
                          >
                            <span>
                              {activeDescentStageIndex < DESCENT_STAGES.length - 1
                                ? 'Descend Closer'
                                : 'Land on Motherboard'}
                            </span>
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setInfoSheet(activeDescentStageIndex <= 2 ? 'included' : 'about')
                            }
                            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#041410]/92 border border-amber-300/40 text-amber-200 hover:border-amber-300/75"
                          >
                            <Info className="w-4 h-4 text-amber-300" />
                            <span>Full Guide &amp; PDFs</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTabletOpen(true)}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#041410]/92 border border-emerald-300/35 text-emerald-100 hover:border-amber-300/65"
                          >
                            <Tablet className="w-4 h-4 text-amber-300" />
                            <span>Try Tablet</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : !isMotherboard ? (
                  /* SUB-WORLD BACK BUTTON + CLEAN PRO TITLE */
                  <div className="flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSwitchWorld('motherboard-district')}
                      className="pointer-events-auto flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-bold leeway-gold-btn shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <ChevronLeft className="w-4 h-4 -ml-0.5" />
                      <span>Back to Motherboard</span>
                    </button>
                    {leftOpen && (
                      <div className="max-w-[620px] space-y-1">
                        <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                          {activeWorld.name}
                        </h1>
                        <p className="text-sm sm:text-base text-emerald-50/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                          {activeWorld.subtitle}
                        </p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}
            {studioMode && !previewMode && !isMotherboard && (
              <div className="w-full flex justify-center pt-2 px-4">
                <button
                  type="button"
                  onClick={() => handleSwitchWorld('motherboard-district')}
                  className="pointer-events-auto flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold leeway-gold-btn shadow-lg"
                >
                  <ChevronLeft className="w-4 h-4 -ml-0.5" />
                  <span>Back to Motherboard</span>
                </button>
              </div>
            )}

            {/* Floating Toast Notification */}
            {toast && (
              <div className="pointer-events-auto self-center px-4 py-2 rounded-full studio-panel-strong border border-amber-400/50 text-xs text-emerald-50 shadow-xl">
                {toast}
              </div>
            )}

            {/* BOTTOM-LEFT FOREGROUND: AGENT LEE HOLOGRAM + "MEET AGENT LEE" CARD */}
            <div className="flex items-end justify-start">
              <AgentLeeHologram
                visible={agentLeeVisible && !previewMode && !studioMode}
                worldName={activeWorld.name}
                voiceEnabled={voiceEnabled}
                micGranted={micPermission === 'granted'}
                onboardingStage={
                  isMotherboard && !hasArrived
                    ? {
                        label: activeDescentStage.agentLabel,
                        body: activeDescentStage.agentNarration,
                        stepNumber: activeDescentStage.stepNumber,
                        totalSteps: DESCENT_STAGES.length,
                      }
                    : null
                }
                onDismiss={() => setAgentLeeVisible(false)}
                onFocusOverview={() => viewportRef.current?.focusCameraPreset('overview')}
                onFocusCpu={() => viewportRef.current?.focusCameraPreset('cpu')}
                onFocusAgentLee={() => viewportRef.current?.focusCameraPreset('agent_lee')}
                onEnterWorld={(worldId) => {
                  landOnMotherboard();
                  handleSwitchWorld(worldId);
                }}
                onOpenReferenceAtlas={() => setReferenceAtlasOpen(true)}
                onToggleVoiceEnabled={setVoiceEnabled}
              />
            </div>
          </div>

          {/* RIGHT SIDE: VERTICAL SPACE DESCENT RAIL WHILE DESCENDING, OR CLOSEABLE WELCOME / PROPERTIES PANEL (NO FLOATING PILL WHEN CLOSED!) */}
          {!previewMode && isMotherboard && !hasArrived && (
            <div className="pointer-events-auto self-center flex flex-col items-center gap-3 px-3 py-4 rounded-2xl leeway-glass-card border border-emerald-300/30 shrink-0">
              <div className="text-[9px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                Descent
              </div>
              <div className="font-mono-data text-xs font-bold text-white">
                {Math.round(descentProgress * 100)}%
              </div>
              <div className="relative h-32 w-1.5 rounded-full bg-emerald-950/90 border border-emerald-400/25 overflow-hidden">
                <div
                  className="w-full rounded-full bg-gradient-to-b from-emerald-400 to-amber-300 transition-all"
                  style={{ height: `${Math.max(8, Math.round(descentProgress * 100))}%` }}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                {DESCENT_STAGES.map((st, idx) => (
                  <button
                    key={st.stepNumber}
                    type="button"
                    title={st.title}
                    onClick={() => {
                      descentTargetRef.current = st.targetProgress;
                    }}
                    className={`w-2.5 h-2.5 rounded-full transition-transform ${
                      activeDescentStageIndex === idx
                        ? 'bg-amber-300 scale-125 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                        : 'bg-emerald-300/35 hover:bg-emerald-300/75'
                    }`}
                  />
                ))}
              </div>
              <div className="flex flex-col items-center gap-1 pt-1 text-[9.5px] text-emerald-200/80 text-center">
                <ArrowDown className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
                <span>Scroll</span>
              </div>
              <button
                type="button"
                onClick={landOnMotherboard}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold leeway-gold-btn whitespace-nowrap"
              >
                Land Now
              </button>
            </div>
          )}

          {!previewMode && hasArrived && rightOpen && (
            creatorStudioAccess && studioMode ? (
              <div className="pointer-events-auto h-full rounded-2xl overflow-hidden border border-emerald-400/30 shadow-2xl flex flex-col">
                <PropertiesPanel
                  isOpen={true}
                  onClose={() => setRightOpen(false)}
                  world={activeWorld}
                  allWorlds={worlds}
                  selectedObject={selectedObject}
                  selectedSpec={selectedSpec}
                  isDirty={isDirty}
                  isExportingGlb={isExportingGlb}
                  glbReport={glbReport}
                  onUpdateObject={handleUpdateObject}
                  onDuplicateObject={handleDuplicateObject}
                  onDeleteObject={handleDeleteObject}
                  onFocusSelected={() => viewportRef.current?.focusCameraPreset('selected')}
                  onExportGlb={handleExportGlb}
                  onSaveWorld={handleSaveWorld}
                  onReopenSavedWorld={handleReopenSavedWorld}
                  onExportWorldJson={handleExportWorldJson}
                  onResetWorldToCanonical={handleResetWorldToCanonical}
                  onOpenNewWorldModal={(nested) => {
                    if (!creatorStudioAccess) return;
                    setWorldModalState({ open: true, nested });
                  }}
                  onSwitchWorld={handleSwitchWorld}
                />
              </div>
            ) : (
              <aside
                aria-label="Welcome to LeeWay Industries"
                className="pointer-events-auto self-center w-[264px] max-w-[82vw] max-h-full rounded-2xl leeway-glass-card border border-emerald-300/30 p-4 flex flex-col gap-3 text-emerald-50 overflow-y-auto studio-scroll shrink-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-[20px] font-bold tracking-tight text-white leading-[1.14]">
                    {isMotherboard ? (
                      <>
                        Welcome to
                        <br />
                        LeeWay Industries
                      </>
                    ) : (
                      activeWorld.name
                    )}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setRightOpen(false)}
                    title="Close Welcome Panel"
                    aria-label="Close Welcome Panel"
                    className="w-6 h-6 rounded-md bg-emerald-950/90 border border-emerald-300/25 flex items-center justify-center text-emerald-200 hover:text-white shrink-0"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[11.5px] text-emerald-100/85 leading-relaxed">
                  {isMotherboard
                    ? 'A world in worlds — a sovereign ecosystem where people, ideas, applications, and commerce connect through a living digital motherboard.'
                    : activeWorld.educationalMission || activeWorld.subtitle}
                </p>

                <button
                  type="button"
                  onClick={() => setReferenceAtlasOpen(true)}
                  className="group relative w-full h-[118px] rounded-xl overflow-hidden border border-amber-300/40 bg-[#04100d] shrink-0"
                  title="Open LeeWay Visual Reference Atlas"
                >
                  <img
                    src={
                      isMotherboard
                        ? './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png'
                        : activeWorld.referenceImage ||
                          './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png'
                    }
                    alt={`${activeWorld.name} visual overview`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 flex items-center justify-center">
                    <span className="w-10 h-10 rounded-full bg-[#061813]/82 border border-amber-300/80 flex items-center justify-center text-amber-200 group-hover:scale-110 transition-transform shadow-lg">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                  </div>
                </button>

                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="font-display text-[10.5px] font-bold tracking-[0.16em] text-amber-200 uppercase">
                      {isMotherboard ? 'WHAT IS LEEWAY?' : 'WORLD OVERVIEW'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-emerald-100/85 leading-relaxed">
                    {isMotherboard
                      ? 'Explore the 3D motherboard and connected worlds. This public website is read-only; creator tools are reserved for the Creator Master Tablet and provisioned private worlds.'
                      : `${activeWorld.id === 'personal-universe-world' ? 'Personal-universe concept preview.' : activeWorld.subtitle} This public view is read-only. Creator Studio access is reserved for the Creator Master Tablet and provisioned private worlds.`}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!isMotherboard && !creatorStudioAccess}
                  onClick={() =>
                    isMotherboard ? setExploreDrawerOpen(true) : openCreatorStudio()
                  }
                  title={isMotherboard ? 'Explore all worlds' : 'Creator Studio is available only in the Master Tablet or an owner-authorized personal world'}
                  className={`w-full py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                    isMotherboard
                      ? 'leeway-gold-btn'
                      : 'leeway-button-locked cursor-not-allowed'
                  }`}
                >
                  <span>{isMotherboard ? `Explore All ${worlds.length} Worlds` : 'Creator Studio · Private'}</span>
                  {isMotherboard ? <ArrowRight className="w-4 h-4" /> : <LockKeyhole className="w-4 h-4" />}
                </button>
              </aside>
            )
          )}
        </div>

        {/* BOTTOM FULL-WIDTH FLOATING ECOSYSTEM FOOTER BAR */}
        {!previewMode && (
          <footer className="leeway-shell-footer pointer-events-auto mx-3.5 mb-2.5 px-3 sm:px-5 py-2.5 shrink-0">
            <svg className="leeway-circuit-trim" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="footerCircuitGold" x1="0" x2="1">
                  <stop offset="0" stopColor="#95651d" />
                  <stop offset="0.5" stopColor="#f4d276" />
                  <stop offset="1" stopColor="#8e611e" />
                </linearGradient>
              </defs>
              <path d="M18 48 Q18 18 48 18 H386 L410 8 H480 L500 22 H700 L720 8 H790 L814 18 H1152 Q1182 18 1182 48 V70 Q1182 88 1152 88 H812 L790 96 H720 L700 82 H500 L480 96 H410 L386 88 H48 Q18 88 18 70 Z" />
              <path d="M24 50 Q24 24 50 24 H382 L408 14 H476 L496 28 H704 L724 14 H792 L818 24 H1150 Q1176 24 1176 50 M24 68 Q24 82 50 82 H384 L410 90 H478 L498 76 H702 L722 90 H790 L816 82 H1150 Q1176 82 1176 68" />
              <path className="leeway-circuit-accent" d="M438 26 L454 38 H746 L762 26 M440 75 L456 62 H744 L760 75 M36 60 H92 L104 72 H184 M1164 60 H1108 L1096 72 H1016" />
              <circle cx="60" cy="33" r="3" />
              <circle cx="1140" cy="33" r="3" />
              <circle className="leeway-circuit-dot" cx="600" cy="12" r="3" />
            </svg>
            <div className="leeway-footer-brand">
              <LeeWayMedallion size={34} />
              <span className="hidden lg:block font-display text-xs font-extrabold tracking-[0.1em] text-white uppercase whitespace-nowrap">
                LEEWAY SOVEREIGN ECOSYSTEM<span className="text-[9px] align-super">®</span>
              </span>
            </div>
            <div className="leeway-footer-center">
              <span className="leeway-footer-infinity" aria-hidden="true">∞</span>
              <span className="leeway-world-title text-[10px] sm:text-xs font-bold tracking-[0.12em] sm:tracking-[0.2em] uppercase whitespace-nowrap">
                A WORLD IN WORLDS
              </span>
              <span className="hidden sm:block text-[8px] font-semibold tracking-[0.2em] text-emerald-100/55 uppercase">
                Public exploration · Read only
              </span>
            </div>
            <div className="leeway-footer-watermark">
              Powered by Leeway Innovations
              <span>— A Leeway Industries Product</span>
            </div>
          </footer>
        )}
      </div>

      {/* =====================================================================
          EXPLORE ALL 24 SOVEREIGN WORLDS DRAWER (16 Motherboard + 8 Orbital Spheres)
          ===================================================================== */}
      {exploreDrawerOpen && (
        <div className="fixed inset-y-16 left-4 z-40 w-[370px] max-w-[calc(100vw-32px)] rounded-2xl studio-panel-strong border border-amber-400/40 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-emerald-400/20 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-amber-200 tracking-tight">
                Explore LeeWay Ecosystem
              </h2>
              <p className="text-[11px] text-emerald-200/75">
                1 Motherboard Hub · {motherboardWorldsList.length} Board Worlds · {orbitalWorldsList.length} Orbital Spheres
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExploreDrawerOpen(false)}
              className="p-1 rounded-md text-emerald-300/70 hover:text-white hover:bg-emerald-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto studio-scroll p-3 space-y-3">
            {/* CENTRAL HUB */}
            {worlds
              .filter((w) => w.id === 'motherboard-district')
              .map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    landOnMotherboard();
                    handleSwitchWorld(w.id);
                    setExploreDrawerOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-center gap-3 ${
                    activeWorld.id === w.id
                      ? 'bg-emerald-500/20 border-amber-400/65'
                      : 'bg-[#041410]/85 border-emerald-400/25 hover:border-amber-400/50'
                  }`}
                >
                  {w.referenceImage && (
                    <img
                      src={w.referenceImage}
                      alt={w.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-10 rounded-lg object-cover border border-amber-400/40 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-xs font-bold text-amber-200 truncate">
                      {w.name}
                    </div>
                    <p className="text-[10px] text-emerald-200/75 truncate mt-0.5">
                      Dual GPU · USB Arrays · Sun/Moon Orbit
                    </p>
                  </div>
                  <span className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border border-amber-300/50 text-amber-200 shrink-0">
                    HUB
                  </span>
                </button>
              ))}

            {/* 8 SIGNATURE LEEWAY UNIVERSE WORLDS (Zero Duplicates Across Sections) */}
            <div className="space-y-1.5 pt-1">
              <div className="px-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explore the LeeWay Universe ({SIGNATURE_UNIVERSE_WORLDS.length})</span>
              </div>
              {SIGNATURE_UNIVERSE_WORLDS.map((sig) => {
                const w = worlds.find((item) => item.id === sig.id);
                if (!w) return null;
                const isActive = w.id === activeWorld.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      landOnMotherboard();
                      handleSwitchWorld(w.id);
                      setExploreDrawerOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded-xl border transition-colors flex items-center gap-3 ${
                      isActive
                        ? 'bg-amber-400/20 border-amber-300/75'
                        : 'bg-[#061c15]/90 border-amber-400/25 hover:border-amber-300/60 hover:bg-[#0a2920]'
                    }`}
                  >
                    {w.referenceImage && (
                      <img
                        src={w.referenceImage}
                        alt={w.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-amber-300/40 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xs font-semibold text-white truncate">
                        {w.name}
                      </div>
                      <p className="text-[10px] text-emerald-200/75 truncate mt-0.5">
                        {sig.tagline}
                      </p>
                    </div>
                    <span
                      style={{ color: sig.accentColor, borderColor: `${sig.accentColor}77` }}
                      className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0"
                    >
                      {isActive ? 'ACTIVE' : 'ENTER'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ADDITIONAL MOTHERBOARD-CONNECTED WORLDS */}
            <div className="space-y-1.5 pt-1">
              <div className="px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300/85">
                Motherboard-Connected Worlds (
                {motherboardWorldsList.filter((w) => !SIGNATURE_WORLD_ID_SET.has(w.id)).length})
              </div>
              {motherboardWorldsList
                .filter((w) => !SIGNATURE_WORLD_ID_SET.has(w.id))
                .map((w) => {
                  const isActive = w.id === activeWorld.id;
                  const accent = w.accentColor || '#10b981';
                  const badge = w.badgeText || 'ENTER WORLD';
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        landOnMotherboard();
                        handleSwitchWorld(w.id);
                        setExploreDrawerOpen(false);
                      }}
                      className={`w-full text-left p-2 rounded-xl border transition-colors flex items-center gap-3 ${
                        isActive
                          ? 'bg-emerald-500/20 border-amber-400/65'
                          : 'bg-[#041410]/85 border-emerald-400/20 hover:border-amber-400/45 hover:bg-[#08221b]'
                      }`}
                    >
                      {w.referenceImage && (
                        <img
                          src={w.referenceImage}
                          alt={w.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-lg object-cover border border-emerald-400/30 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xs font-semibold text-white truncate">
                          {w.name}
                        </div>
                        <p className="text-[10px] text-emerald-200/70 truncate mt-0.5">
                          {w.department}
                        </p>
                      </div>
                      <span
                        style={{ color: accent, borderColor: `${accent}66` }}
                        className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0"
                      >
                        {isActive ? 'ACTIVE' : badge === 'CREATOR ONLY' ? 'HQ' : 'ENTER'}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* ADDITIONAL OUTER-SPACE ORBITAL SPHERE WORLDS */}
            <div className="space-y-1.5 pt-1">
              <div className="px-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
                <Orbit className="w-3.5 h-3.5" />
                <span>
                  Additional Orbital Sphere Worlds (
                  {orbitalWorldsList.filter((w) => !SIGNATURE_WORLD_ID_SET.has(w.id)).length})
                </span>
              </div>
              {orbitalWorldsList
                .filter((w) => !SIGNATURE_WORLD_ID_SET.has(w.id))
                .map((w) => {
                  const isActive = w.id === activeWorld.id;
                  const accent = w.accentColor || '#38bdf8';
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        landOnMotherboard();
                        handleSwitchWorld(w.id);
                        setExploreDrawerOpen(false);
                      }}
                      className={`w-full text-left p-2 rounded-xl border transition-colors flex items-center gap-3 ${
                        isActive
                          ? 'bg-sky-500/20 border-sky-300/70'
                          : 'bg-[#041218]/85 border-sky-400/25 hover:border-sky-300/55 hover:bg-[#071f29]'
                      }`}
                    >
                      {w.referenceImage && (
                        <img
                          src={w.referenceImage}
                          alt={w.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-full object-cover border border-sky-300/50 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-xs font-semibold text-white truncate">
                          {w.name}
                        </div>
                        <p className="text-[10px] text-sky-200/75 truncate mt-0.5">
                          {w.department} · Encased Sphere
                        </p>
                      </div>
                      <span
                        style={{ color: accent, borderColor: `${accent}77` }}
                        className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border shrink-0"
                      >
                        {isActive ? 'ACTIVE' : 'SPHERE'}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          APPROVED VISUAL REFERENCE ATLAS & OVERVIEW MODAL
          ===================================================================== */}
      {referenceAtlasOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="LeeWay Industries Approved Visual Reference Atlas"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-[1120px] max-h-[90vh] studio-panel-strong border border-amber-400/40 rounded-2xl overflow-hidden flex flex-col text-emerald-50 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-emerald-400/20 shrink-0">
              <div>
                <h2 className="font-display text-base font-bold text-amber-200">
                  LeeWay Industries — Visual Overview & Reference Atlas
                </h2>
                <p className="text-xs text-emerald-200/75">
                  Explore the public 3D Sovereign Worlds. Creator tools are reserved for the Creator Master Tablet and provisioned private worlds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReferenceAtlasOpen(false)}
                className="p-1.5 rounded-md text-emerald-300/75 hover:text-white hover:bg-emerald-950"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto studio-scroll p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {REFERENCE_ATLAS_ITEMS.map((item) => (
                <div
                  key={`${item.title}-${item.image}`}
                  className="rounded-xl overflow-hidden studio-surface border border-emerald-400/25 flex flex-col"
                >
                  <div className="relative h-44 bg-[#030b09] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        {item.category}
                      </div>
                      <h3 className="font-display text-xs font-bold text-white leading-snug mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-emerald-200/75 leading-relaxed mt-1">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.targetWorldId && (
                        <button
                          type="button"
                          onClick={() => {
                            handleSwitchWorld(item.targetWorldId!);
                            setReferenceAtlasOpen(false);
                          }}
                          className="flex-1 py-1.5 px-2.5 rounded-full text-[11px] font-bold leeway-gold-btn"
                        >
                          Enter 3D World
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReferenceAtlasOpen(false);
                          setImage3DOpen(true);
                        }}
                        className="py-1.5 px-3 rounded-full text-[11px] font-medium studio-surface border text-emerald-100 hover:text-white"
                      >
                        Image-to-3D
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          DISCOVER / INFO MODAL (About LeeWay, What's Included & Ownership, How It Works, FAQ & Support)
          ===================================================================== */}
      <LeeWayInfoModal
        topic={infoSheet}
        onChangeTopic={(next) => setInfoSheet(next)}
        onClose={() => setInfoSheet(null)}
        onEnterWorld={(worldId) => {
          landOnMotherboard();
          handleSwitchWorld(worldId);
        }}
        onOpenExploreDrawer={() => setExploreDrawerOpen(true)}
        onOpenTablet={() => setTabletOpen(true)}
      />

      {/* Image-to-3D Reconstruction Studio Modal */}
      <ImageTo3DModal
        isOpen={image3DOpen}
        onClose={() => setImage3DOpen(false)}
        onRegisterAsset={handleRegisterCustomAsset}
      />

      {/* New / Nested World Modal */}
      <WorldCreateModal
        isOpen={worldModalState.open}
        isNested={worldModalState.nested}
        parentWorldName={activeWorld.name}
        onClose={() => setWorldModalState({ open: false, nested: false })}
        onCreate={handleCreateWorld}
      />

      <AgentLeeConversation />

      {/* Floating Interactive LeeWay Agent Virtual Tablet (Live GitHub Pages Preview) */}
      <FloatingTabletWidget
        isOpen={tabletOpen}
        onClose={() => setTabletOpen(false)}
      />

      {/* Ecosystem Settings Modal (Mic, Voice, Sun/Moon Orbit, Side Panels, Replay Descent) */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        micPermission={micPermission}
        onRequestMicPermission={handleRequestMicPermission}
        voiceEnabled={voiceEnabled}
        onToggleVoiceEnabled={setVoiceEnabled}
        dayNightAutoOrbit={dayNightAutoOrbit}
        onToggleDayNightAutoOrbit={setDayNightAutoOrbit}
        dayNightSpeed={dayNightSpeed}
        onChangeDayNightSpeed={setDayNightSpeed}
        manualTimeOfDay={manualTimeOfDay}
        liveTimeOfDay={liveTimeOfDay}
        onSetManualTimeOfDay={setManualTimeOfDay}
        showPortalLabels={showPortalLabels}
        onTogglePortalLabels={setShowPortalLabels}
        showFarOffGalaxies={showFarOffGalaxies}
        onToggleFarOffGalaxies={setShowFarOffGalaxies}
        agentLeeVisible={agentLeeVisible}
        onToggleAgentLeeVisible={setAgentLeeVisible}
        leftOpen={leftOpen}
        onToggleLeftOpen={setLeftOpen}
        rightOpen={rightOpen}
        onToggleRightOpen={setRightOpen}
        onReplayDescent={replaySpaceDescent}
      />

      {/* Digital Citizen ID Card, Mechanical Android Model Card & Live Autonomous Actor Card */}
      <EntityIdCardModal
        record={inspectedEntityRecord}
        catalogSpec={inspectedEntityRecord ? catalogMap.get(inspectedEntityRecord.catalogAssetId) ?? null : null}
        autonomousActor={inspectedAutonomousActor}
        worldName={activeWorld.name}
        onClose={() => {
          setInspectedEntityId(null);
          setInspectedAutonomousActor(null);
        }}
        onSummonAgentLee={() => {
          setInspectedEntityId(null);
          setInspectedAutonomousActor(null);
          setAgentLeeVisible(true);
          viewportRef.current?.focusCameraPreset('agent_lee');
        }}
      />
      {creatorStudioAccess && (
        <CinematicStudio
          isOpen={cinematicStudioOpen}
          sequence={LW01_YOUR_WORLD_SEQUENCE}
          onClose={() => setCinematicStudioOpen(false)}
          onApplyKeyframe={(position, target, fieldOfView) =>
            viewportRef.current?.applyCinematicKeyframe({ position, target, fieldOfView })
          }
          onCaptureFrame={() => viewportRef.current?.captureScreenshot() ?? null}
          onRestoreCamera={() => viewportRef.current?.focusCameraPreset('overview')}
        />
      )}
    </div>
  );
}
