import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type CrestProps = {
  className?: string;
  /** Animate the strokes drawing themselves (used by the intro). */
  draw?: boolean;
  title?: string;
};

function Stroke({ d, draw, delay, width = 1.4 }: { d: string; draw: boolean; delay: number; width?: number }) {
  return (
    <motion.path
      d={d}
      stroke="currentColor"
      strokeWidth={width}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      initial={draw ? { strokeDashoffset: 1, opacity: 0 } : false}
      animate={{ strokeDashoffset: 0, opacity: 1 }}
      transition={{ duration: 1.1, delay, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}

/** Small Royal Designz crest: crowned arch with a monogram. Inherits colour from currentColor. */
export function Crest({ className, draw = false, title }: CrestProps) {
  return (
    <svg
      viewBox="0 0 48 58"
      className={cn("h-auto w-8", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* crown */}
      <Stroke d="M15 9l3.5 4.5L24 5l5.5 8.5L33 9v6H15z" draw={draw} delay={0} />
      {/* outer arch */}
      <Stroke d="M8 54V27C8 17 15.2 20 24 20s16-3 16 7v27z" draw={draw} delay={0.15} />
      {/* inner arch */}
      <Stroke d="M13 51V28.5c0-6.2 4.6-9.5 11-9.5s11 3.3 11 9.5V51" draw={draw} delay={0.3} width={0.9} />
      <text
        x="24"
        y="43"
        textAnchor="middle"
        fontFamily='"Cormorant Garamond", Georgia, serif'
        fontSize="13"
        fontWeight="600"
        fill="currentColor"
        letterSpacing="0.5"
      >
        RD
      </text>
    </svg>
  );
}
