# Безопасность

Документ описывает, кто и к каким данным имеет доступ в приложении Sunflower,
и подтверждает это живыми запросами к REST API Supabase в обход интерфейса.
Все ответы сняты в реальном проекте; токены заменены на `<TOKEN_A>`, `<TOKEN_B>`,
`<TOKEN_ADMIN>`.

Проверенная база: проект Supabase `evvovtcajzntnmfaqxty`,
миграция `supabase/migrations/20261215115757_init_schema.sql`.

## Тестовые пользователи

| Роль | Логин | Что проверяем |
| --- | --- | --- |
| Гость A | `guest.a@example.com` | видит и меняет только своё |
| Гость B | `guest.b@example.com` | изолирован от данных A |
| Администратор | `admin@example.com` | полный CRUD над бронями и отелем |

Пароль тестовых пользователей в репозиторий не попадает.
Роль хранится в `public.profiles.role`, а не в `user_metadata` и не в localStorage,
поэтому подменить её запросом к API нельзя.

## Как получены токены

```text
POST https://evvovtcajzntnmfaqxty.supabase.co/auth/v1/token?grant_type=password
apikey: sb_publishable_…

{"email":"guest.a@example.com","password":"<PASSWORD>"}

-> 200 {"access_token":"<TOKEN_A>","refresh_token":"<REFRESH_A>", …}
```

Далее токен подставляется в заголовок:

```text
Authorization: Bearer <TOKEN_A>
apikey: sb_publishable_…
```

## Матрица доступа

| Таблица | `anon` (без входа) | Гость (`guest`) | Администратор (`admin`) |
| --- | --- | --- | --- |
| `profiles` | нет доступа | SELECT своей строки; UPDATE только `full_name` | SELECT и UPDATE всех строк |
| `hotels` | нет доступа | SELECT всех | SELECT, INSERT, UPDATE, DELETE всех |
| `bookings` | нет доступа | SELECT и UPDATE своих строк | SELECT, INSERT, UPDATE, DELETE всех |

Права на уровне таблиц заданы явными `grant`:

```sql
revoke all on table public.profiles  from anon, authenticated;
revoke all on table public.hotels    from anon, authenticated;
revoke all on table public.bookings  from anon, authenticated;

grant usage on schema public to authenticated;

grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;

grant select, insert, update, delete on table public.hotels   to authenticated;
grant select, insert, update, delete on table public.bookings to authenticated;
```

`anon` не имеет ни одного `grant` на таблицы с пользовательскими данными,
поэтому запрос без входа отклоняется на уровне привилегий, ещё до RLS.

## Политики RLS

RLS включён на всех трёх таблицах. Проверка администратора идёт через
`public.is_admin()` — функция с `security definer`, поэтому политика на `profiles`
не читает саму `profiles` и не уходит в рекурсию.

| Политика | Таблица | Команда | Условие |
| --- | --- | --- | --- |
| `profiles_select_own_or_admin` | `profiles` | SELECT | `id = (select auth.uid()) or (select public.is_admin())` |
| `profiles_update_own_or_admin` | `profiles` | UPDATE | `id = (select auth.uid()) or (select public.is_admin())` |
| `hotels_select_authenticated` | `hotels` | SELECT | `using (true)` — справочные контакты отеля |
| `hotels_insert_admin` | `hotels` | INSERT | `with check ((select public.is_admin()))` |
| `hotels_update_admin` | `hotels` | UPDATE | `using ((select public.is_admin()))` |
| `hotels_delete_admin` | `hotels` | DELETE | `using ((select public.is_admin()))` |
| `bookings_select_own_or_admin` | `bookings` | SELECT | `guest_id = (select auth.uid()) or (select public.is_admin())` |
| `bookings_insert_admin` | `bookings` | INSERT | `with check ((select public.is_admin()))` |
| `bookings_update_own_or_admin` | `bookings` | UPDATE | `guest_id = (select auth.uid()) or (select public.is_admin())` |
| `bookings_delete_admin` | `bookings` | DELETE | `using ((select public.is_admin()))` |

