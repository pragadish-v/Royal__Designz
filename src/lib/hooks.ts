import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Subscribe to a CSS media query. */
export function useMediaQuery(query: string, defaultValue = false) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    [query],
  );
  const get = () => window.matchMedia(query).matches;
  return useSyncExternalStore(subscribe, get, () => defaultValue);
}

export const useIsDesktop = () => useMediaQuery("(min-width: 768px)");
export const useIsTouch = () => useMediaQuery("(pointer: coarse)");
export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

export function useWindowSize() {
  const [size, setSize] = useState(() => ({
    w: typeof window === "undefined" ? 1280 : window.innerWidth,
    h: typeof window === "undefined" ? 800 : window.innerHeight,
  }));
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setSize({ w: window.innerWidth, h: window.innerHeight }));
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return size;
}

/* Hearts: a tiny shared store persisted to localStorage so every heart stays in sync. */
const HEARTS_KEY = "royal-designz-hearts";
const listeners = new Set<() => void>();
let heartsCache: string[] | null = null;

function readHearts(): string[] {
  if (heartsCache) return heartsCache;
  try {
    heartsCache = JSON.parse(localStorage.getItem(HEARTS_KEY) || "[]");
  } catch {
    heartsCache = [];
  }
  return heartsCache!;
}

function toggleHeart(id: string) {
  const cur = readHearts();
  heartsCache = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  try {
    localStorage.setItem(HEARTS_KEY, JSON.stringify(heartsCache));
  } catch {
    /* storage can be unavailable; the heart still works for this visit */
  }
  listeners.forEach((l) => l());
}

export function useHeart(id: string): [boolean, () => void] {
  const subscribe = useCallback((cb: () => void) => {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);
  const hearts = useSyncExternalStore(subscribe, readHearts, () => []);
  return [hearts.includes(id), () => toggleHeart(id)];
}

/** Horizontal swipe detection for carousels. `wasSwipe()` lets click handlers ignore the click that ends a swipe. */
export function useSwipe(onLeft: () => void, onRight: () => void, threshold = 48) {
  const s = useRef({ x: 0, y: 0, active: false, swiped: false });
  const left = useRef(onLeft);
  const right = useRef(onRight);
  left.current = onLeft;
  right.current = onRight;

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      s.current = { x: e.clientX, y: e.clientY, active: true, swiped: false };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = s.current;
      if (!d.active) return;
      d.active = false;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.2) {
        d.swiped = true;
        if (dx < 0) left.current();
        else right.current();
      }
    },
    onPointerCancel: () => {
      s.current.active = false;
    },
  };

  const wasSwipe = () => {
    const v = s.current.swiped;
    s.current.swiped = false;
    return v;
  };

  return { handlers, wasSwipe };
}
