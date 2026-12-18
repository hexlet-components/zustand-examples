<div align="center">

<a href="https://hexlet.io/?utm_source=github&utm_medium=link&utm_campaign=zustand-examples">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Hexlet/brand-assets/master/images/svg/hexlet_wordmark_white_rus.svg">
        <img src="https://raw.githubusercontent.com/Hexlet/brand-assets/master/images/svg/hexlet_wordmark_primary_rus.svg" alt="Хекслет" height="64">
    </picture>
</a>

# Примеры к курсу по Zustand

[![CI](https://github.com/hexlet-components/zustand-examples/actions/workflows/ci.yml/badge.svg)](https://github.com/hexlet-components/zustand-examples/actions/workflows/ci.yml)
[![Check](https://github.com/hexlet-components/zustand-examples/actions/workflows/check.yml/badge.svg)](https://github.com/hexlet-components/zustand-examples/actions/workflows/check.yml)

</div>

Проект создаёт и поддерживает команда [Хекслета](https://hexlet.io/?utm_source=github&utm_medium=link&utm_campaign=zustand-examples), образовательного проекта.

Примеры к [курсу Zustand на Хекслете](https://ru.hexlet.io/courses/js-zustand). Каждый каталог содержит отдельное React-приложение на Vite.

## Примеры

| Каталог | Содержимое |
| --- | --- |
| _starter_ | Минимальное React-приложение для выполнения примеров урока. Zustand ещё не подключён |
| _first-store_ | Готовый пример урока «Первый стор». Счётчик и кнопки работают с общим состоянием |
| [_board_](board/) | Итоговая доска задач. Слайсы, подзадачи с Immer, запросы с защитой от гонки, сохранение и миграция настроек, тесты |

## Запуск

Установите Node.js 26 и pnpm 12. Из каталога репозитория установите зависимости и запустите стартовое приложение.

```bash
pnpm install --frozen-lockfile
pnpm --dir starter dev
```

Откройте адрес, который Vite напечатает в терминале. Чтобы начать работу со стором по уроку, остановите сервер и установите Zustand в стартовое приложение.

```bash
pnpm --dir starter add zustand
```

Готовый пример запускается отдельно.

```bash
pnpm --dir first-store dev
```

Для доски запустите [учебный сервер](https://github.com/hexlet-components/slow-tasks-api) на порту 3000 в отдельном терминале. Затем из каталога этого репозитория запустите приложение.

```bash
pnpm --dir board dev
```

Настройка Vite пересылает `/api` на `http://127.0.0.1:3000`. Устройство доски и сценарии проверки описаны в [_board/README.md_](board/README.md).

## Проверки

Сборка и линтер проверяют все приложения. Vitest проверяет действия доски и форму добавления задачи. Playwright проверяет приложения в браузере и подменяет ответы API, поэтому запускать сервер для тестов не нужно.

```bash
pnpm build
pnpm lint
pnpm exec playwright install chromium
pnpm test
```

Команды `pnpm test:unit` и `pnpm test:e2e` запускают эти проверки отдельно.
