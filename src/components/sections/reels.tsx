import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { SectionHeading } from "@/components/ui/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { Button } from "@/components/ui/button";
import { CTA, REELS, SITE, type ReelItem } from "@/data";
import { useSwipe, useWindowSize } from "@/lib/hooks";
import { lockScroll } from "@/lib/scroll";
import { clamp, cn } from "@/lib/utils";

/** One clock drives every progress bar, so the card and the full-screen view always agree. */
function useReelClock(duration: number, playing: boolean, onEnd: () => void, resetKey: unknown) {
  const progress = useMotionValue(0);
  const elapsed = useRef(0);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  useEffect(() => {
    elapsed.current = 0;
    progress.set(0);
  }, [resetKey, progress]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!document.hidden) {
        elapsed.current += Math.min(dt, 0.1);
        const v = elapsed.current / duration;
        if (v >= 1) {
          progress.set(1);
          elapsed.current = 0;
          endRef.current();
        } else progress.set(v);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration, progress]);

  return progress;
}

function ProgressBar({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  return (
    <div className={cn("h-[3px] w-full overflow-hidden rounded-full bg-white/25", className)} role="presentation">
      <motion.div className="h-full origin-left rounded-full bg-gold" style={{ scaleX: progress }} />
    </div>
  );
}

function ReelCard({
  reel,
  isActive,
  progress,
  className,
  roomForBar = false,
}: {
  reel: ReelItem;
  isActive: boolean;
  progress: MotionValue<number>;
  className?: string;
  /** Leave space under the tag for a progress bar drawn by the parent. */
  roomForBar?: boolean;
}) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden rounded-[26px] bg-ink text-ivory", className)}>
      <SafeImage src={reel.image} alt="" className="absolute inset-0" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink/90" />

      <div className="relative flex items-center justify-between p-4 text-[12px]">
        <span className="font-medium tracking-wide">{reel.number}</span>
        <span className="rounded-full bg-ink/60 px-2.5 py-1 tabular-nums backdrop-blur">{reel.duration}</span>
      </div>

      {isActive && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-ink/55 text-gold ring-1 ring-gold backdrop-blur">
            <Play className="ml-1 h-6 w-6 fill-current" aria-hidden />
          </span>
        </div>
      )}

      <div className={cn("absolute inset-x-0 bottom-0 p-4 text-left", roomForBar && "pb-10")}>
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-light">{reel.type}</p>
        <p className="mt-1 font-serif text-2xl leading-tight">{reel.title}</p>
        <span className="mt-2 inline-block rounded-full border border-white/30 px-2.5 py-0.5 text-[11px] text-ivory/85">
          {reel.tag}
        </span>
        {isActive && <ProgressBar progress={progress} className="mt-4" />}
      </div>
    </div>
  );
}

