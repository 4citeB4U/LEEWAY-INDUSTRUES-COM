import React from 'react';
import { CatalogAssetSpec } from '../engine/types';

interface AssetThumbnailProps {
  spec: CatalogAssetSpec;
  className?: string;
}

export const AssetThumbnail: React.FC<AssetThumbnailProps> = ({ spec, className = '' }) => {
  if (spec.customBlueprint?.referenceThumbnailDataUrl) {
    return (
      <div
        className={`relative overflow-hidden rounded-md bg-[#0b1220] border border-slate-700/40 ${className}`}
      >
        <img
          src={spec.customBlueprint.referenceThumbnailDataUrl}
          alt={spec.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const accent = spec.accentHex || '#38bdf8';
  const primary = spec.variants[0]?.primaryColor || '#334155';

  return (
    <div
      className={`relative overflow-hidden rounded-md border border-slate-700/40 bg-[#0b1220] flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 96 72"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${spec.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#070b14" />
          </linearGradient>
        </defs>
        <rect width="96" height="72" fill={`url(#bg-${spec.id})`} />
        {/* Subtle isometric floor grid */}
        <path
          d="M12 54 L48 66 L84 54 L48 42 Z"
          fill="rgba(148,163,184,0.06)"
          stroke="rgba(148,163,184,0.16)"
          strokeWidth="0.8"
        />

        {spec.category === 'Buildings' && (
          <g>
            <polygon points="32,54 32,18 48,12 48,60" fill={primary} stroke="#64748b" strokeWidth="0.8" />
            <polygon points="48,60 48,12 64,18 64,54" fill="#1e293b" stroke="#64748b" strokeWidth="0.8" />
            <polygon points="32,18 48,12 64,18 48,24" fill="#334155" />
            <line x1="36" y1="26" x2="45" y2="23" stroke={accent} strokeWidth="1.8" />
            <line x1="36" y1="35" x2="45" y2="32" stroke={accent} strokeWidth="1.8" />
            <line x1="36" y1="44" x2="45" y2="41" stroke={accent} strokeWidth="1.8" />
            <line x1="51" y1="23" x2="60" y2="26" stroke={accent} strokeWidth="1.5" opacity="0.75" />
            <line x1="51" y1="32" x2="60" y2="35" stroke={accent} strokeWidth="1.5" opacity="0.75" />
            <line x1="48" y1="12" x2="48" y2="5" stroke={accent} strokeWidth="1.5" />
          </g>
        )}

        {spec.category === 'Houses' && (
          <g>
            <rect x="24" y="38" width="48" height="18" fill={primary} stroke="#94a3b8" strokeWidth="0.8" />
            <rect x="20" y="22" width="52" height="16" fill="#4b5563" stroke="#cbd5e1" strokeWidth="0.8" />
            <rect x="20" y="37" width="52" height="3" fill="#b45309" />
            <rect x="46" y="42" width="20" height="11" fill={accent} opacity="0.9" />
            <rect x="28" y="26" width="34" height="8" fill="#fef3c7" opacity="0.88" />
            <rect x="17" y="19" width="58" height="4" fill="#181c24" />
          </g>
        )}

        {spec.category === 'Furniture' && (
          <g>
            {spec.id === 'ergonomic-office-chair' ? (
              <>
                <line x1="48" y1="46" x2="48" y2="58" stroke="#cbd5e1" strokeWidth="2.5" />
                <line x1="34" y1="60" x2="62" y2="60" stroke="#94a3b8" strokeWidth="2.2" />
                <rect x="35" y="42" width="26" height="5" rx="2" fill={primary} stroke={accent} strokeWidth="0.9" />
                <rect x="37" y="18" width="22" height="23" rx="3" fill={primary} stroke="#cbd5e1" strokeWidth="0.9" />
                <rect x="41" y="11" width="14" height="5" rx="2" fill={accent} />
              </>
            ) : (
              <>
                <rect x="20" y="39" width="56" height="4" fill="#8a5a3b" />
                <line x1="25" y1="43" x2="25" y2="59" stroke="#94a3b8" strokeWidth="2" />
                <line x1="71" y1="43" x2="71" y2="59" stroke="#94a3b8" strokeWidth="2" />
                <rect x="27" y="23" width="19" height="12" fill="#0f172a" stroke={accent} strokeWidth="1.2" />
                <rect x="50" y="23" width="19" height="12" fill="#0f172a" stroke={accent} strokeWidth="1.2" />
              </>
            )}
          </g>
        )}

        {spec.category === 'Vegetation' && (
          <g>
            {spec.id === 'detailed-oak-tree' ? (
              <>
                <path d="M44 58 L46 34 L50 34 L52 58 Z" fill="#5c3d28" />
                <circle cx="48" cy="24" r="13" fill={primary} />
                <circle cx="37" cy="30" r="9" fill={primary} />
                <circle cx="58" cy="29" r="10" fill={accent} />
                <circle cx="48" cy="17" r="8" fill={accent} opacity="0.85" />
              </>
            ) : (
              <>
                <ellipse cx="48" cy="54" rx="22" ry="7" fill="#1e3a29" />
                <line x1="48" y1="52" x2="48" y2="30" stroke="#22c55e" strokeWidth="2" />
                <line x1="36" y1="52" x2="34" y2="36" stroke="#22c55e" strokeWidth="1.6" />
                <line x1="60" y1="52" x2="62" y2="36" stroke="#22c55e" strokeWidth="1.6" />
                <circle cx="48" cy="27" r="7" fill={primary} />
                <circle cx="48" cy="27" r="3" fill={accent} />
                <circle cx="34" cy="34" r="5" fill={primary} />
                <circle cx="62" cy="34" r="5" fill={primary} />
              </>
            )}
          </g>
        )}

        {spec.category === 'Landscapes' && (
          <g>
            <polygon points="16,58 46,16 74,58" fill={primary} stroke="#64748b" strokeWidth="0.9" />
            <polygon points="36,30 46,16 55,30 49,28 46,32 42,28" fill={accent} />
            <polygon points="48,58 66,30 84,58" fill="#334155" />
          </g>
        )}

        {spec.category === 'Data Carriers' && (
          <g>
            <ellipse cx="48" cy="56" rx="18" ry="5" fill="none" stroke={accent} strokeWidth="1.8" />
            {spec.id === 'carrier-folder' ? (
              <>
                <path d="M26 24 H42 L46 28 H70 V49 H26 Z" fill={primary} stroke={accent} strokeWidth="1.2" />
                <text x="48" y="42" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700">DIR</text>
              </>
            ) : spec.id === 'carrier-image' ? (
              <>
                <rect x="26" y="21" width="44" height="29" rx="2" fill={primary} stroke={accent} strokeWidth="1.4" />
                <circle cx="38" cy="31" r="4" fill="#99f6e4" />
                <polygon points="30,46 44,32 54,41 60,35 66,46" fill={accent} />
              </>
            ) : spec.id === 'data-transport-station' ? (
              <>
                <rect x="18" y="46" width="60" height="8" fill={primary} stroke={accent} strokeWidth="1" />
                <path d="M26 46 V20 H70 V46" fill="none" stroke="#94a3b8" strokeWidth="2.6" />
                <line x1="26" y1="24" x2="70" y2="24" stroke={accent} strokeWidth="1.8" />
              </>
            ) : (
              <>
                <path d="M32 15 H55 L64 24 V50 H32 Z" fill={primary} stroke={accent} strokeWidth="1.3" />
                <text x="48" y="36" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                  {spec.id === 'carrier-pdf' ? 'PDF' : 'FILE'}
                </text>
                <line x1="38" y1="42" x2="58" y2="42" stroke="#e2e8f0" strokeWidth="1.6" />
              </>
            )}
          </g>
        )}

        {spec.category === 'Electronics' && (
          <g>
            {spec.id === 'leeway-central-cpu' ? (
              <>
                <rect x="22" y="16" width="52" height="40" rx="3" fill="#0f2822" stroke="#eab308" strokeWidth="1.5" />
                <rect x="30" y="22" width="36" height="28" rx="2" fill="#2b3445" stroke={accent} strokeWidth="1.2" />
                <text x="48" y="38" textAnchor="middle" fill="#f8fafc" fontSize="8" fontWeight="700">LEEWAY</text>
                <line x1="26" y1="12" x2="70" y2="12" stroke="#eab308" strokeDasharray="3 3" strokeWidth="2" />
                <line x1="26" y1="60" x2="70" y2="60" stroke="#eab308" strokeDasharray="3 3" strokeWidth="2" />
              </>
            ) : spec.id === 'capacitor-tower' ? (
              <>
                <rect x="28" y="24" width="16" height="32" rx="3" fill={primary} stroke={accent} strokeWidth="1.2" />
                <rect x="50" y="18" width="16" height="38" rx="3" fill={primary} stroke={accent} strokeWidth="1.2" />
                <line x1="28" y1="30" x2="44" y2="30" stroke={accent} strokeWidth="2" />
                <line x1="50" y1="24" x2="66" y2="24" stroke={accent} strokeWidth="2" />
              </>
            ) : (
              <>
                <rect x="18" y="26" width="60" height="26" rx="2" fill={primary} stroke="#64748b" strokeWidth="1" />
                <line x1="20" y1="26" x2="76" y2="26" stroke={accent} strokeWidth="2.6" />
                <line x1="22" y1="52" x2="74" y2="52" stroke="#eab308" strokeDasharray="4 2" strokeWidth="2.2" />
              </>
            )}
          </g>
        )}

        {spec.category === 'Gateways' && (
          <g>
            <circle cx="48" cy="36" r="19" fill="none" stroke="#64748b" strokeWidth="4" />
            <circle cx="48" cy="36" r="14" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.8" />
            <rect x="24" y="53" width="48" height="6" rx="1" fill={primary} />
          </g>
        )}

        {spec.category === 'Light Beings' && (
          <g>
            {spec.id === 'mechanical-llm-machine' ? (
              <>
                <rect x="38" y="16" width="20" height="40" fill={primary} stroke={accent} strokeWidth="1.2" />
                <ellipse cx="48" cy="24" rx="20" ry="5" fill="none" stroke={accent} strokeWidth="2" />
                <ellipse cx="48" cy="36" rx="22" ry="5.5" fill="none" stroke="#c27838" strokeWidth="2" />
                <ellipse cx="48" cy="48" rx="20" ry="5" fill="none" stroke={accent} strokeWidth="2" />
              </>
            ) : (
              <>
                <ellipse cx="48" cy="58" rx="16" ry="4" fill="none" stroke={accent} strokeWidth="1.4" />
                <path
                  d="M36 53 C38 35 42 30 48 30 C54 30 58 35 60 53"
                  fill={accent}
                  fillOpacity="0.22"
                  stroke={accent}
                  strokeWidth="1.5"
                />
                <circle cx="48" cy="21" r="7" fill={accent} fillOpacity="0.25" stroke="#fef3c7" strokeWidth="1.4" />
                <circle cx="48" cy="21" r="11" fill="none" stroke={accent} strokeWidth="0.9" strokeDasharray="3 3" />
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
