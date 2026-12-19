import { useState } from "react";
import { cn } from "@/lib/utils";
import { Crest } from "@/components/ui/crest";

type SafeImageProps = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  style?: React.CSSProperties;
  draggable?: boolean;
  /** Show a plain dark panel (no crest) if the image fails. Used where the real logo is already on screen. */
  quietFallback?: boolean;
};

/**
 * Image that never leaves a hole: if the URL fails to load it shows a quiet gold-on-black
 * crest panel instead, so layouts keep their shape while placeholder URLs are being swapped.
 */
export function SafeImage({ src, alt, className, imgClassName, eager, style, draggable = false, quietFallback = false }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-[#17120c]", className)} style={style}>
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2b2216] via-[#15100a] to-[#0c0a08]"
        >
          {!quietFallback && <Crest className="w-10 text-gold/40" />}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          draggable={draggable}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
