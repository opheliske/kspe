-- Function to write to audit log
create or replace function write_audit_log(
  p_user_id uuid,
  p_action text,
  p_entity_type text,
  p_entity_id uuid default null,
  p_ip text default null,
  p_user_agent text default null
)
returns void
language plpgsql
security definer
as $$
begin
  insert into audit_log (user_id, action, entity_type, entity_id, ip, user_agent)
  values (p_user_id, p_action, p_entity_type, p_entity_id, p_ip, p_user_agent);
end;
$$;

-- Trigger function to audit profile changes
create or replace function audit_patient_access()
returns trigger
language plpgsql
security definer
as $$
begin
  perform write_audit_log(auth.uid(), tg_op, 'patient_profiles', new.user_id);
  return new;
end;
$$;

-- Link patient to kine by cabinet code
create or replace function link_patient_to_kine(p_cabinet_code text)
returns json
language plpgsql
security definer
as $$
declare
  v_kine_id uuid;
  v_patient_status patient_status;
begin
  -- Find kine by cabinet code
  select user_id into v_kine_id from kine_profiles where cabinet_code = p_cabinet_code;
  if v_kine_id is null then
    return json_build_object('success', false, 'error', 'Code cabinet introuvable');
  end if;

  -- Update patient profile
  select status into v_patient_status from patient_profiles where user_id = auth.uid();
  if v_patient_status is null then
    return json_build_object('success', false, 'error', 'Profil patient introuvable');
  end if;

  update patient_profiles
  set kine_id = v_kine_id, status = 'active'
  where user_id = auth.uid();

  return json_build_object('success', true, 'kine_id', v_kine_id);
end;
$$;

-- Get adherence rate for a patient in a program
create or replace function get_adherence_rate(p_patient_id uuid, p_program_id uuid)
returns numeric
language plpgsql
security definer
stable
as $$
declare
  v_total int;
  v_completed int;
begin
  select count(*) into v_total
  from program_exercises pe
  where pe.program_id = p_program_id;

  if v_total = 0 then return 0; end if;

  select count(distinct ec.program_exercise_id) into v_completed
  from exercise_completions ec
  join program_exercises pe on pe.id = ec.program_exercise_id
  where pe.program_id = p_program_id and ec.patient_id = p_patient_id;

  return round((v_completed::numeric / v_total::numeric) * 100, 1);
end;
$$;

-- Check for resource booking conflicts
create or replace function check_resource_availability(
  p_resource_id uuid,
  p_start_at timestamptz,
  p_end_at timestamptz,
  p_exclude_booking_id uuid default null
)
returns boolean
language plpgsql
security definer
stable
as $$
begin
  return not exists (
    select 1 from resource_bookings rb
    where rb.resource_id = p_resource_id
      and (p_exclude_booking_id is null or rb.id != p_exclude_booking_id)
      and tstzrange(rb.start_at, rb.end_at, '[)') && tstzrange(p_start_at, p_end_at, '[)')
  );
end;
$$;

-- Get upcoming appointments for a patient
create or replace function get_patient_upcoming_appointments(p_patient_id uuid)
returns setof appointments
language sql
security definer
stable
as $$
  select * from appointments
  where patient_id = p_patient_id
    and start_at > now()
    and status in ('confirmed', 'requested')
  order by start_at asc
  limit 10;
$$;

-- Cleanup function (run via Edge Function cron)
create or replace function cleanup_orphan_drafts()
returns void
language plpgsql
security definer
as $$
begin
  -- Remove old unlinked patient accounts that never linked (older than 30 days)
  -- Just mark them, don't delete RGPD-sensitive data without explicit request
  update patient_profiles
  set status = 'archived'
  where status = 'unlinked'
    and created_at < now() - interval '30 days';
end;
$$;
