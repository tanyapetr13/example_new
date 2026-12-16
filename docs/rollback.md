# Откат и мониторинг

## Продукт в интернете

- Проект Vercel: `sunflower` (команда `tatyana12`).
- Публичный адрес: **https://sunflower-tau-dun.vercel.app**
- Проверка: `GET /api/health` → `200 {"ok":true,…}`.

Переменные окружения перенесены в настройки проекта (production, preview,
development):

| Переменная | Тип | Значение |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Config (не секрет) | URL проекта Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Config (не секрет) | publishable key |
| `MONITOR_PROBE_KEY` | Secret | ключ проверки мониторинга |
| `ANTHROPIC_API_KEY` | Secret | серверный ключ модели для LLM-функции |
| `ANTHROPIC_BASE_URL` | Config | адрес API модели (прокси) |
| `ANTHROPIC_MODEL` | Config | имя модели |

`NEXT_PUBLIC_*` не может быть Secret — Vercel предупреждает об этом, и это
верно: значение всё равно попадает в браузер. Секретность обеспечивает RLS в
Supabase, а не скрытие переменной.

Миграции из репозитория уже применены в базе проекта Supabase
`evvovtcajzntnmfaqxty` (файл
`supabase/migrations/20261215115757_init_schema.sql`, применён 15 декабря).
Повторный `db push` не нужен: `docs/schema.md` описывает применённую схему,
живые проверки RLS — в `docs/security.md`.

## Мониторинг

В корне проекта — `instrumentation.ts` с обработчиком `onRequestError`:
любая серверная ошибка печатается в логи одной JSON-строкой
(`lib/monitoring.ts`, формат `sunflower.server-error`).

| Файл | Что это |
| --- | --- |
| `instrumentation.ts` | точка подключения мониторинга Next.js |
| `lib/monitoring.ts` | формат события и проверка ключа |
| `app/api/monitor/probe/route.ts` | намеренная ошибка для проверки канала |
| `tests/unit/monitoring.test.ts` | тесты формата события и ключа |
| `docs/monitoring/prod-error-event.json` | пойманное событие с прода |

### Как поймано событие

1. Ключ проверки добавлен в настройки проекта: `MONITOR_PROBE_KEY`.
2. Запрос `GET /api/monitor/probe?key=<MONITOR_PROBE_KEY>` → `500`.
3. В Runtime Logs появилось событие:
   `{"source":"sunflower.server-error","message":"Проверка мониторинга: намеренная ошибка в коде продукка",…}`.

Без правильного ключа маршрут отвечает `401` — намеренную ошибку нельзя
вызвать из интернета.

## Откат (Instant Rollback)

Порядок проверки:

1. Из `main` собрана сломанная версия: `GET /api/health` отдаёт
   `{"ok":false,…}` — снимок `docs/rollback/before-rollback-health.json`.
2. `vercel rollback` на предыдущий деплой:
   `sunflower was rolled back to dpl_DD1T94Lqs6ea3hzMCVRYdvFeu6s7` — прод
   снова отдаёт `{"ok":true,…}`, снимок `docs/rollback/after-rollback-health.json`.
3. Автодеплой возвращён: свежая сборка из `main` снова обслуживает прод,
   снимок `docs/rollback/after-autodeploy-health.json`.

Откат меняет только продакшен-деплой: код, база и переменные окружения не
трогаются, поэтому откат безопасен и обратим — следующий деплой снова
собирает `main`.

### Про автодеплой

Связка Vercel ↔ GitHub настроена: GitHub-приложение Vercel установлено на
аккаунт, репозиторий `tanyapetr13/example_new` подключён к проекту
`sunflower` (Settings → Git, ветка `main`). Проверено: коммит `65305e7`
(`docs: деплой на Vercel — репозиторий, домен и переменные окружения`)
вызвал деплой `sunflower-1l4bw779j-tatyana12.vercel.app` без ручной
команды.

Одна нюанс: после Instant Rollback новые деплои приходят в состоянии
STAGED — Vercel не промотит их сам, пока промоушен не разрешён вручную.
Тогда прод переключается один раз:

```text
vercel promote <деплой>
```

Подробно о деплое — в [deploy.md](deploy.md).

Если GitHub-приложение Vercel будет удалено с аккаунта, автодеплой
остановится, и прод снова обновляется вручную: `git push origin main` →
`vercel deploy --prod`.

### Алиас прода

После Instant Rollback алиас `sunflower-tau-dun.vercel.app` остался на
предыдущем деплое: откат меняет прод-деплой, но не переключает алиас.
Прод снова указывает на свежую сборку после `vercel alias set
<деплой> sunflower-tau-dun.vercel.app`. Проверено: `GET /api/llm/suggest-delay`
на алиасе отвечает `200`, а `GET /api/health` — `200 {"ok":true,…}`.

## Скриншоты и логи

| Файл | Что внутри |
| --- | --- |
| `docs/rollback/before-rollback-health.json` | прод со сломанной версией |
| `docs/rollback/after-rollback-health.json` | прод после Instant Rollback |
| `docs/rollback/after-autodeploy-health.json` | прод после возврата автодеплоя |
| `docs/monitoring/prod-error-event.json` | событие мониторинга с прода |
