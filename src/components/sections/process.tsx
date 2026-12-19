import { PackageCheck, Ruler, Scissors, PencilRuler } from "lucide-react";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";
import { Button } from "@/components/ui/button";
import { CTA, PROCESS, generalLink } from "@/data";

const ICONS = [Ruler, PencilRuler, Scissors, PackageCheck];

const CARDS: DealCard[] = PROCESS.map((p, i) => ({
  step: p.step,
  title: p.title,
  line: p.line,
  icon: ICONS[i],
}));

export function Process() {
  return (
    <CardDeal
      id="process"
      heroLine={
        <>
          Four steps from <span className="italic text-gold-gradient">measure</span> to wardrobe.
        </>
      }
      cards={CARDS}
      footer={
        <Button href={generalLink} external variant="gold" size="md" arrow="up-right">
          {CTA.book}
        </Button>
      }
    />
  );
}
