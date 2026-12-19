import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SafeImage } from "@/components/ui/safe-image";
import { cn } from "@/lib/utils";

export type ArcGalleryItem = {
  id: string;
  title: string;
  /** Two short sentences, drawn on the panel. */
  captionLines: [string, string];
  image: string;
  href: string;
};

type ArcGalleryProps = {
  items: ArcGalleryItem[];
  /** 0 to 1: how far the visitor has scrolled through the pinned section. Drives the arc. */
  progress: MotionValue<number>;
  onSelect: (item: ArcGalleryItem) => void;
  cursorLabel?: string;
  className?: string;
};

const PANEL_W = 2.2;
const PANEL_H = 3.3;
const RADIUS = 6.5;
const STEP = 0.52; // radians between neighbouring panels
const GOLD = 0xb8924a;

function archShape(w: number, h: number, inset = 0) {
  const hw = w / 2 + inset;
  const hh = h / 2 + inset;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, hh - hw);
  s.absarc(0, hh - hw, hw, 0, Math.PI, false);
  s.lineTo(-hw, -hh);
  return s;
}

/** Fix UVs so a texture maps across the arch's bounding box. */
function archGeometry(w: number, h: number) {
  const geo = new THREE.ShapeGeometry(archShape(w, h), 32);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawLabel(canvas: HTMLCanvasElement, title: string, captions: [string, string]) {
  const ctx = canvas.getContext("2d")!;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, h * 0.5, 0, h);
  g.addColorStop(0, "rgba(12,10,8,0)");
  g.addColorStop(0.55, "rgba(12,10,8,0.72)");
  g.addColorStop(1, "rgba(12,10,8,0.92)");
  ctx.fillStyle = g;
  ctx.fillRect(0, h * 0.5, w, h * 0.5);

  const pad = w * 0.1;
  ctx.textBaseline = "alphabetic";

  ctx.font = `600 ${Math.round(w * 0.088)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = "#faf6ee";
  const lines = wrapLines(ctx, title, w - pad * 2);
  const lineH = w * 0.095;
  const capBlock = w * 0.15;
  let y = h - pad * 0.95 - capBlock - (lines.length - 1) * lineH;
  lines.forEach((l, i) => ctx.fillText(l, pad, y + i * lineH));

  y = h - pad * 0.95 - w * 0.055;
  ctx.font = `500 ${Math.round(w * 0.038)}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = "#d9b873";
  ctx.fillText(captions[0], pad, y);
  ctx.fillStyle = "rgba(250,246,238,0.78)";
  ctx.fillText(captions[1], pad, y + w * 0.06);
}

