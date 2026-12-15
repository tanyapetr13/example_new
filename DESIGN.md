# Дизайн-система Sunflower

## UI-kit

Ссылка: **https://www.figma.com/design/equB2vGTB6Q3Ph314lpmZY/Заселение-в-отель?node-id=468-4335**

Доступ на просмотр: файл открывается по ссылке без запроса доступа.
Дата сверки: 15 декабря 2026.

Источник значений — скриншоты панели Variables и четыре PNG-макета экранов (390 × 844). Цвета и радиусы перенесены из переменных один в один; шрифты заданы в макетах: **SF Pro Display** — основной, **Ubuntu** — заголовки разделов. Размеры текста, отступы и тени измерены по PNG-макетам.

## Токены

Все значения объявлены в `app/globals.css` в блоке `@theme` (Tailwind v4). В компонентах используются только классы токенов.

| Токен | Значение | Переменная / стиль в UI-kit |
| --- | --- | --- |
| `--font-sans` | `-apple-system, BlinkMacSystemFont, "SF Pro Display", var(--font-inter), "Segoe UI", sans-serif` | Основной шрифт SF Pro Display; Inter — открытый запасной на не-Apple платформах |
| `--font-heading` | `var(--font-ubuntu), "SF Pro Display", sans-serif` | Заголовки разделов: Ubuntu (подключена через `next/font/google`) |
| `--color-primary` | `#29b5e4` | `app color/blue` |
| `--color-primary-hover` | `#169cc9` | `app color/dark blue` |
| `--color-on-primary` | `#ffffff` | `base color/white` |
| `--color-accent` | `#408ae7` | `app color/average` — заголовок экрана и ссылки |
| `--color-violet` | `#5b59ec` | `app color/violet` — начало градиента |
| `--color-surface` | `#ffffff` | `base color/white` — карточки и кнопки |
| `--color-canvas` | `#f8fdff` | `app color/light blue` — фон экрана |
| `--color-muted` | `#daf6ff` | `app color/light blue 2` — выбранный вариант, скелетоны |
| `--color-line` | `#daf6ff` | Отдельной переменной нет; взята `light blue 2` для тонких границ |
| `--color-ink` | `#191919` | `base color/black` |
| `--color-secondary` | `rgb(25 25 25 / 0.7)` | `icon and second text` = `black_text` 70% |
| `--color-danger` | `#b3261e` | В ките нет статусных цветов; расширение для ошибок |
| `--color-success` | `#1f7a3d` | В ките нет статусных цветов; расширение для успеха |
| `--radius-control` | `10px` | `radius 10` |
| `--radius-card` | `20px` | `main radius` |
| `--radius-pill` | `60px` | `radius 60` — кнопки и бейджи |
| `--text-display` | `clamp(2.5rem, 5vw, 3.5rem)` | Заголовок экрана, Ubuntu Bold (≈ 40 px в макете) |
| `--text-title` | `1.5rem` | Заголовок раздела, Ubuntu Bold (≈ 23 px в макете) |
| `--text-subtitle` | `clamp(1.3125rem, 5.6vw, 1.375rem)` | Название отеля, вопрос, заголовок успеха (≈ 22 px) |
| `--text-body` | `1.0625rem` | Основной текст, кнопки, контакты (≈ 17–18 px) |
| `--text-caption` | `0.875rem` | Подписи, сноски, проценты (≈ 14 px) |
| `--shadow-card` | `0 8px 30px rgb(25 25 25 / 0.08)` | Мягкая тень карточек из макетов |
| `--shadow-control` | `0 8px 24px rgb(25 25 25 / 0.1)` | Тень белых кнопок и полей |
| `--shadow-button` | `0 8px 24px rgb(41 181 228 / 0.35)` | Цветная тень основной кнопки |
| `--spacing-page` | `1.25rem` | Поля страницы по краям (20 px) |
| `--spacing-section` | `2rem` | Расстояние между блоками (32 px) |
| `--spacing-stack` | `0.75rem` | Расстояние внутри блока (12 px) |

## Расхождения с UI-kit

