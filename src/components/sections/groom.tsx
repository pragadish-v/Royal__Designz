import { useCallback, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { SectionHeading } from "@/components/ui/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { Button } from "@/components/ui/button";
import { CTA, GROOM, PRICE_LINE, waLink, type GroomItem } from "@/data";
import { useHeart, useSwipe, useWindowSize } from "@/lib/hooks";
import { clamp, cn } from "@/lib/utils";

function HeartButton({ id, name }: { id: string; name: string }) {
  const [liked, toggle] = useHeart(id);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
      className="grid h-14 w-14 place-items-center rounded-full border border-ink/25 transition hover:border-gold"
    >
      <Heart className={cn("h-5 w-5 transition", liked ? "fill-gold text-gold" : "text-ink/70")} strokeWidth={1.6} aria-hidden />
    </button>
  );
}

function GroomCard({ item, isActive }: { item: GroomItem; isActive: boolean }) {
  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[18px] bg-ink p-[7px] transition-[box-shadow,border-color] duration-700",
        isActive ? "border-2 border-gold shadow-[0_40px_80px_-30px_rgba(184,146,74,.7)]" : "border border-ink/20",
      )}
    >
      <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[12px]">
        <SafeImage src={item.image} alt="" className="absolute inset-0" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/10" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-1.5 p-4">
          {item.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-ivory/90 px-3 py-1 text-[11px] font-medium tracking-wide text-ink backdrop-blur"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Groom() {
  const reduce = useReducedMotion();
  const { w } = useWindowSize();
  const [active, setActive] = useState(Math.floor(GROOM.length / 2));
  const n = GROOM.length;

  const next = useCallback(() => setActive((a) => Math.min(n - 1, a + 1)), [n]);
  const prev = useCallback(() => setActive((a) => Math.max(0, a - 1)), [n]);
  const { handlers, wasSwipe } = useSwipe(next, prev);

  const cw = clamp(w * 0.62, 226, 320);
  const ch = cw * 1.5;
  const item = GROOM[active];

  return (
    <section id="groom" className="relative overflow-hidden bg-ivory py-24 sm:py-32">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_45%,rgba(184,146,74,.16),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-6xl px-5">
        <SectionHeading eyebrow="For the big day" title="The groom collection." line="For your big day, made exactly your way." />
      </div>

      {/* Curved carousel */}
      <div
        {...handlers}
        role="group"
        aria-roledescription="carousel"
        aria-label="Groom collection"
        className="relative mx-auto mt-12 select-none"
        style={{ height: ch + 40, perspective: 1700, perspectiveOrigin: "50% 45%", touchAction: "pan-y" }}
      >
        {GROOM.map((g, i) => {
          const off = i - active;
          const a = Math.abs(off);
          const isActive = off === 0;
          return (
            <button
              key={g.id}
              type="button"
              tabIndex={a > 2 ? -1 : 0}
              aria-hidden={a > 2}
              aria-label={isActive ? `${g.name}, selected` : `Show ${g.name}`}
              aria-current={isActive}
              onClick={() => {
                if (wasSwipe()) return;
                setActive(i);
              }}
              className="absolute left-1/2 top-1/2 block will-change-transform"
              style={{
                width: cw,
                height: ch,
                zIndex: 20 - a * 5,
                opacity: a > 2 ? 0 : [1, 0.5, 0.2][a],
                pointerEvents: a > 2 ? "none" : "auto",
                transform: `translate(-50%,-50%) translate3d(${off * cw * 0.66}px, ${a * 10}px, ${-a * 190}px) rotateY(${-off * 34}deg) scale(${isActive ? 1 : 0.9})`,
                transition: reduce
                  ? "none"
                  : "transform .9s cubic-bezier(.22,1,.36,1), opacity .7s ease",
              }}
            >
              <GroomCard item={g} isActive={isActive} />
            </button>
          );
        })}
      </div>

      {/* Details for the centre card */}
      <div className="relative mx-auto mt-6 max-w-2xl px-5 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            aria-live="polite"
          >
            <h3 className="font-serif text-4xl sm:text-5xl">{item.name}</h3>
            <p className="mt-2 text-[15px] text-ink/70">
              {item.fabric} · {item.work}
            </p>
            <p className="mt-3 text-base font-medium text-gold-deep">{PRICE_LINE}</p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={prev}
            disabled={active === 0}
            aria-label="Previous outfit"
            className="grid h-14 w-14 place-items-center rounded-full border border-ink/25 transition hover:border-gold hover:text-gold-deep disabled:opacity-30 disabled:hover:border-ink/25 disabled:hover:text-inherit"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <Button href={waLink(`Hello Royal Designz, I'd like to book a fitting for the ${item.name}.`)} external variant="ink" size="lg" arrow="up-right">
            {CTA.bookFitting}
          </Button>
          <HeartButton id={item.id} name={item.name} />
          <button
            type="button"
            onClick={next}
            disabled={active === n - 1}
            aria-label="Next outfit"
            className="grid h-14 w-14 place-items-center rounded-full border border-ink/25 transition hover:border-gold hover:text-gold-deep disabled:opacity-30 disabled:hover:border-ink/25 disabled:hover:text-inherit"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-5 text-[13px] tabular-nums text-ink/55">
          {String(active + 1).padStart(2, "0")} of {String(n).padStart(2, "0")}
        </p>
      </div>
    </section>
  );
}
