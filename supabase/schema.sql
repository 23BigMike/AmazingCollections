-- =====================================================================
-- Amazing Collections — esquema de base de datos para Supabase
-- Ejecutar completo en: Supabase > SQL Editor > New query > Run
-- Se puede volver a ejecutar sin perder datos.
-- =====================================================================

-- ---------- Perfiles (clientes y superadministrador) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'customer' check (role in ('customer', 'superadmin')),
  full_name text,
  document_id text,
  phone text,
  department text,
  city text,
  address text,
  created_at timestamptz not null default now()
);

-- Correo del superadministrador. Cambiarlo aquí si algún día cambia.
create or replace function public.superadmin_email()
returns text language sql immutable as $$ select 'miguemontu23@gmail.com'::text $$;

-- Crea el perfil automáticamente cuando alguien se registra.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role, full_name)
  values (
    new.id,
    new.email,
    case when lower(new.email) = public.superadmin_email() then 'superadmin' else 'customer' end,
    new.raw_user_meta_data ->> 'full_name'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nadie puede cambiarse el rol a sí mismo.
create or replace function public.protect_profile_role()
returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and current_user = 'authenticated' then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_role on public.profiles;
create trigger protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

create or replace function public.is_superadmin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'superadmin');
$$;

-- ---------- Productos ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('marvel', 'dc', 'transformers', 'funko')),
  line text,
  description text not null default '',
  price integer check (price is null or price >= 0), -- en pesos colombianos; null = precio por definir
  compare_at_price integer check (compare_at_price is null or compare_at_price >= 0), -- precio anterior (para mostrar descuento)
  stock integer check (stock is null or stock >= 0), -- null = sin control de inventario
  images text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------- Pedidos ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001) unique,
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'pendiente'
    check (status in ('pendiente', 'pagado', 'enviado', 'entregado', 'cancelado')),
  customer_name text not null,
  document_id text not null,
  email text not null,
  phone text not null,
  department text not null,
  city text not null,
  address text not null,
  notes text,
  items jsonb not null, -- [{product_id, slug, name, price, quantity, image}]
  subtotal integer not null,
  shipping integer not null default 0,
  total integer not null,
  payment_method text not null check (payment_method in ('nequi', 'bancolombia')),
  receipt_path text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_created_idx on public.orders (created_at desc);

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- ---------- Seguridad (Row Level Security) ----------
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "perfil propio: ver" on public.profiles;
create policy "perfil propio: ver" on public.profiles
  for select using (id = auth.uid() or public.is_superadmin());

drop policy if exists "perfil propio: editar" on public.profiles;
create policy "perfil propio: editar" on public.profiles
  for update using (id = auth.uid() or public.is_superadmin());

drop policy if exists "productos: ver activos" on public.products;
create policy "productos: ver activos" on public.products
  for select using (active or public.is_superadmin());

drop policy if exists "productos: admin" on public.products;
create policy "productos: admin" on public.products
  for all using (public.is_superadmin()) with check (public.is_superadmin());

-- Los pedidos se crean solo desde el servidor (clave secreta), nunca desde el navegador.
drop policy if exists "pedidos: ver propios" on public.orders;
create policy "pedidos: ver propios" on public.orders
  for select using (user_id = auth.uid() or public.is_superadmin());

drop policy if exists "pedidos: admin actualiza" on public.orders;
create policy "pedidos: admin actualiza" on public.orders
  for update using (public.is_superadmin()) with check (public.is_superadmin());

-- ---------- Almacenamiento de archivos ----------
-- products: fotos de productos (públicas). receipts: comprobantes de pago (privados).
insert into storage.buckets (id, name, public)
values ('products', 'products', true), ('receipts', 'receipts', false)
on conflict (id) do nothing;

drop policy if exists "fotos productos: admin sube" on storage.objects;
create policy "fotos productos: admin sube" on storage.objects
  for insert with check (bucket_id = 'products' and public.is_superadmin());

drop policy if exists "fotos productos: admin borra" on storage.objects;
create policy "fotos productos: admin borra" on storage.objects
  for delete using (bucket_id = 'products' and public.is_superadmin());

drop policy if exists "comprobantes: admin ve" on storage.objects;
create policy "comprobantes: admin ve" on storage.objects
  for select using (bucket_id = 'receipts' and public.is_superadmin());

-- Si el superadministrador ya se había registrado antes de correr este script:
insert into public.profiles (id, email, role)
select id, email, 'superadmin' from auth.users where lower(email) = public.superadmin_email()
on conflict (id) do update set role = 'superadmin';

-- ---------- Permisos de acceso (los proyectos nuevos de Supabase no los dan por defecto) ----------
-- Las reglas RLS de arriba siguen limitando qué filas puede ver o cambiar cada quien.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, update on public.profiles to authenticated;
grant select, update on public.orders to authenticated;
grant all on public.products, public.profiles, public.orders to service_role;
grant execute on function public.is_superadmin() to anon, authenticated, service_role;
