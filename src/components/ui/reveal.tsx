import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fade and rise when scrolled into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "p" | "li" | "span";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
}

/** Headline that rises word by word out of a mask. */
export function SplitHeading({
  text,
  className,
  as: Tag = "h2",
  delay = 0,
  immediate = false,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
  delay?: number;
  /** Animate on mount instead of on scroll (for the hero). */
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const trigger = immediate
    ? { animate: "show" as const }
    : { whileInView: "show" as const, viewport: { once: true, amount: 0.6 } };

  return (
    <Tag className={className} aria-label={text}>
      <motion.span
        aria-hidden
        className="inline"
        initial={reduce ? "show" : "hide"}
        {...trigger}
        transition={{ staggerChildren: 0.07, delayChildren: delay }}
      >
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ hide: { y: "110%" }, show: { y: "0%" } }}
              transition={{ duration: 0.95, ease: EASE }}
            >
              {w}
              {i < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Section heading block: small gold eyebrow, serif headline, optional line. */
export function SectionHeading({
  eyebrow,
  title,
  line,
  tone = "light",
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: string;
  line?: string;
  tone?: "light" | "dark";
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "text-left", "max-w-3xl", className)}>
      {eyebrow && (
        <Reveal>
          <p
            className={cn(
              "mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-gold",
              align === "center" && "justify-center",
            )}
          >
            <span aria-hidden className="h-px w-8 bg-gold/60" />
            {eyebrow}
            <span aria-hidden className="h-px w-8 bg-gold/60" />
          </p>
        </Reveal>
      )}
      <SplitHeading
        text={title}
        className={cn(
          "font-serif text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl",
          tone === "dark" ? "text-ivory" : "text-ink",
        )}
      />
      {line && (
        <Reveal delay={0.25}>
          <p className={cn("mt-5 text-base sm:text-lg", tone === "dark" ? "text-ivory/70" : "text-ink/65")}>{line}</p>
        </Reveal>
      )}
    </div>
  );
}
