# Sunflower — приложение гостя отеля

Гость отеля переносит заезд, если рейс или поезд задержали, — без звонка и переписки. Один сценарий, четыре экрана (подтверждение — состояние экрана «Управление бронью»), одна сущность «бронь». Интерфейс свёрстан под телефон 390 × 844: экран блокировки с виджетом, «Помощь», «Управление бронью» и итог, нижняя таб-панель. Подробнее — [PRODUCT.md](PRODUCT.md), визуальные правила — [DESIGN.md](DESIGN.md).

Данные лежат в реальной базе Supabase: брони, профили и справочник отелей. Роли `guest` и `admin` разделяет RLS, серверная проверка правил брони — триггер в базе, поэтому её нельзя обойти прямым запросом к API. Подробности — [docs/schema.md](docs/schema.md) и [docs/security.md](docs/security.md).

## Что понадобится
- Node.js **24 LTS** (версия закреплена в `.nvmrc` и в `package.json` → `engines`), npm идёт вместе с Node.
- git.
- Проект Supabase с ключами: нужны URL и publishable key.

## Запуск
```text
git clone https://github.com/tanyapetr13/example_new.git
cd example_new
node -v
npm ci
cp .env.example .env.local
# заполнить NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

`node -v` должен показать `v24.x`. Если версия другая, переключитесь на 24:

```text
nvm install 24
nvm use 24
```

Для nvm-windows те же команды с точной версией: `nvm install 24.11.0`, затем `nvm use 24.11.0`.

Откройте адрес из терминала (обычно http://localhost:3000). Остановить сервер — `Ctrl+C`.
PowerShell: при блокировке `npm.ps1` используйте `npm.cmd`; копирование файла —
`Copy-Item .env.example .env.local`. Git удобнее запускать во втором терминале.

Без `.env.local` приложение не запустится: база обязательна, моков больше нет. Схему в базе поднимает миграция — команды в разделе «База и миграции».

## База и миграции

Схема создаётся миграциями из `supabase/migrations/`:

```text
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Миграция `supabase/migrations/20261215115757_init_schema.sql` создаёт:

| Таблица | Что хранит |
| --- | --- |
| `public.profiles` | профиль пользователя: имя и роль `guest` / `admin` |
| `public.hotels` | справочник отелей: название и контакты |
| `public.bookings` | бронь: гость, отель, даты заезда и выезда, статус, готовность, вариант переноса |

Плюс триггеры (`bookings_before_write`, `profiles_before_update`, `handle_new_user`), функцию `is_admin()`, RLS-политики, явные `grant` и стартовый отель `отель Sunflower`.

## Вход и роли

- Вход и выход — через Supabase Auth (`app/login`, `app/actions/auth.ts`). Токены лежат в httpOnly-cookies, обновление access-токена делает `proxy.ts`.
- Роль хранится в `public.profiles.role`, а не в `user_metadata` и не в localStorage.
- **Гость** (`guest`): видит свою бронь, меняет только вариант переноса заезда (`delay_option`) и своё имя.
- **Администратор** (`admin`): полный CRUD над бронями (`/bookings/new`, `/bookings/[id]/edit`) и справочником отелей.
- Профиль создаётся автоматически при регистрации. Чтобы назначить администратора — `update public.profiles set role = 'admin' where id = '<id>'`.

## Экраны и состояния

| Экран | Адрес |
| --- | --- |
| Вход | `/login` |
| Экран блокировки с виджетом брони | `/` |
| Помощь | `/help` |
| Управление бронью | `/transfer` |
| Итог переноса | `/transfer?state=success` |
| Профиль | `/profile` |
| Брони отеля (админ) | `/bookings` |
| Новая бронь (админ) | `/bookings/new` |
| Бронь (админ, правка) | `/bookings/[id]/edit` |

Состояния включаются параметром `?state=`:

| Адрес | Что показывает |
| --- | --- |
| `/?state=loading` | скелетон виджета |
| `/?state=empty` | виджет без брони |
| `/?state=error` | ошибка загрузки брони |
| `/help?state=loading` | скелетон контактов |
| `/help?state=error` | ошибка загрузки контактов |
| `/transfer?state=error` | ошибка отправки переноса |
| `/transfer?state=success` | итог переноса (нужен сохранённый `delay_option`) |

Пустое состояние показывается по реальному ответу базы: у гостя без брони — виджет «Брони пока нет» со ссылкой на помощь, у администратора без броней — список с предложением создать первую.

## Продукт в интернете

Прод: **https://sunflower-tau-dun.vercel.app** — проект Vercel `sunflower`.

Переменные окружения заданы в настройках проекта: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Config — их значение и так видно
браузеру), `MONITOR_PROBE_KEY` (Secret) и `ANTHROPIC_API_KEY` (Secret) с
`ANTHROPIC_BASE_URL`, `ANTHROPIC_MODEL` (Config) для LLM-функции. Миграции из
`supabase/migrations/` применены в базе. Мониторинг, откат и проверочные
снимки — в [docs/rollback.md](docs/rollback.md).

