# Python Docs Navigator (Python 3.15)

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Userscript](https://img.shields.io/badge/userscript-Tampermonkey%20%7C%20Violentmonkey-green)
![Languages](https://img.shields.io/badge/UI-RU%20%7C%20EN-orange)


[**⬇ INSTALL USER-SCRIPT**](https://raw.githubusercontent.com/ktyz1992/python-docs-navigator/main/python-docs-navigator.user.js)
<sub>Requires a userscript manager extension (Tampermonkey or Violentmonkey) · Then open [docs.python.org/3/library](https://docs.python.org/3/library) to see it in action</sub>


<table>
  <tr>
    <td width="50%"><img src="docs/1.jpg" alt="Подсказка с альтернативами"></td>
    <td width="50%"><img src="docs/2.jpg" alt="Каталог альтернатив"></td>
  </tr>
  <tr>
    <td align="center">Подсказка на оглавлении</td>
    <td align="center">Каталог</td>
  </tr>
</table>

---


**[Русский](#русский) · [English](#english)**

## Русский

Пользовательский скрипт, который превращает официальную документацию Python (`docs.python.org`) в **навигатор по стандартной библиотеке и современной экосистеме**. Рядом с каждым модулем stdlib он показывает, чем его сегодня заменяют или дополняют сторонние пакеты, какую проблему решает каждый из них и с чего начать.

### Возможности

- **108 тем, около 310 модулей и пакетов**: логирование, JSON, HTTP, CLI, тесты, async, БД, профилирование и другие.
- **Роль каждого пакета**: полная замена, компаньон, ускоритель / drop-in, расширение задачи, надмножество, stdlib.
- **Доли использования и порог входа** (●○○ … ●●●), с ползунком «≥ N% от stdlib».
- **Подробные карточки** (74 пакета и модуля): какую проблему решает, когда выбирать, подводные камни, `pip install` / `uv add` с копированием, лицензия, версия Python, ссылки на PyPI.
- **Каталог** (`Alt+K`): поиск по темам, пакетам и описаниям, фильтры по ролям и сложности, экспорт в JSON и Markdown.
- **Два языка интерфейса и данных**: RU и EN (`Alt+L`).
- **Страница модуля**: блок «модуль в контексте» под заголовком и пометка устаревших (deprecated / soft deprecated) элементов API.
- **Оглавление библиотеки**: значки `+N` / `✓` у каждого модуля, подсветка зачёркиванием вытесненных модулей, подсветка покрытия пакета (кнопка ◎).
- Светлая и тёмная темы, перетаскиваемая панель, горячие клавиши, запоминание настроек.
- Без сетевых запросов и аналитики: все данные лежат внутри скрипта.

### Установка

1. Установите менеджер скриптов: [Tampermonkey](https://www.tampermonkey.net/) или [Violentmonkey](https://violentmonkey.github.io/).
2. Откройте файл скрипта: **[python-docs-navigator.user.js](https://raw.githubusercontent.com/ktyz1992/python-docs-navigator/main/python-docs-navigator.user.js)**. Менеджер предложит установку.
3. Откройте <https://docs.python.org/3/library/>.

Скрипт работает на `https://docs.python.org/*` и на локальной копии документации (`file:///…/Doc/html/library/*.html`; для `file://` включите в менеджере доступ к URL файлов).

### Горячие клавиши

| Клавиши | Действие |
|---|---|
| `Alt+K` | открыть / закрыть каталог |
| `Alt+M` | свернуть / развернуть панель |
| `Alt+L` | переключить язык RU / EN |
| `/` | фокус на фильтр панели |
| `Esc` | закрыть окно или подсказку |

### Важно знать

- Доли использования и оценки сложности — **редакторская оценка**, а не телеметрия. Они нужны для ориентира, а не как статистика.
- Лицензии и версии в карточках приведены для справки; проверяйте актуальное состояние на PyPI.
- Не все записи имеют подробную карточку (сейчас 74 из ~310). Помощь приветствуется — см. [CONTRIBUTING.md](CONTRIBUTING.md).

### Как устроены данные

Данные лежат в начале файла скрипта:

| Константа | Что содержит |
|---|---|
| `TOPICS` | темы и записи: `[имя, роль, доля, описание]` |
| `COMPLEXITY` | порог входа для каждого имени (1–3) |
| `EXPLICIT_LINKS` | с какими stdlib-модулями связан пакет, если не со всеми в теме |
| `TOPIC_EN`, `DESC_EN` | английские названия тем и краткие описания |
| `PKG_RAW` | подробные карточки на RU и EN |

При запуске скрипт сверяет данные и выводит расхождения в консоль браузера.

### Авторы

- Leonid Antonov ([@ktyz1992](https://github.com/ktyz1992))
- Gemini (Google): соразработка скрипта, проектирование модели данных, правил фильтрации и поведения интерфейса.
- [Claude](https://www.anthropic.com/claude) (Anthropic): совместная разработка скрипта и подготовка данных.

### Лицензия

[MIT](LICENSE)

---

## English

A userscript that turns the official Python documentation (`docs.python.org`) into a **guide to the standard library and the modern ecosystem**. Next to every stdlib module it shows which third-party packages replace or complement it today, what problem each one solves and where to start.

### Features

- **108 topics, about 310 modules and packages**: logging, JSON, HTTP, CLI, testing, async, databases, profiling and more.
- **Role of each package**: full replacement, companion, accelerator / drop-in, task extension, superset, stdlib.
- **Usage shares and learning curve** (●○○ … ●●●) with a "≥ N% of stdlib" slider.
- **Detailed cards** (74 packages and modules): problem solved, when to choose, pitfalls, copyable `pip install` / `uv add`, license, Python version, PyPI links.
- **Catalog** (`Alt+K`): search across topics, packages and descriptions, role and difficulty filters, JSON and Markdown export.
- **Bilingual UI and data**: RU and EN (`Alt+L`).
- **Module pages**: an in-context block under the title and badges for deprecated / soft-deprecated API members.
- **Library index**: `+N` / `✓` pills for every module, strike-through for outranked modules, package coverage highlight (◎ button).
- Light and dark themes, draggable panel, hotkeys, persistent settings.
- No network requests and no analytics: all data lives inside the script.

### Installation

1. Install a userscript manager: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open the script file: **[python-docs-navigator.user.js](https://raw.githubusercontent.com/ktyz1992/python-docs-navigator/main/python-docs-navigator.user.js)**. Your manager will offer to install it.
3. Visit <https://docs.python.org/3/library/>.

The script runs on `https://docs.python.org/*` and on a local copy of the docs (`file:///…/Doc/html/library/*.html`; for `file://` allow access to file URLs in your manager).

### Hotkeys

| Keys | Action |
|---|---|
| `Alt+K` | open / close the catalog |
| `Alt+M` | collapse / expand the panel |
| `Alt+L` | switch language RU / EN |
| `/` | focus the panel filter |
| `Esc` | close dialog or tooltip |

### Good to know

- Usage shares and difficulty ratings are an **editorial estimate**, not telemetry. Treat them as guidance, not statistics.
- Licenses and versions in cards are for reference; verify the current state on PyPI.
- Not every entry has a detailed card yet (74 of ~310). Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

### Authors

- Leonid Antonov ([@ktyz1992](https://github.com/ktyz1992))
- Gemini (Google): co-developed the script, designed the data model, filtering rules, and UI behavior.
- [Claude](https://www.anthropic.com/claude) (Anthropic): co-developed the script and prepared the data.

### License

[MIT](LICENSE)
