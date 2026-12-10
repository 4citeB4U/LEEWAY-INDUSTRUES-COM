import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Clock,
  ImagePlus,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  CATALOG_CATEGORIES,
  CatalogAssetSpec,
  CatalogCategory,
} from '../engine/types';
import { AssetThumbnail } from './AssetThumbnail';

interface CatalogPanelProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: CatalogAssetSpec[];
  recentIds: string[];
  activePlacementSpec: CatalogAssetSpec | null;
  activePlacementVariantId?: string;
  onStartPlacement: (spec: CatalogAssetSpec, variantId?: string) => void;
  onCancelPlacement: () => void;
  onOpenImageTo3D: () => void;
  onImportGlbFile: (file: File) => void;
}

export const CatalogPanel: React.FC<CatalogPanelProps> = ({
  isOpen,
  onClose,
  catalog,
  recentIds,
  activePlacementSpec,
  activePlacementVariantId,
  onStartPlacement,
  onCancelPlacement,
  onOpenImageTo3D,
  onImportGlbFile,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory | 'All' | 'Custom'>('All');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (selectedCategory === 'Custom') {
        if (item.status !== 'Reconstructed' && item.status !== 'Imported GLB') return false;
      } else if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.catalogCode.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [catalog, search, selectedCategory]);

  const recentAssets = useMemo(() => {
    return recentIds
      .map((id) => catalog.find((c) => c.id === id))
      .filter((c): c is CatalogAssetSpec => Boolean(c))
      .slice(0, 4);
  }, [recentIds, catalog]);

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Object Catalog"
      className="pointer-events-auto flex flex-col w-[308px] max-w-[85vw] h-full studio-panel border-r text-slate-100 select-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/35 shrink-0">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-tight text-white">
            Object Catalog
          </h2>
          <p className="text-[11px] text-slate-400 font-mono-data">
            {catalog.length} assets · 9 categories
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Collapse Object Catalog"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Acquisition & Reconstruction Actions */}
      <div className="grid grid-cols-2 gap-2 px-4 pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={onOpenImageTo3D}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
        >
          <ImagePlus className="w-3.5 h-3.5 shrink-0" />
          <span>Image-to-3D</span>
        </button>
        <label className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium studio-surface border text-slate-200 hover:text-white hover:border-slate-500/50 cursor-pointer transition-colors whitespace-nowrap">
          <Upload className="w-3.5 h-3.5 shrink-0" />
          <span>Import GLB</span>
          <input
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportGlbFile(file);
                e.target.value = '';
              }
            }}
          />
        </label>
      </div>

      {/* Search */}
      <div className="px-4 py-2 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search buildings, CPU, carriers..."
            className="w-full pl-8 pr-7 py-1.5 rounded-md text-xs bg-slate-900/80 border border-slate-700/50 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Category Filter Bar */}
      <div className="px-4 pb-2.5 border-b border-slate-700/35 shrink-0">
        <div className="flex flex-wrap gap-1">
          {(['All', ...CATALOG_CATEGORIES, 'Custom'] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Placement Mode Banner */}
      {activePlacementSpec && (
        <div className="mx-4 mt-2.5 px-3 py-2 rounded-md bg-amber-500/15 border border-amber-500/40 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-300 truncate">
              Placing: {activePlacementSpec.name}
            </div>
            <div className="text-[10px] text-amber-200/80">
              Click anywhere on the 3D ground to place
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelPlacement}
            className="p-1 rounded text-amber-300 hover:bg-amber-500/20 shrink-0"
            title="Cancel placement (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Scrollable Catalog List */}
      <div className="flex-1 overflow-y-auto studio-scroll px-4 py-3 space-y-4">
        {/* Recently Used */}
        {!search && selectedCategory === 'All' && recentAssets.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mb-2">
              <Clock className="w-3 h-3" />
              <span>Recently Used</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {recentAssets.map((item) => {
                const isPlacing = activePlacementSpec?.id === item.id;
                return (
                  <button
                    key={`recent-${item.id}`}
                    type="button"
                    onClick={() =>
                      isPlacing
                        ? onCancelPlacement()
                        : onStartPlacement(item, selectedVariants[item.id] ?? item.variants[0]?.id)
                    }
                    className={`text-left p-2 rounded-md border transition-colors ${
                      isPlacing
                        ? 'bg-amber-500/15 border-amber-500/60'
                        : 'studio-surface hover:border-slate-500/60'
                    }`}
                  >
                    <AssetThumbnail spec={item} className="w-full h-12 mb-1.5" />
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      {item.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Asset Cards */}
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
            <span>
              {selectedCategory === 'All' ? 'All Production Assets' : selectedCategory}
            </span>
            <span className="font-mono-data">{filtered.length}</span>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No matching assets found. Try clearing your filter or create a custom asset with Image-to-3D.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((item) => {
                const chosenVariant =
                  selectedVariants[item.id] ?? item.variants[0]?.id;
                const isPlacing =
                  activePlacementSpec?.id === item.id &&
                  (activePlacementVariantId === chosenVariant || !activePlacementVariantId);

                return (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-lg border transition-colors ${
                      isPlacing
                        ? 'bg-amber-500/12 border-amber-500/60'
                        : 'studio-surface hover:border-slate-500/50'
                    }`}
                  >
                    <div className="flex gap-2.5">
                      <AssetThumbnail spec={item} className="w-[74px] h-[56px] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono-data mt-0.5 truncate">
                          {item.catalogCode} · {item.status}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono-data">
                          {item.dimensions[0]}×{item.dimensions[1]}×{item.dimensions[2]}m
                        </div>
                      </div>
                    </div>

                    {/* Variant Swatches + Place Action */}
                    <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-700/35">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {item.variants.length > 0 ? (
                          item.variants.map((v) => {
                            const vActive = chosenVariant === v.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                title={v.label}
                                onClick={() =>
                                  setSelectedVariants((prev) => ({ ...prev, [item.id]: v.id }))
                                }
                                className={`w-4 h-4 rounded-full border transition-transform ${
                                  vActive
                                    ? 'border-white scale-110'
                                    : 'border-slate-600 opacity-75 hover:opacity-100'
                                }`}
                                style={{ backgroundColor: v.accentColor }}
                              />
                            );
                          })
                        ) : (
                          <span className="text-[10px] text-slate-500">Default finish</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          isPlacing
                            ? onCancelPlacement()
                            : onStartPlacement(item, chosenVariant)
                        }
                        className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                          isPlacing
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'bg-slate-800/90 text-slate-200 hover:bg-amber-500 hover:text-slate-950'
                        }`}
                      >
                        {isPlacing ? (
                          <>
                            <X className="w-3 h-3" />
                            <span>Cancel</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>Place</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
