import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/ui/logo";
import { LOGO } from "@/data";
import { lockScroll } from "@/lib/scroll";

const SEEN_KEY = "royal-designz-intro";

/** The first thing a visitor sees: the shop logo, with a soft gold light sweeping across it. */
export function Preloader() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(SEEN_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!show) return;
    if (reduce) {
      setShow(false);
      return;
    }
    lockScroll(true);
    const t = window.setTimeout(() => setShow(false), 2600);
    return () => window.clearTimeout(t);
  }, [show, reduce]);

  useEffect(() => {
    if (show) return;
    lockScroll(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
  }, [show]);

  const mask = `url(${LOGO.src})`;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="on-dark fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-gold"
          exit={{ y: "-100%", borderBottomLeftRadius: "50% 14%", borderBottomRightRadius: "50% 14%" }}
          transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
          aria-label="Royal Designz is loading"
          role="status"
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(40%_35%_at_50%_45%,rgba(184,146,74,.22),transparent_70%)]"
          />

          <motion.div
            className="relative w-44 sm:w-56"
            initial={{ opacity: 0, scale: 0.86, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <Logo decorative className="w-full" />
            {/* light sweep, clipped to the logo's own shape */}
            <motion.div
              aria-hidden
              className="absolute inset-0"
              style={{
                WebkitMaskImage: mask,
                maskImage: mask,
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
                backgroundImage: "linear-gradient(110deg, transparent 38%, rgba(255,247,220,.95) 50%, transparent 62%)",
                backgroundSize: "260% 100%",
                backgroundRepeat: "no-repeat",
              }}
              initial={{ backgroundPositionX: "140%" }}
              animate={{ backgroundPositionX: "-40%" }}
              transition={{ delay: 1.1, duration: 1.3, ease: "easeInOut" }}
            />
          </motion.div>

          <motion.p
            className="relative mt-8 font-serif text-3xl tracking-[0.18em] text-ivory sm:text-4xl"
            initial={{ opacity: 0, y: 12, letterSpacing: "0.4em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.18em" }}
            transition={{ delay: 0.9, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            Royal Designz
          </motion.p>
          <motion.p
            className="relative mt-3 text-[11px] uppercase tracking-[0.32em] text-gold/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.8 }}
          >
            Bespoke studio
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
