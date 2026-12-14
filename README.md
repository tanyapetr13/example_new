# Стартовый проект · Техническая грамотность

Это содержимое GitHub template для индивидуального проекта по силлабусу. Работает без базы и ключей. Здесь намеренно нет готовой фичи, авторизации и LLM: их вы создаёте на занятиях.

## Что понадобится
- Node.js **24 LTS** (версия закреплена в `.nvmrc` и в `package.json` → `engines`), npm идёт вместе с Node.
- git.
- База данных и ключи для запуска **не нужны**: проект работает без `.env.local`.

## Запуск
```text
git clone <адрес вашего репозитория>
cd <папка репозитория>
node -v
npm ci
npm run dev
```

`node -v` должен показать `v24.x`. Если версия другая, переключитесь на 24:

```text
nvm install 24
nvm use 24
```

Для nvm-windows те же команды с точной версией: `nvm install 24.11.0`, затем `nvm use 24.11.0`.

Откройте адрес из терминала (обычно http://localhost:3000). Остановить сервер — `Ctrl+C`.
PowerShell: при блокировке `npm.ps1` используйте `npm.cmd`. Git удобнее запускать во втором терминале.

Измените заголовок в `app/page.tsx` и цвет `--color-primary` в `app/globals.css` руками.

## Проверки
```text
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

CI запускает эти же проверки на push/PR. E2E поднимает свой сервер на 3100. Smoke-тест — пример инструмента, не закрывает будущий сценарий КТ-4.

## Карта
- app/page.tsx — старт; app/api/health/route.ts — серверный маршрут для Network.
- components/course-card.tsx — компонент с props для МЗ-2, не button.tsx.
- components/ui/button.tsx — локальная адаптация shadcn/ui на Radix с asChild.
- app/globals.css — токены Tailwind 4 через @theme.
- PRODUCT.md, CLAUDE.md, DESIGN.md, DECISIONS.md — заполнить под свой продукт.
- tests/unit и tests/e2e, .github/workflows/ci.yml — работающие примеры проверок.
- docs и supabase/migrations — заготовки следующей работы.

Не коммитить реальные .env, ключи и тестовые пароли. .env.example содержит только имена. Публикация репозитория на GitHub не заменяет деплой на Vercel. Баллы и сроки — по выданному силлабусу.

[Карта пяти пар](docs/course-map.md) · [Результат проверки исходной заготовки](docs/verification.md).
