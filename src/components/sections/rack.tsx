import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { PRICE_LINE, RACK, RACK_CATEGORIES, type RackCategory, type RackItem } from "@/data";
import { cn } from "@/lib/utils";
import { GARMENT_CLIP, HangerSvg } from "./rack-parts";
import { RackViewer } from "./rack-viewer";

type Filter = "All" | RackCategory;

function Hanger({ item, index, onOpen }: { item: RackItem; index: number; onOpen: (el: HTMLElement) => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      layout="position"
      initial={reduce ? false : { opacity: 0, x: 90 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -90, transition: { duration: 0.35 } }}
      transition={{ type: "spring", stiffness: 240, damping: 28 }}
      className="w-[148px] shrink-0 sm:w-[176px]"
    >
      <button
        type="button"
        onClick={(e) => onOpen(e.currentTarget)}
        aria-label={`${item.name}. ${PRICE_LINE}. Open details`}
        className="hanger-sway group relative block w-full origin-top text-left"
        style={{ animationDelay: `${(index % 5) * -1.1}s` }}
      >
        <div className="transition-transform duration-500 ease-out group-hover:-translate-y-3 group-focus-visible:-translate-y-3">
          <HangerSvg />
          <div className="-mt-4 drop-shadow-[0_18px_16px_rgba(40,25,10,.28)] transition-[filter] duration-500 group-hover:drop-shadow-[0_28px_24px_rgba(40,25,10,.38)]">
            <div className="relative aspect-[3/4.3] w-full" style={{ clipPath: GARMENT_CLIP }}>
              <SafeImage src={item.front} alt="" className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-105" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/10" />
            </div>
          </div>
        </div>

        {/* Name and price line: shown on hover or focus, always visible on touch screens */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-full pt-4 text-center opacity-0 transition-all duration-300",
            "translate-y-2 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
            "[@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100",
          )}
        >
          <p className="font-serif text-xl leading-tight">{item.name}</p>
          <p className="mt-1 text-[12px] font-medium text-gold-deep">{PRICE_LINE}</p>
        </div>
      </button>
    </motion.li>
  );
}

export function Rack() {
  const [filter, setFilter] = useState<Filter>("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: RACK.length };
    RACK_CATEGORIES.forEach((k) => (c[k] = RACK.filter((r) => r.category === k).length));
    return c;
  }, []);

  const visible = useMemo(() => (filter === "All" ? RACK : RACK.filter((r) => r.category === filter)), [filter]);

  const pick = (f: Filter) => {
    setFilter(f);
    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const openAt = (i: number, el: HTMLElement) => {
    if (drag.current.moved) return;
    triggerRef.current = el;
    setOpenIndex(i);
  };

  const close = useCallback(() => {
    setOpenIndex(null);
    window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 50);
  }, []);

  /* Drag the rail sideways with a mouse. Touch uses native scrolling. */
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !railRef.current) return;
    drag.current = { down: true, moved: false, x: e.clientX, left: railRef.current.scrollLeft };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.down || !railRef.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    railRef.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    drag.current.down = false;
    window.setTimeout(() => (drag.current.moved = false), 0);
  };

  const scrollBy = (dir: 1 | -1) => railRef.current?.scrollBy({ left: dir * 380, behavior: "smooth" });

  return (
    <section id="rack" className="relative overflow-hidden bg-gradient-to-b from-ivory via-beige to-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading eyebrow="The rack" title="Every design, on the rail." />

        {/* Filter chips with counts */}
        <LayoutGroup id="rack-filters">
          <div role="group" aria-label="Filter designs" className="mt-10 flex flex-wrap justify-center gap-2.5">
            {(["All", ...RACK_CATEGORIES] as Filter[]).map((f) => {
              const on = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(f)}
                  className={cn(
                    "relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors",
                    on ? "border-ink text-ivory" : "border-ink/20 text-ink/75 hover:border-gold hover:text-ink",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="chip-bg"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{f}</span>
                  <span
                    className={cn(
                      "relative grid min-w-[1.35rem] place-items-center rounded-full px-1.5 text-[11px] leading-[1.35rem] tabular-nums",
                      on ? "bg-gold text-ink" : "bg-ink/8 text-ink/60",
                    )}
                  >
                    {counts[f]}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <p className="mt-6 text-center text-sm text-ink/60" aria-live="polite">
          Every piece is made to order · {visible.length} {visible.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      {/* The rail */}
      <div className="relative mt-10">
        <div
          ref={railRef}
          data-rack-rail
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          className="hide-scrollbar relative cursor-grab overflow-x-auto overflow-y-hidden px-4 pb-36 pt-10 active:cursor-grabbing sm:px-10"
          style={{ touchAction: "pan-x pan-y" }}
        >
          <div className="relative mx-auto flex w-max min-w-full justify-center">
            {/* chrome rod, mounted at both ends */}
            <div aria-hidden className="absolute inset-x-0 top-[36px] z-0">
              <div
                className="h-[8px] rounded-full shadow-[0_8px_10px_-4px_rgba(0,0,0,.35)]"
                style={{ background: "linear-gradient(180deg,#fafaf8 0%,#c3c3c0 28%,#8e8e8b 55%,#dcdcd8 78%,#6f6f6c 100%)" }}
              />
              <span className="absolute -left-1 -top-[5px] h-[18px] w-[18px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#fff,#9a9a97_60%,#5d5d5a)] shadow-md" />
              <span className="absolute -right-1 -top-[5px] h-[18px] w-[18px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#fff,#9a9a97_60%,#5d5d5a)] shadow-md" />
            </div>

            <ul className="relative z-10 flex gap-5 px-6 pt-[24px] sm:gap-8" aria-label="Designs">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((item, i) => (
                  <Hanger key={item.id} item={item} index={i} onOpen={(el) => openAt(i, el)} />
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>

        {/* soft edge fades and rail arrows */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-ivory to-transparent sm:w-20" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-ivory to-transparent sm:w-20" />
        <div className="absolute inset-x-0 bottom-3 hidden justify-center gap-3 md:flex">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll the rail left" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 bg-ivory/80 transition hover:border-gold">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll the rail right" className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 bg-ivory/80 transition hover:border-gold">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {openIndex !== null && visible[openIndex] && (
          <RackViewer items={visible} index={openIndex} onIndex={setOpenIndex} onClose={close} />
        )}
      </AnimatePresence>
    </section>
  );
}
