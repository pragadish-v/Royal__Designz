import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { CTA, generalLink } from "@/data";

/**
 * Persistent DM shortcut. Appears once the visitor has scrolled past the hero,
 * and steps aside on the studio section, which already has its own DM buttons.
 */
export function FloatingDM() {
  const [pastHero, setPastHero] = useState(false);
  const [atVisit, setAtVisit] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const visit = document.getElementById("visit");
    let io: IntersectionObserver | undefined;
    if (visit) {
      io = new IntersectionObserver(([e]) => setAtVisit(e.isIntersecting), { threshold: 0.35 });
      io.observe(visit);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, []);

  const visible = pastHero && !atVisit;

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href={generalLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={CTA.dm}
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center gap-2.5 rounded-full bg-ink text-sm font-medium text-gold-light shadow-[0_12px_40px_-10px_rgba(0,0,0,.7)] ring-1 ring-gold hover:bg-[#1a1510] sm:bottom-5 sm:right-6 sm:h-14 sm:w-auto sm:px-5"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.6} aria-hidden />
          <span className="hidden sm:inline">{CTA.dm}</span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
