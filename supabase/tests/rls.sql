-- Prueba de seguridad de las cuentas de Belanco (v58): dos usuarios simulados, A y B.
-- Todo corre dentro de UNA transacción que SIEMPRE se deshace: la última instrucción es una excepción, así que
-- en la base no queda ningún usuario, viaje ni archivo de prueba.
-- Cómo se corre: pegar el archivo completo en «SQL Editor» de Supabase (o con la herramienta execute_sql).
-- Resultado esperado: un error cuyo texto empieza con «RLS_OK» (es la excepción final que deshace todo).
-- Cualquier otro texto (por ejemplo «RLS_FALLA …») es una falla.
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  n bigint;
  r jsonb;
  checks integer := 0;
  mib constant bigint := 1048576;
begin
  -- 0. Dos usuarios, creados como dueño (el disparador de alta tiene que crear sus perfiles)
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ana-prueba@example.invalid', '{"name":"  Ana Prueba "}'::jsonb, now(), now()),
         (b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'beto-prueba@example.invalid', '{"name":"Beto Prueba"}'::jsonb, now(), now());

  if (select count(*) from public.profiles where user_id in (a, b)) <> 2 then raise exception 'RLS_FALLA: el disparador de alta no creó los dos perfiles'; end if; checks := checks + 1;
  if (select name from public.profiles where user_id = a) <> 'Ana Prueba' then raise exception 'RLS_FALLA: el nombre del perfil no se tomó del alta (o no se limpiaron los espacios)'; end if; checks := checks + 1;

  -- Catálogo: seguridad por filas activada y permisos mínimos
  if exists (select 1 from pg_class c where c.oid in ('public.profiles'::regclass, 'public.trips'::regclass, 'public.trip_files'::regclass) and not c.relrowsecurity) then raise exception 'RLS_FALLA: alguna tabla no tiene la seguridad por filas activada'; end if; checks := checks + 1;
  if has_table_privilege('anon', 'public.profiles', 'select') or has_table_privilege('anon', 'public.trips', 'select') or has_table_privilege('anon', 'public.trip_files', 'select') then raise exception 'RLS_FALLA: anon puede leer alguna tabla'; end if; checks := checks + 1;
  if has_table_privilege('authenticated', 'public.trips', 'delete') or has_table_privilege('authenticated', 'public.profiles', 'delete') then raise exception 'RLS_FALLA: un usuario puede borrar filas de perfiles o viajes directamente'; end if; checks := checks + 1;
  if has_function_privilege('anon', 'public.save_trip(text, jsonb, integer, text, boolean)', 'execute') then raise exception 'RLS_FALLA: anon puede ejecutar save_trip'; end if; checks := checks + 1;
  if not has_function_privilege('authenticated', 'public.save_trip(text, jsonb, integer, text, boolean)', 'execute') then raise exception 'RLS_FALLA: un usuario con sesión no puede ejecutar save_trip'; end if; checks := checks + 1;
  if has_function_privilege('authenticated', 'public.handle_new_user()', 'execute') or has_function_privilege('anon', 'public.handle_new_user()', 'execute') then raise exception 'RLS_FALLA: se puede ejecutar el disparador de alta desde la API'; end if; checks := checks + 1;
  if (select public from storage.buckets where id = 'attachments') is distinct from false then raise exception 'RLS_FALLA: el depósito de adjuntos no existe o es público'; end if; checks := checks + 1;
  if (select file_size_limit from storage.buckets where id = 'attachments') <> 15 * mib then raise exception 'RLS_FALLA: el tope por archivo del depósito no es de 15 MB'; end if; checks := checks + 1;

  -- ===== Como A =====
  perform set_config('request.jwt.claims', jsonb_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;

  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'RLS_FALLA: A ve % perfiles (debería ver solo el suyo)', n; end if; checks := checks + 1;
  select count(*) into n from public.profiles where user_id = b;
  if n <> 0 then raise exception 'RLS_FALLA: A ve el perfil de B'; end if; checks := checks + 1;
  update public.profiles set name = 'Hackeado' where user_id = b;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_FALLA: A cambió el perfil de B'; end if; checks := checks + 1;
  update public.profiles set name = 'Ana Pérez' where user_id = a;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'RLS_FALLA: A no pudo cambiar su propio nombre'; end if; checks := checks + 1;
  begin
    insert into public.profiles (user_id, name) values (b, 'intruso');
    raise exception 'RLS_FALLA: A pudo crear un perfil a nombre de B';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  begin
    delete from public.profiles where user_id = a;
    raise exception 'RLS_FALLA: A pudo borrar su perfil directamente';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  begin
    update public.profiles set name = repeat('x', 81) where user_id = a;
    raise exception 'RLS_FALLA: se aceptó un nombre de más de 80 caracteres';
  exception when check_violation then null; end;
  checks := checks + 1;
  begin
    update public.profiles set user_id = b where user_id = a;
    raise exception 'RLS_FALLA: A pudo pasarle su perfil a B';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;

  -- Viajes de A: crear, reintento idempotente, conflicto, actualización
  r := public.save_trip('T1', '{"v":1}'::jsonb, 0, 'op1', false);
  if r->>'status' <> 'ok' or (r->>'rev')::int <> 1 then raise exception 'RLS_FALLA: el primer guardado no dio ok/rev 1: %', r; end if; checks := checks + 1;
  r := public.save_trip('T1', '{"v":1}'::jsonb, 0, 'op1', false);
  if r->>'status' <> 'duplicate' or (r->>'rev')::int <> 1 then raise exception 'RLS_FALLA: repetir la misma operación no dio duplicate/rev 1: %', r; end if; checks := checks + 1;
  select count(*) into n from public.trips;
  if n <> 1 then raise exception 'RLS_FALLA: repetir la operación duplicó el viaje (% filas)', n; end if; checks := checks + 1;
  r := public.save_trip('T1', '{"v":9}'::jsonb, 0, 'op2', false);
  if r->>'status' <> 'conflict' or (r->'data'->>'v')::int <> 1 or (r->>'rev')::int <> 1 then raise exception 'RLS_FALLA: una base vieja no dio conflict con la versión guardada: %', r; end if; checks := checks + 1;
  r := public.save_trip('T1', '{"v":2}'::jsonb, 1, 'op3', false);
  if r->>'status' <> 'ok' or (r->>'rev')::int <> 2 or (r->'data'->>'v')::int <> 2 then raise exception 'RLS_FALLA: la actualización con la base correcta no dio ok/rev 2: %', r; end if; checks := checks + 1;
  r := public.save_trip('T1', '{"v":2}'::jsonb, 1, 'op3', false);
  if r->>'status' <> 'duplicate' or (r->>'rev')::int <> 2 then raise exception 'RLS_FALLA: reintentar la actualización no dio duplicate: %', r; end if; checks := checks + 1;
  begin
    perform public.save_trip('a/b', '{}'::jsonb, 0, 'opx', false);
    raise exception 'RLS_FALLA: se aceptó un id de viaje con barra';
  exception when invalid_parameter_value then null; end;
  checks := checks + 1;
  begin
    perform public.save_trip('T2', '[1]'::jsonb, 0, 'opx', false);
    raise exception 'RLS_FALLA: se aceptó un viaje que no es un objeto';
  exception when invalid_parameter_value then null; end;
  checks := checks + 1;
  begin
    perform public.save_trip('T2', '{}'::jsonb, -1, 'opx', false);
    raise exception 'RLS_FALLA: se aceptó una revisión base negativa';
  exception when invalid_parameter_value then null; end;
  checks := checks + 1;
  begin
    perform public.save_trip('T2', jsonb_build_object('x', repeat('a', 1100000)), 0, 'opx', false);
    raise exception 'RLS_FALLA: se aceptó un viaje de más de 1 MB';
  exception when program_limit_exceeded then null; end;
  checks := checks + 1;
  select count(*) into n from public.trips;
  if n <> 1 then raise exception 'RLS_FALLA: un guardado rechazado dejó filas (% viajes)', n; end if; checks := checks + 1;

  -- Archivos de A (los datos del adjunto; el archivo vive en Storage)
  insert into public.trip_files (id, user_id, trip_id, path, name, mime, size)
  values ('F1', a, 'T1', a::text || '/T1/F1', 'entrada.pdf', 'application/pdf', 1000);
  checks := checks + 1;
  begin
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size) values ('F2', a, 'T1', b::text || '/T1/F2', 'x.pdf', 'application/pdf', 10);
    raise exception 'RLS_FALLA: se aceptó una ruta que apunta a la carpeta de otro usuario';
  exception when check_violation then null; end;
  checks := checks + 1;
  begin
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size) values ('F2', a, 'T1', a::text || '/T1/F2', 'x.html', 'text/html', 10);
    raise exception 'RLS_FALLA: se aceptó un tipo de archivo que no es PDF ni foto';
  exception when check_violation then null; end;
  checks := checks + 1;
  begin
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size) values ('F2', a, 'T1', a::text || '/T1/F2', 'x.pdf', 'application/pdf', 15 * mib + 1);
    raise exception 'RLS_FALLA: se aceptó un archivo de más de 15 MB';
  exception when check_violation then null; end;
  checks := checks + 1;
  begin
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size) values ('F2', a, 'T9', a::text || '/T9/F2', 'x.pdf', 'application/pdf', 10);
    raise exception 'RLS_FALLA: se aceptó un archivo de un viaje que no existe';
  exception when foreign_key_violation then null; end;
  checks := checks + 1;
  begin
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size) values ('F2', b, 'T1', b::text || '/T1/F2', 'x.pdf', 'application/pdf', 10);
    raise exception 'RLS_FALLA: A pudo crear un archivo a nombre de B';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;

  -- ===== Como B: no ve nada de A y no puede tocarlo =====
  reset role;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;

  select count(*) into n from public.trips;
  if n <> 0 then raise exception 'RLS_FALLA: B ve % viajes de A', n; end if; checks := checks + 1;
  select count(*) into n from public.trips where id = 'T1';
  if n <> 0 then raise exception 'RLS_FALLA: B ve el viaje T1 de A'; end if; checks := checks + 1;
  select count(*) into n from public.trip_files;
  if n <> 0 then raise exception 'RLS_FALLA: B ve archivos de A'; end if; checks := checks + 1;
  update public.trips set data = '{"hack":1}'::jsonb where user_id = a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_FALLA: B modificó viajes de A'; end if; checks := checks + 1;
  begin
    insert into public.trips (id, user_id, data) values ('X1', a, '{}'::jsonb);
    raise exception 'RLS_FALLA: B pudo crear un viaje a nombre de A';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  begin
    delete from public.trips where user_id = a;
    raise exception 'RLS_FALLA: B pudo borrar viajes de A';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  delete from public.trip_files where user_id = a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS_FALLA: B borró archivos de A'; end if; checks := checks + 1;
  -- B guarda SU viaje T1 (mismo id que el de A): son dos viajes distintos, sin mezclarse
  r := public.save_trip('T1', '{"b":1}'::jsonb, 0, 'opB1', false);
  if r->>'status' <> 'ok' or (r->>'rev')::int <> 1 or r->'data' ? 'v' then raise exception 'RLS_FALLA: B no pudo crear su propio T1 sin mezclarse con el de A: %', r; end if; checks := checks + 1;

  -- ===== Como dueño: nada se mezcló =====
  reset role;
  if (select data from public.trips where user_id = a and id = 'T1') <> '{"v":2}'::jsonb or (select rev from public.trips where user_id = a and id = 'T1') <> 2 then raise exception 'RLS_FALLA: el viaje de A cambió'; end if; checks := checks + 1;
  if (select data from public.trips where user_id = b and id = 'T1') <> '{"b":1}'::jsonb then raise exception 'RLS_FALLA: el viaje de B no es el que guardó B'; end if; checks := checks + 1;
  if (select count(*) from public.trips where id = 'T1') <> 2 then raise exception 'RLS_FALLA: tendría que haber dos viajes T1 (uno por cuenta)'; end if; checks := checks + 1;

  -- ===== Como A otra vez: tope de espacio, viaje borrado y tope de viajes =====
  perform set_config('request.jwt.claims', jsonb_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  -- 6 archivos de 15 MB entran (94 MB en total con el primero); el séptimo pasa los 100 MB
  for i in 2..7 loop
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size)
    values ('F' || i, a, 'T1', a::text || '/T1/F' || i, 'f' || i || '.pdf', 'application/pdf', 15 * mib);
  end loop;
  checks := checks + 1;
  begin
    insert into public.trip_files (id, user_id, trip_id, path, name, mime, size) values ('F8', a, 'T1', a::text || '/T1/F8', 'f8.pdf', 'application/pdf', 15 * mib);
    raise exception 'RLS_FALLA: se pasó el tope de 100 MB por cuenta';
  exception when configuration_limit_exceeded then null; end;
  checks := checks + 1;
  -- borrar el viaje: queda la lápida sin datos y se van sus archivos (la respuesta dice cuáles, para limpiar Storage)
  r := public.save_trip('T1', '{"v":3}'::jsonb, 2, 'op4', true);
  if r->>'status' <> 'ok' or (r->>'rev')::int <> 3 or (r->>'deleted')::boolean is not true or r->'data' <> '{}'::jsonb then raise exception 'RLS_FALLA: borrar el viaje no dejó la lápida vacía: %', r; end if; checks := checks + 1;
  if jsonb_array_length(r->'removed_files') <> 7 then raise exception 'RLS_FALLA: borrar el viaje no avisó sus 7 archivos: %', r; end if; checks := checks + 1;
  select count(*) into n from public.trip_files;
  if n <> 0 then raise exception 'RLS_FALLA: quedaron % archivos de un viaje borrado', n; end if; checks := checks + 1;
  r := public.save_trip('T1', '{"v":4}'::jsonb, 3, 'op4', true);
  if r->>'status' <> 'duplicate' then raise exception 'RLS_FALLA: reintentar el borrado no dio duplicate: %', r; end if; checks := checks + 1;
  -- tope de viajes: hasta 1000 filas por cuenta (con lápidas)
  reset role;
  insert into public.trips (id, user_id, data) select 'fill' || g, a, '{}'::jsonb from generate_series(1, 998) g;   -- 999 filas de A
  perform set_config('request.jwt.claims', jsonb_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  r := public.save_trip('EDGE1', '{}'::jsonb, 0, 'opE1', false);
  if r->>'status' <> 'ok' then raise exception 'RLS_FALLA: no entró el viaje número 1000: %', r; end if; checks := checks + 1;
  begin
    perform public.save_trip('EDGE2', '{}'::jsonb, 0, 'opE2', false);
    raise exception 'RLS_FALLA: entró el viaje número 1001';
  exception when configuration_limit_exceeded then null; end;
  checks := checks + 1;

  -- ===== Sin sesión (anon): nada =====
  reset role;
  perform set_config('request.jwt.claims', jsonb_build_object('role', 'anon')::text, true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  begin
    perform count(*) from public.profiles;
    raise exception 'RLS_FALLA: anon pudo leer perfiles';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  begin
    perform public.save_trip('T1', '{}'::jsonb, 0, 'opZ', false);
    raise exception 'RLS_FALLA: anon pudo ejecutar save_trip';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;

  -- ===== Con sesión pero sin identidad (token raro): save_trip lo rechaza =====
  reset role;
  perform set_config('request.jwt.claims', jsonb_build_object('role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role authenticated;
  begin
    perform public.save_trip('T1', '{}'::jsonb, 0, 'opZ', false);
    raise exception 'RLS_FALLA: save_trip aceptó un pedido sin usuario';
  exception when invalid_authorization_specification then null; end;
  checks := checks + 1;

  -- ===== Storage: cada cuenta solo en su carpeta =====
  reset role;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', a::text, true);
  set local role authenticated;
  insert into storage.objects (bucket_id, name, owner) values ('attachments', a::text || '/T1/F1', a);
  checks := checks + 1;
  begin
    insert into storage.objects (bucket_id, name, owner) values ('attachments', b::text || '/T1/F1', a);
    raise exception 'RLS_FALLA: A pudo subir un archivo a la carpeta de B';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  begin
    insert into storage.objects (bucket_id, name, owner) values ('attachments', 'suelto.pdf', a);
    raise exception 'RLS_FALLA: A pudo subir un archivo fuera de su carpeta';
  exception when insufficient_privilege then null; end;
  checks := checks + 1;
  reset role;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', b::text, true);
  set local role authenticated;
  select count(*) into n from storage.objects where bucket_id = 'attachments';
  if n <> 0 then raise exception 'RLS_FALLA: B ve % archivos de A en Storage', n; end if; checks := checks + 1;
  insert into storage.objects (bucket_id, name, owner) values ('attachments', b::text || '/T1/F1', b);
  checks := checks + 1;
  select count(*) into n from storage.objects where bucket_id = 'attachments';
  if n <> 1 then raise exception 'RLS_FALLA: B debería ver solo su archivo y ve %', n; end if; checks := checks + 1;
  reset role;
  perform set_config('request.jwt.claims', jsonb_build_object('role', 'anon')::text, true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
  select count(*) into n from storage.objects where bucket_id = 'attachments';
  if n <> 0 then raise exception 'RLS_FALLA: sin sesión se ven % archivos de Storage', n; end if; checks := checks + 1;

  -- ===== Borrar la cuenta de A: se van sus datos y quedan los de B =====
  reset role;
  delete from auth.users where id = a;
  if (select count(*) from public.profiles where user_id = a) <> 0 or (select count(*) from public.trips where user_id = a) <> 0 or (select count(*) from public.trip_files where user_id = a) <> 0 then raise exception 'RLS_FALLA: al borrar la cuenta de A quedaron datos suyos'; end if; checks := checks + 1;
  if (select count(*) from public.profiles where user_id = b) <> 1 or (select count(*) from public.trips where user_id = b) <> 1 then raise exception 'RLS_FALLA: al borrar la cuenta de A se tocaron datos de B'; end if; checks := checks + 1;

  -- Final: la excepción deshace todo (ningún dato de prueba queda en la base)
  raise exception 'RLS_OK: % verificaciones, todo deshecho', checks;
end $$;