function fallbackTexture() {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 600;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 400, 600);
  g.addColorStop(0, "#2b2216");
  g.addColorStop(1, "#0c0a08");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 400, 600);
  ctx.fillStyle = "rgba(184,146,74,0.45)";
  ctx.font = '600 120px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText("RD", 200, 330);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function ArcGallery({ items, progress, onSelect, cursorLabel = "DM", className }: ArcGalleryProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const nudgeRef = useRef<(dir: 1 | -1) => void>(() => {});
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const [webgl] = useState(() => (typeof document === "undefined" ? true : supportsWebGL()));
  const [active, setActive] = useState(0);

  const nudge = useCallback((dir: 1 | -1) => nudgeRef.current(dir), []);

  useEffect(() => {
    if (!webgl) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const cursorEl = cursorRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    const group = new THREE.Group();
    scene.add(group);

    const N = items.length;
    const half = ((N - 1) / 2) * STEP;

    /* ---------- build panels ---------- */
    const disposables: { dispose: () => void }[] = [];
    const geo = archGeometry(PANEL_W, PANEL_H);
    disposables.push(geo);
    const outlinePts = archShape(PANEL_W, PANEL_H, 0.055).getPoints(64).map((p) => new THREE.Vector3(p.x, p.y, 0.02));
    const outlineGeo = new THREE.BufferGeometry().setFromPoints(outlinePts);
    disposables.push(outlineGeo);
    const outlineMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9 });
    disposables.push(outlineMat);

    const failTex = fallbackTexture();
    disposables.push(failTex);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const panelAspect = PANEL_W / PANEL_H;
    const panels: { g: THREE.Group; img: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    const labelCanvases: HTMLCanvasElement[] = [];
    const labelTextures: THREE.CanvasTexture[] = [];

    items.forEach((item) => {
      const pg = new THREE.Group();

      const mat = new THREE.MeshBasicMaterial({ map: failTex, toneMapped: false });
      disposables.push(mat);
      const img = new THREE.Mesh(geo, mat);
      pg.add(img);

      loader.load(
        item.image,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          const image = tex.image as { width: number; height: number };
          const ia = image.width / image.height;
          if (ia > panelAspect) {
            tex.repeat.set(panelAspect / ia, 1);
            tex.offset.set((1 - panelAspect / ia) / 2, 0);
          } else {
            tex.repeat.set(1, ia / panelAspect);
            tex.offset.set(0, (1 - ia / panelAspect) / 2);
          }
          mat.map = tex;
          mat.needsUpdate = true;
          disposables.push(tex);
        },
        undefined,
        () => {
          /* keep the crest fallback */
        },
      );

      const lc = document.createElement("canvas");
      lc.width = 600;
      lc.height = 900;
      drawLabel(lc, item.title, item.captionLines);
      const lt = new THREE.CanvasTexture(lc);
      lt.colorSpace = THREE.SRGBColorSpace;
      lt.anisotropy = 4;
      labelCanvases.push(lc);
      labelTextures.push(lt);
      disposables.push(lt);
      const lm = new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, toneMapped: false });
      disposables.push(lm);
      const label = new THREE.Mesh(geo, lm);
      label.position.z = 0.01;
      pg.add(label);

      pg.add(new THREE.LineLoop(outlineGeo, outlineMat));
      group.add(pg);
      panels.push({ g: pg, img, mat });
    });

    // Redraw labels once the web fonts are ready so the type matches the page.
    let disposed = false;
    Promise.all([
      document.fonts.load('600 40px "Cormorant Garamond"'),
      document.fonts.load('500 20px "Inter"'),
    ])
      .then(() => {
        if (disposed) return;
        labelCanvases.forEach((c, i) => {
          drawLabel(c, items[i].title, items[i].captionLines);
          labelTextures[i].needsUpdate = true;
        });
      })
      .catch(() => {});

    /* ---------- sizing ---------- */
    let width = 1;
    let height = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      width = Math.max(1, r.width);
      height = Math.max(1, r.height);
      renderer.setSize(width, height, false);
      const aspect = width / height;
      const narrow = aspect < 0.78;
      camera.aspect = aspect;
      camera.fov = narrow ? 46 : 38;
      const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const needW = narrow ? 4.2 : 6.4;
      const d = Math.max(9, needW / 2 / (tanH * aspect));
      camera.position.set(0, 0.1, d);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      group.position.y = narrow ? -0.55 : -0.5;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    /* ---------- interaction state ---------- */
    let rot = -half;
    let dragRot = 0;
    let dragVel = 0;
    let dragging = false;
    let moved = 0;
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let axisLocked: "x" | "y" | null = null;
    let hover = -1;
    const ptr = { x: 0, y: 0, cx: 0, cy: 0, inside: false, mouse: false };
    let cursorScale = 0;
    const cursorPos = { x: 0, y: 0 };
    let shownActive = 0;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const imgMeshes = panels.map((p) => p.img);

    const hit = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const h = raycaster.intersectObjects(imgMeshes, false)[0];
      return h ? imgMeshes.indexOf(h.object as THREE.Mesh) : -1;
    };

    const clampDrag = (scrollRot: number) => {
      const lo = -half - STEP * 0.4;
      const hi = half + STEP * 0.4;
      dragRot = Math.min(hi - scrollRot, Math.max(lo - scrollRot, dragRot));
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pointerId = e.pointerId;
      dragging = true;
      moved = 0;
      axisLocked = null;
      startX = lastX = e.clientX;
      startY = e.clientY;
      dragVel = 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      ptr.cx = e.clientX - r.left;
      ptr.cy = e.clientY - r.top;
      ptr.inside = true;
      ptr.mouse = e.pointerType === "mouse";

      if (!dragging || e.pointerId !== pointerId) {
        if (ptr.mouse) hover = hit(e.clientX, e.clientY);
        return;
      }
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved = Math.max(moved, Math.abs(e.clientX - startX), Math.abs(e.clientY - startY));
      if (!axisLocked && moved > 6) {
        axisLocked = Math.abs(e.clientX - startX) >= Math.abs(e.clientY - startY) ? "x" : "y";
        if (axisLocked === "x") {
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
        }
      }
      if (axisLocked === "x") {
        const per = (STEP / (width * 0.2)) * 1; // dragging 20% of the width moves one panel
        const delta = -dx * per;
        dragRot += delta;
        dragVel = delta;
      }
      if (ptr.mouse) hover = hit(e.clientX, e.clientY);
    };
    const endDrag = (e: PointerEvent, cancelled = false) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      if (!cancelled && moved < 7) {
        const i = hit(e.clientX, e.clientY);
        if (i >= 0) onSelectRef.current(items[i]);
      }
    };
    const onUp = (e: PointerEvent) => endDrag(e);
    const onCancel = (e: PointerEvent) => endDrag(e, true);
    const onLeave = () => {
      ptr.inside = false;
      hover = -1;
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    canvas.addEventListener("pointerleave", onLeave);

    nudgeRef.current = (dir) => {
      const scrollRot = THREE.MathUtils.lerp(-half, half, progress.get());
      const current = (rot + half) / STEP;
      const targetIdx = Math.min(N - 1, Math.max(0, Math.round(current) + dir));
      dragRot = targetIdx * STEP - half - scrollRot;
      dragVel = 0;
    };

    /* ---------- render loop ---------- */
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap);

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      const scrollRot = THREE.MathUtils.lerp(-half, half, progress.get());
      if (!dragging) {
        dragRot += dragVel;
        dragVel *= 0.92;
        if (Math.abs(dragVel) < 0.0002) dragVel = 0;
      }
      clampDrag(scrollRot);
      const target = scrollRot + dragRot;
      rot = reduce ? target : rot + (target - rot) * (1 - Math.exp(-dt * 7));

      // gentle pointer parallax
      const px = reduce || !ptr.inside || !ptr.mouse ? 0 : ptr.x;
      const py = reduce || !ptr.inside || !ptr.mouse ? 0 : ptr.y;
      group.rotation.y += (px * 0.05 - group.rotation.y) * 0.06;
      group.rotation.x += (py * 0.025 - group.rotation.x) * 0.06;

      let nearest = 0;
      let nearestAbs = Infinity;
      panels.forEach((p, i) => {
        const theta = (i - (N - 1) / 2) * STEP - rot;
        const abs = Math.abs(theta);
        if (abs < nearestAbs) {
          nearestAbs = abs;
          nearest = i;
        }
        p.g.position.set(RADIUS * Math.sin(theta), reduce ? 0 : Math.sin(t * 0.7 + i * 1.3) * 0.04, RADIUS * (1 - Math.cos(theta)));
        p.g.rotation.y = -theta;
        const focus = Math.max(0, 1 - abs / STEP);
        const lift = i === hover ? 0.04 : 0;
        p.g.scale.setScalar(1 + focus * 0.1 + lift);
        const b = 1 - 0.48 * Math.min(1, abs / (STEP * 2.6));
        p.mat.color.setScalar(i === hover ? Math.min(1, b + 0.08) : b);
      });

      if (nearest !== shownActive) {
        shownActive = nearest;
        setActive(nearest);
      }

      // DM cursor button
      const showCursor = ptr.mouse && ptr.inside && hover >= 0 && !dragging;
      cursorScale += ((showCursor ? 1 : 0) - cursorScale) * 0.18;
      cursorPos.x += (ptr.cx - cursorPos.x) * 0.22;
      cursorPos.y += (ptr.cy - cursorPos.y) * 0.22;
      cursorEl.style.transform = `translate3d(${cursorPos.x - 40}px, ${cursorPos.y - 40}px, 0) scale(${cursorScale.toFixed(3)})`;
      cursorEl.style.opacity = cursorScale > 0.02 ? "1" : "0";
      canvas.style.cursor = showCursor ? "none" : dragging && axisLocked === "x" ? "grabbing" : "grab";

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [items, progress, webgl]);

  /* ---------- no-WebGL fallback: a calm, swipeable row ---------- */
  if (!webgl) {
    return (
      <div className={className}>
        <ul className="hide-scrollbar flex h-full snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-6 pt-40" data-lenis-prevent>
          {items.map((item) => (
            <li key={item.id} className="w-[68vw] max-w-[300px] shrink-0 snap-center">
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="block">
                <SafeImage src={item.image} alt={item.title} className="aspect-[2/3] rounded-t-[999px] border border-gold/60" />
                <p className="mt-3 font-serif text-2xl text-ink">{item.title}</p>
                <p className="text-sm text-ink/65">
                  {item.captionLines[0]} {item.captionLines[1]}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ touchAction: "pan-y" }} aria-hidden />

      {/* The round black DM button that follows the pointer over a panel */}
      <div
        ref={cursorRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-10 grid h-20 w-20 place-items-center rounded-full bg-ink font-serif text-2xl tracking-wider text-gold opacity-0 shadow-[0_0_0_1px_#b8924a,0_14px_40px_-8px_rgba(0,0,0,.55)]"
        style={{ transform: "scale(0)" }}
      >
        {cursorLabel}
      </div>

      {/* Keyboard and screen reader access */}
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item.id}>
            <a href={item.href} target="_blank" rel="noopener noreferrer">
              {item.title}. {item.captionLines.join(" ")}
            </a>
          </li>
        ))}
      </ul>

      <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-5 sm:bottom-8">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous design"
          className="grid h-11 w-11 place-items-center rounded-full border border-ink/25 bg-ivory/70 text-ink backdrop-blur transition hover:border-gold hover:text-gold-deep"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="min-w-[4.5rem] text-center font-serif text-lg tabular-nums text-ink/70" aria-live="polite">
          {String(active + 1).padStart(2, "0")} <span className="text-gold">/</span> {String(items.length).padStart(2, "0")}
        </p>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next design"
          className="grid h-11 w-11 place-items-center rounded-full border border-ink/25 bg-ivory/70 text-ink backdrop-blur transition hover:border-gold hover:text-gold-deep"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
