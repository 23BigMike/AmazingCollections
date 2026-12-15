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

-- Crea el perfil automáticamente cuando alguien se registra (siempre como cliente).
-- El superadministrador se asigna a mano una sola vez (ver README), así su correo no queda escrito en el proyecto.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role, full_name)
  values (
    new.id,
    new.email,
    'customer',
    -- Con correo llega "full_name"; con Google llega "full_name" o "name".
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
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

-- ---------- Verificación en dos pasos del superadministrador y límites de uso ----------
-- Solo el servidor (clave secreta) puede usar estas tablas y funciones.
create table if not exists public.admin_codes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid not null,
  code_hash text not null,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  verified_at timestamptz
);
create index if not exists admin_codes_session_idx on public.admin_codes (session_id, id desc);

create table if not exists public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_key_idx on public.rate_limits (key, created_at);
create index if not exists rate_limits_created_idx on public.rate_limits (created_at);

alter table public.admin_codes enable row level security;
alter table public.rate_limits enable row level security;
revoke all on public.admin_codes, public.rate_limits from anon, authenticated;
grant all on public.admin_codes, public.rate_limits to service_role;

-- Cuenta un intento. Devuelve false si ya se llegó al máximo en ese tiempo.
create or replace function public.hit_rate_limit(p_key text, p_max integer, p_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  delete from public.rate_limits where created_at < now() - interval '1 day';
  if (select count(*) from public.rate_limits
      where key = p_key and created_at > now() - make_interval(secs => p_seconds)) >= p_max then
    return false;
  end if;
  insert into public.rate_limits (key) values (p_key);
  return true;
end;
$$;

-- Revisa el último código enviado a la sesión: vence a los 10 minutos y admite 5 intentos.
create or replace function public.check_admin_code(p_user uuid, p_session uuid, p_hash text)
returns text language plpgsql security definer set search_path = public as $$
declare c public.admin_codes;
begin
  select * into c from public.admin_codes
    where user_id = p_user and session_id = p_session order by id desc limit 1 for update;
  if c.id is null or c.verified_at is not null or c.attempts >= 5 or c.created_at < now() - interval '10 minutes' then
    return 'vencido';
  end if;
  if c.code_hash = p_hash then
    update public.admin_codes set verified_at = now() where id = c.id;
    return 'ok';
  end if;
  update public.admin_codes set attempts = attempts + 1 where id = c.id;
  return 'malo';
end;
$$;

-- true si esa sesión ya escribió el código (dura 30 días).
create or replace function public.admin_session_ok(p_user uuid, p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_codes
    where user_id = p_user and session_id = p_session and verified_at > now() - interval '30 days');
$$;

revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.check_admin_code(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.admin_session_ok(uuid, uuid) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
grant execute on function public.check_admin_code(uuid, uuid, text) to service_role;
grant execute on function public.admin_session_ok(uuid, uuid) to service_role;

-- Exige también el código que llega al correo: con solo la contraseña o Google no se ve ni se cambia nada.
create or replace function public.is_superadmin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.admin_session_ok(auth.uid(), (auth.jwt() ->> 'session_id')::uuid)
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'superadmin');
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
  payment_method text not null check (payment_method in ('nequi', 'bancolombia', 'breb')),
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

-- Superadministrador: se asigna a mano una sola vez en SQL Editor (no se guarda aquí):
--   update public.profiles set role = 'superadmin' where lower(email) = lower('TU-CORREO');

-- ---------- Permisos de acceso (los proyectos nuevos de Supabase no los dan por defecto) ----------
-- Las reglas RLS de arriba siguen limitando qué filas puede ver o cambiar cada quien.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
-- Del perfil solo se pueden editar los datos de envío; el correo y el rol no.
revoke update on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, document_id, phone, department, city, address) on public.profiles to authenticated;
grant select, update on public.orders to authenticated;
grant all on public.products, public.profiles, public.orders to service_role;
grant execute on function public.is_superadmin() to anon, authenticated, service_role;