Репозиторий `tanyapetr13/example_new` подключён к проекту в Vercel
(Settings → Git), прод обновляется автодеплоем при пуше в `main`.
Порядок деплоя и список переменных, которые читает код, — в
[docs/deploy.md](docs/deploy.md).

## LLM-функция

Гость описывает задержку словами, сервер подсказывает вариант переноса:
`POST /api/llm/suggest-delay` → `option`, `optionLabel`, `reason`.
Подсказка не ломает сценарий: при сбое модели гость выбирает вариант вручную.

Контракт, тест-набор из 10 запросов и результат прогона — в
[docs/llm-evals.md](docs/llm-evals.md) и
[docs/llm-evals-report.json](docs/llm-evals-report.json).

```text
npm run test:llm   # живой прогон набора по модели, отчёт в docs/
```

## Команды и проверки

Все команды соответствуют скриптам в `package.json` → `scripts` один в
один.

| Команда | Что делает |
| --- | --- |
| `npm ci` | установка зависимостей по `package-lock.json` (не скрипт проекта) |
| `npm run dev` | локальный сервер, http://localhost:3000 |
| `npm run build` | production-сборка |
| `npm run start` | запуск уже собранной сборки |
| `npm run typecheck` | проверка типов, `tsc --noEmit` |
| `npm test` | юнит-тесты Vitest |
| `npm run test:watch` | юнит-тесты в watch-режиме |
| `npm run test:e2e` | e2e Playwright, свой сервер на 127.0.0.1:3100 |
| `npm run test:llm` | живой прогон тест-набора LLM-функции по модели |
| `npm run screenshots` | скриншоты экранов |
| `npm run record-demo` | запись экрана сценария |

Десять строк с `npm run` — это ровно десять скриптов из
`package.json` → `scripts`.

```text
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

CI запускает typecheck, тесты и сборку на push/PR. E2E поднимает свой сервер на 3100.

Тесты по acceptance criteria: `tests/unit/acceptance.test.ts` (AC-1, 6, 7, 8, 9, 11)
и `tests/e2e/acceptance.spec.ts` (AC-1, 2, 6, 8, 10). Живые e2e требуют
`DEMO_PASSWORD` — без него они пропускаются:

```text
DEMO_PASSWORD=<пароль тестового пользователя> npm run test:e2e
```

Проверка LLM-функции на живом ответе модели (нужен `LLM_E2E_ENABLED`):

```text
LLM_E2E_ENABLED=1 DEMO_PASSWORD=<пароль> npx playwright test tests/e2e/llm-suggest.spec.ts
```

## Скриншоты

Скриншоты снимаются с живой базой, поэтому нужен запущенный `npm run dev`
и `DEMO_PASSWORD` — пароль тестового пользователя:

```text
npm run dev
# в другом терминале
DEMO_PASSWORD=<пароль> npm run screenshots
```

Скриншоты — в [docs/screens](docs/screens): экран блокировки с виджетом гостя,
пустое состояние, «Помощь», «Управление бронью», итог переноса, профиль, вход,
список броней администратора и «Новая бронь» на 390 и 1440 px.

## Аудит секретов

```text
gitleaks git --redact --report-format json --report-path report.json
```

Отчёт по всей истории — в [docs/security-gitleaks.json](docs/security-gitleaks.json).

## Запись экрана

Запись сценария: вход под каждой ролью, CRUD брони, ошибка формы, ошибка сервера,
пустое состояние, выход из аккаунта.

```text
# в отдельном терминале
npm run dev
# в другом
DEMO_PASSWORD=<пароль тестового пользователя> npm run record-demo
```

Скрипт `scripts/record-demo.mjs` снимает видео (WebM) и кадры в `DEMO_OUT`.
Готовые материалы этой КТ — в [docs/demo](docs/demo): `sunflower-demo.webm` (2:23)
и кадры `01…11`.

Сценарий записи:

| Кадр | Что показано |
| --- | --- |
| `01-admin-list` | вход администратором, список всех броней |
| `02-form-errors` | ошибка формы: выезд раньше заезда, готовность 150 |
| `03-admin-created` | успешное создание брони |
| `04-admin-edited` | изменение брони |
| `05-admin-deleted` | удаление брони |
| `06-signed-out` | выход из аккаунта |
| `07-guest-booking` | вход гостем, своя бронь |
| `08-guest-transfer-success` | перенос заезда гостем |
| `09-guest-empty` | пустое состояние — у гостя нет брони |
| `10-server-error` | ошибка сервера: бронь удалена, гость шлёт перенос |
| `11-guest-empty-after-delete` | главный экран гостя после удаления брони |

## Переменные окружения

Имена — без значений. Полный шаблон с комментариями — в
[.env.example](.env.example). Реальные `.env*` в репозиторий не попадают.

### Нужны, чтобы приложение запустилось

| Имя | Где читается | Что это |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `lib/supabase/config.ts` | адрес проекта Supabase, например `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `lib/supabase/config.ts` | publishable key проекта Supabase |

Обе переменные с префиксом `NEXT_PUBLIC_` попадают в браузер — поэтому в
них только адрес проекта и publishable key, никаких секретных ключей.
Секретность данных обеспечивает RLS в базе, а не скрытие переменной.