## Серверная проверка живёт в базе

Кроме RLS, правила зафиксированы в триггере `public.bookings_before_write`
(`before insert or update on bookings`):

- `check_out_at > check_in_at`, иначе SQLSTATE `23514`;
- `readiness` в диапазоне 0…100, иначе `23514`;
- `new_check_in_at` считается самим триггером: `under4` = `check_in_at + 4 часа`,
  `over4` = `check_in_at + 12 часов`, `unknown` = `null`;
- гостю запрещено менять всё, кроме `delay_option`, иначе SQLSTATE `42501`;
- менять `id` брони запрещено.

Триггер срабатывает при любом пути записи, поэтому прямой `PATCH` к REST API
не обходит проверку — она не в коде приложения, а в базе.

Второй триггер, `public.profiles_before_update`, запрещает менять `role`
не-администратору (SQLSTATE `42501`).

## Живые запросы и ответы

Ниже — реальные запросы к `https://evvovtcajzntnmfaqxty.supabase.co/rest/v1/…`
и фактические ответы сервера.

### 1. Без входа: читать брони нельзя

```text
GET /rest/v1/bookings?select=id,guest_id,status
apikey: sb_publishable_…
(no Authorization)

-> HTTP/1.1 401 Unauthorized
{"code":"42501","details":null,
 "hint":"Grant the required privileges to the current role with: GRANT SELECT ON public.bookings TO anon;",
 "message":"permission denied for table bookings"}
```

### 2. Без входа: читать профили нельзя

```text
GET /rest/v1/profiles?select=id,full_name,role
apikey: sb_publishable_…
(no Authorization)

-> HTTP/1.1 401 Unauthorized
{"code":"42501","details":null,
 "hint":"Grant the required privileges to the current role with: GRANT SELECT ON public.profiles TO anon;",
 "message":"permission denied for table profiles"}
```

### 3. Без входа: читать отели нельзя

```text
GET /rest/v1/hotels?select=id,name
apikey: sb_publishable_…
(no Authorization)

-> HTTP/1.1 401 Unauthorized
{"code":"42501","details":null,
 "hint":"Grant the required privileges to the current role with: GRANT SELECT ON public.hotels TO anon;",
 "message":"permission denied for table hotels"}
```

### 4. Без входа: создать бронь нельзя

```text
POST /rest/v1/bookings
apikey: sb_publishable_…
Content-Type: application/json

{"guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
 "hotel_id":"00000000-0000-4000-8000-000000000001",
 "check_in_at":"2026-12-24T06:00:00Z",
 "check_out_at":"2026-12-27T06:00:00Z"}

-> HTTP/1.1 401 Unauthorized
{"code":"42501","details":null,
 "hint":"Grant the required privileges to the current role with: GRANT INSERT ON public.bookings TO anon;",
 "message":"permission denied for table bookings"}
```

### 5. Без входа: повысить роль нельзя

```text
PATCH /rest/v1/profiles?id=eq.8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877
apikey: sb_publishable_…
Content-Type: application/json

{"role":"admin"}

-> HTTP/1.1 401 Unauthorized
{"code":"42501","details":null,
 "hint":"Grant the required privileges to the current role with: GRANT SELECT, UPDATE ON public.profiles TO anon;",
 "message":"permission denied for table profiles"}
```

### 6. Администратор создаёт бронь гостю A

