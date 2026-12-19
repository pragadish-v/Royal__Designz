import { Clock, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Reveal, SplitHeading } from "@/components/ui/reveal";
import { CTA, SITE, generalLink } from "@/data";

export function Visit() {
  return (
    <section id="visit" className="on-dark grain relative overflow-hidden bg-ink px-5 pb-10 pt-28 text-ivory sm:pt-36">
      {/* gold arch windows, drawn as hairlines */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
        <div className="h-[520px] w-[min(92vw,720px)] rounded-t-[999px] border border-b-0 border-gold/25" />
        <div className="absolute top-5 h-[500px] w-[min(86vw,670px)] rounded-t-[999px] border border-b-0 border-gold/15" />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_20%,rgba(184,146,74,.2),transparent_70%)]"
      />

      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <Reveal>
          <Logo decorative eager={false} className="h-28 w-auto drop-shadow-[0_12px_40px_rgba(184,146,74,.35)] sm:h-32" />
        </Reveal>

        <p className="mt-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-gold">
          <span aria-hidden className="h-px w-8 bg-gold/60" />
          Visit the studio
          <span aria-hidden className="h-px w-8 bg-gold/60" />
        </p>

        <SplitHeading text="Let's design yours." className="mt-5 font-serif text-[3rem] leading-none sm:text-7xl lg:text-8xl" />

        <Reveal delay={0.2}>
          <p className="mt-6 max-w-md text-base text-ivory/70 sm:text-lg">
            Send a DM, call, or message us on WhatsApp and we'll set a time for your fitting.
          </p>
        </Reveal>

        {/* Timings */}
        <Reveal delay={0.25} className="mt-10">
          <div className="inline-flex items-center gap-3 rounded-full border border-gold/40 px-6 py-3.5">
            <Clock className="h-4 w-4 text-gold" aria-hidden />
            <span className="text-sm text-ivory/70">Studio timings</span>
            <span aria-hidden className="h-4 w-px bg-gold/40" />
            <span className="font-serif text-xl tabular-nums">{SITE.timings}</span>
          </div>
        </Reveal>

        {/* Calls */}
        <Reveal delay={0.3} className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {SITE.phones.map((p) => (
            <Button key={p.tel} href={p.tel} variant="outline-gold" size="lg" className="w-full sm:w-auto" aria-label={`Call ${p.label}`}>
              <Phone className="-ml-1 h-4 w-4" aria-hidden />
              {p.label}
            </Button>
          ))}
        </Reveal>

        {/* Messaging and directions */}
        <Reveal delay={0.35} className="mt-3 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
          <Button href={generalLink} external variant="gold" size="lg" className="w-full sm:w-auto" magnetic>
            <MessageCircle className="-ml-1 h-4 w-4" aria-hidden />
            {CTA.whatsapp}
          </Button>
          <Button href={SITE.instagram} external variant="outline-gold" size="lg" className="w-full sm:w-auto">
            <Instagram className="-ml-1 h-4 w-4" aria-hidden />
            {CTA.instagram}
          </Button>
          <Button href={SITE.maps} external variant="outline-gold" size="lg" className="w-full sm:w-auto">
            <MapPin className="-ml-1 h-4 w-4" aria-hidden />
            {CTA.directions}
          </Button>
        </Reveal>
      </div>

      <footer className="relative mx-auto mt-28 max-w-4xl border-t border-gold/25 pt-8 text-center">
        <p className="font-serif text-xl italic text-gold-light sm:text-2xl">{SITE.footerLine}</p>
        <p className="mt-3 text-xs tracking-[0.2em] text-ivory/45">ROYAL DESIGNZ</p>
      </footer>
    </section>
  );
}
