-- Схема Sunflower: профили, отели и брони.
-- Значения ролей и статусов ограничены CHECK, даты хранятся в timestamptz,
-- числа — в числовых типах, связи заданы внешними ключами.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'guest',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_check check (char_length(btrim(full_name)) between 1 and 120),
  constraint profiles_role_check check (role in ('guest', 'admin'))
);

create table public.hotels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone_primary text not null,
  phone_secondary text,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hotels_name_check check (char_length(btrim(name)) between 1 and 160),
  constraint hotels_email_check check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references public.profiles(id) on delete cascade,
  hotel_id uuid not null references public.hotels(id) on delete restrict,
  check_in_at timestamptz not null,
  check_out_at timestamptz not null,
  status text not null default 'preparing',
  readiness smallint not null default 0,
  delay_option text,
  new_check_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_status_check check (status in ('preparing', 'ready', 'transferred')),
  constraint bookings_readiness_check check (readiness between 0 and 100),
  constraint bookings_delay_option_check check (
    delay_option is null or delay_option in ('under4', 'over4', 'unknown')
  ),
  constraint bookings_dates_check check (check_out_at > check_in_at),
  constraint bookings_transfer_time_check check (
    (delay_option is null and new_check_in_at is null)
    or (delay_option = 'under4' and new_check_in_at = check_in_at + interval '4 hours')
    or (delay_option = 'over4' and new_check_in_at = check_in_at + interval '12 hours')
    or (delay_option = 'unknown' and new_check_in_at is null)
  )
);

create index bookings_guest_id_idx on public.bookings (guest_id);
create index bookings_hotel_id_idx on public.bookings (hotel_id);
create index bookings_check_in_at_idx on public.bookings (check_in_at);

-- Служебная функция обновления времени изменения строки.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger hotels_set_updated_at
  before update on public.hotels
  for each row execute function public.set_updated_at();

-- Профиль создаётся автоматически при регистрации в Supabase Auth.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Гость'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Профили для пользователей, созданных до применения миграции.
insert into public.profiles (id, full_name)
select
  u.id,
  coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Гость'
  )
from auth.users u
on conflict (id) do nothing;

-- Проверка роли администратора через security definer, чтобы политики на profiles
-- не уходили в бесконечную рекурсию.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Защита профиля: гость не может поднять себе роль даже при будущем grant.
create function public.profiles_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and not public.is_admin()
     and current_user not in ('postgres', 'service_role', 'supabase_admin')
  then
    raise exception 'Недостаточно прав для изменения роли' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.profiles_before_update();

-- Проверка и расчёт брони на уровне базы: обойти её прямым запросом к API нельзя.
create function public.bookings_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  acting_admin boolean := public.is_admin()
    or current_user in ('postgres', 'service_role', 'supabase_admin');
begin
  new.updated_at := now();

  if new.check_out_at <= new.check_in_at then
    raise exception 'Дата выезда должна быть позже даты заезда' using errcode = '23514';
  end if;

  if new.readiness < 0 or new.readiness > 100 then
    raise exception 'Готовность номера должна быть от 0 до 100' using errcode = '23514';
  end if;

  if new.delay_option = 'under4' then
    new.new_check_in_at := new.check_in_at + interval '4 hours';
  elsif new.delay_option = 'over4' then
    new.new_check_in_at := new.check_in_at + interval '12 hours';
  else
    new.new_check_in_at := null;
  end if;

  if tg_op = 'UPDATE' then
    if new.id <> old.id then
      raise exception 'Нельзя изменить идентификатор брони' using errcode = '42501';
    end if;

    if not acting_admin then
      if new.guest_id is distinct from old.guest_id
         or new.hotel_id is distinct from old.hotel_id
         or new.check_in_at is distinct from old.check_in_at
         or new.check_out_at is distinct from old.check_out_at
         or new.status is distinct from old.status
         or new.readiness is distinct from old.readiness
         or new.created_at is distinct from old.created_at
      then
        raise exception 'Гость может изменить только вариант переноса заезда' using errcode = '42501';
      end if;
    end if;
  end if;

  return new;
end;
$$;

create trigger bookings_validate
  before insert or update on public.bookings
  for each row execute function public.bookings_before_write();

-- Стартовый отель из PRODUCT.md.
insert into public.hotels (id, name, phone_primary, phone_secondary, email)
values (
  '00000000-0000-4000-8000-000000000001',
  'отель Sunflower',
  '33-353-01',
  '43-352-04',
  'hotelpochta@mail.ru'
)
on conflict (id) do nothing;

-- RLS на всех таблицах с пользовательскими данными.
alter table public.profiles enable row level security;
alter table public.hotels enable row level security;
alter table public.bookings enable row level security;

-- Явные grant: anon не получает доступа к таблицам.
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.hotels from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;

grant usage on schema public to authenticated;

grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;

grant select, insert, update, delete on table public.hotels to authenticated;
grant select, insert, update, delete on table public.bookings to authenticated;

create policy profiles_select_own_or_admin
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy profiles_update_own_or_admin
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

create policy hotels_select_authenticated
  on public.hotels
  for select
  to authenticated
  using (true);

create policy hotels_insert_admin
  on public.hotels
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy hotels_update_admin
  on public.hotels
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy hotels_delete_admin
  on public.hotels
  for delete
  to authenticated
  using ((select public.is_admin()));

create policy bookings_select_own_or_admin
  on public.bookings
  for select
  to authenticated
  using (guest_id = (select auth.uid()) or (select public.is_admin()));

create policy bookings_insert_admin
  on public.bookings
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy bookings_update_own_or_admin
  on public.bookings
  for update
  to authenticated
  using (guest_id = (select auth.uid()) or (select public.is_admin()))
  with check (guest_id = (select auth.uid()) or (select public.is_admin()));

create policy bookings_delete_admin
  on public.bookings
  for delete
  to authenticated
  using ((select public.is_admin()));
