import { isAvailable } from "@/lib/format";
import type { Product } from "@/lib/types";

// Personajes que se pueden filtrar. Se buscan en el nombre del producto (sin tildes ni mayúsculas).
// Para agregar uno nuevo basta con sumarlo aquí.
export const characters = [
  { id: "spider-man", label: "Spider-Man", terms: ["spider-man", "iron spider"] },
  { id: "iron-man", label: "Iron Man", terms: ["iron man", "tony stark"] },
  { id: "venom", label: "Venom", terms: ["venom"] },
  { id: "batman", label: "Batman", terms: ["batman", "batimovil"] },
  { id: "invincible", label: "Invincible", terms: ["invincible"] },
  { id: "omni-man", label: "Omni-Man", terms: ["omni-man"] },
  { id: "thor", label: "Thor", terms: ["thor"] },
  { id: "doctor-doom", label: "Doctor Doom", terms: ["doctor doom"] },
  { id: "captain-america", label: "Captain America", terms: ["captain america"] },
  { id: "hulk", label: "Hulk", terms: ["hulk"] },
  { id: "wolverine", label: "Wolverine", terms: ["wolverine"] },
  { id: "deadpool", label: "Deadpool", terms: ["deadpool"] },
  { id: "punisher", label: "Punisher", terms: ["punisher"] },
  { id: "iron-monger", label: "Iron Monger", terms: ["iron monger"] },
  { id: "ultron", label: "Ultron", terms: ["ultron"] },
  { id: "vision", label: "Vision", terms: ["vision"] },
  { id: "magneto", label: "Magneto", terms: ["magneto"] },
  { id: "gambit", label: "Gambit", terms: ["gambit"] },
  { id: "the-maker", label: "The Maker", terms: ["the maker"] },
  { id: "jeff", label: "Jeff the Land Shark", terms: ["jeff the land shark"] },
  { id: "raven", label: "Raven", terms: ["raven"] },
  { id: "nemesis-prime", label: "Nemesis Prime", terms: ["nemesis prime"] },
  { id: "bumblebee", label: "Bumblebee", terms: ["bumblebee"] },
  { id: "ironhide", label: "Ironhide", terms: ["ironhide"] },
  { id: "sideswipe", label: "Sideswipe", terms: ["sideswipe"] },
  { id: "master-chief", label: "Master Chief", terms: ["master chief"] },
];

export const availabilityOptions = [
  { id: "disponible", label: "Disponibles para comprar" },
  { id: "proximamente", label: "Próximamente" },
  { id: "oferta", label: "En oferta" },
];

export const priceRanges = [
  { id: "hasta-100", label: "Hasta $100.000", min: 0, max: 100_000 },
  { id: "100-200", label: "$100.000 – $200.000", min: 100_000, max: 200_000 },
  { id: "200-400", label: "$200.000 – $400.000", min: 200_000, max: 400_000 },
  { id: "mas-400", label: "Más de $400.000", min: 400_000, max: Infinity },
];

export const sortOptions = [
  { id: "", label: "Destacados" },
  { id: "nuevos", label: "Más recientes" },
  { id: "precio-asc", label: "Precio: menor a mayor" },
  { id: "precio-desc", label: "Precio: mayor a menor" },
  { id: "nombre", label: "Nombre A–Z" },
];

export type Filters = { personaje?: string; disponibilidad?: string; precio?: string };

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const matchesCharacter = (p: Product, id: string) => {
  const c = characters.find((x) => x.id === id);
  if (!c) return true;
  const name = normalize(p.name);
  return c.terms.some((t) => name.includes(t));
};

const onSale = (p: Product) => p.price != null && p.compare_at_price != null && p.compare_at_price > p.price;

const matchesAvailability = (p: Product, id: string) =>
  id === "disponible" ? isAvailable(p) : id === "proximamente" ? p.price == null : id === "oferta" ? onSale(p) : true;

const matchesPrice = (p: Product, id: string) => {
  const r = priceRanges.find((x) => x.id === id);
  return !r || (p.price != null && p.price >= r.min && p.price < r.max);
};

/** Aplica los filtros. `except` deja fuera un grupo, para contar opciones de ese grupo. */
export function applyFilters(list: Product[], f: Filters, except?: keyof Filters) {
  return list.filter(
    (p) =>
      (except === "personaje" || !f.personaje || matchesCharacter(p, f.personaje)) &&
      (except === "disponibilidad" || !f.disponibilidad || matchesAvailability(p, f.disponibilidad)) &&
      (except === "precio" || !f.precio || matchesPrice(p, f.precio)),
  );
}

/** Opciones de cada grupo con su cantidad de productos (solo las que tienen al menos uno). */
export function filterOptions(list: Product[], f: Filters) {
  const count = <T extends { id: string }>(group: keyof Filters, opts: T[], test: (p: Product, id: string) => boolean) => {
    const base = applyFilters(list, f, group);
    return opts
      .map((o) => ({ ...o, count: base.filter((p) => test(p, o.id)).length }))
      .filter((o) => o.count > 0 || f[group] === o.id);
  };
  return {
    personaje: count("personaje", characters, matchesCharacter).sort((a, b) => b.count - a.count),
    disponibilidad: count("disponibilidad", availabilityOptions, matchesAvailability),
    precio: count("precio", priceRanges, matchesPrice),
  };
}

export const filterLabel = (group: keyof Filters, id: string) =>
  ({ personaje: characters, disponibilidad: availabilityOptions, precio: priceRanges })[group].find((o) => o.id === id)?.label ?? id;
