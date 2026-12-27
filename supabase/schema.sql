-- Campus Market: role Admin/User dan RLS. Jalankan sekali di Supabase > SQL Editor.
-- PERHATIAN: semua policy lama pada tabel public.listings akan dihapus dan diganti.
begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Mahasiswa',
  role text not null default 'mahasiswa' check (role in ('mahasiswa','admin'))
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
drop policy if exists "baca profil sendiri" on public.profiles;
create policy "baca profil sendiri" on public.profiles
  for select to authenticated using (id = auth.uid());

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Mahasiswa'))
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles (id, name)
  select id, coalesce(raw_user_meta_data->>'name', 'Mahasiswa') from auth.users
  on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

alter table public.listings add column if not exists user_id uuid references auth.users(id);
alter table public.listings alter column user_id set default auth.uid();
alter table public.listings add column if not exists status text not null default 'tersedia'
  check (status in ('tersedia','terjual','disembunyikan'));
alter table public.listings add column if not exists contact text;
alter table public.listings enable row level security;
grant select, insert, update, delete on public.listings to authenticated;

do $$
declare p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'listings' loop
    execute format('drop policy %I on public.listings', p.policyname);
  end loop;
end $$;

create policy "lihat" on public.listings for select to authenticated
  using (status <> 'disembunyikan' or user_id = auth.uid() or public.is_admin());
create policy "tambah" on public.listings for insert to authenticated
  with check (user_id = auth.uid() and status = 'tersedia');
create policy "ubah" on public.listings for update to authenticated
  using ((user_id = auth.uid() and status <> 'disembunyikan') or public.is_admin())
  with check ((user_id = auth.uid() and status <> 'disembunyikan') or public.is_admin());
create policy "hapus" on public.listings for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Foto barang: hanya pengguna yang sudah login boleh mengunggah
drop policy if exists "unggah foto barang" on storage.objects;
create policy "unggah foto barang" on storage.objects for insert to authenticated
  with check (bucket_id = 'item-images');

commit;
