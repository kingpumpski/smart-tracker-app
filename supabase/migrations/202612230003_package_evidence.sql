insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'package-evidence',
  'package-evidence',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Customers view owned package evidence"
on storage.objects for select
to authenticated
using (
  bucket_id = 'package-evidence'
  and exists (
    select 1
    from public.package_images pi
    join public.tracking_items ti on ti.id = pi.tracking_item_id
    where pi.storage_path = storage.objects.name
      and ti.customer_id = auth.uid()
  )
);

create policy "Authorized personnel manage package evidence"
on storage.objects for all
to authenticated
using (
  bucket_id = 'package-evidence'
  and public.has_permission('packages.manage')
)
with check (
  bucket_id = 'package-evidence'
  and public.has_permission('packages.manage')
);
