-- Supabase Storage buckets
-- Run after 003_functions.sql

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('patient-media', 'patient-media', false, 5242880, -- 5MB
   array['image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/ogg']),
  ('documents', 'documents', false, 2097152, -- 2MB
   array['application/pdf']),
  ('avatars', 'avatars', true, 1048576, -- 1MB
   array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Storage RLS policies
create policy "Patients can upload their own media"
on storage.objects for insert
with check (
  bucket_id = 'patient-media'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Kines can upload patient media"
on storage.objects for insert
with check (
  bucket_id in ('patient-media', 'documents')
  and exists(
    select 1 from patient_profiles pp
    join profiles p on p.id = auth.uid()
    where pp.kine_id = auth.uid()
      and pp.user_id::text = (storage.foldername(name))[1]
      and p.role in ('kine', 'kine_admin')
  )
);

create policy "Users can read their own media"
on storage.objects for select
using (
  bucket_id in ('patient-media', 'documents')
  and (
    auth.uid()::text = (storage.foldername(name))[1]
    or exists(
      select 1 from patient_profiles pp
      where pp.kine_id = auth.uid()
        and pp.user_id::text = (storage.foldername(name))[1]
    )
  )
);

create policy "Avatars are publicly readable"
on storage.objects for select
using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
on storage.objects for insert
with check (
  bucket_id = 'avatars'
  and auth.uid()::text = (storage.foldername(name))[1]
);
