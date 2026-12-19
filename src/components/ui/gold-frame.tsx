import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type GoldFrameProps = {
  children: ReactNode;
  className?: string;
  /** Distance of the brackets outside the thin line, in px. */
  offset?: number;
  size?: number;
};

/** Thin gold frame with corner brackets. Content sits inside, brackets sit just outside the line. */
export function GoldFrame({ children, className, offset = 8, size = 22 }: GoldFrameProps) {
  const corner = "pointer-events-none absolute border-gold";
  const s = { width: size, height: size };
  return (
    <div className={cn("relative border border-gold/50 p-1.5 sm:p-2", className)}>
      {children}
      <span aria-hidden className={cn(corner, "border-l-2 border-t-2")} style={{ ...s, left: -offset, top: -offset }} />
      <span aria-hidden className={cn(corner, "border-r-2 border-t-2")} style={{ ...s, right: -offset, top: -offset }} />
      <span aria-hidden className={cn(corner, "border-b-2 border-l-2")} style={{ ...s, left: -offset, bottom: -offset }} />
      <span aria-hidden className={cn(corner, "border-b-2 border-r-2")} style={{ ...s, right: -offset, bottom: -offset }} />
    </div>
  );
}
