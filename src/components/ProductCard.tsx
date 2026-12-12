import Image from "next/image";
import Link from "next/link";
import { formatCOP, isAvailable } from "@/lib/format";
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
  const [first, second] = product.images;
  const soldOut = product.stock === 0;
  const onSale = product.price != null && product.compare_at_price != null && product.compare_at_price > product.price;

  return (
    <Link href={`/producto/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-tile">
        {first && (
          <Image
            src={first}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 768px) 50vw, 25vw"
            className={`object-contain p-4 mix-blend-multiply transition duration-500 ${second ? "group-hover:opacity-0" : "group-hover:scale-105"}`}
          />
        )}
        {second && (
          <Image
            src={second}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-contain p-4 opacity-0 mix-blend-multiply transition duration-500 group-hover:opacity-100"
          />
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {soldOut && <span className="bg-ink px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-paper">Agotado</span>}
          {onSale && <span className="bg-sale px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Oferta</span>}
        </div>
        {isAvailable(product) && (
          <span className="absolute inset-x-3 bottom-3 translate-y-2 bg-paper/95 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.18em] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
            Ver producto
          </span>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">{product.line}</p>
        <h3 className="text-[13px] font-medium leading-snug">{product.name}</h3>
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
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
