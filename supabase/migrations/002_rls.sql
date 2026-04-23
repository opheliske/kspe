-- Enable RLS on all tables
alter table profiles enable row level security;
alter table kine_profiles enable row level security;
alter table patient_profiles enable row level security;
alter table assessments enable row level security;
alter table sessions enable row level security;
alter table appointments enable row level security;
alter table appointment_requests enable row level security;
alter table exercises enable row level security;
alter table exercise_programs enable row level security;
alter table program_exercises enable row level security;
alter table exercise_completions enable row level security;
alter table resources enable row level security;
alter table resource_bookings enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table daily_logs enable row level security;
alter table audit_log enable row level security;
alter table availability_slots enable row level security;

-- Helper function to get current user role
create or replace function get_my_role()
returns user_role
language sql
security definer
stable
as $$
  select role from profiles where id = auth.uid();
$$;

-- Helper function to check if current user is a kine
create or replace function is_kine()
returns boolean
language sql
security definer
stable
as $$
  select exists(select 1 from profiles where id = auth.uid() and role in ('kine', 'kine_admin'));
$$;

-- Helper function to check if current user is kine_admin
create or replace function is_kine_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists(select 1 from profiles where id = auth.uid() and role = 'kine_admin');
$$;

-- PROFILES
create policy "Users can read own profile" on profiles for select using (auth.uid() = id);
create policy "Kine can read patient profiles linked to them" on profiles for select
  using (
    is_kine() and exists(
      select 1 from patient_profiles where patient_profiles.user_id = profiles.id and patient_profiles.kine_id = auth.uid()
    )
  );
create policy "Kine can read other kine profiles" on profiles for select
  using (is_kine() and role in ('kine', 'kine_admin'));
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- KINE PROFILES
create policy "Kines can read all kine profiles" on kine_profiles for select using (is_kine());
create policy "Kine can update own kine profile" on kine_profiles for update using (auth.uid() = user_id);
create policy "Kine can insert own kine profile" on kine_profiles for insert with check (auth.uid() = user_id);

-- PATIENT PROFILES
create policy "Patient can read own profile" on patient_profiles for select using (auth.uid() = user_id);
create policy "Kine can read linked patients" on patient_profiles for select
  using (is_kine() and kine_id = auth.uid());
create policy "Patient can update own profile" on patient_profiles for update using (auth.uid() = user_id);
create policy "Kine can update linked patient" on patient_profiles for update
  using (is_kine() and kine_id = auth.uid());
create policy "Anyone can insert patient profile (registration)" on patient_profiles for insert
  with check (auth.uid() = user_id);

-- ASSESSMENTS
create policy "Kine can manage assessments for their patients" on assessments for all
  using (is_kine() and kine_id = auth.uid());
create policy "Patient can read own assessments" on assessments for select
  using (auth.uid() = patient_id);

-- SESSIONS
create policy "Kine can manage sessions for their patients" on sessions for all
  using (is_kine() and kine_id = auth.uid());
create policy "Patient can read own sessions" on sessions for select
  using (auth.uid() = patient_id);

-- APPOINTMENTS
create policy "Kine can manage own appointments" on appointments for all
  using (is_kine() and kine_id = auth.uid());
create policy "Patient can read own appointments" on appointments for select
  using (auth.uid() = patient_id);

-- APPOINTMENT REQUESTS
create policy "Patient can manage own requests" on appointment_requests for all
  using (auth.uid() = patient_id);
create policy "Kine can read and update requests for them" on appointment_requests for select
  using (is_kine() and kine_id = auth.uid());
create policy "Kine can update requests for them" on appointment_requests for update
  using (is_kine() and kine_id = auth.uid());

-- EXERCISES
create policy "All authenticated users can read exercises" on exercises for select
  using (auth.uid() is not null);
create policy "Kine can insert exercises" on exercises for insert
  with check (is_kine() and auth.uid() = created_by);
create policy "Kine can update own exercises" on exercises for update
  using (is_kine() and created_by = auth.uid());
create policy "Kine can delete own exercises" on exercises for delete
  using (is_kine() and created_by = auth.uid());

-- EXERCISE PROGRAMS
create policy "Kine can manage programs for their patients" on exercise_programs for all
  using (is_kine() and kine_id = auth.uid());
create policy "Patient can read own programs" on exercise_programs for select
  using (auth.uid() = patient_id);

-- PROGRAM EXERCISES
create policy "Kine can manage program exercises" on program_exercises for all
  using (
    is_kine() and exists(
      select 1 from exercise_programs ep
      where ep.id = program_exercises.program_id and ep.kine_id = auth.uid()
    )
  );
create policy "Patient can read program exercises" on program_exercises for select
  using (
    exists(
      select 1 from exercise_programs ep
      where ep.id = program_exercises.program_id and ep.patient_id = auth.uid()
    )
  );

-- EXERCISE COMPLETIONS
create policy "Patient can manage own completions" on exercise_completions for all
  using (auth.uid() = patient_id);
create policy "Kine can read completions for their patients" on exercise_completions for select
  using (
    is_kine() and exists(
      select 1 from program_exercises pe
      join exercise_programs ep on ep.id = pe.program_id
      where pe.id = exercise_completions.program_exercise_id and ep.kine_id = auth.uid()
    )
  );

-- RESOURCES
create policy "All kines can read resources" on resources for select using (is_kine());
create policy "Kine admin can manage resources" on resources for all using (is_kine_admin());

-- RESOURCE BOOKINGS
create policy "Kines can read all resource bookings" on resource_bookings for select using (is_kine());
create policy "Kine can manage own resource bookings" on resource_bookings for insert
  with check (is_kine() and kine_id = auth.uid());
create policy "Kine can delete own resource bookings" on resource_bookings for delete
  using (is_kine() and kine_id = auth.uid());

-- CONVERSATIONS
create policy "Patient can read own conversations" on conversations for select
  using (auth.uid() = patient_id);
create policy "Kine can read own conversations" on conversations for select
  using (is_kine() and kine_id = auth.uid());
create policy "Patient can create conversation" on conversations for insert
  with check (auth.uid() = patient_id);
create policy "System can upsert conversations" on conversations for all
  using (auth.uid() = patient_id or (is_kine() and kine_id = auth.uid()));

-- MESSAGES
create policy "Participants can read messages" on messages for select
  using (
    exists(
      select 1 from conversations c
      where c.id = messages.conversation_id
        and (c.patient_id = auth.uid() or c.kine_id = auth.uid())
    )
  );
create policy "Participants can send messages" on messages for insert
  with check (
    auth.uid() = sender_id and
    exists(
      select 1 from conversations c
      where c.id = messages.conversation_id
        and (c.patient_id = auth.uid() or c.kine_id = auth.uid())
    )
  );

-- DAILY LOGS
create policy "Patient can manage own logs" on daily_logs for all using (auth.uid() = patient_id);
create policy "Kine can read logs for their patients" on daily_logs for select
  using (
    is_kine() and exists(
      select 1 from patient_profiles pp
      where pp.user_id = daily_logs.patient_id and pp.kine_id = auth.uid()
    )
  );

-- AUDIT LOG
create policy "Admins can read audit log" on audit_log for select using (is_kine_admin());
create policy "System can insert audit log" on audit_log for insert with check (true);

-- AVAILABILITY SLOTS
create policy "Kine can manage own availability" on availability_slots for all
  using (kine_id = auth.uid());
create policy "All kines can read availability" on availability_slots for select using (is_kine());
