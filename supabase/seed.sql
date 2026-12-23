-- Local Supabase test data only. Do not run against production.

insert into public.application_settings (key, value, description)
values
  ('company', '{"name":"P.O.G Logistics","slogan":"Quality is Our Hallmark"}'::jsonb, 'Company identity'),
  ('tracking', '{"six_digit_fallback":true,"repacking_phone_digits":9}'::jsonb, 'Tracking search configuration')
on conflict (key) do update set value = excluded.value;

insert into public.warehouses (id, code, name, country, city, address, contact_phone, is_active)
values
  ('00000000-0000-4000-8000-000000000001', 'CN-MAIN', 'Main China Warehouse', 'China', 'Guangzhou', 'Company-approved main warehouse address', '+86-000-000-000', true),
  ('00000000-0000-4000-8000-000000000002', 'CN-REPACK', 'China Repacking Warehouse', 'China', 'Guangzhou', 'Company-approved repacking warehouse address', '+86-000-000-001', true),
  ('00000000-0000-4000-8000-000000000003', 'AE-DXB', 'Dubai Sea Warehouse', 'United Arab Emirates', 'Dubai', 'Company-approved sea warehouse address', '+971-000-000-000', true),
  ('00000000-0000-4000-8000-000000000004', 'CN-YIWU', 'Yiwu China Warehouse', 'China', 'Yiwu', 'Company-approved Yiwu warehouse address', '+86-000-000-002', true)
on conflict (id) do nothing;