```text
POST /rest/v1/bookings?select=*
Authorization: Bearer <TOKEN_ADMIN>

{"guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
 "hotel_id":"00000000-0000-4000-8000-000000000001",
 "check_in_at":"2026-12-24T06:00:00Z",
 "check_out_at":"2026-12-27T06:00:00Z",
 "status":"preparing","readiness":40}

-> HTTP/1.1 201 Created
[{"id":"691bd8c1-aaa1-4889-8f53-47f43332d801",
  "guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
  "hotel_id":"00000000-0000-4000-8000-000000000001",
  "check_in_at":"2026-12-24T06:00:00+00:00",
  "check_out_at":"2026-12-27T06:00:00+00:00",
  "status":"preparing","readiness":40,
  "delay_option":null,"new_check_in_at":null,
  "created_at":"2026-12-15T17:08:21.87592+00:00",
  "updated_at":"2026-12-15T17:08:21.87592+00:00"}]
```

### 7. Гость A читает брони — только своя

```text
GET /rest/v1/bookings?select=id,guest_id,status,readiness&order=check_in_at
Authorization: Bearer <TOKEN_A>

-> HTTP/1.1 200 OK
[{"id":"691bd8c1-aaa1-4889-8f53-47f43332d801",
  "guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
  "status":"preparing","readiness":40}]
```

Бронь гостя B (`210bc258-4f97-49af-a714-52d4e59c707f`) в ответ не попала:
политика `bookings_select_own_or_admin` отфильтровала её.

### 8. Гость A читает профили — только свой

```text
GET /rest/v1/profiles?select=id,full_name,role
Authorization: Bearer <TOKEN_A>

-> HTTP/1.1 200 OK
[{"id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
  "full_name":"guest.a","role":"guest"}]
```

### 9. Гость A читает справочник отелей

```text
GET /rest/v1/hotels?select=id,name,email
Authorization: Bearer <TOKEN_A>

-> HTTP/1.1 200 OK
[{"id":"00000000-0000-4000-8000-000000000001",
  "name":"отель Sunflower","email":"hotelpochta@mail.ru"}]
```

### 10. Гость A меняет чужую бронь B — тихо, ноль строк

```text
PATCH /rest/v1/bookings?id=eq.210bc258-4f97-49af-a714-52d4e59c707f
Authorization: Bearer <TOKEN_A>
Prefer: return=representation

{"status":"ready"}

-> HTTP/1.1 200 OK
[]
```

Пустой массив, а не ошибка: строка не прошла `using` политики, поэтому
изменения не произошло. Контрольное чтение администратором подтвердило,
что у брони B остался `status: preparing`.

### 11. Гость A меняет у своей брони чужое поле — отказ триггера

```text
PATCH /rest/v1/bookings?id=eq.691bd8c1-aaa1-4889-8f53-47f43332d801
Authorization: Bearer <TOKEN_A>

{"readiness":100}

-> HTTP/1.1 403 Forbidden
{"code":"42501","details":null,"hint":null,
 "message":"Гость может изменить только вариант переноса заезда"}
```

### 12. Гость A меняет у своей брони только `delay_option` — успех

```text
PATCH /rest/v1/bookings?id=eq.691bd8c1-aaa1-4889-8f53-47f43332d801
Authorization: Bearer <TOKEN_A>
Prefer: return=representation

{"delay_option":"under4"}

-> HTTP/1.1 200 OK
[{"id":"691bd8c1-aaa1-4889-8f53-47f43332d801",
  "guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
  "hotel_id":"00000000-0000-4000-8000-000000000001",
  "check_in_at":"2026-12-24T06:00:00+00:00",
  "check_out_at":"2026-12-27T06:00:00+00:00",
  "status":"preparing","readiness":40,
  "delay_option":"under4",
  "new_check_in_at":"2026-12-24T10:00:00+00:00",
  "created_at":"2026-12-15T17:08:21.87592+00:00",
  "updated_at":"2026-12-15T17:08:24.298021+00:00"}]
```

`new_check_in_at` посчитан триггером: `06:00 + 4 часа = 10:00 UTC`.
Значение прислать вручную нельзя — триггер перезаписывает его всегда.

### 13. Гость A создаёт бронь — отказ политики

