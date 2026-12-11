import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <Image src="/brand/mascota.webp" alt="" width={220} height={184} className="rounded-full" />
      <h1 className="mt-8 text-2xl font-bold uppercase tracking-[0.18em]">Te perdiste en el multiverso</h1>
      <p className="mt-3 text-sm text-muted">La página que buscas no existe o fue movida.</p>
      <Link href="/tienda" className="btn-dark mt-8">Volver a la tienda</Link>
    </div>
  );
}
