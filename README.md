# RMRP Оверлей ГИБДД

Создатель: **akeroks**

Оверлей-шпаргалка поверх игры. Insert или F7 (для клавиатур 75% без Insert) показывают и скрывают панель справа сверху.
Игра должна быть в режиме «Окно без рамки».

## Установщик через GitHub
1. Создайте репозиторий и загрузите все файлы проекта (включая папки `.github` и `build`).
2. Вариант А: вкладка Actions → «Build Windows installer» → Run workflow. Готовый `Setup.exe` будет в Artifacts.
3. Вариант Б: создайте тег, и установщик появится в Releases:
   `git tag v1.0.0 && git push origin v1.0.0`

## Настройки
После первого запуска появляется `%APPDATA%\rmrp-gibdd-overlay\config.json`
(hotkeys, width, opacity, margin). Клавиши задаются списком, например `"hotkeys": ["Insert", "F7", "Alt+Q"]`. Перезапустите приложение после правки.

## Локально
`npm install`, затем `npm start` (или `start.bat`). Установщик локально: `npm run dist`.

## Иконка
`build/icon.ico` (256×256) и `build/icon.png` лежат в проекте. Чтобы поставить свою, замените оба файла. Иконка вшивается в exe скриптом `build/afterPack.js`.