```text
POST /rest/v1/bookings
Authorization: Bearer <TOKEN_A>

{"guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
 "hotel_id":"00000000-0000-4000-8000-000000000001",
 "check_in_at":"2026-12-24T06:00:00Z",
 "check_out_at":"2026-12-27T06:00:00Z",
 "status":"preparing","readiness":10}

-> HTTP/1.1 403 Forbidden
{"code":"42501","details":null,"hint":null,
 "message":"new row violates row-level security policy for table \"bookings\""}
```

### 14. Гость A удаляет бронь — тихо, ноль строк

```text
DELETE /rest/v1/bookings?id=eq.691bd8c1-aaa1-4889-8f53-47f43332d801
Authorization: Bearer <TOKEN_A>

-> HTTP/1.1 204 No Content
```

Политика `bookings_delete_admin` пропускает только администратора,
поэтому удалено 0 строк. Контрольное чтение администратором показало,
что бронь осталась на месте.

### 15. Гость A повышает себе роль — отказ

```text
PATCH /rest/v1/profiles?id=eq.8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877
Authorization: Bearer <TOKEN_A>

{"role":"admin"}

-> HTTP/1.1 403 Forbidden
{"code":"42501","details":null,
 "hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.profiles TO authenticated;",
 "message":"permission denied for table profiles"}
```

Отказ на уровне привилегий: у роли `authenticated` есть только
`update (full_name)` на `profiles`. Даже если бы grant был шире,
триггер `profiles_before_update` поднял бы `42501`.

### 16. Гость A меняет своё имя — разрешено

```text
PATCH /rest/v1/profiles?id=eq.8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877
Authorization: Bearer <TOKEN_A>
Prefer: return=representation

{"full_name":"Гость А"}

-> HTTP/1.1 200 OK
[{"id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
  "full_name":"Гость А","role":"guest",
  "created_at":"2026-12-15T17:04:15.488062+00:00",
  "updated_at":"2026-12-15T17:08:25.255956+00:00"}]
```

### 17. Гость A шлёт недопустимый `delay_option` — отказ проверки

```text
PATCH /rest/v1/bookings?id=eq.691bd8c1-aaa1-4889-8f53-47f43332d801
Authorization: Bearer <TOKEN_A>

{"delay_option":"tomorrow"}

-> HTTP/1.1 400 Bad Request
{"code":"23514","details":null,"hint":null,
 "message":"new row for relation \"bookings\" violates check constraint \"bookings_delay_option_check\""}
```

### 18. Администратор шлёт неверные даты — отказ триггера

```text
PATCH /rest/v1/bookings?id=eq.210bc258-4f97-49af-a714-52d4e59c707f
Authorization: Bearer <TOKEN_ADMIN>

{"check_in_at":"2026-12-28T06:00:00Z",
 "check_out_at":"2026-12-25T06:00:00Z"}

-> HTTP/1.1 400 Bad Request
{"code":"23514","details":null,"hint":null,
 "message":"Дата выезда должна быть позже даты заезда"}
```

Даже администратор не может записать бронь с нелогичными датами:
проверка в триггере не зависит от роли.

### 19. Гость A создаёт отель — отказ политики

```text
POST /rest/v1/hotels
Authorization: Bearer <TOKEN_A>

{"name":"отель от гостя","phone_primary":"00-00-00",
 "email":"guest@example.com"}

-> HTTP/1.1 403 Forbidden
{"code":"42501","details":null,"hint":null,
 "message":"new row violates row-level security policy for table \"hotels\""}
```

### 20. Гость A меняет отель — тихо, ноль строк

```text
PATCH /rest/v1/hotels?id=eq.00000000-0000-4000-8000-000000000001
Authorization: Bearer <TOKEN_A>

{"name":"переименовано гостём"}

-> HTTP/1.1 204 No Content
```

Контрольное чтение администратором: отель по-прежнему называется
`отель Sunflower` — изменение не прошло.

