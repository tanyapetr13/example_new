# Деплой на Vercel

Проект: `sunflower`, команда `tatyana12` на Vercel.
Прод-домен: **https://sunflower-tau-dun.vercel.app** (Settings → Domains,
«Valid Configuration»).

Репозиторий подключён: Settings → Git показывает
`tanyapetr13/example_new`, ветка `main`. Скриншот —
`docs/screens/vercel-git-settings.png`.

## Как происходит деплой

1. Коммит попадает в `main` на GitHub.
2. GitHub-приложение Vercel сообщает Vercel о новом коммите.
3. Vercel собирает проект: `npm ci` → `npm run build`.
4. Готовый деплой получает адрес `sunflower-<ид>.vercel.app`, затем
   `sunflower-tau-dun.vercel.app` переключается на него.

Сборка проходит и без переменных окружения: приложение стартует, но
страницы с данными показывают состояние ошибки вместо данных. Переменные
заданы в настройках проекта (Settings → Environment Variables), поэтому
прод работает.

## Переменные окружения, которые читает код

Имена — без значений. Где читаются:

| Имя | Где читается | Тип в Vercel | Попадает в браузер |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `lib/supabase/config.ts` | Config | да |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `lib/supabase/config.ts` | Config | да |
| `MONITOR_PROBE_KEY` | `lib/monitoring.ts` | Secret | нет |
| `ANTHROPIC_API_KEY` | `lib/llm/client.ts` | Secret | нет |
| `ANTHROPIC_BASE_URL` | `lib/llm/client.ts` | Config | нет |
| `ANTHROPIC_MODEL` | `lib/llm/client.ts` | Config | нет |
| `LLM_MODE` | `lib/llm/client.ts` | не задана в проде | нет |
| `LLM_TIMEOUT_MS` | `lib/llm/client.ts` | не задана в проде | нет |
| `LLM_MAX_ATTEMPTS` | `lib/llm/client.ts` | не задана в проде | нет |

`NEXT_PUBLIC_*` — Config, а не Secret: значение всё равно попадает в
браузер, секретность обеспечивает RLS в Supabase. В них только адрес
проекта и publishable key.

Остальные имена в коде — только для локальных проверок и не заданы в
Vercel: `DEMO_PASSWORD` (тесты e2e), `LLM_E2E_ENABLED` (живой прогон
LLM в браузере), `CI` (Playwright).

## Если сборка упала

1. Открыть деплой в Vercel → вкладка Logs.
2. Посмотреть, на каком шаге упало: `npm ci` (зависимости) или
   `npm run build` (сборка).
3. Проверить переменные окружения: Settings → Environment Variables.
4. Исправить и запушить в `main` — Vercel соберёт заново.

## Проверка после деплоя

```text
GET https://sunflower-tau-dun.vercel.app/api/health
GET https://sunflower-tau-dun.vercel.app/api/monitor/probe?key=<MONITOR_PROBE_KEY>
```

Первый отвечает `200 {"ok":true,…}`, второй — `200` с событием
мониторинга в логах. Без ключа второй отвечает `401`.

## Откат

Instant Rollback в Vercel возвращает предыдущий деплой, но алиас
`sunflower-tau-dun.vercel.app` после этого остаётся на старом. Алиас
переключается вручную:

```text
vercel alias set <деплой> sunflower-tau-dun.vercel.app
```

Подробно — в [rollback.md](rollback.md).

## Скриншоты

| Файл | Что на нём |
| --- | --- |
| `docs/screens/vercel-git-settings.png` | Settings → Git с подключённым `tanyapetr13/example_new` |
| `docs/screens/vercel-domains.png` | Settings → Domains: `sunflower-tau-dun.vercel.app`, Valid Configuration |
