import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { CTA, generalLink } from "@/data";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Styles", id: "styles" },
  { label: "Designs", id: "designs" },
  { label: "Process", id: "process" },
  { label: "Visit", id: "visit" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const ids = ["styles", "designs", "process", "rack", "film", "reels", "groom", "visit"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      {/* scroll progress */}
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gold"
        style={{ scaleX: progress }}
      />

      <header className="on-dark fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-5">
        <nav
          aria-label="Primary"
          className="relative flex w-full max-w-5xl items-center justify-between rounded-full border border-white/15 bg-ink/80 py-2 pl-4 pr-2 text-ivory shadow-[0_10px_40px_-12px_rgba(0,0,0,.6)] backdrop-blur-xl sm:pl-6"
        >
          <a
            href="#top"
            onClick={go("top")}
            className="flex items-center gap-2.5 text-gold"
            aria-label="Royal Designz, back to top"
          >
            <Logo decorative className="h-9 w-auto" />
            <span className="whitespace-nowrap font-serif text-[17px] tracking-[0.04em] text-ivory sm:text-xl sm:tracking-[0.08em]">
              Royal Designz
            </span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={go(l.id)}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-[13px] tracking-wide text-ivory/75 transition-colors hover:text-ivory",
                    active === l.id && "text-ivory",
                  )}
                >
                  {l.label}
                  {active === l.id && (
                    <motion.span
                      layoutId="nav-dot"
                      aria-hidden
                      className="absolute inset-x-4 -bottom-0.5 h-px bg-gold"
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Button href={generalLink} external variant="gold" size="sm" className="px-4 sm:px-5">
              {CTA.dm}
            </Button>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full text-ivory/90 hover:bg-white/10 md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <AnimatePresence>
            {open && (
              <motion.ul
                id="mobile-menu"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="absolute inset-x-0 top-[calc(100%+10px)] overflow-hidden rounded-3xl border border-white/15 bg-ink/90 p-2 backdrop-blur-xl md:hidden"
              >
                {LINKS.map((l) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      onClick={go(l.id)}
                      className="flex items-center justify-between rounded-2xl px-5 py-4 font-serif text-2xl text-ivory hover:bg-white/5"
                    >
                      {l.label}
                      <span aria-hidden className="h-px w-8 bg-gold/70" />
                    </a>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </nav>
      </header>
    </>
  );
}