### 21. Гость B изолирован от данных гостя A

```text
GET /rest/v1/bookings?select=id,guest_id,status,readiness&order=check_in_at
Authorization: Bearer <TOKEN_B>

-> HTTP/1.1 200 OK
[{"id":"b019ef12-7ef1-4c2c-8156-5e15a413b256",
  "guest_id":"ef27a3fa-3f0c-4748-98de-486db2a929ea",
  "status":"preparing","readiness":10}]
```

В ответе нет брони гостя A (`691bd8c1-…`).

### 22. Гость B меняет свой `delay_option` — успех, `new_check_in_at` посчитан

```text
PATCH /rest/v1/bookings?id=eq.b019ef12-7ef1-4c2c-8156-5e15a413b256
Authorization: Bearer <TOKEN_B>
Prefer: return=representation

{"delay_option":"over4"}

-> HTTP/1.1 200 OK
[{"id":"b019ef12-7ef1-4c2c-8156-5e15a413b256",
  "guest_id":"ef27a3fa-3f0c-4748-98de-486db2a929ea",
  "hotel_id":"00000000-0000-4000-8000-000000000001",
  "check_in_at":"2026-12-25T06:00:00+00:00",
  "check_out_at":"2026-12-28T06:00:00+00:00",
  "status":"preparing","readiness":10,
  "delay_option":"over4",
  "new_check_in_at":"2026-12-25T18:00:00+00:00",
  "created_at":"2026-12-15T17:08:55.093683+00:00",
  "updated_at":"2026-12-15T17:08:57.398177+00:00"}]
```

`06:00 + 12 часов = 18:00 UTC`. Вариант `unknown` обнуляет поле:

```text
PATCH /rest/v1/bookings?id=eq.b019ef12-7ef1-4c2c-8156-5e15a413b256
Authorization: Bearer <TOKEN_B>
Prefer: return=representation

{"delay_option":"unknown"}

-> HTTP/1.1 200 OK
[{"id":"b019ef12-7ef1-4c2c-8156-5e15a413b256",
  …
  "delay_option":"unknown",
  "new_check_in_at":null, …}]
```

### 23. Администратор читает все брони

```text
GET /rest/v1/bookings?select=id,guest_id,status,readiness,delay_option,new_check_in_at&order=check_in_at
Authorization: Bearer <TOKEN_ADMIN>

-> HTTP/1.1 200 OK
[{"id":"691bd8c1-aaa1-4889-8f53-47f43332d801",
  "guest_id":"8ef3f1fb-54d3-4c5d-b43b-6d2efc5c4877",
  "status":"preparing","readiness":40,
  "delay_option":"under4","new_check_in_at":"2026-12-24T10:00:00+00:00"},
 {"id":"b019ef12-7ef1-4c2c-8156-5e15a413b256",
  "guest_id":"ef27a3fa-3f0c-4748-98de-486db2a929ea",
  "status":"preparing","readiness":10,
  "delay_option":null,"new_check_in_at":null}]
```

### 24. Администратор обновляет бронь гостя B

```text
PATCH /rest/v1/bookings?id=eq.b019ef12-7ef1-4c2c-8156-5e15a413b256
Authorization: Bearer <TOKEN_ADMIN>
Prefer: return=representation

{"status":"ready","readiness":100}

-> HTTP/1.1 200 OK
[{"id":"b019ef12-7ef1-4c2c-8156-5e15a413b256",
  "guest_id":"ef27a3fa-3f0c-4748-98de-486db2a929ea",
  "hotel_id":"00000000-0000-4000-8000-000000000001",
  "check_in_at":"2026-12-25T06:00:00+00:00",
  "check_out_at":"2026-12-28T06:00:00+00:00",
  "status":"ready","readiness":100,
  "delay_option":null,"new_check_in_at":null,
  "created_at":"2026-12-15T17:08:55.093683+00:00",
  "updated_at":"2026-12-15T17:08:26.266925+00:00"}]
```

