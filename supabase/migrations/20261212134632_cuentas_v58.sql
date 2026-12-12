-- Belanco v58: base de datos de las cuentas (perfil, viajes, archivos), seguridad por filas y depósito privado de adjuntos.
-- Se prueba con supabase/tests/rls.sql (dos usuarios simulados; todo se deshace).
-- Solo crea cosas (no borra ni reemplaza nada): se aplica una vez, en una base vacía. Un cambio futuro va en otra migración.
-- Reglas de fondo:
--   * Cada tabla guarda user_id y SOLO se puede leer o escribir la propia fila (seguridad por filas, «RLS»).
--   * La app escribe los viajes con save_trip(): guarda solo si la revisión base coincide, un reintento de la misma
--     operación no duplica nada y, si hay otra versión más nueva, devuelve esa para que la app conserve las dos.
--     (La función corre con los permisos de quien la llama: cada cuenta puede tocar solo sus propias filas, y nada más.)
--   * Nadie borra viajes ni perfiles directamente: un viaje borrado queda como lápida vacía (se borra también en los
--     otros dispositivos) y el perfil se va con la cuenta.
--   * Todas las funciones fijan search_path vacío; las de disparador no se pueden llamar desde la API.

-- ============================================================ perfiles
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null default '' check (char_length(name) <= 80),
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 262144),
  rev        integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Perfil de cada cuenta: nombre y datos personales, preferencias y configuración (data). Una fila por usuario.';

