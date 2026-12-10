import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { WorldDefinition } from '../ecosystem/worldEngine';

interface WorldVisualGalleryProps {
  open: boolean;
  worlds: WorldDefinition[];
  onClose: () => void;
  onOpenAssetLibrary: () => void;
}

const WORLD_IMAGES: Record<string, string> = {
  'digital-employment-center': 'Digital Employment Center Plaza-2.png',
  'model-hub': 'Leeway Model Hub_ AI Data Cathedral-1.png',
  'office-suites': 'LeeWay Office Suites Megacity-3.png',
  'leeway-ide': 'LeeWay IDE Neon Engineering Metropolis-4.png',
  'content-foundry': 'Emerald Content Foundry Campus-5.png',
  'watch-win-sale': 'watch-win-sale-district.jpg',
  'content-vault': 'Cinematic Emerald Content Vault Archive-6.png',
  continuum: 'digital-brain-world.png',
  'device-diagnostics': 'Emerald AI Hub of Androids-7.png',
  'crm-erp': 'Emerald Gold Corporate Utopia-12.png',
  'leeway-logistics': 'Leeway Sovereign Ecosystem World Map-4.png',
  'leeway-voice-fabric': 'Emerald AI Atrium Encounter-5.png',
  'leeway-vision': 'Emerald AI Atrium Encounter-14.png',
  'agent-roster': 'Leeway_ Digital Light Beings Source Sheet.png',
  'agent-skills': 'Emerald Future Employment Hub-10.png',
  'leeway-core': 'Emerald AI Core Chamber-5.png',
};

export const WorldVisualGallery = ({
  open,
  worlds,
  onClose,
  onOpenAssetLibrary,
}: WorldVisualGalleryProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState(worlds[0]?.appId ?? '');
  const selected = worlds.find((world) => world.appId === selectedId) ?? worlds[0];
  const selectedImage = selected ? WORLD_IMAGES[selected.appId] : undefined;

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-gallery-title"
      className="fixed inset-0 z-[65] flex bg-[#020608]/96 p-3 sm:p-6"
    >
      <div className="flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-emerald-300/25 bg-[#071019] shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-400/10">
              <ImageIcon className="h-4 w-4 text-emerald-200" />
            </span>
            <div>
              <h1 id="world-gallery-title" className="text-sm font-bold text-white sm:text-base">
                LeeWay world design gallery
              </h1>
              <p className="text-[10px] text-slate-400">
                Creator reference library · concept artwork is not a rendered scene
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAssetLibrary}
              className="rounded-lg border border-cyan-200/30 bg-cyan-400/10 px-3 py-2 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-400/20"
            >
              Open 3D object kit
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close world design gallery"
              className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)]">
          <nav className="max-h-52 overflow-y-auto border-b border-white/10 p-3 lg:max-h-none lg:border-b-0 lg:border-r">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {worlds.map((world) => (
                <button
                  key={world.appId}
                  type="button"
                  onClick={() => setSelectedId(world.appId)}
                  className={`rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                    world.appId === selected?.appId
                      ? 'border-emerald-300/40 bg-emerald-400/12'
                      : 'border-white/8 bg-white/[0.02] hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="block text-xs font-semibold text-white">{world.worldDesignation}</span>
                  <span className="mt-0.5 block text-[9px] text-slate-400">{world.visualIdentity.biomeTitle}</span>
                </button>
              ))}
            </div>
          </nav>

          <article className="min-h-0 overflow-y-auto p-4 sm:p-6">
            {selected && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: selected.visualIdentity.accentHex }}>
                      {selected.appDesignation}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-white sm:text-3xl">{selected.worldDesignation}</h2>
                  </div>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[9px] text-slate-400">
                    {selected.worldVersion} · {selected.status}
                  </span>
                </div>
                {selectedImage ? (
                  <img
                    src={`./assets/world-references/${encodeURIComponent(selectedImage)}`}
                    alt={`${selected.worldDesignation} visual reference`}
                    className="mt-5 max-h-[58vh] w-full rounded-xl border border-white/10 object-contain"
                  />
                ) : (
                  <div className="mt-5 flex min-h-72 items-center justify-center rounded-xl border border-dashed border-white/15 text-sm text-slate-400">
                    No dedicated visual reference has been assigned to this world.
                  </div>
                )}
              </>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};
