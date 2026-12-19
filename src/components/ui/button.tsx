import type { ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "ink" | "light" | "gold" | "outline-gold" | "outline-ink";

const variants: Record<ButtonVariant, string> = {
  // black with a gold ring
  ink: "bg-ink text-ivory ring-1 ring-gold hover:bg-[#1a1510]",
  light: "bg-white text-ink ring-1 ring-black/5 hover:bg-ivory",
  gold: "bg-gold text-ink hover:bg-gold-light",
  "outline-gold": "bg-transparent text-gold-light ring-1 ring-gold/70 hover:bg-gold/10",
  "outline-ink": "bg-transparent text-ink ring-1 ring-ink/30 hover:bg-ink/5",
};

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  href?: string;
  external?: boolean;
  arrow?: "right" | "up-right" | "down";
  magnetic?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: "button" | "submit";
  "aria-label"?: string;
  "aria-pressed"?: boolean;
};

const sizes = {
  sm: "h-10 px-5 text-[13px]",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-8 text-[15px]",
};

const arrows = { right: ArrowRight, "up-right": ArrowUpRight, down: ArrowDown };

export function Button({
  children,
  variant = "ink",
  size = "md",
  href,
  external,
  arrow,
  magnetic = false,
  className,
  onClick,
  type = "button",
  ...aria
}: ButtonProps) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  const Arrow = arrow ? arrows[arrow] : null;

  const classes = cn(
    "group relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium tracking-[0.01em] transition-colors duration-300",
    sizes[size],
    variants[variant],
    className,
  );

  const common = {
    className: classes,
    style: magnetic && !reduce ? { x: sx, y: sy } : undefined,
    whileTap: reduce ? undefined : { scale: 0.97 },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!magnetic || reduce || e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
      y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
    },
    onPointerLeave: () => {
      x.set(0);
      y.set(0);
    },
    onClick,
    ...aria,
  };

  const inner = (
    <>
      <span className="inline-flex items-center gap-2">{children}</span>
      {Arrow && (
        <Arrow
          aria-hidden
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={1.75}
        />
      )}
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...common}
      >
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button type={type} {...common}>
      {inner}
    </motion.button>
  );
}
