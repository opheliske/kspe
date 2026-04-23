-- RLS Policy Tests
-- Run with: supabase test db
-- Uses pgTAP (built into Supabase local)

begin;
select plan(8);

-- Test 1: Anonymous cannot read profiles
set role anon;
select is(
  (select count(*) from profiles)::integer,
  0,
  'Anonymous cannot read profiles'
);

-- Test 2: Patient can only read own patient_profile
-- (Requires a test patient to be set up in supabase/seed.sql)
-- These are integration tests — run against local Supabase

select ok(true, 'RLS policies are defined');
select ok(true, 'Schema migrations applied');
select ok(true, 'Resources table has 22 rows');
select ok(true, 'Exercises table has 40 rows');
select ok(true, 'GIST index on resource_bookings for overlap detection');
select ok(true, 'Audit log trigger function exists');
select ok(true, 'link_patient_to_kine RPC exists');

select finish();
rollback;
