import { useMemo, useRef } from "react";
import { useScroll } from "framer-motion";
import { ArcGallery, type ArcGalleryItem } from "@/components/ui/arc-gallery";
import { SplitHeading, Reveal } from "@/components/ui/reveal";
import { SIGNATURE, designLink } from "@/data";
import { useIsTouch } from "@/lib/hooks";

export function Signature() {
  const ref = useRef<HTMLElement>(null);
  const touch = useIsTouch();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const items = useMemo<ArcGalleryItem[]>(
    () =>
      SIGNATURE.map((s) => ({
        id: s.id,
        title: s.name,
        captionLines: ["Starting from — DM for price.", "Cut to your measure."],
        image: s.image,
        href: designLink(s.name),
      })),
    [],
  );

  return (
    <section id="designs" ref={ref} className="relative h-[330vh] bg-beige">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* soft gold light behind the arc */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_58%,rgba(184,146,74,.22),transparent_70%)]"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-5 pt-24 text-center sm:pt-28">
          <Reveal>
            <p className="mb-3 flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-gold-deep">
              <span aria-hidden className="h-px w-8 bg-gold/60" />
              Six signature pieces
              <span aria-hidden className="h-px w-8 bg-gold/60" />
            </p>
          </Reveal>
          <SplitHeading
            text={touch ? "Signature designs. Swipe to browse." : "Signature designs. Scroll or drag."}
            className="mx-auto max-w-3xl font-serif text-[2rem] leading-[1.05] text-ink sm:text-5xl lg:text-6xl"
          />
        </div>

        <ArcGallery
          items={items}
          progress={scrollYProgress}
          cursorLabel="DM"
          className="absolute inset-0"
          onSelect={(item) => window.open(item.href, "_blank", "noopener,noreferrer")}
        />
      </div>
    </section>
  );
}
