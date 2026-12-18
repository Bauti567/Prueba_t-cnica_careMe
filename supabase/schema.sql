-- CareMe · Gestión de solicitudes de mantenimiento
-- Ejecutar en el SQL Editor de Supabase.

create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'rol_usuario') then
    create type rol_usuario as enum ('residente', 'administrador');
  end if;
  if not exists (select 1 from pg_type where typname = 'tipo_servicio') then
    create type tipo_servicio as enum ('plomeria', 'electricidad', 'cerrajeria', 'otro');
  end if;
  if not exists (select 1 from pg_type where typname = 'estado_solicitud') then
    create type estado_solicitud as enum ('pendiente', 'en_proceso', 'finalizada');
  end if;
end $$;

create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol rol_usuario not null,
  nombre text not null,
  apartamento text,
  created_at timestamptz not null default now(),
  constraint perfiles_residente_apartamento check (
    (rol = 'administrador') or (apartamento is not null and length(trim(apartamento)) > 0)
  )
);

create table if not exists public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  residente_id uuid not null references public.perfiles (id),
  apartamento text not null,
  tipo_servicio tipo_servicio not null,
  descripcion text not null check (char_length(trim(descripcion)) >= 8),
  estado estado_solicitud not null default 'pendiente',
  fecha_creacion timestamptz not null default now(),
  fecha_actualizacion timestamptz not null default now()
);

create index if not exists solicitudes_residente_id_idx on public.solicitudes (residente_id);
create index if not exists solicitudes_estado_idx on public.solicitudes (estado);

create or replace function public.set_fecha_actualizacion()
returns trigger
language plpgsql
as $$
begin
  new.fecha_actualizacion = now();
  return new;
end;
$$;

drop trigger if exists solicitudes_set_fecha_actualizacion on public.solicitudes;
create trigger solicitudes_set_fecha_actualizacion
before update on public.solicitudes
for each row
execute function public.set_fecha_actualizacion();

create or replace function public.current_rol()
returns rol_usuario
language sql
stable
as $$
  select rol from public.perfiles where id = auth.uid();
$$;

alter table public.perfiles enable row level security;
alter table public.solicitudes enable row level security;

create or replace function public.protect_perfil_campos()
returns trigger
language plpgsql
as $$
begin
  if new.rol is distinct from old.rol or new.apartamento is distinct from old.apartamento then
    raise exception 'No se puede cambiar el rol ni el apartamento desde el perfil';
  end if;
  return new;
end;
$$;

drop trigger if exists perfiles_protect_campos on public.perfiles;
create trigger perfiles_protect_campos
before update on public.perfiles
for each row
execute function public.protect_perfil_campos();

drop policy if exists perfiles_select_own on public.perfiles;
create policy perfiles_select_own
on public.perfiles
for select
to authenticated
using (id = auth.uid() or public.current_rol() = 'administrador');

drop policy if exists perfiles_update_own on public.perfiles;
create policy perfiles_update_own
on public.perfiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists solicitudes_select on public.solicitudes;
create policy solicitudes_select
on public.solicitudes
for select
to authenticated
using (
  public.current_rol() = 'administrador'
  or residente_id = auth.uid()
);

drop policy if exists solicitudes_insert_residente on public.solicitudes;
create policy solicitudes_insert_residente
on public.solicitudes
for insert
to authenticated
with check (
  public.current_rol() = 'residente'
  and residente_id = auth.uid()
  and estado = 'pendiente'
);

drop policy if exists solicitudes_update_admin on public.solicitudes;
create policy solicitudes_update_admin
on public.solicitudes
for update
to authenticated
using (public.current_rol() = 'administrador')
with check (public.current_rol() = 'administrador');

-- Los residentes no tienen política de UPDATE: no pueden cambiar el estado.
