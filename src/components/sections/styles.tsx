import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { Logo } from "@/components/ui/logo";
import { STYLES, designLink } from "@/data";

export function Styles() {
  const reduce = useReducedMotion();

  return (
    <section id="styles" className="relative scroll-mt-0 bg-ivory px-5 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col items-center sm:mb-20">
          <Logo decorative eager={false} className="mb-6 h-16 w-auto" />
          <SectionHeading
            eyebrow="The collection"
            title="Six styles. One signature."
            line="Stitched with care, designed just for you."
          />
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 md:grid-cols-3 md:gap-y-16">
          {STYLES.map((s, i) => (
            <motion.li
              key={s.id}
              initial={reduce ? false : { opacity: 0, y: 70 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1, delay: (i % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
              // stagger the middle column lower for a calm rhythm
              className={i % 3 === 1 ? "md:translate-y-10" : ""}
            >
              <a
                href={designLink(s.name)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.name}. DM to order`}
                className="group block"
              >
                {/* gold arch window: outer line, then an inset arch holding the photo */}
                <div className="rounded-t-[999px] border border-gold/60 p-1.5 transition-all duration-500 ease-out group-hover:-translate-y-3 group-hover:border-gold group-hover:shadow-glow group-focus-visible:-translate-y-3 group-focus-visible:shadow-glow sm:p-2.5">
                  <div className="relative overflow-hidden rounded-t-[999px] border border-gold/40">
                    <SafeImage
                      src={s.image}
                      alt={`${s.name}, custom made`}
                      className="aspect-[3/4.3] w-full"
                      imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-30"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(217,184,115,.4),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 text-center">
                  <h3 className="font-serif text-2xl sm:text-3xl">{s.name}</h3>
                  <ArrowUpRight
                    aria-hidden
                    className="h-5 w-5 text-gold transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                </div>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
