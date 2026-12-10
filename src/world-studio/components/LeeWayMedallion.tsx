import React, { useState } from 'react';

interface LeeWayMedallionProps {
  size?: number;
  className?: string;
}

/**
 * Sovereign metallic-blue LeeWay emblem displayed at Top Left and Bottom Left.
 */
export const LeeWayMedallion: React.FC<LeeWayMedallionProps> = ({
  size = 44,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full bg-gradient-to-br from-sky-400 via-blue-700 to-slate-950 ring-2 ring-sky-300/70 flex items-center justify-center text-white font-display font-bold text-sm shadow-[0_0_16px_rgba(56,189,248,0.45)] ${className}`}
        aria-hidden="true"
      >
        LW
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-full overflow-hidden ring-2 ring-sky-400/75 shadow-[0_0_18px_rgba(56,189,248,0.42)] bg-[#061322] ${className}`}
    >
      <img
        src="/assets/aistudio/blue-half-logo_371fbeec.png"
        alt="LeeWay Sovereign Emblem"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover scale-[1.06]"
      />
    </div>
  );
};

