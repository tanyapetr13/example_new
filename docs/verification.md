# Проверка · 15 декабря 2026

Windows, Node 26.14.0. Проверки после перехода на живую базу Supabase:
`npm run typecheck` — ок, `npm test` — 10 из 10, `npm run build` — ок
(все маршруты динамические), `npm run test:e2e` — 2 из 2.

Живая база — проект Supabase `evvovtcajzntnmfaqxty`, миграция
`supabase/migrations/20261215115757_init_schema.sql` применена.
Проверки RLS и серверной валидации — реальными запросами к REST API,
ответы в `docs/security.md`.

Проверено вручную в браузере: вход под обеими ролями, создание, изменение
и удаление брони, ошибка формы с русскими подсказками, ошибка сервера
(бронь удалена, гость отправляет перенос), пустое состояние по реальному
ответу базы, выход из аккаунта. Запись — `docs/demo/sunflower-demo.webm` (2:23),
кадры — `docs/demo/01…11`.

Аудит секретов: `gitleaks git --redact` по всей истории — находок нет,
отчёт `[]` в `docs/security-gitleaks.json`.

Облачный деплой и другие ОС этим прогоном не проверялись.

# Проверка · 16 декабря 2026

Windows, Node 26.14.0. Перевёрстка гостевой части под четыре макета
390 × 844: экран блокировки с виджетом, «Помощь», «Управление бронью»,
итог переноса.

- `npm run typecheck` — ок.
- `npm test` — 10 из 10.
- `npm run build` — ок, все маршруты динамические (`/`, `/help`, `/transfer`,
  `/bookings`, `/bookings/new`, `/bookings/[id]/edit`, `/profile`, `/login`,
  `/api/health`).
- `npm run test:e2e` — 2 из 2 (сервер на 3100 уже запущен, `reuseExistingServer`).
- Сверка с макетами по PNG: карточка-виджет `x13–377`, `y273–660`; плитки
  159 × 102; прогресс h21; сегмент h45; карточка «Помощи» `y214–400`;
  кнопки 60 px с зазором 11; вопрос переноса 21 px с переносом строки как
  в макете; карточка итога `y168–352`, линия 108 × 2, строки y288.
  Горизонтального скролла нет, ошибок JS нет.
- Гость `guest.b@example.com` обновлён через админский интерфейс: заезд
  24 декабря 12:00, выезд 4 января 12:00, готовность 75 %; затем оформлен
  перенос «До 4 часов» — итог «до 16:00».
- `npm run screenshots` (390 × 844 и 1440 × 900) — 15 снимков в
  `docs/screens`, проблем 0. Имена: `<экран>-<ширина>.png`, состояния —
  `booking-empty`, `booking-guest`, `transfer-success`.

Браузерное демо `docs/demo` этим прогоном не переснималось: скрипт записи
по-прежнему работает в 1280 × 860 и меняет данные в живой базе.

# Проверка · 16 декабря 2026, КТ «контроль результата и доставка»

Windows, Node 26.14.0. Логи прогонов — в [test-runs](test-runs).

| Проверка | Результат | Лог |
| --- | --- | --- |
| `npm run typecheck` | ок | `test-runs/typecheck.log` |
| `npm test` | 20 из 20 (6 файлов) | `test-runs/unit.log` |
| `npm run build` | ок, 11 маршрутов | `test-runs/build.log` |
| `npm run test:e2e` | 8 из 8 | `test-runs/e2e.log` |

Тесты по acceptance criteria:

- `tests/unit/acceptance.test.ts` — AC-1, AC-6, AC-7, AC-8, AC-9, AC-11.
- `tests/e2e/acceptance.spec.ts` — AC-1, AC-2, AC-6, AC-8, AC-10 (живая база).
- `tests/e2e/lock-screen-error.spec.ts` — регрессия по багу 1.
- `tests/unit/lock-date.test.ts` — регрессия по багу 2.
- `tests/unit/monitoring.test.ts` — формат события мониторинга.

Баг разобран и починен: `/?state=error` показывал виджет вместо ошибки,
день недели на экране блокировки был со строчной буквы. Журнал —
[bugs.md](bugs.md), фикс — pull request №1, скриншоты до/после — `docs/bugs/`.

Продукт в интернете: https://sunflower-tau-dun.vercel.app — вход гостя и
виджет отдают живые данные из Supabase, ошибок в консоли нет.
Мониторинг поймал намеренную ошибку (`docs/monitoring/prod-error-event.json`),
Instant Rollback вернул рабочую версию (`docs/rollback/*.json`).
Подробности — в [rollback.md](rollback.md).

Ревью: чек-лист разбора чужого diff — [review-checklist.md](review-checklist.md),
разбор собственного pull request №1 — [review-pr1.md](review-pr1.md)
(комментарий оставлен в PR: https://github.com/tanyapetr13/example_new/pull/1#issuecomment-7765854379).

Аудит секретов повторён после последних коммитов:
`gitleaks git --redact` по 25 коммитам — находок нет, отчёт `[]`
(`docs/security-gitleaks.json`).

# Проверка · 16 декабря 2026, LLM-функция

Windows, Node 26.14.0. Модель `claude-sonnet-5-5` через прокси
`ANTHROPIC_BASE_URL`.

| Проверка | Результат | Лог |
| --- | --- | --- |
| `npm run typecheck` | ок | `test-runs/typecheck.log` |
| `npm test` | 44 из 44 (9 файлов) | `test-runs/unit.log` |
| `npm run build` | ок, 12 маршрутов | `test-runs/build.log` |
| `npm run test:e2e` | 8 из 8, 3 пропущены | `test-runs/e2e.log` |
| `npm run test:llm` | 10 из 10, трудных 4 из 4 | `llm-evals-report.json` |

LLM-функция: `POST /api/llm/suggest-delay` подбирает вариант переноса по
тексту гостя и объясняет выбор. Проверено на проде
https://sunflower-tau-dun.vercel.app — живые ответы модели по шести запросам
и подсказка в браузере на 390 × 844 (`docs/screens/llm-helper-390.png`),
ошибок в консоли нет.

Ключевой сценарий на проде целиком: вход гостем → виджет брони → «Помощь» →
«Управление бронью» → LLM-подсказка «До 4х часов» → подтверждение
переноса → итог «Сообщение отправлено, время заезда до 16:00». Ошибок в
консоли нет.

Контракт, набор из 10 запросов и критерии — в [llm-evals.md](llm-evals.md).