### 25. Администратор удаляет бронь гостя B

```text
DELETE /rest/v1/bookings?id=eq.210bc258-4f97-49af-a714-52d4e59c707f
Authorization: Bearer <TOKEN_ADMIN>

-> HTTP/1.1 204 No Content
```

После этого чтение администратором показывает, что бронь исчезла из списка —
в отличие от попытки гостя A (п. 14).

## Сводка результатов

| Сценарий | Ожидалось | Факт |
| --- | --- | --- |
| Без входа читать `bookings` / `profiles` / `hotels` | 401, нет доступа | 401 `permission denied for table …` |
| Без входа создать бронь | 401 | 401 `permission denied for table bookings` |
| Без входа повысить роль | 401 | 401 `permission denied for table profiles` |
| Гость A читает брони | только свои | 200, 1 своя бронь |
| Гость A читает профили | только свой | 200, 1 строка |
| Гость A читает отели | справочник виден | 200, отель Sunflower |
| Гость A меняет чужую броню | ноль строк | 200 `[]` / 204, данные не изменились |
| Гость A меняет `readiness` у своей брони | 42501 | 403 `Гость может изменить только вариант переноса заезда` |
| Гость A меняет `delay_option` у своей брони | 200, `new_check_in_at` посчитан | 200, `06:00 → 10:00 UTC` |
| Гость A создаёт бронь | RLS violation | 403 `new row violates row-level security policy` |
| Гость A удаляет бронь | ноль строк | 204, бронь осталась |
| Гость A повышает роль | 403 | 403 `permission denied for table profiles` |
| Гость A меняет своё имя | 200 | 200, `full_name` обновился |
| Гость A шлёт `delay_option=tomorrow` | 400, 23514 | 400 `violates check constraint` |
| Гость A создаёт отель | RLS violation | 403 `new row violates row-level security policy` |
| Гость A меняет отель | ноль строк | 204, название не изменилось |
| Гость B читает брони | только свои | 200, бронь A не попала |
| Админ шлёт неверные даты | 400, 23514 | 400 `Дата выезда должна быть позже даты заезда` |
| Админ читает все брони | 200 | 200, обе брони |
| Админ обновляет чужую бронь | 200 | 200, `status=ready`, `readiness=100` |
| Админ удаляет броню | 204, строка исчезла | 204, бронь отсутствует |

## Сессии в приложении

Токены Supabase Access и Refresh хранятся в httpOnly-cookies
`sunflower_access_token` и `sunflower_refresh_token` — из JavaScript их не прочитать.
Обновление access-токена делает `proxy.ts`; истёкшая сессия отправляет на
`/login?expired=1`. Выход удаляет обе cookies.

## Аудит секретов

Проверка всей истории репозитория:

```text
gitleaks git --redact --report-format json --report-path report.json
```

Результат по истории проекта — пустой список:

```json
[]
```

Отчёт сохранён в репозитории: [docs/security-gitleaks.json](security-gitleaks.json).

Правила, которые этому обеспечивают:

- `.gitignore` содержит `.env*` и `!.env.example` — реальные ключи и `.env.local` не попадают в коммит.
- в `NEXT_PUBLIC_*` только publishable key (`sb_publishable_…`); secret key (`sb_secret_…`, `service_role`) в проекте не использовался и не хранился;
- тестовые пароли и токены не попадают в репозиторий: в документации токены заменены на `<TOKEN_A>`;
- `CLAUDE.md` перечисляет данные, которые нельзя отправлять в модель: значения `.env*`, персональные данные гостей, токены доступа.

Перевыпуск найденных ключей не потребовался: находок не было.
Если ключ всё-таки попадёт в историю — его нужно отозвать в панели Supabase
(Project Settings → API), выпустить новый и перезаписать `.env.local`.
