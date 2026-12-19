-- FincaSmart: tablas de la app
-- Como usarlo: Supabase > SQL Editor > New query > pegar todo > Run
-- Es seguro ejecutarlo mas de una vez.

-- 1. ANIMALES ---------------------------------------------------------------
create table if not exists public.animales (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre     text not null,
  especie    text not null default 'bovino'
             check (especie in ('bovino', 'porcino', 'equino', 'ave', 'otro')),
  created_at timestamptz not null default now()
);

-- 2. ACTIVIDADES (vacunas, revisiones, otras tareas) ------------------------
create table if not exists public.actividades (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo     text not null,
  fecha      date not null,
  tipo       text not null default 'otro'
             check (tipo in ('vacuna', 'revision', 'otro')),
  completada boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. MOVIMIENTOS (gastos y ventas; alimentan los indicadores del mes) -------
create table if not exists public.movimientos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo        text not null check (tipo in ('gasto', 'venta')),
  descripcion text,
  monto       numeric(12, 2) not null check (monto >= 0),
  fecha       date not null default current_date,
  created_at  timestamptz not null default now()
);

-- Indices para las consultas del Home
create index if not exists actividades_user_fecha_idx on public.actividades (user_id, fecha);
create index if not exists movimientos_user_fecha_idx on public.movimientos (user_id, fecha);
create index if not exists animales_user_idx          on public.animales (user_id);

-- 4. SEGURIDAD (Row Level Security) -----------------------------------------
-- Cada usuario solo puede ver y modificar SUS propios registros.
-- Sin esto, cualquiera con la anon key podria leer todos los datos.
alter table public.animales    enable row level security;
alter table public.actividades enable row level security;
alter table public.movimientos enable row level security;

drop policy if exists "animales: solo el dueño"    on public.animales;
drop policy if exists "actividades: solo el dueño" on public.actividades;
drop policy if exists "movimientos: solo el dueño" on public.movimientos;

create policy "animales: solo el dueño" on public.animales
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "actividades: solo el dueño" on public.actividades
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "movimientos: solo el dueño" on public.movimientos
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

  grant usage on schema public to authenticated;

grant select, insert, update, delete
  on public.animales, public.actividades, public.movimientos
  to authenticated;
