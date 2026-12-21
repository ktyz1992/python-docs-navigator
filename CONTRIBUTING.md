# Contributing / Как помочь проекту

Спасибо за интерес! Самая полезная помощь — **данные**: подробные карточки, исправления долей, ролей и сложности, новые темы и пакеты.
Thanks for your interest! The most valuable contributions are **data**: detailed cards, corrections to shares, roles and difficulty, new topics and packages.

## Быстрый старт / Quick start

1. Сделайте fork и клонируйте репозиторий. / Fork and clone the repository.
2. Всё находится в одном файле `python-docs-navigator.user.js`. / Everything lives in a single file.
3. Для проверки без браузера: `node --check python-docs-navigator.user.js`. / Syntax check without a browser.
4. Для проверки в браузере откройте файл в Tampermonkey (локальный редактор) и обновите страницу документации. / Test in the browser by pasting the script into a Tampermonkey editor tab.

## Добавить подробную карточку / Add a detailed card

Допишите запись в массив `PKG_RAW`. Формат:

```js
["имя-пакета",
  ["Проблема (RU)", "Когда выбирать (RU)", "Нюансы (RU)"],
  ["Problem (EN)", "When to choose (EN)", "Caveats (EN)"],
  { lic: "MIT", since: "3.11", inst: "pip install other-name" }],
```

- `lic` — SPDX-идентификатор лицензии (только для сторонних пакетов). / SPDX license id (third-party only).
- `since` — версия Python, где появился модуль (только для stdlib). / Python version (stdlib only).
- `inst` — нужен только если команда установки отличается от `pip install <имя>`. / Only if the install command differs.
- Имя должно **совпадать** с именем в `TOPICS`.
- Пишите кратко: 1–2 предложения на поле. Только проверяемые факты.
- Лицензию и версию указывайте, только если уверены, и приложите ссылку в PR.

## Изменить или добавить запись в тему / Edit or add a topic entry

Запись в `TOPICS` имеет вид `[имя, роль, доля, описание]`. Допустимые роли:

`stdlib`, `полная замена`, `компаньон`, `ускоритель / drop-in`, `расширение задачи`, `надмножество`.

Для нового имени добавьте его также в:

- `COMPLEXITY` — порог входа 1–3;
- `DESC_EN` — краткое английское описание;
- `TOPIC_EN` — если добавляете новую тему;
- `EXPLICIT_LINKS` — если пакет связан не со всеми stdlib-модулями темы.

Сумма долей в теме должна быть около 100%. Если вы меняете доли, в PR опишите источник или логику оценки (опрос, PyPI-статистика, опыт и т. п.).

## Проверка данных / Data validation

Скрипт сам проверяет данные при запуске. Откройте консоль браузера (F12): сообщение `[Python Docs Navigator] Проблемы в данных скрипта` покажет пропущенные поля и битые связи. Перед PR добейтесь, чтобы его не было.

## Стиль / Style

- Без внешних зависимостей и сетевых запросов (`@grant none`).
- Новые тексты интерфейса добавляйте сразу в оба языка (`I18N.ru` и `I18N.en`).
- Коммиты: короткое сообщение в повелительном наклонении, например `Add detailed card for rich`.

## Баги и идеи / Bugs and ideas

Используйте шаблоны issue. Для исправления данных есть отдельный шаблон «Data correction».
