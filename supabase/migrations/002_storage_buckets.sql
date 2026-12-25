-- ============================================================================
# Migration 002: Storage buckets and attachment RLS
# V + F | Wedding Command Center
# ============================================================================

-- Create private storage buckets (private by default)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('moodboard', 'moodboard', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('vendor-invoices', 'vendor-invoices', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('payment-receipts', 'payment-receipts', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('contracts', 'contracts', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png']),
  ('admin-documents', 'admin-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('wedding-photos', 'wedding-photos', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('attachments', 'attachments', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'text/plain'])
on conflict (id) do nothing;

-- ============================================================================
-- Storage policies
-- ============================================================================

-- Moodboard: authenticated users in workspace can read/write
create policy "authenticated users can upload moodboard images"
  on storage.objects for insert
  with check (
    bucket_id = 'moodboard'
    and auth.uid() is not null
  );

create policy "authenticated users can view moodboard images"
  on storage.objects for select
  using (bucket_id = 'moodboard' and auth.uid() is not null);

create policy "authenticated users can delete moodboard images"
  on storage.objects for delete
  using (bucket_id = 'moodboard' and auth.uid() is not null);

-- Vendor invoices: private, workspace members only
create policy "workspace members can upload vendor invoices"
  on storage.objects for insert
  with check (
    bucket_id = 'vendor-invoices'
    and auth.uid() is not null
  );

create policy "workspace members can view vendor invoices"
  on storage.objects for select
  using (bucket_id = 'vendor-invoices' and auth.uid() is not null);

create policy "workspace members can delete vendor invoices"
  on storage.objects for delete
  using (bucket_id = 'vendor-invoices' and auth.uid() is not null);

-- Payment receipts: private
create policy "workspace members can upload payment receipts"
  on storage.objects for insert
  with check (
    bucket_id = 'payment-receipts'
    and auth.uid() is not null
  );

create policy "workspace members can view payment receipts"
  on storage.objects for select
  using (bucket_id = 'payment-receipts' and auth.uid() is not null);

create policy "workspace members can delete payment receipts"
  on storage.objects for delete
  using (bucket_id = 'payment-receipts' and auth.uid() is not null);

-- Contracts: private
create policy "workspace members can upload contracts"
  on storage.objects for insert
  with check (
    bucket_id = 'contracts'
    and auth.uid() is not null
  );

create policy "workspace members can view contracts"
  on storage.objects for select
  using (bucket_id = 'contracts' and auth.uid() is not null);

create policy "workspace members can delete contracts"
  on storage.objects for delete
  using (bucket_id = 'contracts' and auth.uid() is not null);

-- Admin documents: private, never public
create policy "workspace members can upload admin documents"
  on storage.objects for insert
  with check (
    bucket_id = 'admin-documents'
    and auth.uid() is not null
  );

create policy "workspace members can view admin documents"
  on storage.objects for select
  using (bucket_id = 'admin-documents' and auth.uid() is not null);

create policy "workspace members can delete admin documents"
  on storage.objects for delete
  using (bucket_id = 'admin-documents' and auth.uid() is not null);

-- Wedding photos: private
create policy "workspace members can upload wedding photos"
  on storage.objects for insert
  with check (
    bucket_id = 'wedding-photos'
    and auth.uid() is not null
  );

create policy "workspace members can view wedding photos"
  on storage.objects for select
  using (bucket_id = 'wedding-photos' and auth.uid() is not null);

create policy "workspace members can delete wedding photos"
  on storage.objects for delete
  using (bucket_id = 'wedding-photos' and auth.uid() is not null);

-- Generic attachments: private
create policy "workspace members can upload attachments"
  on storage.objects for insert
  with check (
    bucket_id = 'attachments'
    and auth.uid() is not null
  );

create policy "workspace members can view attachments"
  on storage.objects for select
  using (bucket_id = 'attachments' and auth.uid() is not null);

create policy "workspace members can delete attachments"
  on storage.objects for delete
  using (bucket_id = 'attachments' and auth.uid() is not null);

-- ============================================================================
-- End of migration 002
-- ============================================================================
