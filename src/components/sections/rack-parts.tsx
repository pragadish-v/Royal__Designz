import { useId } from "react";
import { cn } from "@/lib/utils";

/** Neckline dip and shoulder slope so a photo reads as a garment hanging from the hanger. */
export const GARMENT_CLIP = "polygon(0 9%, 34% 3%, 50% 10%, 66% 3%, 100% 9%, 100% 100%, 0 100%)";

/** Chrome hook plus a wooden hanger. The hook's curl is meant to sit over the rod. */
export function HangerSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 220 76" className={cn("relative z-10 block h-auto w-full overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={`wood-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9ae74" />
          <stop offset="0.55" stopColor="#a8723a" />
          <stop offset="1" stopColor="#7a4d22" />
        </linearGradient>
        <linearGradient id={`chrome-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5f5f3" />
          <stop offset="0.5" stopColor="#9b9b99" />
          <stop offset="1" stopColor="#e4e4e1" />
        </linearGradient>
      </defs>
      {/* hook */}
      <path
        d="M110 5c-10 0-16 6-14 13 1.5 5 7 7 11 4"
        fill="none"
        stroke={`url(#chrome-${uid})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path d="M107.5 22 110 30" stroke={`url(#chrome-${uid})`} strokeWidth="3.4" strokeLinecap="round" />
      {/* wooden shoulders */}
      <path
        d="M110 28 L14 58 C4 61 4 71 15 71 L205 71 C216 71 216 61 206 58 Z"
        fill={`url(#wood-${uid})`}
        stroke="rgba(60,35,12,.55)"
        strokeWidth="0.8"
      />
      <path d="M22 63 L198 63" stroke="rgba(255,255,255,.28)" strokeWidth="1" strokeLinecap="round" />
      <path d="M110 31 L30 57" stroke="rgba(255,255,255,.2)" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