export function Reels() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const { w } = useWindowSize();

  const [active, setActive] = useState(2);
  const [playing, setPlaying] = useState(!reduce);
  const [full, setFull] = useState(false);
  const n = REELS.length;

  const next = useCallback(() => setActive((a) => (a + 1) % n), [n]);
  const prev = useCallback(() => setActive((a) => (a - 1 + n) % n), [n]);

  const reel = REELS[active];
  const progress = useReelClock(reel.seconds, playing && (inView || full), next, active);
  const { handlers, wasSwipe } = useSwipe(next, prev);

  const cw = clamp(w * 0.58, 214, 300);
  const ch = cw * (16 / 9);

  const open = (el: HTMLElement) => {
    triggerRef.current = el;
    setFull(true);
  };
  const close = useCallback(() => {
    setFull(false);
    window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 50);
  }, []);

  return (
    <section id="reels" ref={sectionRef} className="relative overflow-hidden bg-beige py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <div className="relative">
          <SectionHeading eyebrow="Reels" title="Style, in motion." />

          {/* Previous, pause, next: top right */}
          <div className="mt-8 flex justify-center gap-2 sm:absolute sm:right-0 sm:top-0 sm:mt-0">
            <button type="button" onClick={prev} aria-label="Previous reel" className="grid h-11 w-11 place-items-center rounded-full border border-ink/25 transition hover:border-gold hover:text-gold-deep">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause reels" : "Play reels"}
              aria-pressed={!playing}
              className="grid h-11 w-11 place-items-center rounded-full bg-ink text-gold ring-1 ring-gold transition hover:bg-[#1a1510]"
            >
              {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
            </button>
            <button type="button" onClick={next} aria-label="Next reel" className="grid h-11 w-11 place-items-center rounded-full border border-ink/25 transition hover:border-gold hover:text-gold-deep">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* The 3D arc */}
      <div
        {...handlers}
        role="group"
        aria-roledescription="carousel"
        aria-label="Reels"
        className="relative mx-auto mt-10 select-none"
        style={{ height: ch + 70, perspective: 1500, perspectiveOrigin: "50% 42%", touchAction: "pan-y" }}
      >
        {REELS.map((r, i) => {
          const off = i - active;
          const a = Math.abs(off);
          const isActive = off === 0;
          const scale = 1 - Math.min(a, 3) * 0.1;
          return (
            <button
              key={r.id}
              type="button"
              tabIndex={a > 2 ? -1 : 0}
              aria-hidden={a > 2}
              aria-label={isActive ? `${r.number}, ${r.title}. Open full screen` : `Show ${r.number}, ${r.title}`}
              aria-current={isActive}
              onClick={(e) => {
                if (wasSwipe()) return;
                if (isActive) open(e.currentTarget);
                else setActive(i);
              }}
              className={cn(
                "absolute left-1/2 top-1/2 block rounded-[26px] text-left will-change-transform",
                isActive ? "shadow-[0_40px_80px_-24px_rgba(12,10,8,.7),0_0_0_1px_rgba(184,146,74,.9)]" : "shadow-[0_24px_50px_-24px_rgba(12,10,8,.55)]",
              )}
              style={{
                width: cw,
                height: ch,
                zIndex: 20 - a * 5,
                opacity: a > 2 ? 0 : [1, 0.92, 0.6][a],
                pointerEvents: a > 2 ? "none" : "auto",
                filter: isActive ? "none" : "brightness(.78)",
                transform: `translate(-50%,-50%) translate3d(${off * cw * 0.74}px, 0, ${-a * 150}px) rotateY(${-off * 24}deg) scale(${scale})`,
                transition: reduce
                  ? "none"
                  : "transform .8s cubic-bezier(.22,1,.36,1), opacity .6s ease, filter .6s ease",
              }}
            >
              <ReelCard reel={r} isActive={isActive} progress={progress} />
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-center text-sm text-ink/60" aria-live="polite">
        {reel.number} of {n}
      </p>

      {/* Full-screen player */}
      <AnimatePresence>
        {full && <FullScreenReel key="full" reel={reel} progress={progress} playing={playing} onTogglePlay={() => setPlaying((p) => !p)} onPrev={prev} onNext={next} onClose={close} />}
      </AnimatePresence>
    </section>
  );
}

function FullScreenReel({
  reel,
  progress,
  playing,
  onTogglePlay,
  onPrev,
  onNext,
  onClose,
}: {
  reel: ReelItem;
  progress: MotionValue<number>;
  playing: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const { handlers } = useSwipe(onNext, onPrev);

  useEffect(() => {
    lockScroll(true);
    closeRef.current?.focus();
    return () => lockScroll(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onNext();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === "Tab" && dialogRef.current) {
        const f = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter(
          (el) => el.offsetParent !== null,
        );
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
  }, [onClose, onNext, onPrev, onTogglePlay]);

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${reel.number}, ${reel.title}`}
      className="on-dark fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ink/95 px-4 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      {...handlers}
      style={{ touchAction: "pan-y" }}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="fixed right-4 top-4 z-10 flex h-11 items-center gap-2 rounded-full border border-white/25 bg-ink/60 pl-4 pr-3 text-sm text-ivory backdrop-blur transition hover:border-gold sm:right-6 sm:top-6"
      >
        Close
        <X className="h-4 w-4" aria-hidden />
      </button>

      <div className="flex items-center gap-3 sm:gap-8">
        <button type="button" onClick={onPrev} aria-label="Previous reel" className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 text-ivory transition hover:border-gold hover:text-gold-light sm:grid">
          <ChevronLeft className="h-5 w-5" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={reel.id}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-[9/16] h-[min(74svh,760px)] max-w-[88vw] shadow-[0_0_0_1px_rgba(184,146,74,.9),0_50px_100px_-30px_rgba(0,0,0,.9)] rounded-[26px]"
          >
            <ReelCard reel={reel} isActive={false} progress={progress} roomForBar />
            <div className="absolute inset-x-4 bottom-4">
              <ProgressBar progress={progress} />
            </div>
          </motion.div>
        </AnimatePresence>

        <button type="button" onClick={onNext} aria-label="Next reel" className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 text-ivory transition hover:border-gold hover:text-gold-light sm:grid">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? "Pause reel" : "Play reel"}
          className="grid h-12 w-12 place-items-center rounded-full border border-white/25 text-gold transition hover:border-gold"
        >
          {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
        </button>
        <Button href={SITE.instagram} external variant="gold" size="md" arrow="up-right">
          {CTA.follow}
        </Button>
      </div>
    </motion.div>
  );
}
