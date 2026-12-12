"use client";
import Image from "next/image";
import { useRef, useState } from "react";

const MAX = 8; // fotos por tarjeta; el resto se ve en la página del producto

/** Carrusel de fotos de una tarjeta: flechas al pasar el mouse, deslizar con el dedo y puntos abajo. */
export default function CardCarousel({ images, alt, priority = false }: { images: string[]; alt: string; priority?: boolean }) {
  const list = images.slice(0, MAX);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function go(e: React.MouseEvent, to: number) {
    e.preventDefault(); // la tarjeta es un enlace: las flechas no deben abrir el producto
    e.stopPropagation();
    const el = track.current;
    if (!el) return;
    const next = (to + list.length) % list.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  if (list.length === 0) return null;

  return (
    <>
      <div ref={track} onScroll={onScroll} className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {list.map((src, i) => (
          <div key={src} className="relative h-full w-full shrink-0 snap-center">
            <Image
              src={src}
              alt={i === 0 ? alt : ""}
              fill
              priority={priority && i === 0}
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-contain p-4 mix-blend-multiply"
            />
          </div>
        ))}
      </div>

      {list.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => go(e, index - 1)}
            aria-label="Foto anterior"
            className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center bg-paper/90 text-ink opacity-0 shadow-sm transition hover:bg-paper group-hover:opacity-100 md:flex"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button
            type="button"
            onClick={(e) => go(e, index + 1)}
            aria-label="Foto siguiente"
            className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center bg-paper/90 text-ink opacity-0 shadow-sm transition hover:bg-paper group-hover:opacity-100 md:flex"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
            {list.map((src, i) => (
              <span key={src} className={`h-1.5 rounded-full transition-all ${i === index ? "w-4 bg-neutral-900" : "w-1.5 bg-neutral-900/30"}`} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
