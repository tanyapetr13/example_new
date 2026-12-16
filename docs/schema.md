# Схема данных Sunflower

Все таблицы создаются одной миграцией `supabase/migrations/20261215115757_init_schema.sql`.
Файл применяется командой `npx supabase db push` (или вручную в SQL Editor панели Supabase).
Даты — `timestamptz`, числа — числовые типы, связи — внешние ключи.

## Таблицы

| Таблица | Что хранит | Поля | Типы | Связи |
| --- | --- | --- | --- | --- |
| `public.profiles` | Профиль пользователя: имя и роль `guest` / `admin`. | `id`, `full_name`, `role`, `created_at`, `updated_at` | `id uuid` (PK), `full_name text`, `role text`, `created_at timestamptz`, `updated_at timestamptz` | `id → auth.users(id)` ON DELETE CASCADE |
| `public.hotels` | Справочник отелей: название и контакты для экрана «Помощь». | `id`, `name`, `phone_primary`, `phone_secondary`, `email`, `created_at`, `updated_at` | `id uuid` (PK), `name text`, `phone_primary text`, `phone_secondary text`, `email text`, `created_at timestamptz`, `updated_at timestamptz` | — |
| `public.bookings` | Основная сущность — бронь: гость, отель, даты заезда и выезда, статус номера, выбранный вариант переноса и новое время заезда. | `id`, `guest_id`, `hotel_id`, `check_in_at`, `check_out_at`, `status`, `readiness`, `delay_option`, `new_check_in_at`, `created_at`, `updated_at` | `id uuid` (PK), `guest_id uuid`, `hotel_id uuid`, `check_in_at timestamptz`, `check_out_at timestamptz`, `status text`, `readiness smallint`, `delay_option text`, `new_check_in_at timestamptz`, `created_at timestamptz`, `updated_at timestamptz` | `guest_id → public.profiles(id)` ON DELETE CASCADE, `hotel_id → public.hotels(id)` ON DELETE RESTRICT |

## Ограничения целостности

- `profiles.role` — CHECK `role in ('guest', 'admin')`; `full_name` — CHECK на длину 1…120.
- `hotels.name` — CHECK на длину 1…160; `hotels.email` — CHECK на формат email.
- `bookings.status` — CHECK `status in ('preparing', 'ready', 'transferred')`.
- `bookings.readiness` — CHECK `0…100`, тип `smallint`.
- `bookings.delay_option` — CHECK `null | 'under4' | 'over4' | 'unknown'`.
- `bookings.check_out_at > check_in_at` — CHECK.
- `bookings_transfer_time_check` — `new_check_in_at` обязан совпадать с вычисленным значением:
  `under4` = `check_in_at + 4 часа`, `over4` = `check_in_at + 12 часов`, `unknown` = `null`.

## Функции и триггеры

| Объект | Назначение |
| --- | --- |
| `public.set_updated_at()` | Проставляет `updated_at = now()` перед обновлением `profiles` и `hotels`. |
| `public.handle_new_user()` | Триггер `after insert on auth.users`: создаёт `profiles` при регистрации, имя берёт из `raw_user_meta_data.full_name`, иначе из части почты до `@`, иначе «Гость». |
| `public.is_admin()` | `security definer`, `stable`. Возвращает `true`, если у `auth.uid()` в `profiles` роль `admin`. Нужен, чтобы политика на `profiles` не читала саму `profiles` и не ушла в рекурсию. |
| `public.profiles_before_update()` | Триггер `before update on profiles`: запрещает менять `role` не-администратору (SQLSTATE `42501`). Служебные роли `postgres`, `service_role`, `supabase_admin` — исключение, иначе миграцию и seed нельзя было бы применить. |
| `public.bookings_before_write()` | Триггер `before insert or update on bookings`: проверяет даты и готовность, вычисляет `new_check_in_at` из `delay_option`, запрещает гостю менять поля, кроме `delay_option` (SQLSTATE `42501`), и запрещает менять `id`. Администратор определяется через `public.is_admin()` либо по служебной роли. |

## Доступ (RLS и grant)

RLS включён на всех трёх таблицах. Роли `anon` не получают прав ни на одну таблицу.

| Таблица | `anon` | `authenticated` (гость) | `authenticated` (админ) |
| --- | --- | --- | --- |
| `profiles` | нет доступа | SELECT своей строки; UPDATE только `full_name` | SELECT и UPDATE всех строк |
| `hotels` | нет доступа | SELECT всех | SELECT, INSERT, UPDATE, DELETE всех |
| `bookings` | нет доступа | SELECT и UPDATE своих строк | SELECT, INSERT, UPDATE, DELETE всех |

Политики:

- `profiles_select_own_or_admin`, `profiles_update_own_or_admin` — `id = (select auth.uid()) or (select public.is_admin())`.
- `hotels_select_authenticated` — `using (true)` для всех вошедших: справочные данные отеля.
- `hotels_insert_admin`, `hotels_update_admin`, `hotels_delete_admin` — только `(select public.is_admin())`.
- `bookings_select_own_or_admin`, `bookings_update_own_or_admin` — `guest_id = (select auth.uid()) or (select public.is_admin())`.
- `bookings_insert_admin`, `bookings_delete_admin` — только `(select public.is_admin())`.

Права роли `authenticated` выданы явно: `select` на `profiles`, `update (full_name)` на `profiles`,
`select, insert, update, delete` на `hotels` и `bookings`. `anon` — `revoke all`.

## Начальные данные

Миграция вставляет один отель — `отель Sunflower` с контактами `33-353-01`, `43-352-04`,
`hotelpochta@mail.ru` (`id = 00000000-0000-4000-8000-000000000001`).
Брони не создаются: их заводит администратор через интерфейс.

## Что читает код

| Таблица | Где используется |
| --- | --- |
| `profiles` | `lib/data.ts` — `fetchGuestProfiles`; `lib/supabase/server.ts` — профиль текущего пользователя для роли и имени. |
| `hotels` | `lib/data.ts` — `fetchHotels`, `fetchBookingForHotelContacts`; экран «Помощь». |
| `bookings` | `lib/data.ts` — `fetchLatestBooking`, `fetchAllBookings`, `fetchBookingById`; `app/actions/bookings.ts` — CRUD и перенос заезда. |

Каждая таблица и колонка, к которой обращается код, создаётся миграцией из репозитория.
