"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";

/**
 * Galería de la página de producto (como la de Mattelsa):
 * - Computador: todas las fotos en una cuadrícula de 2 columnas, una debajo de otra.
 * - Celular: carrusel que se desliza con el dedo, con puntos abajo.
 * - Al hacer clic en una foto se abre un visor a pantalla completa con todas las fotos.
 */
export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [viewer, setViewer] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const close = useCallback(() => setViewer(null), []);

  if (images.length === 0) return <div className="aspect-[4/5] bg-tile" />;

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <>
      {/* Celular */}
      <div className="relative md:hidden">
        <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setViewer(i)}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-tile"
              aria-label={`Ampliar imagen ${i + 1}`}
            >
              <Image
                src={src}
                alt={i === 0 ? name : ""}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-contain p-5 mix-blend-multiply"
              />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((src, i) => (
              <span key={src} className={`h-1.5 rounded-full transition-all ${i === index ? "w-4 bg-neutral-900" : "w-1.5 bg-neutral-900/30"}`} />
            ))}
          </div>
        )}
      </div>

      {/* Computador */}
      <div className="hidden grid-cols-2 gap-0.5 md:grid">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setViewer(i)}
            className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-tile"
            aria-label={`Ampliar imagen ${i + 1}`}
          >
            <Image
              src={src}
              alt={i === 0 ? name : ""}
              fill
              priority={i < 2}
              sizes="(max-width: 1280px) 31vw, 400px"
              className="object-contain p-8 mix-blend-multiply transition duration-500 group-hover:scale-[1.04]"
            />
            <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-paper/90 text-ink opacity-0 transition group-hover:opacity-100">
              <ZoomIcon />
            </span>
          </button>
        ))}
      </div>

      {viewer != null && <Viewer images={images} name={name} start={viewer} onClose={close} />}
    </>
  );
}

/** Visor a pantalla completa: las fotos en grande, una debajo de otra, empezando por la que se tocó. */
function Viewer({ images, name, start, onClose }: { images: string[]; name: string; start: number; onClose: () => void }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    refs.current[start]?.scrollIntoView({ block: "start" });
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [start, onClose]);

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-white" role="dialog" aria-modal="true" aria-label={`Fotos de ${name}`}>
      <button
        type="button"
        onClick={onClose}
        className="fixed right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white shadow-lg md:right-8 md:top-8"
        aria-label="Cerrar"
      >
        <CloseIcon className="h-5 w-5" />
      </button>
      <div className="mx-auto flex max-w-4xl flex-col gap-0.5">
        {images.map((src, i) => (
          <div key={src} ref={(el) => { refs.current[i] = el; }} className="relative aspect-square w-full bg-[#f4f4f4]">
            <Image src={src} alt={i === 0 ? name : ""} fill sizes="(max-width: 896px) 100vw, 896px" className="object-contain mix-blend-multiply" />
          </div>
        ))}
      </div>
    </div>
  );
}

const ZoomIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4" aria-hidden>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4M11 8v6M8 11h6" />
  </svg>
);
