import Link from "next/link";
import CardCarousel from "@/components/CardCarousel";
import { formatCOP } from "@/lib/format";
import type { Product } from "@/lib/types";

export function Price({ product, className = "" }: { product: Product; className?: string }) {
  if (product.price == null) return <span className={`text-muted ${className}`}>Precio próximamente</span>;
  return (
    <span className={className}>
      {product.compare_at_price && product.compare_at_price > product.price && (
        <s className="mr-2 text-muted">{formatCOP(product.compare_at_price)}</s>
      )}
      <span className={product.compare_at_price && product.compare_at_price > product.price ? "text-sale" : ""}>
        {formatCOP(product.price)}
      </span>
    </span>
  );
}

/** "shelf": tarjeta de vitrina de borde a borde (portada, como Mattelsa): texto con margen y precio a la derecha del nombre. */
type Variant = "default" | "shelf";

export default function ProductCard({
  product,
  priority = false,
  variant = "default",
  hideInfo = false,
}: {
  product: Product;
  priority?: boolean;
  variant?: Variant;
  /** Solo la foto (vista compacta del catálogo). */
  hideInfo?: boolean;
}) {
  const soldOut = product.stock === 0;
  const onSale = product.price != null && product.compare_at_price != null && product.compare_at_price > product.price;

  return (
    <Link href={`/producto/${product.slug}`} className="group block">
      <div className={`relative overflow-hidden bg-tile ${variant === "shelf" ? "aspect-square" : "aspect-[3/4]"}`}>
        <CardCarousel images={product.images} alt={product.name} priority={priority} pad={variant === "shelf" ? "p-6 md:p-10" : "p-4"} />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {soldOut && <span className="bg-ink px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-paper">Agotado</span>}
          {onSale && <span className="bg-sale px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Oferta</span>}
        </div>
      </div>
      {hideInfo ? null : variant === "shelf" ? (
        <div className="mt-2.5 space-y-1 px-2 md:px-3">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{product.line}</p>
          <div className="flex flex-col gap-1 md:flex-row md:items-start md:justify-between md:gap-4">
            <h3 className="line-clamp-2 text-[13px] font-medium leading-snug md:min-h-[2.75em]">{product.name}</h3>
            <Price product={product} className="shrink-0 text-[13px] font-semibold md:text-right" />
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-1">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{product.line}</p>
          <h3 className="line-clamp-2 min-h-[2.75em] text-[13px] font-medium leading-snug">{product.name}</h3>
          <Price product={product} className="text-[13px] font-semibold" />
        </div>
      )}
    </Link>
  );
}

export function ProductGrid({ products, variant = "default" }: { products: Product[]; variant?: Variant }) {
  if (products.length === 0) {
    return <p className="py-20 text-center text-sm text-muted">No encontramos productos con esos filtros.</p>;
  }
  if (variant === "shelf") {
    // Como la vitrina de Mattelsa: de borde a borde, 2 columnas en celular y 4 en computador, 1 px entre fotos.
    return (
      <div className="grid grid-cols-2 gap-x-px gap-y-8 lg:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} variant="shelf" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