### Нужны для LLM-функции (подсказка варианта переноса)

| Имя | Где читается | Что это |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | `lib/llm/client.ts` | серверный ключ модели |
| `ANTHROPIC_BASE_URL` | `lib/llm/client.ts` | адрес API модели; по умолчанию `https://api.anthropic.com` |
| `ANTHROPIC_MODEL` | `lib/llm/client.ts` | имя модели |
| `LLM_MODE` | `lib/llm/client.ts` | `fixture` — отвечать без сети; в проде не задана |
| `LLM_TIMEOUT_MS` | `lib/llm/client.ts` | таймаут ответа модели; по умолчанию 30000 |
| `LLM_MAX_ATTEMPTS` | `lib/llm/client.ts` | число попыток; по умолчанию 2 |

### Нужна для проверки мониторинга

| Имя | Где читается | Что это |
| --- | --- | --- |
| `MONITOR_PROBE_KEY` | `lib/monitoring.ts` | ключ маршрута `GET /api/monitor/probe`; без ключа — `401` |

### Только для локальных проверок

| Имя | Где читается | Что это |
| --- | --- | --- |
| `DEMO_PASSWORD` | `tests/e2e/*`, `scripts/*.mjs` | пароль тестового пользователя для e2e, скриншотов и записи |
| `DEMO_OUT` | `scripts/record-demo.mjs` | куда складывать видео и кадры |
| `DEMO_BASE_URL` | `scripts/record-demo.mjs` | адрес приложения для записи |
| `BASE_URL` | `scripts/screenshots.mjs` | адрес приложения для скриншотов |
| `LLM_E2E_ENABLED` | `tests/e2e/llm-suggest.spec.ts` | включает проверку подсказки в браузере |
| `COURSE_DEMO` | `playwright.config.ts` | режим демонстрации для e2e |
| `CI` | `playwright.config.ts` | признак CI: меняет число повторов и переиспользование сервера |

### В Vercel

Прод-проект `sunflower`: `NEXT_PUBLIC_SUPABASE_URL` и
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Config; `MONITOR_PROBE_KEY` и
`ANTHROPIC_API_KEY` — Secret; `ANTHROPIC_BASE_URL`, `ANTHROPIC_MODEL` —
Config. Подробнее — в [docs/deploy.md](docs/deploy.md).

## Карта
- `app/page.tsx` — экран блокировки: часы, дата, виджет брони и фотоподложка.
- `app/login/page.tsx` — вход.
- `app/help/page.tsx` — «Помощь»: контакты отеля и управление бронью.
- `app/transfer/page.tsx` — форма переноса, ошибка и итог.
- `app/bookings/page.tsx` — список броней администратора.
- `app/bookings/new`, `app/bookings/[id]/edit` — CRUD брони для администратора.
- `app/profile/page.tsx` — профиль гостя или администратора.
- `app/actions/auth.ts`, `app/actions/bookings.ts` — серверные действия: вход, выход, CRUD брони, перенос заезда.
- `lib/supabase/` — клиенты Supabase, httpOnly-cookies, разбор сессии.
- `lib/data.ts` — запросы к `profiles` / `hotels` / `bookings` под RLS.
- `lib/validation.ts`, `lib/errors.ts` — проверка входных данных и дружелюбные ошибки на русском.
- `lib/datetime.ts` — даты в `Europe/Moscow`.
- `components/` — каркас экрана (`app-shell`), нижняя панель (`tab-bar`), виджет, формы, скелетоны, панели состояний.
- `components/ui/button.tsx` — локальная адаптация shadcn/ui на Radix с asChild.
- `app/globals.css` — токены Tailwind 4 через `@theme` и градиенты панели/прогресса.
- `instrumentation.ts`, `lib/monitoring.ts` — мониторинг серверных ошибок.
- `app/api/monitor/probe/route.ts` — намеренная ошибка для проверки мониторинга.
- `lib/llm/` — LLM-функция: контракт, клиент модели, тест-набор.
- `app/api/llm/suggest-delay/route.ts` — серверный маршрут подсказки варианта.
- `components/delay-helper.tsx` — блок «Подсказать вариант» на экране переноса.
- `public/widget-photo.png` — фотоподложка виджета, вырезанная из макета.
- `supabase/migrations/` — миграции схемы.
- `tests/unit` и `tests/e2e` — проверки; `docs/screens` — скриншоты.
- `docs/specs` — спецификации фич; `docs/schema.md` — схема; `docs/security.md` — доступ и живые ответы API.
- `docs/llm-evals.md` — LLM-функция, контракт и тест-набор.
- `docs/deploy.md` — деплой на Vercel: репозиторий, домен, переменные окружения.
- `docs/review-checklist.md` — чек-лист ревью чужого diff; `docs/review-pr1.md` — разбор своего PR.
- `.github/workflows/ci.yml` — CI.

Не коммитить реальные `.env`, ключи и тестовые пароли. `.env.example` содержит только имена. В `NEXT_PUBLIC_*` — только publishable key. Публикация репозитория на GitHub не заменяет деплой на Vercel.