1. **SF Pro Display в вебе.** Это системный шрифт Apple, отдельно для веба не распространяется. Стек начинается с `-apple-system` / `BlinkMacSystemFont`: на Apple-устройствах отрисуется SF Pro, на Windows и Android подключится Inter из `next/font/google` как ближайший открытый аналог. Скриншоты в `docs/screens` сняты на Windows, поэтому основной текст на них набран Inter.
2. **Статусные цвета.** В переменных кита нет красного и зелёного. Для ошибки и успеха добавлены `danger` и `success`, проверенные на контраст 4.5:1; в остальном палитра совпадает с китом.
3. **Цвет линий.** Отдельной переменной линии в ките нет; `line` взята из `app color/light blue 2`, чтобы границы карточек оставались в палитре.
4. **Шкала отступов.** В переменных кита только `gap = 2` (мелкий зазор для иконок) и радиусы. Шкала 4 / 8 / 12 / 16 / 24 / 32 px и отступы страницы измерены по макетам 390 × 844.
5. **Размеры текста.** В Variables текстовых переменных нет; размеры сняты по высоте букв в PNG-макетах. `display` и `subtitle` слегка плавают по `clamp`, чтобы на 375 px длинный заголовок успеха не переносился на третью строку.
6. **Тени.** В Variables теней нет; мягкие тени карточек и кнопок подобраны по макетам.
7. **Каркас экранов.** Нижняя таб-панель с градиентом и фото-фон виджета в веб-версию не переносились: экраны остаются веб-страницами с теми же токенами. Градиент из макетов используется в прогрессе брони: `from-violet via-accent to-primary`.

## Правила

- Цвета — только классы из таблицы: `bg-primary`, `text-accent`, `text-ink`, `border-line` и другие.
- Шрифт — только `font-sans` (по умолчанию через `body`) и `font-heading` для заголовков экрана и разделов.
- Типографика — только `text-display`, `text-title`, `text-subtitle`, `text-body`, `text-caption`.
- Радиусы — только `rounded-control`, `rounded-card`, `rounded-pill`.
- Тени — только `shadow-card`, `shadow-control`, `shadow-button`.
- Градиент — только `bg-linear-to-r from-violet via-accent to-primary`.
- Отступы — из шкалы 4 / 8 / 12 / 16 / 24 / 32 px; для страницы и секций — `px-page`, `mt-section`, `gap-stack`.
- На 375 px отступ между карточками 16 px, с 768 px — 24 px (`gap-4 md:gap-6`).
- На экране одна основная кнопка; остальные — `outline` или `ghost`. Кнопки — пилюли (`rounded-pill`), высота 48 / 56 px.
- Карточка: `bg-surface`, `border-line`, `rounded-card`, `shadow-card`.
- Интерактивный элемент — `button` или `a`; фокус виден через `outline-primary`.
- Состояния включаются параметром адреса `?state=`; таблица адресов — в README.
- Адаптив: 375 px — база, 768 px — `md`, 1440 px — `lg`. Горизонтального скролла и обрезанного текста быть не должно.
- Пустое и ошибочное состояния всегда показывают следующее действие: кнопку, ссылку или подсказку.

## Запреты

1. Не писать в компонентах hex, rgb, hsl и именованные цвета (`#29b5e4`, `text-black`). Только токены.
2. Не использовать произвольные значения в квадратных скобках: `text-[15px]`, `bg-[#29B5E4]`, `rounded-[18px]`.
3. Не использовать стандартную палитру Tailwind (`bg-zinc-100`, `text-gray-500`) и стандартные `text-sm`, `rounded-lg`, `shadow-md`, если для категории есть свой токен.
4. Не задавать цвет или размер через `style={{ ... }}`.
5. Не подключать шрифты напрямую через `<link>` или `@font-face` в компонентах: только `next/font` и токены `--font-sans`, `--font-heading`.
6. Не делать интерактивный `div` с `onClick`: только `button`, `a` или `Button` из `components/ui`.
7. Не добавлять новый цвет, радиус, тень или размер текста без одновременной правки `app/globals.css` и этой таблицы.
8. Не менять классы стиля готовых экранов без правки DESIGN.md или токенов в том же коммите.
9. Не выводить реальные персональные данные гостей: только вымышленные моки.

## Компоненты

- `components/page-shell.tsx` — общий каркас экрана: заголовок, отступы, максимальная ширина; `compact` — строка «назад + заголовок» для внутренних экранов.
- `components/booking-card.tsx` — карточка брони с градиентным прогрессом.
- `components/booking-skeleton.tsx` — скелетон загрузки главного экрана.
- `components/state-panel.tsx` — пустое и ошибочное состояния с действием.
- `components/help-prompt.tsx` — вопрос «Нужна помощь?» с кнопками.
- `components/contact-list.tsx` — контакты отеля с иконками.
- `components/transfer-form.tsx` — форма выбора задержки.
- `components/transfer-success.tsx` — подтверждение с новым временем заезда.
- `components/ui/button.tsx` — базовая кнопка shadcn/ui на Radix: пилюля, токены цвета и тени.

## Проверка

- Скриншоты: `docs/screens/`, имя `<экран>-<состояние>-<ширина>.png`.
- Состояния: `npm run dev`, затем адреса из README.
- Стили: `npm run typecheck`, `npm test`, `npm run build`.
