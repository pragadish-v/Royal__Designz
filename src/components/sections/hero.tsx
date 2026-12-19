import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { Logo } from "@/components/ui/logo";
import { CTA, HERO_IMAGE, TICKER, generalLink } from "@/data";
import { scrollToId } from "@/lib/scroll";

const EASE = [0.22, 1, 0.36, 1] as const;

function HeroLine({ text, delay, className }: { text: string; delay: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.14em]">
      <motion.span
        className={`block ${className ?? ""}`}
        initial={reduce ? false : { y: "110%", rotate: 2 }}
        animate={{ y: "0%", rotate: 0 }}
        transition={{ duration: 1.2, delay, ease: EASE }}
      >
        {text}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.06, reduce ? 1.06 : 1.2]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, reduce ? 1 : 0]);

  // On a fresh visit the intro curtain is up for ~2.3s, so the headline waits for it.
  const introDelay = (() => {
    try {
      return sessionStorage.getItem("royal-designz-intro") ? 0.1 : 2.3;
    } catch {
      return 0.1;
    }
  })();

  const loop = [...TICKER, ...TICKER, ...TICKER, ...TICKER];

  return (
    <section
      id="top"
      ref={ref}
      className="on-dark grain relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-ivory"
    >
      {/* Parallax photograph */}
      <motion.div className="absolute -inset-y-[8%] inset-x-0" style={{ y: imgY, scale: imgScale }}>
        <SafeImage
          src={HERO_IMAGE}
          alt="A men's tailoring atelier with mannequins in suits and sherwanis and rolls of fabric"
          className="h-full w-full"
          eager
          quietFallback
        />
      </motion.div>

      {/* Warm gold light and darkening for legibility */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink/90" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(80%_60%_at_80%_0%,rgba(217,184,115,.35),transparent_60%)]"
      />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_50%,rgba(12,10,8,.7))]" />

      {/* Copy */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-32 text-center sm:pt-36"
      >
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: introDelay, ease: EASE }}
          className="mb-4 drop-shadow-[0_10px_30px_rgba(184,146,74,.35)]"
        >
          <Logo decorative className="h-16 w-auto sm:h-24" />
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: introDelay + 0.05, ease: EASE }}
          className="mb-7 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-gold-light"
        >
          <span aria-hidden className="h-px w-8 bg-gold/70" />
          Bespoke studio
          <span aria-hidden className="h-px w-8 bg-gold/70" />
        </motion.div>

        <h1 aria-label="Made for you. Worn like royalty." className="font-serif text-[3.1rem] font-medium leading-[0.96] sm:text-7xl lg:text-[7.5rem]">
          <span aria-hidden>
            <HeroLine text="Made for you." delay={introDelay + 0.1} />
            <HeroLine text="Worn like royalty." delay={introDelay + 0.28} className="italic text-gold-gradient" />
          </span>
        </h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: introDelay + 0.7, ease: EASE }}
          className="mt-7 max-w-xl text-base text-ivory/80 sm:text-lg"
        >
          Exclusive custom-made menswear, cut and stitched to your measure.
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: introDelay + 0.9, ease: EASE }}
          className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4"
        >
          <Button href={generalLink} external variant="ink" size="lg" arrow="up-right" magnetic className="w-full sm:w-auto">
            {CTA.book}
          </Button>
          <Button
            href="#styles"
            variant="light"
            size="lg"
            arrow="down"
            magnetic
            className="w-full sm:w-auto"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("styles");
            }}
          >
            {CTA.browse}
          </Button>
        </motion.div>
      </motion.div>

      {/* Gold ticker */}
      <div
        className="relative z-10 overflow-hidden border-y border-ink/20 bg-gold py-3.5 text-ink"
        role="marquee"
        aria-label={TICKER.join(", ")}
      >
        <div className="marquee-track" aria-hidden>
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0 items-center">
              {loop.map((t, i) => (
                <span key={`${half}-${i}`} className="flex items-center whitespace-nowrap">
                  <span className="px-7 font-serif text-xl italic tracking-wide sm:px-10 sm:text-2xl">{t}</span>
                  <span className="text-ink/60">&#9670;</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
