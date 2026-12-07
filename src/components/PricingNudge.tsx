/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.ONBOARDING
TAG: LEEWAY.ECOSYSTEM.ONBOARDING.PRICING_ENTRY
5WH:
WHAT = Offer a periodic, dismissible entry to the pricing and onboarding information.
WHY = Help visitors find the next step without adding a permanent navigation panel.
WHO = LeeWay Sovereign Ecosystem public product preview.
WHERE = src/components/PricingNudge.tsx
WHEN = 2026-11-30
HOW = Show a short-lived accessible callout on a repeating timer.
LICENSE = No license declaration is present in this repository.
*/

import React, { useEffect, useState } from 'react';
import { BadgeDollarSign } from 'lucide-react';

interface PricingNudgeProps {
  hidden?: boolean;
  onOpen: () => void;
}

const FIRST_DELAY_MS = 22_000;
const REPEAT_DELAY_MS = 48_000;
const VISIBLE_DURATION_MS = 8_000;

export const PricingNudge: React.FC<PricingNudgeProps> = ({ hidden = false, onOpen }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hideTimer = 0;
    let repeatTimer = 0;
    const show = () => {
      setVisible(true);
      hideTimer = window.setTimeout(() => setVisible(false), VISIBLE_DURATION_MS);
      repeatTimer = window.setTimeout(show, REPEAT_DELAY_MS);
    };
    const firstTimer = window.setTimeout(show, FIRST_DELAY_MS);

    return () => {
      window.clearTimeout(firstTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(repeatTimer);
    };
  }, []);

  if (!visible || hidden) return null;

  return (
    <div className="fixed left-4 top-4 z-30">
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          onOpen();
        }}
        className="leeway-pricing-nudge inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-[#10141a]/95 px-4 py-2.5 text-sm font-bold text-amber-100 shadow-[0_8px_28px_rgba(0,0,0,.45)] hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        aria-label="Open LeeWay pricing and onboarding information"
      >
        <BadgeDollarSign className="h-5 w-5 text-amber-300" aria-hidden="true" />
        <span>Pricing &amp; onboarding</span>
      </button>
    </div>
  );
};
