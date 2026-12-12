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

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const soldOut = product.stock === 0;
  const onSale = product.price != null && product.compare_at_price != null && product.compare_at_price > product.price;

  return (
    <Link href={`/producto/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-tile">
        <CardCarousel images={product.images} alt={product.name} priority={priority} />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {soldOut && <span className="bg-ink px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-paper">Agotado</span>}
          {onSale && <span className="bg-sale px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Oferta</span>}
        </div>
      </div>
      <div className="mt-3 space-y-1">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{product.line}</p>
        <h3 className="line-clamp-2 min-h-[2.75em] text-[13px] font-medium leading-snug">{product.name}</h3>
        <Price product={product} className="text-[13px] font-semibold" />
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="py-20 text-center text-sm text-muted">No encontramos productos con esos filtros.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