-- ============================================================ viajes (un documento JSON por viaje)
create table if not exists public.trips (
  id         text not null check (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  user_id    uuid not null references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1048576),
  rev        integer not null default 1 check (rev >= 1),
  deleted    boolean not null default false,
  last_op    text check (last_op is null or last_op ~ '^[A-Za-z0-9_-]{1,64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
comment on table public.trips is 'Un viaje completo por fila (itinerarios, entradas, presupuesto, notas). id lo genera el dispositivo y es único por usuario. deleted = lápida.';

-- ============================================================ archivos adjuntos (los datos; el archivo vive en Storage)
create table if not exists public.trip_files (
  id         text not null check (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  user_id    uuid not null references auth.users (id) on delete cascade,
  trip_id    text not null,
  path       text not null,
  name       text not null check (char_length(name) between 1 and 200),
  mime       text not null check (mime in ('application/pdf', 'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'image/avif')),
  size       bigint not null check (size between 0 and 15728640),
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, trip_id) references public.trips (user_id, id) on delete cascade,
  check (path = user_id::text || '/' || trip_id || '/' || id)
);
create index if not exists trip_files_trip_idx on public.trip_files (user_id, trip_id);
comment on table public.trip_files is 'Datos de cada adjunto de una entrada. El archivo está en el depósito privado «attachments», en la ruta {user_id}/{trip_id}/{id}.';

-- ============================================================ disparadores (la hora la pone el servidor, no el teléfono)
create or replace function public.profiles_guard() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    new.rev := old.rev + 1;
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function public.trips_guard() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- hasta 1000 filas por cuenta (viajes y lápidas): evita llenar la base a propósito
    if (select count(*) from public.trips t where t.user_id = new.user_id) >= 1000 then
      raise exception 'too_many_trips' using errcode = '53400';
    end if;
    new.created_at := now();
  else
    new.id := old.id;
    new.user_id := old.user_id;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function public.trip_files_guard() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  used bigint;
begin
  -- hasta 100 MB de adjuntos por cuenta
  select coalesce(sum(f.size), 0) into used from public.trip_files f where f.user_id = new.user_id;
  if used + new.size > 104857600 then
    raise exception 'storage_quota_exceeded' using errcode = '53400';
  end if;
  return new;
end $$;

create trigger profiles_guard before insert or update on public.profiles for each row execute function public.profiles_guard();
create trigger trips_guard before insert or update on public.trips for each row execute function public.trips_guard();
create trigger trip_files_guard before insert on public.trip_files for each row execute function public.trip_files_guard();

-- ============================================================ alta de una cuenta: el perfil se crea solo, con el nombre del registro
create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, name)
  values (new.id, left(btrim(regexp_replace(coalesce(new.raw_user_meta_data ->> 'name', ''), '[\x01-\x1f\x7f]', '', 'g')), 80))
  on conflict (user_id) do nothing;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ============================================================ save_trip: cómo la app escribe un viaje
-- Devuelve un JSON {status, rev, data, deleted, updated_at, removed_files}:
--   ok         se guardó (rev subió en 1; un viaje nuevo empieza en 1)
--   duplicate  esa operación (p_op_id) ya se había aplicado: se devuelve lo guardado, no se duplica nada
--   conflict   el servidor tiene otra versión (rev distinta de p_base_rev): se devuelve esa y no se pisa nada
-- Un viaje borrado (p_deleted) queda como lápida sin datos y se avisan (removed_files) las rutas de sus adjuntos.
create or replace function public.save_trip(p_id text, p_data jsonb, p_base_rev integer, p_op_id text, p_deleted boolean default false)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_del boolean := coalesce(p_deleted, false);
  v_data jsonb;
  v_removed jsonb := '[]'::jsonb;
  cur public.trips%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{1,64}$' then
    raise exception 'invalid_trip_id' using errcode = '22023';
  end if;
  if p_op_id is null or p_op_id !~ '^[A-Za-z0-9_-]{1,64}$' then
    raise exception 'invalid_op_id' using errcode = '22023';
  end if;
  if p_base_rev is null or p_base_rev < 0 then
    raise exception 'invalid_base_rev' using errcode = '22023';
  end if;
  v_data := case when v_del then '{}'::jsonb else coalesce(p_data, '{}'::jsonb) end;
  if jsonb_typeof(v_data) <> 'object' then
    raise exception 'invalid_data' using errcode = '22023';
  end if;
  if octet_length(v_data::text) > 1048576 then
    raise exception 'trip_too_large' using errcode = '54000';
  end if;

  select * into cur from public.trips t where t.user_id = v_uid and t.id = p_id for update;
  if not found then
    begin
      insert into public.trips (id, user_id, data, rev, deleted, last_op)
      values (p_id, v_uid, v_data, 1, v_del, p_op_id)
      returning * into cur;
      return jsonb_build_object('status', 'ok', 'rev', cur.rev, 'data', cur.data, 'deleted', cur.deleted, 'updated_at', cur.updated_at, 'removed_files', v_removed);
    exception when unique_violation then
      -- otro pedido creó el mismo viaje justo ahora: se lo vuelve a leer y se decide con lo que hay
      select * into cur from public.trips t where t.user_id = v_uid and t.id = p_id for update;
      if not found then
        raise;
      end if;
    end;
  end if;

  if cur.last_op = p_op_id then
    return jsonb_build_object('status', 'duplicate', 'rev', cur.rev, 'data', cur.data, 'deleted', cur.deleted, 'updated_at', cur.updated_at, 'removed_files', v_removed);
  end if;
  if cur.rev <> p_base_rev then
    return jsonb_build_object('status', 'conflict', 'rev', cur.rev, 'data', cur.data, 'deleted', cur.deleted, 'updated_at', cur.updated_at, 'removed_files', v_removed);
  end if;

  update public.trips t
     set data = v_data, deleted = v_del, rev = t.rev + 1, last_op = p_op_id
   where t.user_id = v_uid and t.id = p_id
  returning * into cur;
  if v_del then
    with d as (delete from public.trip_files f where f.user_id = v_uid and f.trip_id = p_id returning f.path)
    select coalesce(jsonb_agg(d.path), '[]'::jsonb) into v_removed from d;
  end if;
  return jsonb_build_object('status', 'ok', 'rev', cur.rev, 'data', cur.data, 'deleted', cur.deleted, 'updated_at', cur.updated_at, 'removed_files', v_removed);
end $$;

-- ============================================================ permisos y seguridad por filas
alter table public.profiles   enable row level security;
alter table public.trips      enable row level security;
alter table public.trip_files enable row level security;

revoke all on table public.profiles, public.trips, public.trip_files from public, anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant update (name, data) on public.profiles to authenticated;
grant select, insert on public.trips to authenticated;
grant update (data, rev, deleted, last_op) on public.trips to authenticated;
grant select, insert, delete on public.trip_files to authenticated;

revoke all on function public.save_trip(text, jsonb, integer, text, boolean) from public, anon;
grant execute on function public.save_trip(text, jsonb, integer, text, boolean) to authenticated;
revoke all on function public.profiles_guard(), public.trips_guard(), public.trip_files_guard() from public, anon, authenticated;

create policy profiles_select_own on public.profiles for select to authenticated using (user_id = (select auth.uid()));
create policy profiles_insert_own on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy trips_select_own on public.trips for select to authenticated using (user_id = (select auth.uid()));
create policy trips_insert_own on public.trips for insert to authenticated with check (user_id = (select auth.uid()));
create policy trips_update_own on public.trips for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy trip_files_select_own on public.trip_files for select to authenticated using (user_id = (select auth.uid()));
create policy trip_files_insert_own on public.trip_files for insert to authenticated with check (user_id = (select auth.uid()));
create policy trip_files_delete_own on public.trip_files for delete to authenticated using (user_id = (select auth.uid()));

-- ============================================================ Storage: depósito privado de adjuntos (15 MB por archivo, solo PDF y fotos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attachments', 'attachments', false, 15728640, array['application/pdf', 'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'image/avif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy attachments_select_own on storage.objects for select to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy attachments_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy attachments_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
