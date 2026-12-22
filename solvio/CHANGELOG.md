# SOLVIO — история изменений

## 2026-12-22 — v0.2 Monochrome Converter
- Предыдущая главная страница заменена интерфейсом конвертера файлов.
- Удалены цветные акценты, градиенты и прежние блоки категорий/поддержки.
- Добавлены все 12 направлений PDF / Excel / JPG / DOC.
- Добавлены выбор файла, drag-and-drop, выбор направления и сброс.
- Сохранена резервная ветка до изменения.
- Реальная конвертация не подключена.

## 2026-12-22 — v0.1 Desktop Homepage
- Первая версия главной страницы сохранена в истории Git и резервной ветке.


## 2026-12-22 — v0.3 Additional Converters
- Добавлена отдельная страница конвертера валют с онлайн-курсами и поддержкой 14 валют.
- Добавлена отдельная страница преобразования чисел в слова на русском, узбекском и английском языках.
- Добавлен денежный режим «сумма прописью» для сумов.
- В навигацию страницы файлов добавлены ссылки на новые инструменты.
- Создана резервная ветка `backup/solvio-before-tools-addition-2026-12-22`.
- Внешняя публикация и ручная проверка в Windows ещё не подтверждены.


## 2026-12-22 — Web Tools catalog redesign
- Главная SOLVIO перестроена по пользовательскому референсу iScanner Web Tools.
- Добавлена сетка из 22 карточек отдельных преобразований Word, Excel, PPT, Image, PNG, JPG, PDF, HEIC и RTF.
- Выбор карточки показывает отдельную панель загрузки файла; поддерживаются file picker и drag-and-drop.
- Сохранены переходы к конвертеру валют и чисел прописью.
- Создана резервная ветка `backup/solvio-before-iscanner-style-2026-12-22`.
- Backend файловой конвертации не подключён.


## 2026-12-22 — Color badges, groups and Excel to DOC
- Добавлены цветные бейджи PDF/JPG/DOC/XLS/PPT/TXT/PNG в стиле референса.
- 23 инструмента распределены по шести группам исходного формата.
- Добавлено направление Excel to DOC.
- Создана резервная ветка `backup/solvio-before-color-grouping-2026-12-22`.


## 2026-12-22 — Popularity-first grouping
- PDF-группа перемещена на первое место.
- Порядок групп: PDF, Word, JPG, Excel, PowerPoint, другие изображения, RTF.
- Карточки внутри групп пересортированы: наиболее типичные направления стоят первыми.
- Создана резервная ветка `backup/solvio-before-priority-order-2026-12-22`.


## 2026-12-22 — Favorites and drag sorting
- Добавлен блок избранного со звёздочками на карточках.
- Добавлена перетаскиваемая сортировка избранного, групп и карточек внутри групп.
- Порядок сохраняется в localStorage браузера.
- Добавлена кнопка сброса к исходному порядку.
- Создана резервная ветка `backup/solvio-before-favorites-drag-sort-2026-12-22`.


## 2026-12-22 — Square tiles and heart favorites
- Карточки конвертеров и плитки избранного сделаны квадратными.
- В избранном показываются иконка документа, цветной форматный бейдж и название операции.
- Звёздочки заменены контурными/красными сердечками.
- Добавлено удаление из избранного красным сердцем непосредственно на плитке.


## 2026-12-22 — Refined hearts and compact tiles
- Replaced typographic heart glyphs with crisp inline SVG heart icons.
- Removed circular border/background around favorite controls.
- Reduced converter tile grid and favorite tiles substantially while preserving square proportions and core interactions.
- Kept drag sorting, favorites, and local preference storage unchanged.
- Backup: `backup/solvio-before-heart-size-refine-2026-12-22`.


## 2026-12-22 — Restore vivid format icons
- Added distinct colored fills and matching line accents to document icons by target format.
- Applied matching color treatment to document icons in favorites.
- Kept compact dimensions, SVG hearts, grouping, drag-and-drop and local storage unchanged.
