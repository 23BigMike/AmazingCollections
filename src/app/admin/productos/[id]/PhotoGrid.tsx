"use client";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Fotos del producto que se ordenan arrastrando, al estilo de Marketplace: la foto "se levanta" y
// sigue al puntero, su lugar queda marcado y las demás se deslizan para abrirle espacio.
// Mouse: se arrastra la foto entera. Celular: desde la manija (⠿). Teclado: manija + flechas.

type Drag = { src: string; offX: number; offY: number; w: number; h: number; x0: number; y0: number };
const SLIDE_MS = 200;

export default function PhotoGrid({
  images,
  onChange,
  children,
}: {
  images: string[];
  onChange: (next: string[]) => void;
  children?: React.ReactNode;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const tiles = useRef(new Map<string, HTMLDivElement>());
  const ghost = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [dropping, setDropping] = useState(false);

  // Mientras se arrastra, el cursor es la "mano cerrada" en toda la página.
  useEffect(() => {
    if (!drag) return;
    document.body.style.cursor = "grabbing";
    return () => {
      document.body.style.cursor = "";
    };
  }, [drag]);

  // Animación de deslizamiento (FLIP): cada foto arranca donde se veía y se desliza a su nuevo lugar.
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = null;
    if (!prev) return;
    tiles.current.forEach((el, src) => {
      const from = prev.get(src);
      if (!from) return;
      const to = el.getBoundingClientRect();
      const current = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      const dx = from.left - (to.left - current.m41);
      const dy = from.top - (to.top - current.m42);
      if (!dx && !dy) return;
      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      void el.offsetWidth;
      el.style.transition = `transform ${SLIDE_MS}ms cubic-bezier(.2,.8,.2,1)`;
      el.style.transform = "";
    });
  }, [images]);

  function reorder(src: string, to: number) {
    const from = images.indexOf(src);
    if (from < 0 || to < 0 || to >= images.length || from === to) return;
    before.current = new Map([...tiles.current].map(([k, el]) => [k, el.getBoundingClientRect()]));
    const next = [...images];
    next.splice(from, 1);
    next.splice(to, 0, src);
    onChange(next);
  }

  // A qué lugar apunta el puntero, según la cuadrícula sin animaciones (evita que tiemble).
  function slotAt(x: number, y: number) {
    const box = grid.current!.getBoundingClientRect();
    for (const [src, el] of tiles.current) {
      const left = box.left + el.offsetLeft;
      const top = box.top + el.offsetTop;
      if (x >= left && x <= left + el.offsetWidth && y >= top && y <= top + el.offsetHeight) return images.indexOf(src);
    }
    return -1;
  }

  function placeGhost(x: number, y: number, d: Drag) {
    if (ghost.current) ghost.current.style.transform = `translate(${x - d.offX}px, ${y - d.offY}px) scale(1.06) rotate(-2deg)`;
  }

  function onPointerDown(src: string, e: React.PointerEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (dropping || e.button !== 0 || target.closest("button:not([data-handle])")) return;
    if (e.pointerType !== "mouse" && !target.closest("[data-handle]")) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    setDrag({ src, offX: e.clientX - r.left, offY: e.clientY - r.top, w: r.width, h: r.height, x0: r.left, y0: r.top });
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag || dropping) return;
    placeGhost(e.clientX, e.clientY, drag);
    const to = slotAt(e.clientX, e.clientY);
    if (to >= 0) reorder(drag.src, to);
  }

  // Al soltar, la foto "aterriza" en su lugar antes de desaparecer la copia flotante.
  function endDrag() {
    if (!drag) return;
    const slot = tiles.current.get(drag.src);
    const g = ghost.current;
    if (!slot || !g) return setDrag(null);
    const box = grid.current!.getBoundingClientRect();
    setDropping(true);
    g.style.transition = `transform ${SLIDE_MS}ms cubic-bezier(.2,.8,.2,1), box-shadow ${SLIDE_MS}ms`;
    g.style.transform = `translate(${box.left + slot.offsetLeft}px, ${box.top + slot.offsetTop}px) scale(1) rotate(0deg)`;
    g.style.boxShadow = "none";
    setTimeout(() => {
      setDrag(null);
      setDropping(false);
    }, SLIDE_MS);
  }

  return (
    <>
      <div ref={grid} className="relative grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((src, i) => {
          const lifted = drag?.src === src;
          return (
            <div
              key={src}
              ref={(el) => {
                if (el) tiles.current.set(src, el);
                else tiles.current.delete(src);
              }}
              onPointerDown={(e) => onPointerDown(src, e)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`group relative aspect-square select-none overflow-hidden rounded-md border ${
                lifted ? "border-2 border-dashed border-accent bg-accent/5" : "cursor-grab border-line bg-tile"
              }`}
            >
              <div className={lifted ? "invisible" : undefined}>
                <Image src={src} alt={`Foto ${i + 1}`} fill sizes="160px" draggable={false} className="pointer-events-none object-contain p-2 mix-blend-multiply" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-paper">Principal</span>}
                <button
                  type="button"
                  data-handle
                  aria-label={`Mover foto ${i + 1}. Usa las flechas izquierda y derecha`}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                      e.preventDefault();
                      reorder(src, i + (e.key === "ArrowLeft" ? -1 : 1));
                    }
                  }}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 cursor-grab touch-none items-center justify-center rounded bg-paper/90 text-muted shadow-sm hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <GripIcon />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(images.filter((x) => x !== src))}
                  className="absolute inset-x-0 bottom-0 bg-paper/95 py-1.5 text-xs font-medium text-sale opacity-100 transition md:opacity-0 md:group-hover:opacity-100"
                >
                  Quitar
                </button>
              </div>
            </div>
          );
        })}
        {children}
      </div>

      {drag && (
        <div
          ref={ghost}
          aria-hidden="true"
          style={{ width: drag.w, height: drag.h, transform: `translate(${drag.x0}px, ${drag.y0}px) scale(1.06) rotate(-2deg)` }}
          className="pointer-events-none fixed left-0 top-0 z-50 overflow-hidden rounded-md border border-line bg-tile shadow-2xl ring-2 ring-accent will-change-transform"
        >
          <Image src={drag.src} alt="" fill sizes="160px" className="object-contain p-2 mix-blend-multiply" />
        </div>
      )}
    </>
  );
}

function GripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}
