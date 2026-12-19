import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { COLOURS, CTA, FABRICS, PRICE_LINE, SIZES, waLink, type RackItem } from "@/data";
import { useHeart } from "@/lib/hooks";
import { lockScroll, scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { GARMENT_CLIP, HangerSvg } from "./rack-parts";

type Props = {
  items: RackItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
};

const chip =
  "rounded-full border px-3.5 py-1.5 text-[13px] transition-colors";
const chipOff = "border-ink/20 text-ink/75 hover:border-gold hover:text-ink";
const chipOn = "border-gold bg-gold/15 text-ink";

export function RackViewer({ items, index, onIndex, onClose }: Props) {
  const reduce = useReducedMotion();
  const item = items[index];
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const [dir, setDir] = useState<1 | -1>(1);
  const [view, setView] = useState<"front" | "back">("front");
  const [fabric, setFabric] = useState<string | null>(null);
  const [colour, setColour] = useState<string | null>(null);
  const [sizeMode, setSizeMode] = useState<"size" | "custom">("size");
  const [size, setSize] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [liked, toggleLike] = useHeart(item.id);

  const today = new Date().toISOString().slice(0, 10);

  const go = useCallback(
    (d: 1 | -1) => {
      setDir(d);
      setView("front");
      onIndex((index + d + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  /* lock page scroll, focus the dialog, trap Tab, handle keys */
  useEffect(() => {
    lockScroll(true);
    closeRef.current?.focus();
    return () => lockScroll(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && dialogRef.current) {
        const f = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const message = [
    `Hello Royal Designz, I'd like to book the ${item.name}.`,
    fabric && `Fabric: ${fabric}`,
    colour && `Colour: ${colour}`,
    sizeMode === "custom" ? "Size: custom measurements" : size && `Size: ${size}`,
    date && `Ready by: ${new Date(date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`,
  ]
    .filter(Boolean)
    .join("\n");

  const visit = (e: React.MouseEvent) => {
    e.preventDefault();
    onClose();
    window.setTimeout(() => scrollToId("visit"), 60);
  };

  const slide = reduce ? 0 : 70 * dir;

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* blurred, dimmed rail behind */}
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/55 backdrop-blur-xl"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${item.name}, details`}
        data-lenis-prevent
        className="relative z-10 grid max-h-[100svh] w-full max-w-5xl grid-cols-1 gap-0 overflow-y-auto overscroll-contain px-4 pb-8 pt-16 md:max-h-[92svh] md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] md:items-center md:gap-10 md:overflow-visible md:px-8 md:pb-0 md:pt-0"
      >
        {/* Close, top right */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="on-dark fixed right-4 top-4 z-20 flex h-11 items-center gap-2 rounded-full border border-white/25 bg-ink/60 pl-4 pr-3 text-sm text-ivory backdrop-blur transition hover:border-gold sm:right-6 sm:top-6"
        >
          Close
          <X className="h-4 w-4" aria-hidden />
        </button>

        {/* The lifted piece */}
        <div className="relative mx-auto flex w-full max-w-[340px] items-center justify-center md:max-w-[400px]">
          <AnimatePresence mode="wait" initial>
            <motion.div
              key={item.id}
              initial={reduce ? false : { opacity: 0, x: slide, y: 30, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -slide, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 190, damping: 24 }}
              className="w-full"
            >
              <div className="mx-auto w-[78%] md:w-[88%]">
                <HangerSvg />
                <div
                  className="-mt-5 drop-shadow-[0_30px_40px_rgba(0,0,0,.45)]"
                  aria-live="polite"
                >
                  <div className="relative aspect-[3/4.3] w-full" style={{ clipPath: GARMENT_CLIP }}>
                    <SafeImage src={item.front} alt={`${item.name}, front`} className="absolute inset-0" />
                    <SafeImage
                      src={item.back}
                      alt={`${item.name}, back`}
                      className={cn("absolute inset-0 transition-opacity duration-500", view === "back" ? "opacity-100" : "opacity-0")}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous piece"
            className="on-dark absolute left-0 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-ink/55 text-ivory backdrop-blur transition hover:border-gold hover:text-gold-light md:-left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next piece"
            className="on-dark absolute right-0 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-ink/55 text-ivory backdrop-blur transition hover:border-gold hover:text-gold-light md:-right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Details */}
        <div className="relative mt-8 rounded-[28px] border border-gold/50 bg-ivory p-6 shadow-[0_40px_90px_-30px_rgba(0,0,0,.7)] sm:p-8 md:mt-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-deep">
                {item.category} · {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-serif text-4xl leading-[1.02] sm:text-5xl">{item.name}</h3>
              <p className="mt-2 text-sm font-medium text-gold-deep">{PRICE_LINE}</p>
            </div>
            <button
              type="button"
              onClick={toggleLike}
              aria-pressed={liked}
              aria-label={liked ? "Remove from favourites" : "Save to favourites"}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/20 transition hover:border-gold"
            >
              <Heart
                className={cn("h-5 w-5 transition", liked ? "fill-gold text-gold" : "text-ink/70")}
                strokeWidth={1.6}
                aria-hidden
              />
            </button>
          </div>

          {/* Front / Back */}
          <div role="group" aria-label="View" className="relative mt-6 inline-flex rounded-full border border-ink/15 bg-beige/60 p-1">
            {(["front", "back"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "relative rounded-full px-6 py-2 text-sm capitalize transition-colors",
                  view === v ? "text-ivory" : "text-ink/70 hover:text-ink",
                )}
              >
                {view === v && (
                  <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 360, damping: 30 }} />
                )}
                <span className="relative">{v}</span>
              </button>
            ))}
          </div>

          {/* Customisation row */}
          <div className="mt-7 space-y-5 border-t border-ink/10 pt-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-ink/55">Customise</p>

            <fieldset>
              <legend className="mb-2 text-sm text-ink/70">Fabric</legend>
              <div className="flex flex-wrap gap-2">
                {FABRICS.map((f) => (
                  <button key={f} type="button" aria-pressed={fabric === f} onClick={() => setFabric(fabric === f ? null : f)} className={cn(chip, fabric === f ? chipOn : chipOff)}>
                    {f}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm text-ink/70">
                Colour{colour && <span className="ml-2 text-ink">{colour}</span>}
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {COLOURS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={colour === c.name}
                    onClick={() => setColour(colour === c.name ? null : c.name)}
                    className={cn(
                      "h-9 w-9 rounded-full ring-offset-2 ring-offset-ivory transition",
                      colour === c.name ? "ring-2 ring-gold" : "ring-1 ring-ink/20 hover:ring-gold/70",
                    )}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm text-ink/70">Size or custom measurements</legend>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={sizeMode === "size" && size === s}
                    onClick={() => {
                      setSizeMode("size");
                      setSize(size === s && sizeMode === "size" ? null : s);
                    }}
                    className={cn(chip, "min-w-[2.75rem]", sizeMode === "size" && size === s ? chipOn : chipOff)}
                  >
                    {s}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={sizeMode === "custom"}
                  onClick={() => setSizeMode(sizeMode === "custom" ? "size" : "custom")}
                  className={cn(chip, sizeMode === "custom" ? chipOn : chipOff)}
                >
                  Custom measurements
                </button>
              </div>
              {sizeMode === "custom" && (
                <p className="mt-2 text-[13px] text-ink/60">We take every measurement by hand at the studio, or you can send them over DM.</p>
              )}
            </fieldset>

            <div>
              <label htmlFor="ready-by" className="mb-2 block text-sm text-ink/70">
                Ready by
              </label>
              <input
                id="ready-by"
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-11 w-full max-w-[14rem] rounded-xl border border-ink/20 bg-white px-3.5 text-sm outline-none transition focus:border-gold"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
            <Button href={waLink(message)} external variant="ink" size="lg" arrow="up-right" className="sm:flex-1">
              {CTA.bookThis}
            </Button>
            <a
              href="#visit"
              onClick={visit}
              className="inline-flex items-center justify-center gap-2 py-2 text-sm font-medium text-ink underline decoration-gold decoration-2 underline-offset-[6px] transition hover:text-gold-deep"
            >
              <MapPin className="h-4 w-4" aria-hidden />
              {CTA.visit}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
