"use client";
import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="aspect-square bg-mist" />;

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      <div className="no-scrollbar flex gap-2 overflow-x-auto md:max-h-[640px] md:flex-col md:overflow-y-auto">
        {images.map((src, i) => (
          <button
            key={src}
            onClick={() => setActive(i)}
            className={`relative h-20 w-16 shrink-0 bg-mist transition md:h-24 md:w-20 ${
              i === active ? "outline outline-1 outline-ink" : "opacity-60 hover:opacity-100"
            }`}
            aria-label={`Ver imagen ${i + 1}`}
          >
            <Image src={src} alt="" fill sizes="80px" className="object-contain p-1 mix-blend-multiply" />
          </button>
        ))}
      </div>
      <div className="relative aspect-square flex-1 overflow-hidden bg-mist md:aspect-[4/5]">
        <Image
          key={images[active]}
          src={images[active]}
          alt={name}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 55vw"
          className="object-contain p-6 mix-blend-multiply"
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setActive((active - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-white/90 text-lg"
              aria-label="Imagen anterior"
            >
              ‹
            </button>
            <button
              onClick={() => setActive((active + 1) % images.length)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-white/90 text-lg"
              aria-label="Imagen siguiente"
            >
              ›
            </button>
          </>
        )}
      </div>
    </div>
  );
}
