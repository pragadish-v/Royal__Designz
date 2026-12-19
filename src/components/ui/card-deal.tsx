import { useMemo, useRef, type ReactNode } from "react";
import { cubicBezier, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Crest } from "@/components/ui/crest";
import { useIsDesktop, useWindowSize } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export type DealCard = { step: string; title: string; line: string; icon: LucideIcon };

type CardDealProps = {
  id?: string;
  /** Large line that fades as the first card rises. */
  heroLine: ReactNode;
  cards: DealCard[];
  /** Shown once the last card has landed. */
  footer?: ReactNode;
  className?: string;
};

const ease = cubicBezier(0.22, 1, 0.36, 1);

/** Gold card, black text. The look of one dealt card. */
function CardFace({ card, total, dim, className }: { card: DealCard; total: number; dim?: MotionValue<number>; className?: string }) {
  const Icon = card.icon;
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] bg-gold p-6 text-ink shadow-[0_30px_70px_-20px_rgba(0,0,0,.85),inset_0_1px_0_rgba(255,255,255,.35)] sm:p-7",
        className,
      )}
    >
      <div aria-hidden className="absolute inset-[9px] rounded-[16px] border border-ink/35" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,.28)_0%,transparent_38%,rgba(0,0,0,.12)_100%)]"
      />

      <div className="relative flex items-start justify-between">
        <span className="font-serif text-6xl leading-none sm:text-7xl">{card.step}</span>
        <span className="grid h-12 w-12 place-items-center rounded-full border border-ink/50">
          <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
        </span>
      </div>

      <div className="relative">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-ink/70">
          Step {Number(card.step)} of {total}
        </p>
        <h3 className="font-serif text-4xl leading-none sm:text-5xl">{card.title}</h3>
        <p className="mt-3 max-w-[22ch] text-[15px] leading-snug text-ink/85">{card.line}</p>
        <Crest className="mt-5 w-5 text-ink/70" />
      </div>

      {dim && <motion.div aria-hidden className="absolute inset-0 bg-ink" style={{ opacity: dim }} />}
    </div>
  );
}

type Layout = { x: number; y: number; rotate: number };

function DealtCard({
  card,
  index,
  total,
  progress,
  layout,
  stacked,
  viewportH,
}: {
  card: DealCard;
  index: number;
  total: number;
  progress: MotionValue<number>;
  layout: Layout;
  stacked: boolean;
  viewportH: number;
}) {
  const span = 0.17;
  const start = 0.1 + index * 0.19;
  const end = start + span;
  const fromRot = index % 2 === 0 ? -16 : 14;

  const y = useTransform(progress, [start, end], [viewportH * 1.1, layout.y], { ease });
  const x = useTransform(progress, [start, end], [0, layout.x], { ease });
  const rotate = useTransform(progress, [start, end], [fromRot, layout.rotate], { ease });
  const scale = useTransform(progress, [start, end], [0.84, 1], { ease });

  // On narrow screens the cards pile up, so earlier cards dim as the next one lands on them.
  const nextStart = 0.1 + (index + 1) * 0.19;
  const dim = useTransform(progress, [nextStart, nextStart + span], [0, 0.5], { ease });
  const hasNext = stacked && index < total - 1;

  return (
    <motion.li
      className="col-start-1 row-start-1 w-[min(78vw,320px)] md:w-[min(21vw,290px)]"
      style={{ x, y, rotate, scale, aspectRatio: "3 / 4.4", willChange: "transform" }}
    >
      <CardFace card={card} total={total} dim={hasNext ? dim : undefined} />
    </motion.li>
  );
}

export function CardDeal({ id, heroLine, cards, footer, className }: CardDealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const { w, h } = useWindowSize();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const heroOpacity = useTransform(scrollYProgress, [0.02, 0.1, 0.26], [1, 1, 0]);
  const heroY = useTransform(scrollYProgress, [0.02, 0.3], [0, -90]);
  const heroScale = useTransform(scrollYProgress, [0.02, 0.3], [1, 0.94]);
  const footerOpacity = useTransform(scrollYProgress, [0.84, 0.94], [0, 1]);
  const footerY = useTransform(scrollYProgress, [0.84, 0.94], [20, 0]);

  const layouts = useMemo<Layout[]>(() => {
    const n = cards.length;
    if (desktop) {
      const cw = Math.min(290, w * 0.21);
      const gap = cw * 1.07;
      const rot = [-7, -2.4, 2.4, 7];
      const drop = [26, 2, 2, 26];
      return cards.map((_, i) => ({ x: (i - (n - 1) / 2) * gap, y: drop[i] ?? 0, rotate: rot[i] ?? 0 }));
    }
    const rot = [-4, 3, -2.5, 0];
    return cards.map((_, i) => ({ x: (i - (n - 1) / 2) * 3, y: (i - (n - 1)) * 34 + 20, rotate: rot[i] ?? 0 }));
  }, [cards, desktop, w]);

  /* Reduced motion: no pinning, no dealing. Just a calm grid. */
  if (reduce) {
    return (
      <section id={id} className={cn("on-dark bg-ink px-5 py-24 text-ivory", className)}>
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-14 text-center font-serif text-4xl sm:text-6xl">{heroLine}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <li key={c.step} className="aspect-[3/4.4]">
                <CardFace card={c} total={cards.length} />
              </li>
            ))}
          </ul>
          {footer && <div className="mt-12 flex justify-center">{footer}</div>}
        </div>
      </section>
    );
  }

  return (
    <section id={id} ref={ref} className={cn("on-dark relative h-[440vh] bg-ink text-ivory", className)}>
      <div className="grain sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_55%,rgba(184,146,74,.16),transparent_70%)]"
        />

        <motion.h2
          style={{ opacity: heroOpacity, y: heroY, scale: heroScale }}
          className="absolute inset-x-0 top-1/2 z-0 mx-auto max-w-4xl -translate-y-1/2 px-6 text-center font-serif text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-8xl"
        >
          {heroLine}
        </motion.h2>

        <ol className="relative z-10 grid place-items-center" aria-label="The bespoke process">
          {cards.map((card, i) => (
            <DealtCard
              key={card.step}
              card={card}
              index={i}
              total={cards.length}
              progress={scrollYProgress}
              layout={layouts[i]}
              stacked={!desktop}
              viewportH={h}
            />
          ))}
        </ol>

        {footer && (
          <motion.div
            style={{ opacity: footerOpacity, y: footerY }}
            className="absolute inset-x-0 bottom-6 z-20 flex justify-center sm:bottom-10"
          >
            {footer}
          </motion.div>
        )}
      </div>
    </section>
  );
}
