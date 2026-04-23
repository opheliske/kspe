-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ENUMS
create type user_role as enum ('kine', 'kine_admin', 'patient');
create type patient_status as enum ('active', 'paused', 'archived', 'unlinked');
create type appointment_status as enum ('requested', 'confirmed', 'cancelled', 'completed');
create type request_status as enum ('pending', 'accepted', 'refused', 'counter_proposed');
create type difficulty as enum ('easy', 'correct', 'hard');
create type resource_type as enum ('room', 'machine');

-- PROFILES (extends auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null,
  first_name text not null,
  last_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz default now()
);

-- KINE PROFILES
create table kine_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  speciality text,
  cabinet_code text unique,
  mfa_enrolled_at timestamptz
);

-- PATIENT PROFILES
create table patient_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  birth_date date not null,
  kine_id uuid references profiles(id),
  status patient_status default 'unlinked',
  pathology text,
  prescriber_name text,
  consent_rgpd_at timestamptz not null,
  consent_charter_at timestamptz not null,
  created_at timestamptz default now()
);

-- ASSESSMENTS
create table assessments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id) on delete cascade,
  kine_id uuid references profiles(id),
  kind text check (kind in ('initial', 'reassessment')) default 'initial',
  anamnesis text,
  medical_history text,
  clinical_exam jsonb,
  eva_initial int check (eva_initial between 0 and 10),
  goals text[],
  created_at timestamptz default now()
);

-- SESSIONS
create table sessions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id) on delete cascade,
  kine_id uuid references profiles(id),
  date timestamptz not null,
  duration_min int not null,
  eva int check (eva between 0 and 10),
  techniques text[],
  notes text,
  voice_note_url text,
  media_urls text[],
  created_at timestamptz default now()
);

-- APPOINTMENTS
create table appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id),
  kine_id uuid references profiles(id),
  start_at timestamptz not null,
  duration_min int not null,
  reason text,
  status appointment_status default 'confirmed',
  created_at timestamptz default now()
);

-- APPOINTMENT REQUESTS
create table appointment_requests (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id) on delete cascade,
  kine_id uuid references profiles(id),
  preferred_date date not null,
  preferred_period text check (preferred_period in ('morning', 'afternoon', 'evening', 'any')),
  reason text,
  duration_min int default 30,
  status request_status default 'pending',
  counter_proposal timestamptz,
  created_at timestamptz default now()
);

-- EXERCISES
create table exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  body_zone text not null,
  description text,
  consignes text,
  vimeo_url text,
  thumbnail_url text,
  level text check (level in ('débutant', 'intermédiaire', 'avancé')),
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- EXERCISE PROGRAMS
create table exercise_programs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id) on delete cascade,
  kine_id uuid references profiles(id),
  start_date date not null,
  end_date date not null,
  status text default 'active',
  created_at timestamptz default now()
);

-- PROGRAM EXERCISES
create table program_exercises (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references exercise_programs(id) on delete cascade,
  exercise_id uuid references exercises(id),
  sets int not null,
  reps int,
  duration_sec int,
  frequency text not null,
  notes text
);

-- EXERCISE COMPLETIONS
create table exercise_completions (
  id uuid primary key default gen_random_uuid(),
  program_exercise_id uuid references program_exercises(id) on delete cascade,
  patient_id uuid references profiles(id),
  completed_at timestamptz default now(),
  pain_eva int check (pain_eva between 0 and 10),
  difficulty difficulty,
  note text
);

-- RESOURCES
create table resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type resource_type not null,
  description text,
  location text
);

-- RESOURCE BOOKINGS (with overlap exclusion)
create table resource_bookings (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid references resources(id),
  kine_id uuid references profiles(id),
  appointment_id uuid references appointments(id),
  start_at timestamptz not null,
  end_at timestamptz not null,
  created_at timestamptz default now(),
  constraint no_overlap exclude using gist (
    resource_id with =,
    tstzrange(start_at, end_at, '[)') with &&
  )
);

-- CONVERSATIONS
create table conversations (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id) on delete cascade,
  kine_id uuid references profiles(id),
  last_message_at timestamptz,
  unique (patient_id, kine_id)
);

-- MESSAGES
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  sender_id uuid references profiles(id),
  content text,
  media_url text,
  created_at timestamptz default now(),
  read_at timestamptz
);

-- DAILY LOGS
create table daily_logs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references profiles(id) on delete cascade,
  date date not null,
  eva int check (eva between 0 and 10),
  free_note text,
  photo_urls text[],
  unique (patient_id, date)
);

-- AUDIT LOG
create table audit_log (
  id bigserial primary key,
  user_id uuid references profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  ip text,
  user_agent text,
  created_at timestamptz default now()
);

-- AVAILABILITY SLOTS (for kinés to define their schedule)
create table availability_slots (
  id uuid primary key default gen_random_uuid(),
  kine_id uuid references profiles(id) on delete cascade,
  day_of_week int check (day_of_week between 0 and 6), -- 0=Sun, 1=Mon, ...
  start_time time not null,
  end_time time not null,
  created_at timestamptz default now()
);

-- Indexes
create index idx_patient_profiles_kine_id on patient_profiles(kine_id);
create index idx_sessions_patient_id on sessions(patient_id);
create index idx_sessions_kine_id on sessions(kine_id);
create index idx_appointments_kine_id on appointments(kine_id);
create index idx_appointments_start_at on appointments(start_at);
create index idx_messages_conversation_id on messages(conversation_id);
create index idx_messages_created_at on messages(created_at desc);
create index idx_audit_log_user_id on audit_log(user_id);
create index idx_exercise_completions_patient_id on exercise_completions(patient_id);
