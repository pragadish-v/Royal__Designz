import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Play, Volume2, VolumeX } from "lucide-react";
import { SectionHeading } from "@/components/ui/reveal";
import { GoldFrame } from "@/components/ui/gold-frame";
import { SafeImage } from "@/components/ui/safe-image";
import { Button } from "@/components/ui/button";
import { CTA, FILM, FILM_COLUMNS, generalLink } from "@/data";
import { cn } from "@/lib/utils";

/** A tall column of arch-topped photos that drifts endlessly and fades at top and bottom. */
function PhotoColumn({ images, dir }: { images: string[]; dir: "up" | "down" }) {
  const list = [...images, ...images];
  return (
    <div
      aria-hidden
      className="fade-y hidden h-[min(74vh,700px)] w-[13vw] max-w-[190px] shrink-0 overflow-hidden lg:block"
    >
      <div className={cn("w-full", dir === "up" ? "col-up" : "col-down")}>
        {list.map((src, i) => (
          <div key={i} className="pb-4">
            <SafeImage src={src} alt="" className="aspect-[3/4] w-full rounded-t-[999px] border border-gold/30" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Film() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(frameRef, { amount: 0.4 });

  const [muted, setMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [userPlaying, setUserPlaying] = useState(false);

  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.86, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 40, 0]);

  // Play while on screen (muted autoplay), pause when away. Reduced motion waits for a click.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const shouldPlay = reduce ? userPlaying && inView : inView;
    if (shouldPlay) v.play().catch(() => {});
    else v.pause();
  }, [inView, reduce, userPlaying]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  const showPlay = reduce && !userPlaying;

  return (
    <section id="film" ref={sectionRef} className="on-dark relative overflow-hidden bg-ink py-24 text-ivory sm:py-32">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_55%,rgba(184,146,74,.14),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-[1500px] px-5">
        <SectionHeading eyebrow="The studio film" title="Feel the fit." tone="dark" />

        <div className="mt-14 flex items-center justify-center gap-6 xl:gap-10">
          <PhotoColumn images={FILM_COLUMNS.left} dir="up" />

          <div className="w-full max-w-4xl flex-1">
            <motion.div ref={frameRef} style={{ scale }} className="origin-center">
              <GoldFrame className="bg-ink" offset={10} size={26}>
                <motion.div
                  className="relative aspect-video w-full overflow-hidden bg-[#120e09]"
                  style={{ borderRadius: radius }}
                >
                  <SafeImage src={FILM.poster} alt="" className="absolute inset-0" />
                  {!videoFailed && (
                    <video
                      ref={videoRef}
                      className="absolute inset-0 h-full w-full object-cover"
                      src={FILM.url}
                      poster={FILM.poster}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onError={() => setVideoFailed(true)}
                      aria-label="Royal Designz studio film: stitching, draping and the final reveal"
                    />
                  )}
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />

                  {showPlay && (
                    <button
                      type="button"
                      onClick={() => setUserPlaying(true)}
                      aria-label="Play the studio film"
                      className="absolute inset-0 grid place-items-center"
                    >
                      <span className="grid h-20 w-20 place-items-center rounded-full bg-ink/70 text-gold ring-1 ring-gold backdrop-blur">
                        <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
                      </span>
                    </button>
                  )}

                  {!videoFailed && (
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-pressed={!muted}
                      className="absolute bottom-3 left-3 flex h-10 items-center gap-2 rounded-full bg-ink/65 px-4 text-[13px] text-ivory ring-1 ring-gold/70 backdrop-blur transition hover:bg-ink sm:bottom-4 sm:left-4"
                    >
                      {muted ? <VolumeX className="h-4 w-4 text-gold" aria-hidden /> : <Volume2 className="h-4 w-4 text-gold" aria-hidden />}
                      {muted ? "Sound off" : "Sound on"}
                    </button>
                  )}
                </motion.div>
              </GoldFrame>
            </motion.div>

            <div className="mt-12 flex justify-center">
              <Button href={generalLink} external variant="gold" size="lg" arrow="up-right" magnetic>
                {CTA.placeOrder}
              </Button>
            </div>
          </div>

          <PhotoColumn images={FILM_COLUMNS.right} dir="down" />
        </div>
      </div>
    </section>
  );
}
