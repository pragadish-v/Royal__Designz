import { LOGO } from "@/data";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Use when the brand name is already written next to the logo. */
  decorative?: boolean;
  eager?: boolean;
};

/** The shop logo. The file and its path are set in src/data.ts (LOGO). */
export function Logo({ className, decorative = false, eager = true }: LogoProps) {
  return (
    <img
      src={LOGO.src}
      alt={decorative ? "" : LOGO.alt}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("block h-auto select-none object-contain", className)}
    />
  );
}
