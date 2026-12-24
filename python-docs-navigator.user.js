// ==UserScript==
// @name         Python Docs Navigator: stdlib vs modern ecosystem
// @name:ru      Python Docs Navigator: stdlib и современная экосистема
// @namespace    https://github.com/ktyz1992/python-docs-navigator
// @version      3.5.0
// @description  Turns docs.python.org into a bilingual (RU/EN) guide to stdlib modules and their modern alternatives: roles, shares, difficulty, problems solved, install commands, catalog, export.
// @description:ru Превращает docs.python.org в двуязычный (RU/EN) навигатор по stdlib и современным альтернативам: роли, доли, сложность, решаемые проблемы, команды установки, каталог, экспорт.
// @author       Leonid Antonov (ktyz1992), Claude (Anthropic), Gemini (Google)
// @license      MIT
// @homepageURL  https://github.com/ktyz1992/python-docs-navigator
// @supportURL   https://github.com/ktyz1992/python-docs-navigator/issues
// @downloadURL  https://raw.githubusercontent.com/ktyz1992/python-docs-navigator/main/python-docs-navigator.user.js
// @updateURL    https://raw.githubusercontent.com/ktyz1992/python-docs-navigator/main/python-docs-navigator.user.js
// @match        https://docs.python.org/*
// @match        file:///*/Doc/html/library/*.html
// @run-at       document-idle
// @icon         https://www.google.com/s2/favicons?sz=64&domain=python.org
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  const TOPICS = [
    [1, "ОС и процессы", [["os", "stdlib", "75%", "базовые вызовы ОС и переменные окружения"], ["psutil", "расширение задачи", "15%", "мониторинг CPU, памяти и процессов"], ["anyio", "расширение задачи", "10%", "асинхронные операции с ОС"]]],
    [2, "Параметры и состояние интерпретатора", [["sys", "stdlib", "100%", "argv, path, modules, потоки stdin/stdout/stderr; замены нет"]]],
    [3, "Аннотации типов", [["typing", "stdlib", "55%", "базовые типы, Protocol, Literal, TypedDict"], ["typing_extensions", "компаньон", "45%", "бэкпорты свежих конструкций типизации"]]],
    [4, "Файловые пути и операции с деревом каталогов", [["pathlib", "stdlib", "52%", "объектные локальные пути"], ["shutil", "stdlib", "24%", "копирование, удаление и disk_usage"], ["os.path", "stdlib", "16%", "процедурные строковые операции над путями"], ["universal-pathlib", "надмножество", "8%", "единый UPath для S3, GCS и HTTP"]]],
    [5, "Дата, время, часовые пояса и календари", [["datetime", "stdlib", "46%", "даты и время"], ["time", "stdlib", "22%", "монотонные таймеры, паузы и timestamp"], ["zoneinfo", "stdlib", "10%", "пояса IANA"], ["tzdata", "компаньон", "9%", "база IANA для Windows и контейнеров"], ["pendulum", "надмножество", "6%", "удобный подкласс datetime"], ["whenever", "полная замена", "5%", "строгая модель времени без ловушек naive/aware"], ["calendar", "stdlib", "2%", "календарные сетки"]]],
        [6, "Сериализация JSON", [
      ["json", "stdlib", "58%", "встроенный JSON без зависимостей"],
      ["orjson", "ускоритель / drop-in", "20%", "быстрый JSON на Rust в bytes"],
      ["msgspec", "полная замена", "12%", "парсинг и строгая валидация на C"],
      ["pydantic", "расширение задачи", "10%", "разбор JSON сразу в валидированные модели через pydantic-core"],
    ]],[7, "Модели данных и валидация", [["dataclasses", "stdlib", "50%", "лёгкие встроенные структуры"], ["pydantic", "полная замена", "38%", "валидация и JSON Schema"], ["msgspec", "полная замена", "12%", "быстрые типизированные Struct"]]],
    [8, "Специализированные контейнеры", [["collections", "stdlib", "90%", "deque, Counter, defaultdict"], ["sortedcontainers", "компаньон", "10%", "быстрые сортированные коллекции"]]],
    [9, "Логирование", [
      ["logging", "stdlib", "56%", "стандартный каркас логов"],
      ["structlog", "полная замена", "21%", "структурные логи с процессорами"],
      ["loguru", "полная замена", "14%", "готовое логирование из коробки"],
      ["rich", "компаньон", "9%", "RichHandler для цветного вывода стандартного logging"],
    ]],
    [10, "Регулярные выражения", [["re", "stdlib", "85%", "встроенные регулярки"], ["regex", "надмножество", "11%", "расширенный синтаксис и Unicode"], ["re2", "ускоритель / drop-in", "4%", "линейное время без ReDoS"]]],
        [11, "Функциональные обёртки и кэш", [["functools", "stdlib", "76%", "lru_cache, partial, wraps"], ["cachetools", "компаньон", "16%", "TTL/LFU-кэши"], ["toolz", "компаньон", "5%", "композиция и каррирование"], ["cytoolz", "компаньон", "3%", "быстрая Cython-версия toolz"]]],
[12, "Комбинаторика и итераторы", [["itertools", "stdlib", "82%", "встроенные ленивые генераторы"], ["more-itertools", "компаньон", "18%", "расширенные рецепты над итераторами"]]],
    [13, "Модульное тестирование", [["pytest", "полная замена", "72%", "фикстуры, параметризация и плагины"], ["unittest", "stdlib", "20%", "встроенный раннер без зависимостей"], ["hypothesis", "расширение задачи", "8%", "property-based тестирование с генерацией граничных случаев"]]],
    [14, "HTTP-клиенты, серверы и URL", [["requests", "полная замена", "28%", "синхронный HTTP-клиент де-факто"], ["httpx", "полная замена", "24%", "единый sync/async клиент с HTTP/2"], ["urllib", "stdlib", "14%", "встроенный разбор URL и простые запросы"], ["uvicorn", "расширение задачи", "12%", "ASGI-сервер"], ["aiohttp", "полная замена", "9%", "асинхронный HTTP-клиент и сервер"], ["yarl", "полная замена", "5%", "неизменяемые URL"], ["http", "stdlib", "3%", "протокольные примитивы"], ["tenacity", "компаньон", "3%", "повторы запросов с задержкой и джиттером"], ["granian", "расширение задачи", "2%", "ASGI/WSGI-сервер на Rust"]]],
    [15, "Асинхронный цикл событий", [["asyncio", "stdlib", "64%", "встроенный async-рантайм"], ["anyio", "компаньон", "18%", "структурная конкурентность поверх бэкендов"], ["uvloop", "ускоритель / drop-in", "12%", "быстрый цикл событий на libuv"], ["trio", "полная замена", "6%", "строгие nursery и отмена задач"]]],
    [16, "Запуск внешних команд", [
      ["subprocess", "stdlib", "80%", "безопасный запуск процессов"],
      ["anyio", "расширение задачи", "9%", "асинхронные run_process и open_process"],
      ["plumbum", "полная замена", "6%", "команды в стиле shell"],
      ["sh", "полная замена", "5%", "вызов утилит как Python-функций"],
    ]],
    [17, "Базовые потоки ввода-вывода", [["io", "stdlib", "100%", "BytesIO, StringIO, буферизованные и текстовые потоки; замены нет"]]],
    [18, "Интерфейсы командной строки (CLI)", [["click", "полная замена", "40%", "декларативные команды и опции"], ["typer", "полная замена", "26%", "CLI на аннотациях поверх click"], ["argparse", "stdlib", "26%", "встроенный парсер аргументов"], ["cyclopts", "полная замена", "8%", "типизированный CLI без прослойки click"]]],
    [19, "Перечисления", [["enum", "stdlib", "100%", "Enum, IntEnum, StrEnum, Flag; замены нет"]]],
    [20, "Контекстные менеджеры", [["contextlib", "stdlib", "82%", "contextmanager, ExitStack, suppress"], ["anyio", "компаньон", "18%", "CancelScope и TaskGroup"]]],
    [21, "Абстрактные базовые классы", [["abc", "stdlib", "100%", "ABC и декоратор @abstractmethod; замены нет"]]],
    [22, "Реляционные и встраиваемые БД", [["SQLAlchemy", "полная замена", "42%", "ORM и конструктор SQL"], ["sqlite3", "stdlib", "27%", "встроенная файловая СУБД"], ["duckdb", "расширение задачи", "15%", "аналитическая колоночная СУБД"], ["alembic", "компаньон", "9%", "миграции схемы БД для SQLAlchemy"], ["aiosqlite", "компаньон", "7%", "асинхронная обёртка над sqlite3"]]],
    [23, "Временные файлы и каталоги", [["tempfile", "stdlib", "100%", "безопасное создание временных файлов и папок; замены нет"]]],
    [24, "Поверхностное и глубокое копирование", [["copy", "stdlib", "100%", "функции copy() и deepcopy(); замены нет"]]],
    [25, "Форматирование стектрейсов и диагностика", [["rich", "расширение задачи", "62%", "цветные трейсбеки с контекстом переменных"], ["traceback", "stdlib", "38%", "встроенное извлечение и печать стека"]]],
    [26, "Интроспекция объектов и стека", [["inspect", "stdlib", "100%", "сигнатуры функций, исходный код, кадры вызова; замены нет"]]],
    [27, "Встроенные типы рантайма", [["types", "stdlib", "100%", "SimpleNamespace, ModuleType, FunctionType, MappingProxyType; замены нет"]]],
    [28, "Предупреждения времени выполнения", [["warnings", "stdlib", "100%", "выпуск и фильтрация DeprecationWarning и UserWarning; замены нет"]]],
    [29, "Потоки, процессы и пулы исполнителей", [["threading", "stdlib", "34%", "потоки и блокировки"], ["concurrent", "stdlib", "26%", "ThreadPoolExecutor и ProcessPoolExecutor"], ["multiprocessing", "stdlib", "18%", "процессы и общая память"], ["anyio", "компаньон", "12%", "пул потоков и группы задач"], ["joblib", "расширение задачи", "6%", "параллельные циклы с кэшем"], ["ray", "расширение задачи", "4%", "кластерные задачи"]]],
    [30, "TLS, сертификаты и криптография", [["cryptography", "расширение задачи", "50%", "сертификаты X.509, шифрование и подписи"], ["ssl", "stdlib", "28%", "встроенный TLS-слой сокетов"], ["certifi", "компаньон", "12%", "корневой набор сертификатов Mozilla"], ["truststore", "компаньон", "10%", "системное хранилище сертификатов ОС"]]],
    [31, "Криптографическое хеширование", [["hashlib", "stdlib", "78%", "SHA-256 и встроенные хеши"], ["argon2-cffi", "расширение задачи", "14%", "стойкое хеширование паролей"], ["blake3", "ускоритель / drop-in", "8%", "быстрый SIMD-хеш"]]],
    [32, "Генерация случайных чисел и токенов", [["random", "stdlib", "54%", "прикладной ГСЧ"], ["secrets", "stdlib", "30%", "криптостойкие токены"], ["numpy", "расширение задачи", "16%", "векторизованный Generator и распределения"]]],
    [33, "Базовая математика и массивы", [["math", "stdlib", "62%", "скалярные математические функции в прикладном коде"], ["numpy", "расширение задачи", "38%", "векторизованные массивы и матрицы"]]],
    [34, "Поиск файлов по маске", [["glob", "stdlib", "85%", "встроенные шаблоны путей"], ["wcmatch", "надмножество", "15%", "расширенные маски и исключения"]]],
    [35, "Конфиги TOML и INI", [["tomllib", "stdlib", "44%", "встроенное чтение TOML"], ["pydantic-settings", "полная замена", "22%", "типизированные настройки из env и файлов"], ["configparser", "stdlib", "10%", "INI-файлы"], ["tomlkit", "расширение задачи", "9%", "запись TOML с сохранением комментариев"], ["msgspec", "расширение задачи", "8%", "быстрое чтение/запись TOML со строгой валидацией схем"], ["tomli-w", "компаньон", "7%", "минималистичная запись TOML без сохранения комментариев"]]],
    [36, "Табличные файлы CSV", [["csv", "stdlib", "44%", "построчное чтение и запись без зависимостей"], ["pandas", "полная замена", "26%", "классический DataFrame для таблиц и анализа"], ["polars", "полная замена", "20%", "быстрый многопоточный разбор на Rust"], ["duckdb", "расширение задачи", "10%", "прямые SQL-запросы поверх CSV-файлов"]]],
    [37, "Кодирование Base64", [["base64", "stdlib", "90%", "встроенные Base64/Base32/Base16"], ["pybase64", "ускоритель / drop-in", "10%", "SIMD-ускорение"]]],
    [38, "Шаблоны и строковые константы", [["string", "stdlib", "52%", "константы символов и Template"], ["Jinja2", "расширение задачи", "48%", "полноценный шаблонизатор"]]],
    [39, "Сетевые сокеты", [["socket", "stdlib", "68%", "низкоуровневые TCP/UDP-сокеты"], ["anyio", "полная замена", "22%", "переносимые async-потоки"], ["trio", "полная замена", "10%", "безопасные async-сокеты"]]],
    [40, "Очереди и брокеры задач", [["queue", "stdlib", "52%", "потокобезопасные очереди в памяти"], ["redis", "расширение задачи", "30%", "распределённые очереди и кэш"], ["taskiq", "расширение задачи", "12%", "типизированные async-задачи"], ["janus", "компаньон", "6%", "мост между sync- и async-очередями"]]],
    [41, "Коды аутентификации сообщений (MAC)", [["cryptography", "полная замена", "56%", "высокоуровневые MAC и подписи"], ["hmac", "stdlib", "44%", "встроенный HMAC"]]],
    [42, "Точная и рациональная арифметика", [["decimal", "stdlib", "78%", "финансовые числа Decimal"], ["polars", "расширение задачи", "14%", "колоночный Decimal в таблицах"], ["fractions", "stdlib", "6%", "дроби Fraction"], ["gmpy2", "ускоритель / drop-in", "2%", "арифметика поверх GMP"]]],
    [43, "Механизм импорта и метаданные пакетов", [["importlib", "stdlib", "70%", "загрузка модулей и ресурсов"], ["importlib-metadata", "компаньон", "18%", "бэкпорт чтения метаданных"], ["importlib-resources", "компаньон", "12%", "бэкпорт доступа к файлам пакета"]]],
    [44, "Сведения о платформе и ОС", [["platform", "stdlib", "54%", "архитектура, ОС и версия Python"], ["psutil", "расширение задачи", "30%", "метрики железа и системы"], ["distro", "компаньон", "16%", "точное имя дистрибутива Linux"]]],
    [45, "Архивы и потоковое сжатие", [["zipfile", "stdlib", "36%", "ZIP"], ["gzip", "stdlib", "22%", ".gz"], ["tarfile", "stdlib", "14%", ".tar, замены нет"], ["zlib", "stdlib", "10%", "Deflate"], ["compression", "stdlib", "6%", "встроенный Zstandard"], ["zstandard", "компаньон", "5%", "быстрое сжатие Zstd (альтернатива gzip/bz2/lzma и для старых Python)"], ["bz2", "stdlib", "2%", ".bz2, замены нет"], ["lzma", "stdlib", "2%", ".xz, замены нет"], ["isal", "ускоритель / drop-in", "1%", "SIMD для gzip/zlib"], ["zlib-ng", "ускоритель / drop-in", "1%", "быстрый zlib"], ["py7zr", "расширение задачи", "1%", "архивы 7z"]]],
          [46, "Разбор HTML и XML", [["beautifulsoup4", "полная замена", "32%", "обход неидеального HTML"], ["lxml", "полная замена", "28%", "быстрый XML/HTML на C с XPath"], ["xml", "stdlib", "18%", "встроенный ElementTree"], ["html", "stdlib", "10%", "потоковый HTML-парсер"], ["selectolax", "полная замена", "8%", "HTML на движке Lexbor"], ["defusedxml", "компаньон", "4%", "защита от XXE и XML-бомб"]]],
    [47, "Контекстные переменные", [["contextvars", "stdlib", "100%", "изолированное состояние для asyncio-задач и потоков; замены нет"]]],
    [48, "Обработка сигналов ОС", [["signal", "stdlib", "78%", "стандартные обработчики сигналов"], ["anyio", "компаньон", "22%", "асинхронный приём сигналов"]]],
    [49, "Коды ошибок ОС", [["errno", "stdlib", "100%", "числовые константы ошибок вроде ENOENT и ENOSPC; замены нет"]]],
    [50, "IP-адреса и подсети", [["ipaddress", "stdlib", "80%", "встроенные IPv4/IPv6-объекты"], ["netaddr", "расширение задачи", "20%", "диапазоны IP и MAC-адреса"]]],
        [51, "Функции над операторами", [["operator", "stdlib", "84%", "itemgetter, attrgetter и операторы"], ["toolz", "компаньон", "11%", "функциональные комбинаторы"], ["cytoolz", "компаньон", "5%", "ускоренная версия toolz"]]],
[52, "Слабые ссылки", [["weakref", "stdlib", "100%", "WeakKeyDictionary, WeakValueDictionary и finalize; замены нет"]]],
    [53, "Пространство встроенных имён", [["builtins", "stdlib", "100%", "базовые функции и исключения языка; замены нет"]]],
    [54, "Переключатели поведения компилятора", [["__future__", "stdlib", "100%", "директивы совместимости синтаксиса и аннотаций; замены нет"]]],
    [55, "Метаданные точки входа", [["__main__", "stdlib", "100%", "область видимости запускаемого сценария; замены нет"]]],
    [56, "Виртуальные окружения и начальная установка пакетов", [["uv", "полная замена", "60%", "окружения и пакеты на Rust"], ["venv", "stdlib", "32%", "встроенные виртуальные окружения"], ["ensurepip", "stdlib", "8%", "начальная установка pip"]]],
    [57, "Определение MIME-типа", [["mimetypes", "stdlib", "64%", "сопоставление по расширению файла"], ["python-magic", "расширение задачи", "22%", "сигнатуры через libmagic"], ["filetype", "расширение задачи", "14%", "сигнатуры на чистом Python"]]],
    [58, "Кодеки и Unicode", [["unicodedata", "stdlib", "43%", "таблицы категорий и NFC/NFD"], ["codecs", "stdlib", "26%", "потоковые кодеки"], ["charset-normalizer", "расширение задачи", "13%", "автоопределение кодировки"], ["regex", "расширение задачи", "8%", "Unicode-свойства в регулярках"], ["python-slugify", "расширение задачи", "6%", "транслитерация и URL-безопасные slug-строки"], ["ftfy", "расширение задачи", "4%", "починка битой кодировки"], ["encodings", "stdlib", "", "внутренний реестр кодировок CPython; замены нет"]]],
    [59, "Бинарная сериализация объектов", [["pickle", "stdlib", "48%", "встроенная сериализация Python-объектов"], ["pydantic", "полная замена", "28%", "безопасный обмен по схемам"], ["msgspec", "полная замена", "14%", "быстрый MessagePack/JSON"], ["cloudpickle", "надмножество", "10%", "сериализация лямбд и замыканий"]]],
    [60, "Двоичные структуры и протоколы", [["struct", "stdlib", "84%", "упаковка по форматным строкам"], ["construct", "полная замена", "16%", "декларативные бинарные парсеры"]]],
    [61, "Описательная и научная статистика", [["scipy", "расширение задачи", "62%", "распределения, критерии и тесты"], ["statistics", "stdlib", "38%", "базовые средние и квантили"]]],
    [62, "Типизированные массивы чисел", [["numpy", "полная замена", "88%", "многомерные массивы и операции"], ["array", "stdlib", "12%", "компактный одномерный буфер в stdlib"]]],
    [63, "Секреты и ввод пароля", [["keyring", "расширение задачи", "54%", "системное хранилище секретов ОС"], ["getpass", "stdlib", "46%", "скрытый ввод пароля в терминале"]]],
    [64, "Интерактивная отладка", [["pdb", "stdlib", "50%", "встроенный консольный отладчик"], ["debugpy", "полная замена", "32%", "DAP-отладчик для IDE"], ["ipdb", "надмножество", "12%", "pdb с интерфейсом IPython"], ["bdb", "stdlib", "6%", "базовый движок точек останова"]]],
    [65, "Профилирование CPU, памяти и бенчмарки", [["profiling", "stdlib", "30%", "единый пакет Python 3.15 (tracing и sampling / Tachyon)"], ["timeit", "stdlib", "24%", "быстрые микробенчмарки"], ["py-spy", "полная замена", "16%", "внешний сэмплинг CPU"], ["tracemalloc", "stdlib", "10%", "снимки памяти"], ["memray", "полная замена", "7%", "память Python и C/C++"], ["pstats", "stdlib", "5%", "разбор отчётов"], ["scalene", "полная замена", "3%", "CPU/GPU/память по строкам"], ["pyperf", "полная замена", "2%", "изолированные бенчмарки"], ["snakeviz", "компаньон", "1%", "визуализация в браузере"], ["tuna", "компаньон", "1%", "профили и время импорта"], ["profile", "stdlib", "1%", "устаревающий профайлер на Python"]]],
    [66, "Красивый вывод и форматирование в терминале", [["rich", "расширение задачи", "50%", "таблицы, стили, перенос и rich.repr"], ["tqdm", "расширение задачи", "20%", "лёгкий прогресс-бар для циклов и потоков"], ["pprint", "stdlib", "16%", "печать словарей и списков"], ["textwrap", "stdlib", "10%", "перенос строк"], ["reprlib", "stdlib", "4%", "усечение длинных repr"]]],
    [67, "Разбор аргументов в стиле оболочки", [["shlex", "stdlib", "100%", "split() и экранирование quote(); замены нет"]]],
    [68, "Сопоставление имён по шаблону", [["fnmatch", "stdlib", "84%", "простые маски * и ?"], ["wcmatch", "надмножество", "16%", "расширенные шаблоны и исключения"]]],
    [69, "Сравнение последовательностей и строк", [["difflib", "stdlib", "64%", "текстовые диффы и базовое сходство"], ["rapidfuzz", "полная замена", "36%", "быстрое нечёткое сравнение на C++"]]],
    [70, "Двоичный поиск и приоритетные очереди", [["heapq", "stdlib", "46%", "min-куча поверх list"], ["bisect", "stdlib", "40%", "двоичный поиск и вставка"], ["sortedcontainers", "полная замена", "14%", "готовые сортированные коллекции"]]],
    [71, "Вызов нативного кода (FFI)", [["cffi", "полная замена", "40%", "вызов C по заголовкам"], ["ctypes", "stdlib", "38%", "встроенная загрузка .so/.dll"], ["PyO3", "расширение задачи", "14%", "модули на Rust"], ["nanobind", "расширение задачи", "8%", "компактные привязки C++"]]],
    [72, "Отображение файлов в память", [["mmap", "stdlib", "100%", "прямой доступ к файлу как к буферу байтов; замены нет"]]],
    [73, "Хуки завершения процесса", [["atexit", "stdlib", "100%", "регистрация функций очистки при выходе; замены нет"]]],
    [74, "Сборщик мусора", [["gc", "stdlib", "100%", "управление циклическим сборщиком и отладка ссылок; замены нет"]]],
    [75, "Аварийный дамп стека", [["faulthandler", "stdlib", "100%", "вывод трейсбеков всех потоков при падениях C-расширений; замены нет"]]],
    [76, "Анализ исходного кода и байткода Python", [["ast", "stdlib", "42%", "синтаксическое дерево"], ["tokenize", "stdlib", "16%", "поток токенов"], ["tree-sitter", "полная замена", "14%", "инкрементальный парсинг"], ["libcst", "расширение задачи", "10%", "правка кода с сохранением пробелов"], ["typing_extensions", "компаньон", "6%", "совместимость аннотаций"], ["annotationlib", "stdlib", "5%", "отложенные аннотации"], ["dis", "stdlib", "3%", "байткод"], ["keyword", "stdlib", "2%", "ключевые слова, замены нет"], ["token", "stdlib", "1%", "коды токенов, замены нет"], ["symtable", "stdlib", "1%", "таблицы символов, замены нет"], ["pyclbr", "stdlib", "", "индекс определений"]]],
    [77, "Почта (MIME, SMTP, IMAP, POP3)", [["email", "stdlib", "56%", "сборка и разбор MIME"], ["smtplib", "stdlib", "16%", "синхронный SMTP"], ["aiosmtplib", "полная замена", "10%", "async SMTP"], ["imaplib", "stdlib", "8%", "низкоуровневый IMAP"], ["imap-tools", "полная замена", "4%", "удобный IMAP"], ["IMAPClient", "полная замена", "2%", "типизированный IMAP"], ["flanker", "полная замена", "2%", "валидация адресов"], ["mail-parser", "полная замена", "2%", "разбор .eml"], ["poplib", "stdlib", "", "POP3; замены нет"], ["mailbox", "stdlib", "", "mbox/Maildir; замены нет"], ["quopri", "stdlib", "", "quoted-printable; замены нет"]]],
    [78, "Локализация и перевод сообщений (i18n)", [["gettext", "stdlib", "36%", ".po/.mo каталоги"], ["Babel", "полная замена", "34%", "даты, числа и валюты по CLDR"], ["locale", "stdlib", "24%", "системные локали"], ["fluent.runtime", "полная замена", "6%", "грамматика Project Fluent"]]],
    [79, "Мультиплексирование ввода-вывода", [["selectors", "stdlib", "36%", "обёртка над epoll/kqueue"], ["select", "stdlib", "30%", "прямые вызовы select/poll"], ["anyio", "расширение задачи", "22%", "абстракция поверх event loop"], ["uvloop", "ускоритель / drop-in", "12%", "движок на libuv"]]],
    [80, "Графы и зависимости", [["networkx", "расширение задачи", "52%", "богатый набор графовых алгоритмов"], ["graphlib", "stdlib", "34%", "встроенная топологическая сортировка"], ["rustworkx", "расширение задачи", "14%", "быстрые графы на Rust"]]],
    [81, "Преобразования hex и бинарного текста", [["binascii", "stdlib", "100%", "hexlify, unhexlify, crc32; замены нет"]]],
    [82, "Служебные модули импорта, путей и компиляции", [["sysconfig", "stdlib", "34%", "пути и флаги сборки; замены нет"], ["site", "stdlib", "22%", "инициализация sys.path; замены нет"], ["runpy", "stdlib", "20%", "запуск python -m; замены нет"], ["pkgutil", "stdlib", "12%", "обход пакетов; замены нет"], ["compileall", "stdlib", "6%", "массовая сборка .pyc; замены нет"], ["py_compile", "stdlib", "4%", "компиляция одного файла; замены нет"], ["zipimport", "stdlib", "2%", "импорт из .zip; замены нет"]]],
    [83, "Права доступа и утилиты файлов", [["stat", "stdlib", "62%", "флаги os.stat() и chmod; замены нет"], ["filecmp", "stdlib", "20%", "сравнение файлов и папок; замены нет"], ["fileinput", "stdlib", "10%", "поток из списка файлов; замены нет"], ["linecache", "stdlib", "8%", "кэш строк исходника; замены нет"]]],
    [84, "Передача файлов (SFTP/FTP)", [["paramiko", "расширение задачи", "48%", "SSH/SFTP-клиент на Python"], ["ftplib", "stdlib", "32%", "встроенный FTP"], ["asyncssh", "расширение задачи", "20%", "асинхронный SSH/SFTP"]]],
    [85, "Эталонный WSGI-сервер и каркас сокет-серверов", [["gunicorn", "полная замена", "50%", "продакшен WSGI-сервер"], ["socketserver", "stdlib", "22%", "синхронные TCP/UDP-серверы"], ["anyio", "полная замена", "16%", "асинхронные слушатели"], ["wsgiref", "stdlib", "12%", "тестовый WSGI в stdlib"]]],
    [86, "Планирование задач по времени", [["APScheduler", "полная замена", "66%", "интервалы, даты и cron"], ["sched", "stdlib", "34%", "простая встроенная очередь событий"]]],
    [87, "Дисковые key-value хранилища", [["diskcache", "полная замена", "46%", "потокобезопасный кэш поверх SQLite"], ["shelve", "stdlib", "26%", "словарь поверх dbm и pickle"], ["dbm", "stdlib", "18%", "обёртка над ndbm/gdbm"], ["lmdb", "полная замена", "10%", "быстрая memory-mapped БД"]]],
    [88, "Тесты в строках документации", [["pytest", "полная замена", "64%", "запуск через --doctest-modules"], ["doctest", "stdlib", "36%", "встроенный раннер примеров"]]],
    [89, "Интерактивные оболочки, REPL и автодополнение", [["ipython", "полная замена", "38%", "магии, история и интроспекция"], ["prompt_toolkit", "полная замена", "32%", "ввод, меню и комплитеры"], ["cmd", "stdlib", "12%", "цикл команд"], ["code", "stdlib", "8%", "InteractiveConsole"], ["rlcompleter", "stdlib", "4%", "дополнение имён"], ["ptpython", "полная замена", "4%", "настраиваемый REPL"], ["codeop", "stdlib", "2%", "компиляция неполных строк"]]],
    [90, "Терминал, PTY и TUI", [["textual", "полная замена", "30%", "реактивные TUI-виджеты"], ["prompt_toolkit", "полная замена", "24%", "кроссплатформенный терминал"], ["pexpect", "полная замена", "14%", "сценарии поверх PTY"], ["curses", "stdlib", "12%", "обёртка над ncurses"], ["readline", "stdlib", "8%", "GNU Readline/libedit"], ["termios", "stdlib", "5%", "флаги tty"], ["pty", "stdlib", "4%", "псевдотерминалы"], ["tty", "stdlib", "3%", "помощники setraw/setcbreak"]]],
    [91, "Системные модули POSIX и Windows", [["filelock", "полная замена", "26%", "переносимые блокировки файлов"], ["psutil", "полная замена", "20%", "лимиты ресурсов и процессы"], ["fcntl", "stdlib", "12%", "блокировки POSIX"], ["winreg", "stdlib", "12%", "реестр Windows; замены нет"], ["resource", "stdlib", "8%", "лимиты Unix"], ["msvcrt", "stdlib", "6%", "CRT Windows"], ["posix", "stdlib", "5%", "слой POSIX; замены нет"], ["nt", "stdlib", "5%", "слой Windows; замены нет"], ["pwd", "stdlib", "3%", "/etc/passwd; замены нет"], ["grp", "stdlib", "3%", "/etc/group; замены нет"]]],
    [92, "Системный журнал syslog", [["structlog", "расширение задачи", "66%", "структурные события с выводом в журнал"], ["syslog", "stdlib", "34%", "прямая отправка в Unix syslog"]]],
    [93, "Удалённый вызов процедур (RPC)", [["httpx", "расширение задачи", "50%", "вызовы JSON-RPC и REST"], ["grpcio", "полная замена", "34%", "бинарный HTTP/2 + Protobuf"], ["xmlrpc", "stdlib", "16%", "встроенный XML-RPC"]]],
    [94, "Открытие URL в системном браузере", [["webbrowser", "stdlib", "100%", "запуск браузера по умолчанию; замены нет"]]],
    [95, "Исполняемые zip-приложения и анализ импортов", [["zipapp", "stdlib", "34%", "упаковка .pyz"], ["pex", "полная замена", "22%", "архивы с зависимостями"], ["modulefinder", "stdlib", "18%", "обход импортов"], ["shiv", "расширение задачи", "14%", "сборка zipapp с колёсами"], ["grimp", "полная замена", "12%", "граф зависимостей между пакетами"]]],
    [96, "Числовая иерархия и комплексные числа", [["numpy", "расширение задачи", "62%", "векторизованная комплексная математика"], ["cmath", "stdlib", "22%", "скалярные функции над complex"], ["numbers", "stdlib", "16%", "ABC Number/Real/Integral; замены нет"]]],
    [97, "Цветовые пространства", [["colorsys", "stdlib", "66%", "базовые RGB/HSV/HLS"], ["coloraide", "полная замена", "34%", "OKLCH, Lab и перцептивные палитры"]]],
    [98, "Внутренний формат байткода", [["marshal", "stdlib", "68%", "служебная сериализация .pyc"], ["msgspec", "расширение задачи", "32%", "переносимый бинарный обмен данными"]]],
    [99, "Файл учётных данных .netrc", [["netrc", "stdlib", "100%", "чтение логинов и паролей для хостов; замены нет"]]],
    [100, "Графический интерфейс (GUI)", [["PySide6", "полная замена", "48%", "полноценный Qt 6 для десктопа"], ["tkinter", "stdlib", "36%", "встроенный GUI без установок"], ["flet", "полная замена", "16%", "кроссплатформенные приложения на Flutter"]]],
    [101, "Аудиофайлы и звуковые сигналы", [["soundfile", "расширение задачи", "44%", "WAV, FLAC и OGG через libsndfile"], ["sounddevice", "расширение задачи", "30%", "вывод звука через PortAudio"], ["wave", "stdlib", "20%", "чтение и запись WAV"], ["winsound", "stdlib", "6%", "системные звуки Windows"]]],
    [102, "Генерация документации", [["sphinx", "полная замена", "48%", "reST, API-индексы и перекрёстные ссылки"], ["mkdocs", "полная замена", "34%", "документация из Markdown"], ["pydoc", "stdlib", "18%", "встроенная справка по модулям"], ["pydoc_data", "stdlib", "", "справочные данные; замены нет"]]],
    [103, "Старые парсеры CLI (getopt, optparse)", [["click", "полная замена", "46%", "явные опции и подкоманды"], ["typer", "полная замена", "28%", "типизированный CLI"], ["cyclopts", "полная замена", "14%", "типизированные аргументы без click"], ["optparse", "stdlib", "7%", "сохранён ради совместимости"], ["getopt", "stdlib", "5%", "флаги в стиле C"]]],
    [104, "Среда разработки и анализ кода", [["ruff", "расширение задачи", "50%", "линтер и форматтер на Rust"], ["mypy", "расширение задачи", "24%", "классический статический проверщик типов"], ["basedpyright", "расширение задачи", "18%", "строгая проверка типов на базе pyright"], ["idlelib", "stdlib", "8%", "встроенный редактор IDLE"]]],
    [105, "Учебная 2D-графика", [["pygame-ce", "расширение задачи", "56%", "движок на SDL от сообщества"], ["turtle", "stdlib", "44%", "встроенная черепашья графика"], ["turtledemo", "stdlib", "", "примеры; замены нет"]]],
    [106, "Внутренний тестовый пакет CPython", [["pytest", "полная замена", "86%", "стандарт тестирования прикладных проектов"], ["test", "stdlib", "14%", "набор тестов самого интерпретатора"]]],
    [107, "Встроенные пасхалки", [["this", "stdlib", "50%", "текст «Дзен Python»; замены нет"], ["antigravity", "stdlib", "50%", "открытие комикса xkcd; замены нет"]]],
    [108, "Идентификаторы UUID и служебные модули stdlib", [["uuid", "stdlib", "75%", "RFC 9562 (включая UUIDv7 в новых версиях)"], ["ulid-py", "расширение задачи", "25%", "лексикографически сортируемые 128-битные ID"], ["copyreg", "stdlib", "", "регистрация сериализации для pickle; замены нет"], ["pickletools", "stdlib", "", "инспекция и оптимизация байткода pickle; замены нет"], ["stringprep", "stdlib", "", "профиль подготовки строк RFC 3454; замены нет"], ["plistlib", "stdlib", "", "чтение и запись Apple .plist; замены нет"], ["_thread", "stdlib", "", "низкоуровневый API потоков; замены нет"], ["trace", "stdlib", "", "построчная трассировка выполнения; замены нет"], ["tabnanny", "stdlib", "", "поиск неоднозначных отступов; замены нет"]]],
  ];

  const COMPLEXITY = {
    // 1–15
    os: 2, psutil: 1, anyio: 2, sys: 1, typing: 2, typing_extensions: 2,
    pathlib: 1, shutil: 1, "os.path": 1, "universal-pathlib": 1,
    datetime: 2, time: 1, zoneinfo: 1, tzdata: 1, pendulum: 1, whenever: 2, calendar: 1,
    json: 1, orjson: 1, msgspec: 2, dataclasses: 1, pydantic: 2,
    collections: 1, sortedcontainers: 1,
    logging: 3, structlog: 2, loguru: 1,
    re: 2, regex: 2, re2: 2,
    functools: 2, cachetools: 1, toolz: 2, cytoolz: 2,
    itertools: 2, "more-itertools": 2,
    pytest: 2, unittest: 2,
    httpx: 1, urllib: 2, uvicorn: 2, yarl: 1, http: 2, granian: 2,
    asyncio: 3, uvloop: 1, trio: 2,
    // 16–35
    subprocess: 2, plumbum: 2, sh: 1, io: 2,
    click: 2, typer: 1, argparse: 2, cyclopts: 1,
    enum: 1, contextlib: 2, abc: 2,
    SQLAlchemy: 3, sqlite3: 1, duckdb: 2, aiosqlite: 1,
    tempfile: 1, copy: 1, rich: 1, traceback: 2, inspect: 2, types: 2, warnings: 1,
    threading: 2, concurrent: 1, multiprocessing: 3, joblib: 1, ray: 3,
    cryptography: 3, ssl: 3, truststore: 1,
    hashlib: 1, "argon2-cffi": 1, blake3: 1,
    random: 1, secrets: 1, numpy: 2, math: 1,
    glob: 1, wcmatch: 2,
    tomllib: 1, "pydantic-settings": 1, configparser: 1, tomlkit: 2,
    // 36–55
    csv: 1, polars: 2, base64: 1, pybase64: 1, string: 1, Jinja2: 2,
    socket: 3, queue: 1, redis: 2, taskiq: 2, janus: 1, hmac: 1,
    decimal: 2, fractions: 1, gmpy2: 2,
    importlib: 3, "importlib-metadata": 1, "importlib-resources": 1,
    platform: 1, distro: 1,
    zipfile: 1, gzip: 1, tarfile: 2, zlib: 2, compression: 1, zstandard: 2,
    bz2: 1, lzma: 1, isal: 1, "zlib-ng": 1, py7zr: 1,
    beautifulsoup4: 1, lxml: 2, xml: 2, html: 2, selectolax: 1, defusedxml: 1,
    contextvars: 2, signal: 2, errno: 1, ipaddress: 1, netaddr: 2,
    operator: 1, weakref: 2, builtins: 1, __future__: 1, __main__: 1,
    // 56–75
    uv: 2, venv: 1, ensurepip: 1,
    mimetypes: 1, "python-magic": 1, filetype: 1,
    unicodedata: 2, codecs: 2, "charset-normalizer": 1, ftfy: 1, encodings: 2,
    pickle: 1, cloudpickle: 1, struct: 2, construct: 3,
    scipy: 3, statistics: 1, array: 1, keyring: 1, getpass: 1,
    pdb: 2, debugpy: 2, ipdb: 2, bdb: 3,
    timeit: 1, "py-spy": 1, tracemalloc: 2, memray: 2,
    pstats: 2, scalene: 2, pyperf: 2, snakeviz: 1, tuna: 1, profile: 2,
    pprint: 1, textwrap: 1, reprlib: 1,
    shlex: 1, fnmatch: 1, difflib: 2, rapidfuzz: 1, heapq: 1, bisect: 1,
    cffi: 3, ctypes: 3, PyO3: 3, nanobind: 3,
    mmap: 2, atexit: 1, gc: 2, faulthandler: 1,
    // 76–107
    ast: 3, tokenize: 2, "tree-sitter": 3, libcst: 3, annotationlib: 2,
    dis: 3, keyword: 1, token: 1, symtable: 3, pyclbr: 2,
    email: 2, smtplib: 2, aiosmtplib: 1, imaplib: 3, "imap-tools": 1,
    IMAPClient: 2, flanker: 2, "mail-parser": 1, poplib: 2, mailbox: 2, quopri: 1,
    gettext: 2, Babel: 2, locale: 2, "fluent.runtime": 2,
    selectors: 2, select: 3, networkx: 2, graphlib: 1, rustworkx: 2,
    binascii: 1, sysconfig: 2, site: 2, runpy: 1, pkgutil: 2,
    compileall: 1, py_compile: 1, zipimport: 2,
    stat: 1, filecmp: 1, fileinput: 1, linecache: 1,
    paramiko: 2, ftplib: 2, asyncssh: 2,
    gunicorn: 2, socketserver: 2, wsgiref: 2,
    APScheduler: 2, sched: 1,
    diskcache: 1, shelve: 1, dbm: 1, lmdb: 2,
    doctest: 1, ipython: 1, prompt_toolkit: 2, cmd: 2, code: 2,
    rlcompleter: 1, ptpython: 1, codeop: 2,
    textual: 2, pexpect: 2, curses: 3, readline: 2, termios: 3, pty: 3, tty: 2,
    filelock: 1, fcntl: 2, winreg: 2, resource: 2, msvcrt: 2,
    posix: 2, nt: 2, pwd: 1, grp: 1, syslog: 1,
    grpcio: 3, xmlrpc: 1, webbrowser: 1,
    zipapp: 1, pex: 2, modulefinder: 2, shiv: 1, grimp: 2,
    cmath: 1, numbers: 2, colorsys: 1, coloraide: 2,
    marshal: 1, netrc: 1,
    PySide6: 3, tkinter: 2, flet: 2,
    soundfile: 1, sounddevice: 1, wave: 1, winsound: 1,
    sphinx: 3, mkdocs: 1, pydoc: 1, pydoc_data: 1,
    optparse: 2, getopt: 1,
    ruff: 1, basedpyright: 2, idlelib: 1,
    "pygame-ce": 2, turtle: 1, turtledemo: 1, test: 2,
    this: 1, antigravity: 1,
          profiling: 2, uuid: 1, "ulid-py": 1, copyreg: 2, pickletools: 2,
    stringprep: 2, plistlib: 1, _thread: 3, trace: 2, tabnanny: 1,
          hypothesis: 2, requests: 1, aiohttp: 2, tenacity: 1,
    alembic: 2, certifi: 1, "tomli-w": 1, pandas: 2,
    "python-slugify": 1, tqdm: 1, mypy: 2,
  };

  const IMPL = {
    orjson: "rust", pydantic: "rust", uv: "rust", ruff: "rust", polars: "rust",
    granian: "rust", blake3: "rust", rustworkx: "rust", cryptography: "rust", PyO3: "rust",
    msgspec: "c", numpy: "c", scipy: "c", lxml: "c", selectolax: "c", rapidfuzz: "c",
    pybase64: "c", isal: "c", "zlib-ng": "c", gmpy2: "c", cffi: "c", nanobind: "c",
    "tree-sitter": "c", lmdb: "c", duckdb: "c", "argon2-cffi": "c",
    psutil: "c", PySide6: "c", grpcio: "c",
    uvloop: "cython", cytoolz: "cython",
  };

  const TREND = {
    uv: "up", ruff: "up", polars: "up", httpx: "up", pydantic: "up", msgspec: "up",
    orjson: "up", duckdb: "up", anyio: "up", structlog: "up", granian: "up",
    basedpyright: "up", cyclopts: "up", rapidfuzz: "up", selectolax: "up",
    truststore: "up", whenever: "up", taskiq: "up", zstandard: "up", pytest: "up",
    urllib: "down", unittest: "down", optparse: "down", getopt: "down",
    xmlrpc: "down", profile: "down", pydoc: "down", requests: "down", pandas: "down",
  };


  // Ключевые слова и бытовые синонимы для нечёткого поиска по задачам в каталоге:
  const KEYWORDS = {
    os: "окружение env переменные пути система файлы",
    pathlib: "путь папка директория файл расширение слеш",
    datetime: "дата время календарь часовой пояс таймзона формат",
    zoneinfo: "часовой пояс таймзона timezone pytz",
    pydantic: "схема валидация модель json env настройки",
    "pydantic-settings": "конфиг настройки env dotenv .env",
    orjson: "быстрый json сериализация bytes",
    msgspec: "быстрый json msgpack yaml toml валидация",
    structlog: "логи логирование json структура",
    loguru: "логи логирование ротация",
    rich: "консоль терминал таблица цвет прогресс бар трейсбек",
    tqdm: "прогресс бар цикл индикатор",
    httpx: "запрос http https rest api скачать сайт асинхронный",
    requests: "запрос http https rest api скачать сайт",
    uvicorn: "веб сервер asgi fastapi starlette",
    granian: "веб сервер asgi wsgi rust",
    asyncio: "асинхронность корутина await event loop параллельно",
    anyio: "асинхронность задачи отмена потоки",
    subprocess: "команда консоль терминал shell процесс запустить",
    click: "консоль аргументы флаг команда cli",
    typer: "консоль аргументы флаг команда cli",
    SQLAlchemy: "база данных sql postgres mysql orm таблица",
    sqlite3: "база данных sql файл локальная бд",
    duckdb: "аналитика sql parquet csv таблица",
    cryptography: "шифрование сертификат ключ подпись aes rsa tls",
    "argon2-cffi": "пароль хеш безопасность авторизация",
    secrets: "токен пароль ключ генератор случайный безопасность",
    numpy: "массив матрица вектор математика вычисления",
    polars: "таблица dataframe csv parquet аналитика",
    pandas: "таблица dataframe csv excel аналитика",
    beautifulsoup4: "парсинг скрапинг html сайт теги",
    selectolax: "парсинг скрапинг html css селектор",
    lxml: "парсинг html xml xpath",
    rapidfuzz: "нечеткий поиск опечатки сравнение строк левенштейн",
    uv: "установка пакетов виртуальное окружение pip venv",
    ruff: "линтер форматтер стиль кода проверка",
    mypy: "проверка типов аннотации",
    basedpyright: "проверка типов аннотации",
    PySide6: "окно интерфейс gui десктоп qt",
    tkinter: "окно интерфейс gui десктоп",
    flet: "окно интерфейс gui десктоп flutter",
    soundfile: "звук аудио wav flac ogg",
    sounddevice: "звук аудио микрофон динамики",
    textual: "терминал tui интерфейс виджеты",
    APScheduler: "расписание cron таймер планировщик задач",
    diskcache: "кэш диск sqlite хранение",
  };

      const EXPLICIT_LINKS = {


    // #4 Файловые пути и операции с деревом каталогов
    "4:universal-pathlib": ["pathlib"],
        // #5 Дата, время, часовые пояса и календари
    "5:tzdata": ["zoneinfo"],
    "5:pendulum": ["datetime"],
    "5:whenever": ["datetime"],
    // #14 HTTP-клиенты, серверы и URL
    "14:httpx": ["urllib", "http"],
    "14:uvicorn": ["http"],
    "14:granian": ["http"],
    "14:yarl": ["urllib"],
    // #29 Потоки, процессы и пулы исполнителей
    "29:anyio": ["threading", "concurrent"],
    "29:joblib": ["concurrent", "multiprocessing"],
    "29:ray": ["concurrent", "multiprocessing"],
    // #35 Конфиги TOML и INI
    "35:pydantic-settings": ["tomllib"],
    "35:tomlkit": ["tomllib"],
    "35:msgspec": ["tomllib"],
        // #42 Точная и рациональная арифметика
    "42:polars": ["decimal"],
    "42:gmpy2": ["fractions", "decimal"],
    // #45 Архивы и потоковое сжатие
    "45:zstandard": ["compression", "gzip", "bz2", "lzma"],
    "45:isal": ["gzip", "zlib"],
    "45:zlib-ng": ["zlib"],
    "45:py7zr": ["zipfile"],
    // #46 Разбор HTML и XML
    "46:beautifulsoup4": ["html"],
    "46:selectolax": ["html"],
    "46:lxml": ["xml", "html"],
    "46:defusedxml": ["xml"],
    // #58 Кодеки и Unicode
    "58:charset-normalizer": ["codecs"],
    "58:regex": ["unicodedata"],
    "58:ftfy": ["codecs", "unicodedata"],
        // #65 Профилирование CPU, памяти и бенчмарки
    "65:py-spy": ["profiling", "profile"],
    "65:memray": ["tracemalloc"],
    "65:scalene": ["profiling", "tracemalloc"],
    "65:pyperf": ["timeit"],
    "65:snakeviz": ["profiling", "pstats"],
    "65:tuna": ["profiling", "pstats"],
        // #66 Красивый вывод и форматирование в терминале
    "66:rich": ["pprint", "textwrap"],
    // #76 Анализ исходного кода и байткода Python
    "76:tree-sitter": ["ast", "tokenize"],
    "76:libcst": ["ast", "tokenize"],
    "76:typing_extensions": ["annotationlib"],
    // #77 Почта
    "77:aiosmtplib": ["smtplib"],
    "77:imap-tools": ["imaplib"],
    "77:IMAPClient": ["imaplib"],
    "77:flanker": ["email"],
    "77:mail-parser": ["email"],
        // #85 Эталонный WSGI-сервер и каркас сокет-серверов
    "85:gunicorn": ["wsgiref"],
    "85:anyio": ["socketserver"],
    // #91 Системные модули POSIX и Windows
    "91:filelock": ["fcntl", "msvcrt"],
    "91:psutil": ["resource"],
    // #96 Числовая иерархия и комплексные числа
    "96:numpy": ["cmath"],
    // #102 Генерация документации и #105 2D-графика
    "102:sphinx": ["pydoc"],
    "102:mkdocs": ["pydoc"],
    "105:pygame-ce": ["turtle"],
          "108:ulid-py": ["uuid"],
    "14:requests": ["urllib"],
    "14:aiohttp": ["urllib", "http"],
    "14:tenacity": ["urllib"],
    "35:tomli-w": ["tomllib"],
    "58:python-slugify": ["unicodedata"],
  };


  const EDGE_KINDS = {
    accel: { ru: "ускоритель", en: "accelerator", role: "ускоритель / drop-in" },
    layer: { ru: "надстройка", en: "built on top", role: "надмножество" },
    backend: { ru: "бэкенд", en: "backend", role: "компаньон" },
    alt: { ru: "альтернатива", en: "alternative", role: "полная замена" },
  };

  // Направленные связи, которые НЕ дублируют пилюлю роли «пакет ↔ stdlib»:
  // [num, from, to, ru, en, kind]
  const FAMILY_EDGES = [
    // Сторонние пакеты между собой
    [6, "msgspec", "pydantic", "у pydantic богаче валидаторы и JSON Schema, но выше вес, чем у msgspec", "pydantic has richer validators and JSON Schema, but more overhead than msgspec", "alt"],
    [11, "toolz", "cytoolz", "cytoolz повторяет API toolz в скомпилированной Cython-реализации", "cytoolz mirrors the toolz API in a compiled Cython implementation", "accel"],
    [14, "requests", "httpx", "httpx сохраняет привычный стиль API requests, добавляя async и HTTP/2", "httpx keeps a requests-like API while adding async and HTTP/2", "alt"],
    [14, "yarl", "aiohttp", "aiohttp использует yarl для представления и сборки URL", "aiohttp uses yarl to represent and build URLs", "backend"],
    [15, "trio", "anyio", "anyio переносит модель TaskGroup и CancelScope из trio на asyncio и trio", "anyio brings trio's TaskGroup and CancelScope model to both asyncio and trio", "alt"],
    [18, "click", "typer", "typer использует click как зависимость и работает поверх него", "typer depends on click and runs on top of it", "layer"],
    [22, "SQLAlchemy", "alembic", "alembic строит миграции схемы поверх моделей SQLAlchemy", "alembic manages schema migrations on top of SQLAlchemy models", "layer"],
    [36, "pandas", "polars", "polars решает ту же задачу DataFrame, что и pandas, но на Rust и с ленивыми запросами", "polars solves the same DataFrame problem as pandas, built in Rust with lazy queries", "alt"],
    [46, "lxml", "beautifulsoup4", "beautifulsoup4 умеет использовать lxml как быстрый парсер под капотом", "beautifulsoup4 can use lxml as its underlying parser backend", "backend"],
    [51, "toolz", "cytoolz", "cytoolz повторяет API toolz в скомпилированной Cython-реализации", "cytoolz mirrors the toolz API in a compiled Cython implementation", "accel"],
    [103, "click", "typer", "typer использует click как зависимость и работает поверх него", "typer depends on click and runs on top of it", "layer"],

    // Внутренние зависимости внутри самого stdlib
    [64, "bdb", "pdb", "pdb построен поверх базового движка точек останова bdb", "pdb is built on top of the bdb breakpoint framework", "layer"],
    [76, "token", "tokenize", "tokenize возвращает числовые коды токенов из token", "tokenize emits token type constants defined in token", "backend"],
    [89, "codeop", "code", "code компилирует неполный многострочный ввод через codeop", "code compiles incomplete multi-line input via codeop", "backend"],
  ];



  // Только бесспорные стандарты де-факто для новых проектов (уровень uv и ruff):
  // там, где альтернативы в теме реально существуют, но в новом коде почти не обсуждаются.
  const RECOMMENDED = {
    "13:pytest": [
      "Бесспорный стандарт тестирования: фикстуры, параметризация и плагины оставляют unittest далеко позади",
      "Undisputed testing default: fixtures, parametrization and plugins leave unittest far behind",
    ],
    "56:uv": [
      "Закрывает venv, pip, lock-файлы и версии Python в одном быстром бинарнике на Rust",
      "Replaces venv, pip, lockfiles and Python version management in one fast Rust binary",
    ],
    "69:rapidfuzz": [
      "На порядки быстрее difflib на C++ и без лицензионных ограничений старого fuzzywuzzy",
      "Orders of magnitude faster than difflib in C++ without legacy fuzzywuzzy licensing caveats",
    ],
    "91:filelock": [
      "Снимает развилку между fcntl (POSIX) и msvcrt (Windows) одним переносимым API",
      "Eliminates the fcntl (POSIX) vs msvcrt (Windows) split with one portable API",
    ],
    "104:ruff": [
      "Заменяет сразу линтер, сортировщик импортов и форматтер с кратным выигрышем по скорости",
      "Replaces linter, import sorter and formatter at once with orders-of-magnitude speedups",
    ],
  };

  /* ====================================================================
   *  ДОПОЛНИТЕЛЬНЫЕ ДАННЫЕ (v3): английские названия тем, краткие описания
   *  на английском для каждого пакета и подробные карточки.
   *  Чтобы добавить подробную карточку — допишите строку в PKG_RAW.
   * ==================================================================== */

  const TOPIC_EN = [
    "OS and processes", "Interpreter parameters and state", "Type annotations",
    "File paths and directory-tree operations", "Date, time, time zones and calendars",
    "JSON serialization", "Data models and validation", "Specialized containers", "Logging",
    "Regular expressions", "Functional wrappers and caching", "Combinatorics and iterators",
    "Unit testing", "HTTP clients, servers and URLs", "Async event loop", "Running external commands",
    "Basic I/O streams", "Command-line interfaces (CLI)", "Enumerations", "Context managers",
    "Abstract base classes", "Relational and embedded databases", "Temporary files and directories",
    "Shallow and deep copying", "Stack trace formatting and diagnostics", "Object and stack introspection",
    "Built-in runtime types", "Runtime warnings", "Threads, processes and executor pools",
    "TLS, certificates and cryptography", "Cryptographic hashing", "Random numbers and tokens",
    "Basic math and arrays", "File globbing", "TOML and INI configs", "CSV tabular files",
    "Base64 encoding", "Templates and string constants", "Network sockets", "Queues and task brokers",
    "Message authentication codes (MAC)", "Exact and rational arithmetic",
    "Import system and package metadata", "Platform and OS information", "Archives and stream compression",
    "HTML and XML parsing", "Context variables", "OS signal handling", "OS error codes",
    "IP addresses and subnets", "Operator functions", "Weak references", "Built-in namespace",
    "Compiler behavior switches", "Entry-point metadata", "Virtual environments and bootstrapping packages",
    "MIME type detection", "Codecs and Unicode", "Binary object serialization", "Binary structures and protocols",
    "Descriptive and scientific statistics", "Typed numeric arrays", "Secrets and password input",
    "Interactive debugging", "CPU, memory profiling and benchmarks", "Pretty output and terminal formatting",
    "Shell-style argument parsing", "Name pattern matching", "Sequence and string comparison",
    "Binary search and priority queues", "Native code calls (FFI)", "Memory-mapped files",
    "Process exit hooks", "Garbage collector", "Emergency stack dumps",
    "Python source and bytecode analysis", "Email (MIME, SMTP, IMAP, POP3)",
    "Localization and message translation (i18n)", "I/O multiplexing", "Graphs and dependencies",
    "Hex and binary-text conversions", "Import, path and compile helper modules",
    "File permissions and utilities", "File transfer (SFTP/FTP)",
    "Reference WSGI server and socket-server framework", "Time-based task scheduling",
    "On-disk key-value stores", "Docstring tests", "Interactive shells, REPL and autocompletion",
    "Terminal, PTY and TUI", "POSIX and Windows system modules", "Syslog", "Remote procedure calls (RPC)",
    "Opening URLs in the system browser", "Executable zip apps and import analysis",
    "Numeric hierarchy and complex numbers", "Color spaces", "Internal bytecode format",
    ".netrc credentials file", "Graphical user interface (GUI)", "Audio files and sound signals",
    "Documentation generation", "Legacy CLI parsers (getopt, optparse)", "Development environment and code analysis",
    "Educational 2D graphics", "CPython internal test package", "Built-in easter eggs",
    "UUID identifiers and misc stdlib modules",
  ];

    const TOPIC_DESC = {
            1: ["Переменные окружения, права файлов, системные вызовы и контроль процессов. В базе хватает os, но для метрик CPU/RAM и списка процессов нужен psutil.", "Environment variables, file permissions, OS syscalls and process control. stdlib os covers basics, while psutil adds CPU/RAM and process metrics."],
    2: ["Доступ к аргументам запуска, путям поиска модулей, потокам ввода-вывода и выходу из интерпретатора. Это внутренний интерфейс самого Python, поэтому сторонних замен здесь нет.", "Access to startup arguments, module search paths, stdio streams and interpreter exit. This is Python's own runtime interface, so there are no third-party replacements."],
    3: ["Подсказки типов для редакторов и статических анализаторов (mypy, basedpyright). В новых версиях хватает typing, а typing_extensions приносит свежие конструкции на старые Python.", "Type hints for editors and static checkers (mypy, basedpyright). stdlib typing covers modern releases, while typing_extensions backports new constructs to older Pythons."],
    4: ["Работа с путями, файлами и деревьями папок без склейки строк вручную. Для локального диска берите pathlib + shutil, а для облачных бакетов (S3, GCS) через тот же API — universal-pathlib.", "Working with paths, files and directory trees without manual string concatenation. Use pathlib + shutil locally, or universal-pathlib for S3/GCS with the same Path API."],
    5: ["Хранение дат, расчёт интервалов, часовые пояса и таймеры. В современном коде используют связку datetime + zoneinfo (плюс tzdata на Windows), а whenever избавляет от путаницы naive и aware.", "Storing dates, computing intervals, time zones and timers. Modern stdlib relies on datetime + zoneinfo (with tzdata on Windows), while whenever eliminates naive/aware pitfalls."],
    6: ["Чтение и запись самого популярного текстового формата обмена данными. Стандартный json не требует зависимостей, orjson ускоряет сериализацию на Rust, а msgspec и pydantic сразу проверяют схему.", "Reading and writing the web's most common text interchange format. Built-in json has zero dependencies, orjson accelerates serialization in Rust, and msgspec/pydantic validate schemas."],
    7: ["Описание структур данных приложения и проверка данных из внешних источников. Для простых внутренних структур хватает dataclasses, а для валидации входного JSON и генерации схем берут pydantic или msgspec.", "Defining application data structures and validating external inputs. Use dataclasses for lightweight internal records, and pydantic or msgspec when validating untrusted data."],
    8: ["Специализированные структуры данных сверх обычных list, dict и set. Встроенный collections закрывает очереди с двух концов и счётчики, а sortedcontainers добавляет быстрые сортированные списки и словари.", "Specialized data structures beyond plain list, dict and set. Built-in collections covers deques and counters, while sortedcontainers adds fast sorted lists and dicts."],
    9: ["Запись диагностических событий сервиса с уровнями важности и ротацией. В библиотеках опираются на стандартный logging, для быстрых скриптов берут loguru, а для JSON-логов в продакшене — structlog.", "Recording service diagnostics with severity levels and rotation. Libraries target stdlib logging, scripts often use loguru, and production JSON pipelines favor structlog."],
    10: ["Поиск, проверка и замена текста по шаблонам. Встроенный re подходит для простых задач, regex добавляет продвинутый Unicode, а re2 защищает от зависаний (ReDoS) на шаблонах от пользователей.", "Pattern-based text search, validation and replacement. Built-in re handles everyday patterns, regex adds rich Unicode features, and re2 prevents ReDoS on user-supplied patterns."],
    11: ["Декораторы, частичное применение аргументов и кэширование результатов функций в памяти. Базу даёт functools, cachetools добавляет кэши с временем жизни (TTL), а toolz/cytoolz — функциональные комбинаторы.", "Decorators, partial application and in-memory function memoization. functools provides the core tools, cachetools adds TTL caches, and toolz/cytoolz bring functional combinators."],
    12: ["Ленивая обработка последовательностей, комбинации и группировка потоков без лишнего расхода памяти. Встроенный itertools дополняется богатой библиотекой готовых рецептов more-itertools.", "Lazy sequence processing, combinatorics and stream grouping without extra memory overhead. Built-in itertools pairs with more-itertools for dozens of extra recipes."],
    13: ["Автоматическая проверка корректности кода: от простых модульных тестов до поиска редких краевых случаев. В прикладных проектах стандартом стал pytest, а hypothesis помогает находить скрытые баги генерацией входов.", "Automated code verification from unit tests to edge-case discovery. pytest is the ecosystem standard for application tests, while hypothesis uncovers subtle bugs via generated inputs."],
    14: ["Отправка HTTP-запросов, разбор URL и запуск веб-серверов. Для клиентов обычно выбирают httpx (sync/async + HTTP/2) или классический requests, для повторов — tenacity, а для запуска ASGI — uvicorn или granian.", "Making HTTP requests, parsing URLs and running web servers. Clients typically choose httpx (sync/async + HTTP/2) or classic requests, tenacity handles retries, and uvicorn/granian serve ASGI apps."],
    15: ["Конкурентное выполнение тысяч сетевых операций в одном потоке без блокировок. Основой служит встроенный asyncio, uvloop ускоряет его движок на Unix, а anyio и trio дают строгую структурную конкурентность.", "Running thousands of concurrent network I/O operations in a single thread. Built-in asyncio is the foundation, uvloop accelerates its loop on Unix, and anyio/trio provide structured concurrency."],
    16: ["Запуск внешних консольных программ и чтение их вывода. В стандартной библиотеке всегда используйте subprocess.run() без shell=True, в async-коде — anyio, а для лаконичных скриптов — sh или plumbum.", "Spawning external CLI programs and capturing their output. In the stdlib always use subprocess.run() without shell=True, use anyio in async code, and sh or plumbum for concise scripts."],
    17: ["Единый файловый интерфейс (read/write/seek) для файлов, буферов и потоков байтов или текста в памяти. Классы BytesIO и StringIO из встроенного io незаменимы при работе с библиотеками, требующими файловый объект.", "Unified file-like interface (read/write/seek) for files and in-memory byte/text buffers. BytesIO and StringIO from stdlib io are essential when APIs expect a file object."],
    18: ["Создание консольных утилит с флагами, подкомандами и автосправкой --help. В простых скриптах без зависимостей хватает argparse, а для удобных CLI-приложений выбирают click, typer или cyclopts.", "Building command-line tools with flags, subcommands and --help output. Zero-dependency scripts use argparse, while full CLI apps favor click, typer or cyclopts."],
    19: ["Строгие перечисления именованных констант и битовых флагов вместо разбросанных по коду строк и чисел. Встроенный enum (особенно StrEnum в Python 3.11+) полностью закрывает эту задачу.", "Type-safe named constants and bit flags instead of scattered magic strings and numbers. Built-in enum (especially StrEnum in Python 3.11+) covers this completely."],
    20: ["Гарантированное освобождение ресурсов (файлов, соединений, блокировок) через блок with даже при исключениях. Встроенный contextlib дополняется асинхронными группами задач и отменой в anyio.", "Guaranteed resource cleanup (files, connections, locks) via with blocks even on exceptions. Built-in contextlib pairs with async task groups and cancellation scopes in anyio."],
    21: ["Проектирование интерфейсов и базовых классов с обязательными методами для наследников. Встроенный модуль abc задаёт явную иерархию наследования, когда структурного typing.Protocol недостаточно.", "Defining interfaces and base classes with required methods for subclasses. Built-in abc enforces explicit inheritance contracts when structural typing.Protocol is not enough."],
    22: ["Хранение данных в таблицах и выполнение SQL-запросов. Для встроенной файловой БД берут sqlite3 (или aiosqlite в async), для аналитики — duckdb, а для крупных приложений с ORM и миграциями — SQLAlchemy + alembic.", "Storing structured records and running SQL queries. Use sqlite3 (or aiosqlite) for embedded files, duckdb for analytics, and SQLAlchemy + alembic for full application ORMs."],
    23: ["Создание временных файлов и каталогов с уникальными именами и автоматическим удалением после работы. Встроенный tempfile избавляет от коллизий и небезопасной ручной работы с /tmp.", "Creating temporary files and directories with unique names and automatic cleanup. Built-in tempfile avoids name collisions and insecure manual /tmp handling."],
    24: ["Создание независимых копий списков, словарей и пользовательских объектов. Встроенный модуль copy закрывает как поверхностное (copy), так и рекурсивное глубокое копирование (deepcopy).", "Duplicating lists, dicts and custom objects without shared references. Built-in copy provides both shallow copy() and recursive deepcopy()."],
    25: ["Превращение стека вызовов при ошибке в читаемый текст или наглядный отчёт. Модуль traceback даёт базовое форматирование для логов, а rich подсвечивает код и значения локальных переменных в терминале.", "Turning exception call stacks into readable text or visual reports. traceback extracts stack frames for logs, while rich highlights source lines and local variables in the terminal."],
    26: ["Изучение устройства функций, классов, сигнатур параметров и кадров стека прямо во время выполнения программы. Встроенный inspect — главный инструмент для декораторов, DI-контейнеров и генераторов документации.", "Examining functions, classes, parameter signatures and call frames at runtime. Built-in inspect powers decorators, dependency injection containers and doc generators."],
    27: ["Доступ к внутренним типам интерпретатора (функциям, модулям, корутинам) и вспомогательным обёрткам вроде SimpleNamespace и неизменяемого словаря MappingProxyType.", "Access to internal interpreter types (functions, modules, coroutines) and helpers like SimpleNamespace and read-only MappingProxyType."],
    28: ["Мягкое предупреждение разработчиков об устаревших функциях или опасных настройках без остановки программы. Встроенный warnings управляет выпуском, фильтрацией и перехватом предупреждений в тестах.", "Softly alerting developers about deprecated APIs or risky settings without crashing the program. Built-in warnings controls emitting, filtering and asserting warnings in tests."],
    29: ["Параллельное выполнение задач в нескольких потоках, процессах или на кластере. Для простого старта в одном процессе берите concurrent.futures, для async — anyio, а для масштабирования вычислений — joblib или ray.", "Running tasks concurrently across threads, processes or a cluster. Start with concurrent.futures on one machine, anyio in async apps, and joblib or ray for scaling workloads."],
    30: ["Защита сетевых соединений по TLS и работа с криптографическими сертификатами и ключами. Базовый TLS обеспечивает ssl, truststore подключает системные сертификаты ОС, а cryptography закрывает X.509 и шифрование.", "Securing network traffic over TLS and working with certificates and keys. ssl handles socket TLS, truststore loads OS root certificates, and cryptography covers X.509 and ciphers."],
    31: ["Вычисление контрольных сумм файлов, цифровых отпечатков и безопасное хранение паролей. Для файлов и целостности берите hashlib или быстрый blake3, а для паролей пользователей — только argon2-cffi.", "Computing file checksums, digests and secure password hashes. Use hashlib or fast blake3 for integrity checks, and always use argon2-cffi for user passwords."],
    32: ["Генерация случайных чисел для игр и симуляций, а также криптостойких токенов и паролей. Для моделирования берите random или быстрый numpy, а для безопасности и ключей — исключительно secrets.", "Generating random numbers for simulations and games, or cryptographic tokens for security. Use random or numpy for modeling, and exclusively secrets for passwords and keys."],
    33: ["Математические расчёты: от тригонометрии и логарифмов над отдельными числами до векторизованных матричных вычислений. Для скаляров в коде берите math, а для массивов данных — numpy.", "Mathematical computations from scalar trigonometry to vectorized matrix algebra. Use math for single numbers in app logic, and numpy for arrays and matrices."],
    34: ["Поиск файлов и каталогов по шаблонам имён вроде '*.py' или '**/*.json'. Для простых масок хватает встроенного glob, а wcmatch добавляет отрицания (!pattern) и расширенный синтаксис оболочки.", "Finding files and directories matching wildcard patterns like '*.py' or '**/*.json'. Built-in glob handles standard patterns, while wcmatch adds negations (!pattern) and extended syntax."],
    35: ["Чтение и запись файлов настроек приложения в форматах TOML и INI. В Python 3.11+ читать TOML умеет встроенный tomllib, записывать — tomli-w или tomlkit, а pydantic-settings собирает типизированный конфиг из env и файлов.", "Reading and writing application config files in TOML and INI formats. Built-in tomllib reads TOML (3.11+), tomli-w or tomlkit write it, and pydantic-settings loads typed configs from env and files."],
    36: ["Чтение, фильтрация и выгрузка табличных данных в формате CSV. Для построчной потоковой обработки без зависимостей берите csv, а для быстрой аналитики и трансформации таблиц — polars, pandas или duckdb.", "Reading, filtering and exporting tabular CSV files. Use stdlib csv for zero-dependency row streaming, and polars, pandas or duckdb for fast table analytics."],
    37: ["Кодирование произвольных байтов в безопасный текст (Base64, Base32, Base16) для передачи в JSON, заголовках или URL. Встроенный base64 закрывает все базовые задачи, а pybase64 ускоряет работу на больших объёмах.", "Encoding raw bytes into safe ASCII text (Base64, Base32, Base16) for JSON, headers or URLs. Built-in base64 handles standard needs, while pybase64 speeds up large buffers."],
    38: ["Готовые наборы символов (буквы, цифры, пунктуация) и подстановка значений в текстовые шаблоны. Для простой замены переменных без логики хватит string.Template, а для HTML и генерации кода берут Jinja2.", "Ready-made character sets (letters, digits, punctuation) and text template rendering. Use string.Template for simple variable substitution, and Jinja2 for HTML or code generation."],
    39: ["Прямой обмен данными по сети через TCP, UDP и Unix-сокеты. Модуль socket даёт низкоуровневый доступ к протоколам, а anyio и trio оборачивают потоки в безопасный асинхронный интерфейс.", "Direct network communication over TCP, UDP and Unix domain sockets. socket provides low-level protocol access, while anyio and trio wrap streams in safe async APIs."],
    40: ["Передача задач между потоками, процессами или отдельными воркерами через очереди. Внутри одного процесса хватает queue или janus (мост sync/async), а между сервисами берут redis или taskiq.", "Passing jobs between threads, processes or distributed workers via queues. Within one process use queue or janus (sync/async bridge), and across services use redis or taskiq."],
    41: ["Проверка подлинности и целостности сообщений с помощью общего секретного ключа (например, подписи вебхуков). Встроенный hmac обязателен к проверке через compare_digest(), а cryptography добавляет современные MAC.", "Verifying message authenticity and integrity using a shared secret key (such as webhook signatures). Built-in hmac must use compare_digest(), while cryptography adds modern MAC algorithms."],
    42: ["Вычисления без ошибок округления двоичного float — критично для денег, бухгалтерии и точных дробей. В коде используйте decimal.Decimal (создавая его из строк), в таблицах — polars, а для высоких скоростей — gmpy2.", "Arithmetic without binary float rounding errors—essential for money and exact ratios. Use decimal.Decimal (from strings) in code, polars in tables, and gmpy2 for high-speed math."],
    43: ["Динамическая загрузка модулей, доступ к файлам данных внутри пакетов и чтение версий или плагинов (entry points). В современном Python всё это закрывает встроенный importlib (resources и metadata).", "Dynamic module loading, reading package data files and inspecting versions or entry points. Modern Python handles all of this via built-in importlib (resources and metadata)."],
    44: ["Определение операционной системы, архитектуры процессора и версии интерпретатора. Базовые сведения даёт platform, точное имя дистрибутива Linux определяет distro, а метрики железа собирает psutil.", "Detecting the operating system, CPU architecture and Python version. platform gives core info, distro identifies exact Linux distributions, and psutil collects hardware metrics."],
    45: ["Упаковка файлов в архивы и сжатие потоков данных. Для ZIP/TAR/GZ/XZ есть встроенные модули, в Python 3.14+ появился быстрый Zstandard в compression (для старых версий — zstandard), а для .7z нужен py7zr.", "Packing archives and compressing data streams. Stdlib covers ZIP/TAR/GZ/XZ, Python 3.14+ adds fast Zstandard in compression (use zstandard on older versions), and py7zr handles .7z."],
    46: ["Извлечение данных из веб-страниц и XML-документов. Для простого HTML берут beautifulsoup4 или быстрый selectolax, для XML и XPath — lxml, а недоверенный XML всегда разбирают через defusedxml.", "Extracting data from web pages and XML documents. Use beautifulsoup4 or fast selectolax for HTML, lxml for XML and XPath, and always wrap untrusted XML with defusedxml."],
    47: ["Хранение данных в рамках текущей задачи asyncio или потока без ручной передачи через все функции (например, request_id или текущий пользователь). Встроенный contextvars заменяет небезопасные глобальные переменные.", "Storing state scoped to the current asyncio task or thread without passing it through every function (such as request_id). Built-in contextvars replaces unsafe globals."],
    48: ["Реакция программы на сигналы операционной системы вроде Ctrl+C (SIGINT) или остановки контейнера (SIGTERM) для корректного завершения. Базовый уровень даёт signal, а асинхронный приём — anyio.", "Responding to OS signals like Ctrl+C (SIGINT) or container stop (SIGTERM) for graceful shutdown. stdlib signal handles low-level hooks, while anyio provides async signal streams."],
    49: ["Справочник стандартных числовых кодов ошибок ОС (ENOENT, EACCES, ENOSPC) для кроссплатформенной диагностики низкоуровневых исключений OSError без привязки к «магическим числам».", "Reference table of standard OS error numbers (ENOENT, EACCES, ENOSPC) for portable inspection of low-level OSError exceptions without magic numbers."],
    50: ["Разбор, валидация и расчёт сетевых масок для адресов IPv4 и IPv6. Встроенный ipaddress покрывает одиночные адреса и подсети CIDR, а netaddr добавляет MAC-адреса и произвольные диапазоны IP.", "Parsing, validating and subnetting IPv4 and IPv6 addresses. Built-in ipaddress handles single addresses and CIDR networks, while netaddr adds MAC addresses and arbitrary IP ranges."],
    51: ["Готовые функции-эквиваленты операторов языка и быстрые извлекатели элементов (itemgetter, attrgetter) для key-функций сортировки и функционального стиля. Базу даёт operator, а комбинаторы добавляет toolz.", "Function equivalents of language operators and fast extractors (itemgetter, attrgetter) for sort keys and functional pipelines. operator covers the core, while toolz adds combinators."],
    52: ["Ссылки на объекты, которые не мешают сборщику мусора удалять их из памяти, когда других ссылок не осталось. Модуль weakref незаменим для кэшей, реестров подписчиков и графов с обратными ссылками.", "References to objects that do not prevent the garbage collector from reclaiming them. weakref is essential for caches, observer registries and graphs with back-references."],
    53: ["Прямой доступ к встроенным функциям и исключениям Python (len, open, ValueError). Модуль builtins нужен редко — обычно когда локальная переменная перекрыла встроенное имя или при настройке окружения.", "Direct access to Python's built-in functions and exceptions (len, open, ValueError). Rarely needed unless a local variable shadows a built-in name or when inspecting the runtime namespace."],
    54: ["Специальные директивы `from __future__ import ...`, включающие поведение будущих версий Python в текущем файле (главным образом `annotations` для отложенных аннотаций типов).", "Special `from __future__ import ...` directives that enable syntax or semantics from newer Python versions in the current module (most notably `annotations`)."],
    55: ["Механизм определения, запущен ли файл напрямую как программа (`__name__ == '__main__'`) или импортирован как библиотека, а также точка входа пакета для запуска через `python -m`.", "Mechanism for detecting whether a script was run directly (`__name__ == '__main__'`) or imported as a module, plus package entry points via `__main__.py`."],
    56: ["Создание изолированных виртуальных окружений, чтобы зависимости одного проекта не ломали другой. В стандартной библиотеке есть venv, но в современной разработке стандартом стал быстрый менеджер uv.", "Creating isolated virtual environments so project dependencies never conflict. Stdlib provides venv, while modern workflows overwhelmingly standardize on the fast Rust-based uv."],
    57: ["Определение типа файла (картинка, архив, PDF, видео) перед обработкой или загрузкой. Встроенный mimetypes смотрит только на расширение имени, а filetype и python-magic проверяют реальные байты заголовка.", "Identifying file formats (images, archives, PDFs, video) before processing or upload. Built-in mimetypes checks only the filename extension, while filetype and python-magic inspect header bytes."],
    58: ["Работа с кодировками текста, нормализацией символов Unicode и очисткой строк. Базу дают unicodedata и codecs, charset-normalizer угадывает кодировку, ftfy чинит «кракозябры», а python-slugify делает URL-слаги.", "Text encodings, Unicode normalization and string cleanup. unicodedata and codecs cover core tables, charset-normalizer detects encodings, ftfy fixes mojibake, and python-slugify builds URL slugs."],
    59: ["Сохранение и передача сложных объектов в двоичном виде. Встроенный pickle опасен на недоверенных данных (риск RCE), поэтому для обмена между сервисами берут msgspec или pydantic, а cloudpickle — для лямбд.", "Serializing and transferring complex objects in binary form. Built-in pickle is unsafe on untrusted data (RCE risk), so prefer msgspec or pydantic for interchange, and cloudpickle for lambdas."],
    60: ["Упаковка чисел и байтов в компактные бинарные заголовки и разбор сетевых пакетов или форматов файлов. Для простых структур хватает struct, а для сложных вложенных протоколов удобнее construct.", "Packing numbers and bytes into compact binary headers and parsing network packets or file formats. Use struct for simple layouts, and declarative construct for complex nested protocols."],
    61: ["Расчёт статистических показателей, распределений и проверка гипотез. Для простых средних и медиан в обычном коде хватит statistics, а для научных расчётов и тестов берут scipy.", "Computing summary statistics, probability distributions and hypothesis tests. Built-in statistics covers basic means and medians, while scipy handles full scientific statistics."],
    62: ["Хранение однотипных числовых последовательностей в плотном непрерывном буфере памяти без накладных расходов обычного list. В stdlib есть одномерный array, но для вычислений и матриц всегда берут numpy.", "Storing homogeneous numbers in a compact contiguous buffer without Python list overhead. Stdlib offers 1D array, while numpy is the universal choice for multi-dimensional arrays and math."],
    63: ["Безопасный запрос паролей в терминале без вывода символов на экран (getpass) и надёжное сохранение токенов или учётных данных в системном хранилище ключей ОС (keyring).", "Prompting for passwords in the terminal without echoing characters (getpass) and persisting secrets securely in the OS credential vault (keyring)."],
    64: ["Пошаговая остановка программы, просмотр значений переменных и поиск причин сбоев. В терминале выручают pdb или более удобный ipdb, а при работе в редакторе (VS Code, PyCharm) подключают debugpy.", "Stepping through code, inspecting variables and tracking down bugs. Use pdb or enhanced ipdb in the terminal, and debugpy when debugging inside an IDE like VS Code."],
    65: ["Поиск «узких мест» по времени процессора, расходу оперативной памяти и скорости импорта модулей. В Python 3.15 появился единый пакет profiling, а для живых процессов и утечек C-кода берут py-spy и memray.", "Pinpointing CPU hotspots, memory leaks and slow module imports. Python 3.15 unifies stdlib tools in profiling, while py-spy and memray attach to live processes and native C memory."],
    66: ["Аккуратное оформление вывода в терминале: от переноса абзацев (textwrap) и форматирования словарей (pprint) до цветных таблиц (rich) и индикаторов прогресса циклов (tqdm).", "Clean terminal output formatting from paragraph wrapping (textwrap) and dict printing (pprint) to styled tables (rich) and loop progress bars (tqdm)."],
    67: ["Корректное разбиение командной строки на аргументы с учётом кавычек и пробелов, а также безопасное экранирование параметров при передаче в оболочку. Встроенный shlex полностью закрывает задачу.", "Splitting shell-style command strings with quotes and spaces, and safely escaping arguments. Built-in shlex handles this completely with zero dependencies."],
    68: ["Проверка, соответствует ли строка имени файла маске вроде '*.log' или 'data_??.csv' без обращения к диску. Встроенный fnmatch закрывает простые шаблоны, а wcmatch добавляет отрицания и расширенный синтаксис.", "Checking whether a filename string matches wildcards like '*.log' or 'data_??.csv' in memory. Built-in fnmatch covers basic patterns, while wcmatch adds negations and extended globs."],
    69: ["Сравнение двух текстов с построением построчного diff-патча и нечёткий поиск похожих строк (при опечатках). Для патчей подойдёт встроенный difflib, а для быстрого нечёткого поиска — rapidfuzz.", "Comparing two texts to generate line-by-line diffs and fuzzy string matching for typos. Use built-in difflib for diffs, and C++-backed rapidfuzz for fast fuzzy search."],
    70: ["Поддержание элементов в отсортированном порядке и быстрый выбор наименьшего элемента без полной пересортировки списка. Базу дают heapq и bisect, а для крупных коллекций удобнее sortedcontainers.", "Keeping items ordered and popping minimum elements without re-sorting lists. Built-in heapq and bisect cover core algorithms, while sortedcontainers scales better on large collections."],
    71: ["Вызов функций из библиотек на C, C++ и Rust из Python для ускорения критичных участков или доступа к системным API. Из коробки работает ctypes, cffi упрощает работу с C-заголовками, а PyO3 и nanobind связывают Rust и C++.", "Calling C, C++ and Rust libraries from Python for native speed or OS APIs. ctypes works out of the box, cffi simplifies C headers, and PyO3/nanobind bind Rust and C++."],
    72: ["Отображение файла с диска напрямую в оперативную память процесса как обычного массива байтов. Встроенный mmap позволяет быстро искать и читать фрагменты многогигабайтных файлов без лишнего копирования.", "Mapping a disk file directly into process memory as a byte buffer. Built-in mmap enables fast slicing and searching across multi-gigabyte files without extra buffer copies."],
    73: ["Регистрация функций очистки (сброс буферов, закрытие соединений, удаление временных данных), которые выполняются автоматически при нормальном завершении интерпретатора Python через встроенный atexit.", "Registering cleanup callbacks (flushing buffers, closing handles, removing temp state) that run automatically when Python exits normally via built-in atexit."],
    74: ["Управление сборщиком циклических ссылок (gc), который освобождает память от объектов, ссылающихся друг на друга, а также диагностика утечек и просмотр удерживающих ссылок.", "Controlling Python's cyclic garbage collector (gc) to reclaim reference cycles, tune collection thresholds and debug retained object graphs."],
    75: ["Получение аварийного стека вызовов всех потоков при фатальных сбоях в C-расширениях (Segmentation fault) или зависаниях. Встроенный faulthandler помогает поймать баги, при которых обычный Python-трейсбек не печатается.", "Dumping stack traces of all threads when native C extensions crash (segfault) or deadlock. Built-in faulthandler captures failures where normal Python tracebacks never print."],
    76: ["Разбор исходного кода Python в синтаксическое дерево, поток токенов или дизассемблированный байткод для линтеров, авторефакторинга и IDE. Базу дают ast и tokenize, а для правки кода с сохранением комментариев берут libcst.", "Parsing Python source into syntax trees, token streams or bytecode for linters, codemods and IDEs. ast and tokenize cover basics, while libcst preserves comments during rewrites."],
    77: ["Формирование, отправка и чтение электронной почты по протоколам SMTP, IMAP и POP3. Письма удобно собирать через встроенный email, отправлять в async через aiosmtplib, а читать ящик по IMAP — через imap-tools.", "Composing, sending and fetching email over SMTP, IMAP and POP3. Build messages with stdlib email, send asynchronously with aiosmtplib, and read mailboxes via imap-tools."],
    78: ["Перевод интерфейса приложения на разные языки и форматирование дат, чисел и валют под правила конкретной страны. Для каталогов .po/.mo есть gettext, для чисел и дат — Babel, а для сложных склонений — fluent.runtime.", "Translating application UIs and formatting dates, numbers and currencies per locale. Use gettext for .po/.mo catalogs, Babel for CLDR formatting, and fluent.runtime for complex grammar."],
    79: ["Одновременное ожидание событий на множестве сетевых сокетов без создания отдельного потока на каждое соединение. Низкий уровень дают selectors и select, а в прикладном коде используют asyncio или anyio.", "Waiting for I/O readiness across many sockets simultaneously without spawning a thread per connection. selectors and select expose OS polling, while apps use asyncio or anyio."],
    80: ["Работа с узлами и направленными связями: от построения порядка сборки зависимостей до поиска кратчайших путей. Для простой топологической сортировки хватает встроенного graphlib, а для сложных алгоритмов берут networkx или rustworkx.", "Working with nodes and directed edges, from dependency ordering to shortest paths. Built-in graphlib handles topological sorting, while networkx and rustworkx cover full graph algorithms."],
    81: ["Быстрый перевод сырых байтов в шестнадцатеричные строки (hex), Base64 и подсчёт контрольных сумм CRC32 на уровне C через встроенный binascii.", "Fast C-backed conversion between raw bytes and hex/Base64 strings plus CRC32 checksums via built-in binascii."],
    82: ["Внутренние инструменты интерпретатора для поиска путей установки пакетов (sysconfig), настройки sys.path (site), программного запуска `python -m` (runpy) и компиляции байткода .pyc (compileall).", "Internal interpreter utilities for install paths (sysconfig), sys.path setup (site), programmatic `python -m` execution (runpy) and .pyc compilation (compileall)."],
    83: ["Низкоуровневая работа с правами доступа файлов (stat), быстрое побайтовое сравнение файлов и папок (filecmp), потоковое чтение списка файлов из аргументов CLI (fileinput) и кэш строк исходника (linecache).", "Low-level file permission flags (stat), byte-level file/dir comparison (filecmp), CLI multi-file streaming (fileinput) and cached source line lookup (linecache)."],
    84: ["Передача файлов по сети через протоколы FTP, FTPS и защищённый SFTP поверх SSH. Стандартный ftplib поддерживает только классический FTP/FTPS, поэтому для современного SFTP используют paramiko или asyncssh.", "Transferring files over FTP, FTPS and SSH-based SFTP. Built-in ftplib covers classic FTP/FTPS only, so modern SFTP workflows rely on paramiko or asyncssh."],
    85: ["Каркасы для создания синхронных TCP/UDP-серверов (socketserver) и эталонный тестовый WSGI-сервер (wsgiref). В реальном продакшене вместо wsgiref запускают gunicorn, uvicorn или granian.", "Frameworks for synchronous TCP/UDP servers (socketserver) and the reference test WSGI server (wsgiref). In production, replace wsgiref with gunicorn, uvicorn or granian."],
    86: ["Запуск функций по расписанию: через заданный интервал, в конкретное время или по cron-выражению. Встроенный sched годится лишь для простейшей очереди в одном потоке, а для полноценного планировщика берут APScheduler.", "Running functions on a schedule: at intervals, fixed timestamps or cron expressions. Built-in sched handles basic single-threaded queues, while APScheduler covers full job scheduling."],
    87: ["Простое постоянное хранилище данных на диске по принципу «ключ — значение» без поднятия отдельной СУБД. В stdlib есть shelve и dbm, а для высокой нагрузки и безопасности берут diskcache или lmdb.", "Simple persistent on-disk key-value storage without running a separate database server. Stdlib provides shelve and dbm, while diskcache and lmdb offer concurrency and speed."],
    88: ["Автоматическая проверка интерактивных примеров кода `>>>`, написанных прямо внутри docstring функций и модулей. Запускать их можно встроенным doctest или через `pytest --doctest-modules`.", "Automatically verifying interactive `>>>` code examples embedded inside docstrings. Run them via built-in doctest or through `pytest --doctest-modules`."],
    89: ["Интерактивные оболочки Python (REPL), командные интерпретаторы и умное автодополнение ввода. Для исследовательской работы берут ipython или ptpython, а для создания своих CLI с меню и подсказками — prompt_toolkit.", "Interactive Python shells (REPLs), command loops and smart tab completion. Use ipython or ptpython for interactive exploration, and prompt_toolkit to build rich CLI prompts."],
    90: ["Создание интерактивных консольных интерфейсов (TUI) с виджетами и мышью, а также управление псевдотерминалами (PTY). На смену низкоуровневым curses и termios пришли современные textual, prompt_toolkit и pexpect.", "Building interactive terminal UIs (TUIs) with widgets and mouse support, plus pseudo-terminal (PTY) automation. Modern textual, prompt_toolkit and pexpect replace low-level curses and termios."],
    91: ["Платформенно-зависимые системные модули для Linux/macOS (fcntl, resource, pwd, grp) и Windows (winreg, msvcrt). Для переносимого кода многие их задачи закрывают единые кроссплатформенные filelock и psutil.", "Platform-specific OS modules for Unix (fcntl, resource, pwd, grp) and Windows (winreg, msvcrt). Cross-platform packages like filelock and psutil unify common tasks across OSes."],
    92: ["Отправка диагностических событий приложения в системный журнал Unix (syslogd / journald). Встроенный syslog пишет плоские строки на POSIX, а structlog позволяет формировать структурированные логи.", "Sending diagnostic events to the Unix system logger (syslogd / journald). Built-in syslog writes plain strings on POSIX, while structlog produces structured logs."],
    93: ["Вызов функций на удалённом сервере по сети (RPC). Устаревший встроенный xmlrpc сегодня заменяют быстрым бинарным gRPC (grpcio) со строгими контрактами или REST/JSON-RPC поверх httpx.", "Calling procedures on a remote server over the network (RPC). Legacy built-in xmlrpc is superseded by fast binary gRPC (grpcio) with strict schemas or REST/JSON-RPC via httpx."],
    94: ["Открытие веб-страниц и локальных HTML-отчётов в браузере пользователя по умолчанию одной строкой через встроенный модуль webbrowser (часто используется в CLI при OAuth-авторизации).", "Opening web URLs and local HTML reports in the user's default browser with a single call via built-in webbrowser (commonly used in CLI OAuth login flows)."],
    95: ["Упаковка многофайлового приложения в один исполняемый архив .pyz для удобного распространения и статический поиск импортов. В stdlib есть zipapp (только для чистого stdlib), а pex и shiv умеют упаковывать и зависимости с PyPI.", "Packaging multi-file apps into a single executable .pyz archive and tracing static imports. Stdlib zipapp bundles pure-stdlib code, while pex and shiv include PyPI dependencies."],
    96: ["Абстрактные базовые классы числовой башни (Number, Real, Integral) для проверки типов через isinstance() и скалярная математика комплексных чисел (cmath). Для массивов комплексных чисел используют numpy.", "Abstract numeric tower base classes (Number, Real, Integral) for isinstance() checks and scalar complex math (cmath). Use numpy for vectorized complex arrays."],
    97: ["Перевод цветов между разными цветовыми моделями и расчёт палитр. Встроенный colorsys ограничивается базовыми RGB, HSV и HLS, тогда как coloraide поддерживает современные перцептивные пространства OKLCH и Lab.", "Converting colors across color spaces and computing palettes. Built-in colorsys covers basic RGB/HSV/HLS, while coloraide adds modern perceptual spaces like OKLCH and Lab."],
    98: ["Внутренний двоичный формат сериализации CPython (marshal), используемый для записи скомпилированного байткода в файлы .pyc. Для прикладного хранения и обмена данными всегда используйте msgspec или json.", "CPython's internal binary serialization format (marshal) used for .pyc bytecode caches. Always use msgspec or json for application data storage and interchange."],
    99: ["Чтение сохранённых логинов, учётных записей и паролей для удалённых хостов из стандартного файла конфигурации ~/.netrc через встроенный модуль netrc.", "Reading saved host logins, accounts and passwords from the standard ~/.netrc credentials file via built-in netrc."],
    100: ["Создание оконных десктоп-приложений с кнопками, формами и графикой. Встроенный tkinter работает сразу без установок, но для современных интерфейсов выбирают PySide6 (Qt 6) или кроссплатформенный flet.", "Building windowed desktop applications with widgets, forms and graphics. Built-in tkinter needs zero installs, while modern apps choose PySide6 (Qt 6) or cross-platform flet."],
    101: ["Чтение, запись и воспроизведение звуковых файлов. В stdlib есть только базовый wave для несжатых WAV и winsound для звуков Windows, поэтому для реальной работы со звуком берут soundfile и sounddevice.", "Reading, writing and playing audio files. Stdlib only offers basic PCM WAV via wave and Windows alerts via winsound, so real audio pipelines use soundfile and sounddevice."],
    102: ["Автоматическая сборка документации проекта из комментариев docstring и текстовых файлов. Встроенный pydoc годится для быстрой справки в консоли, а полноценные сайты строят на sphinx или mkdocs.", "Generating project documentation from docstrings and markup files. Built-in pydoc serves quick terminal help, while full documentation sites are built with sphinx or mkdocs."],
    103: ["Устаревшие парсеры аргументов командной строки (optparse и getopt), сохранённые в стандартной библиотеке только для совместимости со старым кодом. В новых проектах берите click, typer, cyclopts или argparse.", "Legacy command-line parsers (optparse and getopt) kept in the stdlib strictly for backwards compatibility. In new projects choose click, typer, cyclopts or argparse."],
    104: ["Проверка стиля кода, поиск ошибок, автоформатирование и статический анализ типов перед запуском. Вместо встроенного редактора IDLE в современной разработке используют ruff вместе с mypy или basedpyright.", "Code linting, formatting and static type checking before runtime. Instead of the bundled IDLE editor, modern workflows pair ruff with mypy or basedpyright."],
    105: ["Учебная визуальная графика и создание простых 2D-игр. Встроенный модуль turtle подходит для первых шагов и рисования фигур, а для полноценных спрайтов, звука и 60 FPS берут pygame-ce.", "Educational graphics and 2D game development. Built-in turtle is great for learning and geometric drawing, while pygame-ce provides sprites, audio and 60 FPS game loops."],
    106: ["Внутренний набор регрессионных тестов самого интерпретатора CPython (`python -m test`). Для тестирования собственных приложений и библиотек всегда используйте pytest или unittest.", "CPython's internal regression test suite (`python -m test`) for validating the interpreter build itself. Always use pytest or unittest for your own applications and libraries."],
    107: ["Встроенные модули-пасхалки стандартной библиотеки Python: `import this` выводит философский манифест «Дзен Python» (PEP 20), а `import antigravity` открывает классический комикс xkcd о возможностях языка.", "Built-in easter egg modules in the Python standard library: `import this` prints 'The Zen of Python' (PEP 20), and `import antigravity` opens the classic xkcd comic."],
    108: ["Генерация уникальных идентификаторов UUID (включая сортируемый по времени UUIDv7 в новых версиях Python или ulid-py для компактных ID), а также набор узкоспециализированных служебных модулей stdlib.", "Generating globally unique UUIDs (including time-ordered UUIDv7 in recent Python releases or ulid-py for compact IDs), alongside miscellaneous specialized stdlib utilities."],

  };


  const DESC_EN = {
    "os": "Core OS calls and environment variables", "psutil": "CPU, memory, disk and process monitoring",
    "anyio": "Structured concurrency on top of asyncio/trio", "sys": "argv, path, modules, stdin/stdout/stderr",
    "typing": "Core types, Protocol, Literal, TypedDict", "typing_extensions": "Backports of new typing features",
    "pathlib": "Object-oriented filesystem paths", "shutil": "Copy, move, delete trees, disk usage", "os.path": "Procedural string-based path utilities",
    "universal-pathlib": "Pathlib-style API for S3, GCS, HTTP and more",
    "datetime": "Dates and times", "time": "Monotonic timers, sleep, timestamps", "zoneinfo": "IANA time zones",
    "tzdata": "IANA database for Windows and containers", "pendulum": "Friendlier datetime subclass",
    "whenever": "Strict time model without naive/aware pitfalls", "calendar": "Calendar grids and helpers",
    "json": "Built-in JSON, zero dependencies", "orjson": "Very fast JSON in Rust, returns bytes",
    "msgspec": "Fast parsing with strict validation", "pydantic": "Validated models and JSON Schema (Rust core)",
    "dataclasses": "Lightweight built-in data structures", "collections": "deque, Counter, defaultdict, OrderedDict",
    "sortedcontainers": "Fast sorted list, dict and set", "logging": "Standard logging framework",
    "structlog": "Structured logs with processors", "loguru": "Batteries-included logging",
    "rich": "Rich terminal output: tables, tracebacks, progress", "re": "Built-in regular expressions",
    "regex": "Extended syntax and full Unicode support", "re2": "Linear-time regex, immune to ReDoS",
    "functools": "lru_cache, partial, wraps, singledispatch", "cachetools": "TTL, LFU and LRU caches",
    "toolz": "Functional composition and currying", "cytoolz": "Cython-accelerated toolz",
    "itertools": "Lazy iterator building blocks", "more-itertools": "Extra iterator recipes and helpers",
    "pytest": "Fixtures, parametrization and plugins", "unittest": "Built-in xUnit test runner",
    "httpx": "Sync/async HTTP client with HTTP/2", "urllib": "URL parsing and simple requests",
    "uvicorn": "Fast ASGI server", "yarl": "Immutable URL objects", "http": "HTTP protocol primitives",
    "granian": "ASGI/WSGI server written in Rust", "asyncio": "Built-in async runtime",
    "uvloop": "Fast event loop on libuv", "trio": "Async with strict nurseries and cancellation",
    "subprocess": "Safe process spawning", "plumbum": "Shell-style command composition",
    "sh": "Call programs as Python functions", "io": "BytesIO, StringIO, buffered and text streams",
    "click": "Declarative commands and options", "typer": "Type-hint based CLI built on click",
    "argparse": "Built-in argument parser", "cyclopts": "Typed CLI without the click layer",
    "enum": "Enum, IntEnum, StrEnum, Flag", "contextlib": "contextmanager, ExitStack, suppress",
    "abc": "ABC and @abstractmethod", "SQLAlchemy": "ORM and SQL expression toolkit",
    "sqlite3": "Built-in file-based SQL database", "duckdb": "Analytical columnar embedded SQL engine",
    "aiosqlite": "Async wrapper around sqlite3", "tempfile": "Safe temporary files and directories",
    "copy": "copy() and deepcopy()", "traceback": "Extract and print stack traces",
    "inspect": "Signatures, source code, call frames", "types": "SimpleNamespace, ModuleType, MappingProxyType",
    "warnings": "Emit and filter DeprecationWarning and UserWarning", "threading": "Threads and locks",
    "concurrent": "ThreadPoolExecutor and ProcessPoolExecutor", "multiprocessing": "Processes and shared memory",
    "joblib": "Parallel loops with caching", "ray": "Distributed tasks and actors",
    "cryptography": "X.509, encryption and signatures", "ssl": "Built-in TLS for sockets",
    "truststore": "Use the operating-system certificate store", "hashlib": "SHA-256 and other built-in hashes",
    "argon2-cffi": "Strong password hashing (Argon2)", "blake3": "Very fast SIMD hash",
    "random": "Application-level PRNG", "secrets": "Cryptographically strong tokens",
    "numpy": "Vectorized arrays, matrices and RNG", "math": "Scalar math functions", "glob": "Built-in path patterns",
    "wcmatch": "Extended glob patterns and exclusions", "tomllib": "Built-in TOML reader",
    "pydantic-settings": "Typed settings from env and files", "configparser": "INI files",
    "tomlkit": "TOML editing that keeps comments", "csv": "Row-by-row reading and writing",
    "polars": "Fast multithreaded DataFrames in Rust", "base64": "Base64/Base32/Base16",
    "pybase64": "SIMD-accelerated Base64", "string": "Character constants and Template",
    "Jinja2": "Full-featured template engine", "socket": "Low-level TCP/UDP sockets",
    "queue": "Thread-safe in-memory queues", "redis": "Distributed queues, cache and pub/sub",
    "taskiq": "Typed async task queue", "janus": "Bridge between sync and async queues",
    "hmac": "Built-in HMAC", "decimal": "Decimal arithmetic for money", "fractions": "Exact fractions",
    "gmpy2": "Fast arithmetic on top of GMP", "importlib": "Module loading and resources",
    "importlib-metadata": "Backport of package metadata API", "importlib-resources": "Backport of package-file access",
    "platform": "Architecture, OS and Python version", "distro": "Exact Linux distribution name",
    "zipfile": "ZIP archives", "gzip": ".gz files", "tarfile": ".tar archives", "zlib": "Deflate compression",
    "compression": "Unified compression namespace incl. Zstandard (3.14+)", "zstandard": "Fast Zstd compression",
    "bz2": ".bz2 files", "lzma": ".xz files", "isal": "SIMD-accelerated gzip/zlib", "zlib-ng": "Faster zlib",
    "py7zr": "7z archives", "beautifulsoup4": "Forgiving HTML parsing", "lxml": "Fast XML/HTML with XPath (C)",
    "xml": "ElementTree and friends", "html": "Streaming HTML parser", "selectolax": "Fast HTML on the Lexbor engine",
    "defusedxml": "Protection from XXE and XML bombs", "contextvars": "Isolated state for asyncio tasks and threads",
    "signal": "Standard signal handlers", "errno": "ENOENT, ENOSPC and other error constants",
    "ipaddress": "IPv4/IPv6 address objects", "netaddr": "IP ranges and MAC addresses",
    "operator": "itemgetter, attrgetter and operator functions", "weakref": "Weak dicts and finalize",
    "builtins": "Core functions and exceptions", "__future__": "Syntax and annotation compatibility flags",
    "__main__": "Scope of the running script", "uv": "Fast environment and package manager in Rust",
    "venv": "Built-in virtual environments", "ensurepip": "Bootstrap pip", "mimetypes": "Match by file extension",
    "python-magic": "Content sniffing via libmagic", "filetype": "Pure-Python signature detection",
    "unicodedata": "Character categories and normalization", "codecs": "Streaming codecs",
    "charset-normalizer": "Encoding auto-detection", "ftfy": "Fix mojibake and broken text",
    "encodings": "CPython's internal codec registry", "pickle": "Built-in Python object serialization",
    "cloudpickle": "Pickle lambdas and closures", "struct": "Pack/unpack by format string",
    "construct": "Declarative binary parsers", "scipy": "Distributions, tests, scientific algorithms",
    "statistics": "Basic means and quantiles", "array": "Compact one-dimensional buffer",
    "keyring": "OS secret storage", "getpass": "Hidden password input in terminals", "pdb": "Built-in console debugger",
    "debugpy": "DAP debugger for IDEs", "ipdb": "pdb with the IPython interface", "bdb": "Base breakpoint engine",
    "profiling": "Unified profiling package, Python 3.15 (tracing and sampling)", "timeit": "Quick micro-benchmarks",
    "py-spy": "External sampling CPU profiler", "tracemalloc": "Memory snapshots", "memray": "Python and native memory profiler",
    "pstats": "Profile report analysis", "scalene": "Line-level CPU/GPU/memory profiler",
    "pyperf": "Isolated, statistically sound benchmarks", "snakeviz": "Browser profile viewer",
    "tuna": "Profile and import-time viewer", "profile": "Legacy pure-Python profiler",
    "pprint": "Pretty-print dicts and lists", "textwrap": "Text wrapping", "reprlib": "Truncated repr for long objects",
    "shlex": "split() and quote() for shell syntax", "fnmatch": "Simple * and ? patterns",
    "difflib": "Text diffs and basic similarity", "rapidfuzz": "Fast fuzzy matching in C++",
    "heapq": "Min-heap on top of list", "bisect": "Binary search and insertion",
    "cffi": "Call C using header declarations", "ctypes": "Built-in .so/.dll loading", "PyO3": "Rust extension modules for Python",
    "nanobind": "Compact C++ bindings", "mmap": "File as a byte buffer", "atexit": "Register cleanup on exit",
    "gc": "Cyclic GC control and reference debugging", "faulthandler": "Dump tracebacks on C-level crashes",
    "ast": "Syntax tree", "tokenize": "Token stream", "tree-sitter": "Incremental parsing library",
    "libcst": "Lossless code rewriting", "annotationlib": "Deferred annotations", "dis": "Bytecode disassembler",
    "keyword": "Keyword list", "token": "Token codes", "symtable": "Symbol tables", "pyclbr": "Definition index",
    "email": "Build and parse MIME", "smtplib": "Synchronous SMTP", "aiosmtplib": "Async SMTP",
    "imaplib": "Low-level IMAP", "imap-tools": "Convenient IMAP", "IMAPClient": "Typed, friendly IMAP",
    "flanker": "Address validation and parsing", "mail-parser": "Parse .eml messages", "poplib": "POP3 client",
    "mailbox": "mbox/Maildir access", "quopri": "Quoted-printable codec", "gettext": ".po/.mo message catalogs",
    "Babel": "Dates, numbers and currencies via CLDR", "locale": "System locales",
    "fluent.runtime": "Project Fluent grammar-aware translation", "selectors": "Wrapper over epoll/kqueue",
    "select": "Direct select/poll calls", "networkx": "Rich graph algorithm toolkit",
    "graphlib": "Built-in topological sort", "rustworkx": "Fast graphs in Rust", "binascii": "hexlify, unhexlify, crc32",
    "sysconfig": "Build paths and flags", "site": "sys.path initialization", "runpy": "python -m machinery",
    "pkgutil": "Package walking", "compileall": "Bulk .pyc compilation", "py_compile": "Compile a single file",
    "zipimport": "Import from .zip", "stat": "os.stat() flags and chmod helpers", "filecmp": "Compare files and directories",
    "fileinput": "Stream over a list of files", "linecache": "Source line cache", "paramiko": "SSH/SFTP client in Python",
    "ftplib": "Built-in FTP client", "asyncssh": "Async SSH/SFTP", "gunicorn": "Production WSGI server",
    "socketserver": "Synchronous TCP/UDP servers", "wsgiref": "Reference WSGI for testing",
    "APScheduler": "Interval, date and cron scheduling", "sched": "Simple built-in event queue",
    "diskcache": "Thread-safe cache on top of SQLite", "shelve": "Dict on top of dbm and pickle",
    "dbm": "Wrapper over ndbm/gdbm", "lmdb": "Fast memory-mapped database", "doctest": "Built-in example runner",
    "ipython": "Magics, history and introspection", "prompt_toolkit": "Input, menus and completers",
    "cmd": "Command loop framework", "code": "InteractiveConsole", "rlcompleter": "Name completion",
    "ptpython": "Configurable REPL", "codeop": "Compile incomplete input", "textual": "Reactive TUI widgets",
    "pexpect": "Scripts on top of PTY", "curses": "Wrapper over ncurses", "readline": "GNU Readline/libedit",
    "termios": "tty flags", "pty": "Pseudo-terminals", "tty": "setraw/setcbreak helpers",
    "filelock": "Portable file locks", "fcntl": "POSIX locks", "winreg": "Windows registry", "resource": "Unix limits",
    "msvcrt": "Windows CRT", "posix": "POSIX layer", "nt": "Windows layer", "pwd": "/etc/passwd access",
    "grp": "/etc/group access", "syslog": "Direct Unix syslog", "grpcio": "Binary HTTP/2 + Protobuf RPC",
    "xmlrpc": "Built-in XML-RPC", "webbrowser": "Launch the default browser", "zipapp": ".pyz packaging",
    "pex": "Archives with dependencies", "modulefinder": "Import walker", "shiv": "Build zipapps with wheels",
    "grimp": "Dependency graph between packages", "cmath": "Scalar functions on complex", "numbers": "ABC Number/Real/Integral",
    "colorsys": "Basic RGB/HSV/HLS", "coloraide": "OKLCH, Lab and perceptual palettes", "marshal": "Internal .pyc serialization",
    "netrc": "Read host logins and passwords", "PySide6": "Full Qt 6 for desktop", "tkinter": "Built-in GUI, no install",
    "flet": "Cross-platform apps on Flutter", "soundfile": "WAV, FLAC, OGG via libsndfile",
    "sounddevice": "Audio I/O via PortAudio", "wave": "Read and write WAV", "winsound": "Windows system sounds",
    "sphinx": "reST, API indexes and cross-references", "mkdocs": "Docs from Markdown", "pydoc": "Built-in module help",
    "pydoc_data": "Help data", "optparse": "Kept for compatibility", "getopt": "C-style flags", "ruff": "Linter and formatter in Rust",
    "basedpyright": "Strict type checker", "idlelib": "Built-in IDLE editor", "pygame-ce": "Community SDL game engine",
    "turtle": "Built-in turtle graphics", "turtledemo": "Turtle examples", "test": "CPython's own test suite",
    "this": "The Zen of Python", "antigravity": "Opens an xkcd comic", "uuid": "RFC 9562 UUIDs (UUIDv7 in new versions)",
    "ulid-py": "Lexicographically sortable 128-bit IDs", "copyreg": "Pickle registration", "pickletools": "Pickle bytecode tools",
    "stringprep": "RFC 3454 string preparation", "plistlib": "Apple .plist read/write", "_thread": "Low-level threading API",
    "trace": "Line-by-line execution trace", "tabnanny": "Detect ambiguous indentation",
          "hypothesis": "Property-based testing with generated edge cases",
    "requests": "De facto synchronous HTTP client",
    "aiohttp": "Async HTTP client and server",
    "tenacity": "Retries with backoff and jitter",
    "alembic": "Database schema migrations for SQLAlchemy",
    "certifi": "Mozilla's root certificate bundle",
    "tomli-w": "Minimal TOML writer without comment preservation",
    "pandas": "Classic DataFrames for tabular analysis",
    "python-slugify": "Unicode transliteration into URL-safe slugs",
    "tqdm": "Lightweight progress bars for loops and streams",
    "mypy": "Classic static type checker for Python",
  };

  /* PKG_RAW: [имя, [ru: проблема, когда выбирать, нюансы], [en: problem, when, notes], {lic, since, inst, pip}] */
  const PKG_RAW = [
    ["orjson",
      ["json.dumps медленный и возвращает str; горячим API-путям нужен быстрый сериализатор, понимающий datetime, UUID и dataclass.", "Высоконагруженные API, большие JSON, нативная сериализация datetime/UUID/dataclass/numpy.", "dumps() возвращает bytes, а не str; нет indent и sort_keys как в json — вместо них флаги OPT_*."],
      ["json.dumps is slow and returns str; hot API paths need a fast serializer that understands datetime, UUID and dataclasses.", "High-load APIs, large payloads, native datetime/UUID/dataclass/numpy serialization.", "dumps() returns bytes, not str; no indent/sort_keys arguments — use OPT_* flags instead."],
      { lic: "Apache-2.0 / MIT" }],
    ["msgspec",
      ["Нужны и быстрый разбор, и строгая проверка типов, но pydantic кажется тяжёлым.", "JSON/MessagePack/YAML/TOML со строгими типизированными Struct, высокая скорость и малый расход памяти.", "Экосистема и плагины скромнее, чем у pydantic; валидаторы проще."],
      ["You need both fast decoding and strict type checking, but pydantic feels heavy.", "JSON/MessagePack/YAML/TOML with strictly typed Structs, high speed and low memory use.", "Smaller ecosystem and fewer plugins than pydantic; validators are simpler."],
      { lic: "BSD-3-Clause" }],
    ["pydantic",
      ["Данные из внешнего мира (JSON, env, формы, ответы API) надо проверить и привести к типам.", "Валидация API (FastAPI), конфигурации, генерация JSON Schema, сложные вложенные модели.", "v2 построена на Rust-ядре pydantic-core; миграция с v1 не бесшовная; тяжелее dataclasses."],
      ["Data from the outside world (JSON, env, forms, API responses) must be validated and coerced to types.", "API validation (FastAPI), configuration, JSON Schema generation, deeply nested models.", "v2 is built on the Rust pydantic-core; migrating from v1 is not seamless; heavier than dataclasses."],
      { lic: "MIT" }],
    ["pydantic-settings",
      ["Настройки приложения разбросаны по os.environ, .env и файлам и никак не типизированы.", "Конфиг из переменных окружения, .env, secrets и файлов с валидацией типов.", "Отдельный пакет для pydantic v2 (раньше BaseSettings жил внутри pydantic)."],
      ["App settings are scattered across os.environ, .env and files with no typing.", "Config from environment variables, .env, secrets and files with type validation.", "A separate package for pydantic v2 (BaseSettings used to live inside pydantic)."],
      { lic: "MIT" }],
    ["structlog",
      ["Текстовые логи трудно парсить и искать; нужен контекст запроса в каждой записи.", "JSON-логи, привязка контекста (request_id), цепочка процессоров, интеграция со стандартным logging.", "Требует первоначальной настройки процессоров; удобнее всего поверх logging."],
      ["Plain-text logs are hard to parse and search; every record needs request context.", "JSON logs, bound context (request_id), processor pipelines, integration with stdlib logging.", "Needs initial processor configuration; works best on top of logging."],
      { lic: "MIT / Apache-2.0" }],
    ["loguru",
      ["Настройка стандартного logging многословна: handlers, formatters, ротация.", "Скрипты и небольшие сервисы: один logger, ротация, цвета и форматирование из коробки.", "Глобальный синглтон; чтобы собирать логи сторонних библиотек из logging, нужен перехватчик (InterceptHandler)."],
      ["Configuring stdlib logging is verbose: handlers, formatters, rotation.", "Scripts and small services: one logger, rotation, colors and formatting out of the box.", "Global singleton; to capture third-party stdlib logging you need an InterceptHandler."],
      { lic: "MIT" }],
    ["rich",
      ["Вывод в терминал скучный и плохо читается: нет таблиц, подсветки, прогресса.", "Таблицы, прогресс-бары, подсветка синтаксиса, Markdown в консоли, красивые трейсбеки, RichHandler для logging.", "Предназначен для людей, не для парсеров: при выводе в пайп отключайте цвета и проверяйте разметку."],
      ["Terminal output is dull and hard to read: no tables, highlighting or progress.", "Tables, progress bars, syntax highlighting, Markdown in the console, pretty tracebacks, RichHandler for logging.", "Meant for humans, not parsers: when piping output, disable colors and check the markup."],
      { lic: "MIT" }],
    ["httpx",
      ["requests не умеет async и HTTP/2, а urllib слишком низкоуровневый.", "Единый API для sync и async, HTTP/2, явные таймауты, тестирование ASGI/WSGI-приложений напрямую.", "Таймаут по умолчанию — 5 секунд (в requests его нет); HTTP/2 требует extra httpx[http2]."],
      ["requests has no async or HTTP/2, while urllib is too low-level.", "One API for sync and async, HTTP/2, explicit timeouts, testing ASGI/WSGI apps directly.", "Default timeout is 5 seconds (requests has none); HTTP/2 needs the httpx[http2] extra."],
      { lic: "BSD-3-Clause" }],
    ["uvicorn",
      ["Нужен быстрый ASGI-сервер для async-приложений (FastAPI, Starlette).", "Запуск ASGI-приложений в разработке и продакшене, поддержка HTTP/1.1 и WebSocket.", "Для нескольких воркеров используйте --workers или менеджер процессов (например, gunicorn с uvicorn-воркером)."],
      ["You need a fast ASGI server for async apps (FastAPI, Starlette).", "Running ASGI apps in development and production, HTTP/1.1 and WebSocket support.", "For multiple workers use --workers or a process manager (e.g. gunicorn with a uvicorn worker)."],
      { lic: "BSD-3-Clause" }],
    ["anyio",
      ["Код привязан к asyncio или trio; нет единого API для structured concurrency и отмены.", "Библиотеки, которые должны работать на обоих бэкендах; TaskGroup, CancelScope, потоки, файлы, сокеты, сигналы.", "В asyncio 3.11+ уже есть TaskGroup и timeout() — anyio нужен ради переносимости и дополнительных возможностей."],
      ["Code is tied to asyncio or trio; there is no unified API for structured concurrency and cancellation.", "Libraries that must run on both backends; TaskGroup, CancelScope, threads, files, sockets, signals.", "asyncio 3.11+ already has TaskGroup and timeout() — anyio is for portability and extra features."],
      { lic: "MIT" }],
    ["trio",
      ["asyncio допускает «забытые» задачи и сложную отмену.", "Строгая структурная конкурентность (nursery), предсказуемая отмена и обработка ошибок.", "Своя экосистема: библиотеки под asyncio напрямую не работают (нужен anyio или trio-asyncio)."],
      ["asyncio allows forgotten tasks and awkward cancellation.", "Strict structured concurrency (nurseries), predictable cancellation and error handling.", "Its own ecosystem: asyncio libraries do not work directly (use anyio or trio-asyncio)."],
      { lic: "MIT / Apache-2.0" }],
    ["uvloop",
      ["Стандартный event loop asyncio медленнее на сетевой нагрузке.", "Замена event loop «в одну строку»: ускорение сетевых серверов и клиентов.", "Не работает на Windows; выигрыш проявляется на сетевых, а не CPU-задачах."],
      ["The default asyncio event loop is slower under network load.", "A one-line event-loop replacement: faster network servers and clients.", "Not available on Windows; the gain shows up on I/O-bound, not CPU-bound, workloads."],
      { lic: "MIT / Apache-2.0" }],
    ["pytest",
      ["unittest многословен: классы, self.assert*, ручная параметризация.", "Простые assert, фикстуры, параметризация, огромная экосистема плагинов (cov, xdist, asyncio).", "Умеет запускать и unittest-тесты; «магия» фикстур требует привыкания."],
      ["unittest is verbose: classes, self.assert*, manual parametrization.", "Plain asserts, fixtures, parametrization, a huge plugin ecosystem (cov, xdist, asyncio).", "Can also run unittest tests; fixture 'magic' takes getting used to."],
      { lic: "MIT" }],
    ["click",
      ["argparse громоздок для вложенных команд и сложных опций.", "Декораторы, подкоманды, подсказки, автодополнение, цветной вывод.", "Зрелый и стабильный; на нём построен typer."],
      ["argparse is clunky for nested commands and complex options.", "Decorators, subcommands, prompts, shell completion, colored output.", "Mature and stable; typer is built on top of it."],
      { lic: "BSD-3-Clause" }],
    ["typer",
      ["Хочется описывать CLI обычной сигнатурой функции с аннотациями типов.", "Быстрые CLI на type hints, автогенерация --help и автодополнения.", "Построен на click, поэтому наследует его поведение и зависимости."],
      ["You want to describe a CLI as a plain annotated function signature.", "Quick CLIs from type hints, auto-generated --help and shell completion.", "Built on click, so it inherits its behavior and dependencies."],
      { lic: "MIT" }],
    ["numpy",
      ["Списки Python медленны для численных вычислений и матричной математики.", "Многомерные массивы, векторизация, линейная алгебра, основа научного стека.", "Массивы однотипные; views и копии — частый источник ошибок."],
      ["Python lists are slow for numerical work and matrix math.", "N-dimensional arrays, vectorization, linear algebra — the foundation of the scientific stack.", "Arrays are homogeneous; views vs copies are a common source of bugs."],
      { lic: "BSD-3-Clause" }],
    ["polars",
      ["pandas медленный и прожорливый на больших данных.", "DataFrame на Rust: ленивые запросы, многопоточность, чтение CSV/Parquet, потоковая обработка.", "API заметно отличается от pandas; на маленьких данных выигрыш невелик."],
      ["pandas is slow and memory-hungry on large data.", "Rust DataFrames: lazy queries, multithreading, CSV/Parquet I/O, streaming execution.", "API differs noticeably from pandas; the gain is small on tiny data."],
      { lic: "MIT" }],
    ["duckdb",
      ["Нужен SQL-анализ файлов и DataFrame без поднятия сервера БД.", "Аналитические запросы к CSV/Parquet/JSON, встраиваемая колоночная СУБД в одном процессе.", "Не предназначен для интенсивной параллельной записи (OLTP)."],
      ["You need SQL analytics over files and DataFrames without running a database server.", "Analytical queries on CSV/Parquet/JSON, an embedded columnar database in-process.", "Not meant for heavy concurrent writes (OLTP)."],
      { lic: "MIT" }],
    ["SQLAlchemy",
      ["Сырой SQL и различия диалектов сложно поддерживать вручную.", "ORM + Core, миграции через Alembic, async-поддержка, много СУБД.", "Высокий порог входа; стиль 2.0 заметно отличается от 1.x."],
      ["Raw SQL and dialect differences are hard to maintain by hand.", "ORM + Core, migrations via Alembic, async support, many databases.", "Steep learning curve; 2.0 style differs noticeably from 1.x."],
      { lic: "MIT" }],
    ["uv",
      ["pip, venv, pip-tools, pyenv и pipx — разные инструменты, и всё это медленно.", "Единый быстрый менеджер: окружения, зависимости, lock-файл, версии Python, запуск скриптов.", "Быстро развивается — фиксируйте версию uv в CI."],
      ["pip, venv, pip-tools, pyenv and pipx are separate tools, and all of it is slow.", "One fast manager: environments, dependencies, lockfile, Python versions, script runner.", "Evolves quickly — pin the uv version in CI."],
      { lic: "MIT / Apache-2.0" }],
    ["ruff",
      ["flake8 + isort + black — три инструмента и они медленные.", "Линтер и форматтер на Rust, сотни правил, автоисправления.", "Не проверяет типы — для этого нужен mypy, pyright или basedpyright."],
      ["flake8 + isort + black are three tools, and they are slow.", "A Rust linter and formatter with hundreds of rules and autofixes.", "Does not check types — use mypy, pyright or basedpyright for that."],
      { lic: "MIT" }],
    ["cryptography",
      ["Писать криптографию самому нельзя, а ssl/hashlib закрывают лишь часть задач.", "X.509, AES/ChaCha20, RSA/EC, Fernet, подписи, KDF.", "Слой hazmat опасен при неправильном использовании; для простых задач берите Fernet и высокоуровневые API."],
      ["You must not roll your own crypto, and ssl/hashlib cover only part of the needs.", "X.509, AES/ChaCha20, RSA/EC, Fernet, signatures, KDFs.", "The hazmat layer is dangerous if misused; prefer Fernet and high-level APIs for simple tasks."],
      { lic: "Apache-2.0 / BSD-3-Clause" }],
    ["psutil",
      ["Стандартная библиотека не даёт метрик CPU, памяти, дисков, сети и процессов.", "Мониторинг и управление процессами кросс-платформенно.", "Содержит нативный код: на экзотических платформах может понадобиться сборка."],
      ["The stdlib exposes no CPU, memory, disk, network or process metrics.", "Cross-platform monitoring and process management.", "Contains native code: exotic platforms may need a build from source."],
      { lic: "BSD-3-Clause" }],
    ["pendulum",
      ["datetime неудобен: часовые пояса, арифметика, человекочитаемые разности.", "Подкласс datetime, всегда aware, удобный парсинг и форматирование.", "Следите за поддержкой свежих версий Python в релизах."],
      ["datetime is awkward: time zones, arithmetic, human-readable differences.", "A datetime subclass, always aware, handy parsing and formatting.", "Check that releases support the newest Python versions."],
      { lic: "MIT" }],
    ["whenever",
      ["datetime смешивает naive и aware — это порождает тихие ошибки.", "Отдельные типы (Instant, ZonedDateTime, OffsetDateTime, PlainDateTime), корректная арифметика с переходом на DST.", "Не наследник datetime — на границах с другими библиотеками нужны конвертации."],
      ["datetime mixes naive and aware, which causes silent bugs.", "Distinct types (Instant, ZonedDateTime, OffsetDateTime, PlainDateTime), correct DST-aware arithmetic.", "Not a datetime subclass — conversions are needed at library boundaries."],
      { lic: "MIT" }],
    ["regex",
      ["Встроенный re не поддерживает многие Unicode-свойства и расширенные конструкции.", "\\p{...}, рекурсия, fuzzy-совпадения, версионный режим; можно подключить как `import regex as re`.", "Поведение в краевых случаях может отличаться от re."],
      ["The built-in re lacks many Unicode properties and advanced constructs.", "\\p{...}, recursion, fuzzy matching, versioned behavior; usable as `import regex as re`.", "Edge-case behavior can differ from re."],
      { lic: "Apache-2.0" }],
    ["cachetools",
      ["functools.lru_cache не умеет TTL и другие политики вытеснения.", "TTLCache, LFU, LRU, RRCache, декоратор cachedmethod.", "Сами кэши не потокобезопасны — оборачивайте в lock."],
      ["functools.lru_cache has no TTL and no other eviction policies.", "TTLCache, LFU, LRU, RRCache, the cachedmethod decorator.", "The caches themselves are not thread-safe — wrap them in a lock."],
      { lic: "MIT" }],
    ["more-itertools",
      ["В itertools нет типичных «рецептов»: chunked, windowed, flatten.", "Готовые функции над итераторами вместо ручных циклов.", "Часть функций читает итератор целиком — смотрите документацию."],
      ["itertools lacks common recipes: chunked, windowed, flatten.", "Ready-made iterator helpers instead of hand-written loops.", "Some functions consume the whole iterator — check the docs."],
      { lic: "MIT" }],
    ["sortedcontainers",
      ["Нужны сортированные коллекции, а bisect и list дают O(n) вставку.", "SortedList, SortedDict, SortedSet на чистом Python и почти так же быстро, как C-реализации.", "Ключи и значения должны быть сравнимы; изменение элемента ломает порядок."],
      ["You need sorted collections, but bisect with list means O(n) insertion.", "SortedList, SortedDict, SortedSet in pure Python, nearly as fast as C implementations.", "Items must be comparable; mutating an item breaks ordering."],
      { lic: "Apache-2.0" }],
    ["Jinja2",
      ["string.Template слишком прост: нет циклов, условий и наследования.", "HTML и конфиг-шаблоны, наследование, макросы, автоэкранирование.", "Для недоверенных шаблонов используйте SandboxedEnvironment."],
      ["string.Template is too simple: no loops, conditions or inheritance.", "HTML and config templates, inheritance, macros, auto-escaping.", "Use SandboxedEnvironment for untrusted templates."],
      { lic: "BSD-3-Clause" }],
    ["beautifulsoup4",
      ["html.parser капризен к «грязному» HTML.", "Терпимый разбор неидеальной разметки, удобный поиск по дереву.", "Медленнее lxml; парсер выбирается явно (html.parser, lxml, html5lib)."],
      ["html.parser is picky with messy HTML.", "Forgiving parsing of imperfect markup, convenient tree searching.", "Slower than lxml; pick the parser explicitly (html.parser, lxml, html5lib)."],
      { lic: "MIT" }],
    ["lxml",
      ["ElementTree медленный и без полного XPath/XSLT.", "Быстрый XML/HTML на C, XPath, XSLT, валидация схем.", "Для недоверенного XML учитывайте XXE — отключайте разрешение сущностей или берите defusedxml."],
      ["ElementTree is slow and lacks full XPath/XSLT.", "Fast C-based XML/HTML, XPath, XSLT, schema validation.", "For untrusted XML consider XXE — disable entity resolution or use defusedxml."],
      { lic: "BSD-3-Clause" }],
    ["networkx",
      ["graphlib умеет только топологическую сортировку.", "Богатый набор алгоритмов: пути, центральности, компоненты, потоки.", "Чистый Python — на больших графах медленно; смотрите rustworkx."],
      ["graphlib only does topological sorting.", "A rich set of algorithms: paths, centralities, components, flows.", "Pure Python — slow on huge graphs; consider rustworkx."],
      { lic: "BSD-3-Clause" }],
    ["scipy",
      ["statistics даёт лишь базовые средние и квантили.", "Распределения, статистические тесты, оптимизация, интегрирование, разреженные матрицы.", "Тянет numpy и крупные нативные колёса."],
      ["statistics only offers basic means and quantiles.", "Distributions, statistical tests, optimization, integration, sparse matrices.", "Pulls in numpy and large native wheels."],
      { lic: "BSD-3-Clause" }],
    ["redis",
      ["queue.Queue живёт в памяти одного процесса.", "Распределённые очереди, кэш, pub/sub, блокировки между процессами и машинами.", "Нужен запущенный сервер Redis (или совместимый)."],
      ["queue.Queue lives in the memory of a single process.", "Distributed queues, cache, pub/sub, locks across processes and machines.", "Requires a running Redis (or compatible) server."],
      { lic: "MIT" }],
    ["gunicorn",
      ["wsgiref не предназначен для продакшена.", "Prefork WSGI-сервер: воркеры, перезапуск, graceful reload.", "Только Unix-подобные системы; для ASGI используйте uvicorn-воркеры."],
      ["wsgiref is not meant for production.", "A pre-fork WSGI server: workers, restarts, graceful reload.", "Unix-like systems only; use uvicorn workers for ASGI."],
      { lic: "MIT" }],
    ["APScheduler",
      ["sched умеет только простую очередь событий в одном потоке.", "Интервалы, даты и cron-выражения, хранилища заданий, работа в процессе приложения.", "API 3.x и 4.x различаются — сверяйтесь с установленной версией."],
      ["sched only offers a simple single-threaded event queue.", "Intervals, dates and cron expressions, job stores, runs inside the application process.", "The 3.x and 4.x APIs differ — check against the installed version."],
      { lic: "MIT" }],
    ["paramiko",
      ["В stdlib нет SSH/SFTP, только ftplib.", "SSH/SFTP-клиент и сервер на Python.", "Лицензия LGPL; для async возьмите asyncssh."],
      ["The stdlib has no SSH/SFTP, only ftplib.", "SSH/SFTP client and server in Python.", "LGPL licensed; for async use asyncssh."],
      { lic: "LGPL-2.1" }],
    ["filelock",
      ["fcntl работает только на POSIX, msvcrt — только на Windows.", "Переносимые блокировки файлов с таймаутами.", "Блокировки рекомендательные; на сетевых ФС поведение зависит от реализации."],
      ["fcntl is POSIX-only and msvcrt is Windows-only.", "Portable file locks with timeouts.", "Locks are advisory; behavior on network filesystems depends on the implementation."],
      { lic: "Unlicense" }],
    ["rapidfuzz",
      ["difflib медленный для массового нечёткого поиска.", "Быстрые расстояния Левенштейна/Жаро-Винклера и fuzzy-поиск по спискам.", "Метрики дают разные оценки — выбирайте под задачу."],
      ["difflib is slow for bulk fuzzy matching.", "Fast Levenshtein/Jaro-Winkler distances and fuzzy search over lists.", "Different metrics yield different scores — pick one that fits the task."],
      { lic: "MIT" }],
    ["textual",
      ["curses низкоуровневый и неудобный для сложных интерфейсов.", "Реактивные TUI с виджетами, CSS-стилями, мышью.", "Требует современного терминала; async-модель."],
      ["curses is low-level and awkward for complex interfaces.", "Reactive TUIs with widgets, CSS-style styling, mouse support.", "Needs a modern terminal; async programming model."],
      { lic: "MIT" }],
    ["prompt_toolkit",
      ["readline ограничен в автодополнении и многострочном вводе.", "Интерактивный ввод, меню, комплитеры, подсветка, история.", "Основа ipython и многих REPL/CLI."],
      ["readline is limited in completion and multi-line input.", "Interactive input, menus, completers, highlighting, history.", "The foundation of ipython and many REPLs/CLIs."],
      { lic: "BSD-3-Clause" }],
    ["ipython",
      ["Стандартный REPL беден: нет магических команд и удобной интроспекции.", "Магии, история, автодополнение, интроспекция, основа Jupyter.", "Для отладки используйте %debug или ipdb."],
      ["The default REPL is spartan: no magics, weak introspection.", "Magics, history, completion, introspection, the base of Jupyter.", "Use %debug or ipdb for debugging."],
      { lic: "BSD-3-Clause" }],
    ["debugpy",
      ["pdb неудобен для работы из IDE и удалённой отладки.", "Отладчик по протоколу DAP для VS Code и других IDE, attach к процессу.", "Нужно настроить порт и пути при удалённой отладке."],
      ["pdb is awkward for IDE and remote debugging.", "A DAP-based debugger for VS Code and other IDEs, attach to a process.", "Port and path mappings must be configured for remote debugging."],
      { lic: "MIT" }],
    ["py-spy",
      ["cProfile замедляет программу и требует менять запуск.", "Сэмплирующий профайлер: подключается к работающему процессу без изменения кода.", "Часто нужны повышенные права (ptrace)."],
      ["cProfile slows the program and requires changing how it is launched.", "A sampling profiler: attaches to a running process without changing code.", "Often needs elevated privileges (ptrace)."],
      { lic: "MIT" }],
    ["memray",
      ["tracemalloc не видит нативную память C/C++-расширений.", "Профилирование памяти Python и нативного кода, flame graph, живой режим.", "Основной упор на Linux и macOS."],
      ["tracemalloc does not see native memory from C/C++ extensions.", "Memory profiling of Python and native code, flame graphs, live mode.", "Primarily targets Linux and macOS."],
      { lic: "Apache-2.0" }],
    ["typing_extensions",
      ["Новые конструкции типизации появляются только в свежих версиях Python.", "Бэкпорты Self, override, TypedDict-расширений и др. на старые версии.", "Пакет нужно добавлять в зависимости, если поддерживаете старые Python."],
      ["New typing constructs only ship in recent Python versions.", "Backports of Self, override, TypedDict extensions and more for older versions.", "Add it as a dependency if you support older Pythons."],
      { lic: "PSF-2.0" }],
    ["tzdata",
      ["На Windows и в минимальных контейнерах нет системной базы часовых поясов.", "Источник данных IANA для zoneinfo.", "Сам не содержит API — работает через zoneinfo."],
      ["Windows and minimal containers have no system time-zone database.", "The IANA data source for zoneinfo.", "Provides no API of its own — it works through zoneinfo."],
      { lic: "Apache-2.0" }],
    ["zstandard",
      ["gzip/bz2/lzma либо медленные, либо слабо сжимают.", "Быстрое Zstandard-сжатие и потоки, поддержка старых версий Python.", "В Python 3.14+ есть встроенный compression.zstd."],
      ["gzip/bz2/lzma are either slow or compress poorly.", "Fast Zstandard compression and streams, works on older Pythons.", "Python 3.14+ ships a built-in compression.zstd."],
      { lic: "BSD-3-Clause" }],
    ["universal-pathlib",
      ["pathlib работает только с локальной файловой системой.", "Единый UPath для S3, GCS, HTTP и других через fsspec.", "Нужны отдельные backend-пакеты (s3fs, gcsfs и т. п.)."],
      ["pathlib only works with the local filesystem.", "A single UPath API for S3, GCS, HTTP and more via fsspec.", "Requires backend packages (s3fs, gcsfs, etc.)."],
      { lic: "MIT" }],
    ["tomlkit",
      ["tomllib только читает TOML.", "Запись TOML с сохранением комментариев и форматирования.", "Медленнее, чем простые парсеры."],
      ["tomllib is read-only.", "Write TOML while preserving comments and formatting.", "Slower than simple parsers."],
      { lic: "MIT" }],
    ["diskcache",
      ["lru_cache живёт в памяти и пропадает при перезапуске.", "Потокобезопасный и процессобезопасный кэш на SQLite с TTL.", "Не распределённый: работает на одной машине."],
      ["lru_cache lives in memory and vanishes on restart.", "A thread- and process-safe SQLite-backed cache with TTL.", "Not distributed: works on a single machine."],
      { lic: "Apache-2.0" }],
    ["keyring",
      ["getpass только спрашивает пароль, но не хранит его.", "Системное хранилище секретов (Keychain, Credential Manager, Secret Service).", "На серверах без графической сессии backend может быть недоступен."],
      ["getpass only prompts for a password; it does not store it.", "OS secret storage (Keychain, Credential Manager, Secret Service).", "On headless servers a backend may be unavailable."],
      { lic: "MIT" }],
    ["truststore",
      ["ssl использует собственный набор сертификатов, а не системный.", "Проверка TLS через хранилище сертификатов ОС (корпоративные CA).", "Подключается вызовом truststore.inject_into_ssl()."],
      ["ssl uses its own certificate bundle, not the system one.", "TLS verification via the OS trust store (corporate CAs).", "Enabled with truststore.inject_into_ssl()."],
      { lic: "MIT" }],
    ["argon2-cffi",
      ["hashlib не подходит для хранения паролей: хеши слишком быстрые.", "Современное стойкое хеширование паролей (Argon2).", "Подберите параметры памяти/времени под своё железо."],
      ["hashlib is unsuitable for password storage: its hashes are too fast.", "Modern, strong password hashing (Argon2).", "Tune memory/time parameters for your hardware."],
      { lic: "MIT" }],
    ["cloudpickle",
      ["pickle не умеет сериализовать лямбды, замыкания и интерактивные функции.", "Передача функций между процессами (Dask, Ray, joblib).", "Как и pickle, небезопасен для недоверенных данных."],
      ["pickle cannot serialize lambdas, closures or interactively defined functions.", "Shipping functions between processes (Dask, Ray, joblib).", "Like pickle, unsafe for untrusted data."],
      { lic: "BSD-3-Clause" }],
    ["yarl",
      ["urllib.parse возвращает кортежи, а не удобные неизменяемые объекты.", "URL как неизменяемый объект: сборка, нормализация, query-параметры.", "Основа aiohttp."],
      ["urllib.parse returns tuples, not convenient immutable objects.", "URL as an immutable object: building, normalization, query parameters.", "The foundation of aiohttp."],
      { lic: "Apache-2.0" }],
    ["plumbum",
      ["subprocess многословен для цепочек команд и пайпов.", "Shell-подобный синтаксис, пайпы, локальные и удалённые команды.", "Своеобразный API с перегрузкой операторов."],
      ["subprocess is verbose for command chains and pipes.", "Shell-like syntax, pipes, local and remote commands.", "A distinctive API based on operator overloading."],
      { lic: "MIT" }],
    ["sh",
      ["Вызов утилит через subprocess требует много шаблонного кода.", "Любая утилита как функция Python: sh.ls('-la').", "Только Unix-подобные системы."],
      ["Calling tools through subprocess takes lots of boilerplate.", "Any program as a Python function: sh.ls('-la').", "Unix-like systems only."],
      { lic: "MIT" }],
    ["asyncio",
      ["Нужно выполнять много операций ввода-вывода без потоков.", "Сетевые клиенты и серверы, параллельные запросы, фоновые задачи.", "TaskGroup и timeout() появились в 3.11; блокирующий код выносите в to_thread()."],
      ["You need many I/O operations without threads.", "Network clients and servers, concurrent requests, background tasks.", "TaskGroup and timeout() arrived in 3.11; move blocking code into to_thread()."],
      { since: "3.4" }],
    ["pathlib",
      ["os.path работает со строками и плохо читается.", "Объектные пути: оператор /, чтение/запись файлов, glob.", "В 3.12 добавлен Path.walk(), в 3.14 — copy() и move()."],
      ["os.path works on strings and reads poorly.", "Object paths: the / operator, file read/write, glob.", "3.12 added Path.walk(); 3.14 added copy() and move()."],
      { since: "3.4" }],
    ["dataclasses",
      ["Классы-контейнеры требуют много шаблонного кода (__init__, __repr__, __eq__).", "Простые данные без валидации; slots=True и kw_only=True в 3.10+.", "Без проверки типов во время выполнения — для этого pydantic или msgspec."],
      ["Container classes need lots of boilerplate (__init__, __repr__, __eq__).", "Simple data without validation; slots=True and kw_only=True in 3.10+.", "No runtime type checking — use pydantic or msgspec for that."],
      { since: "3.7" }],
    ["zoneinfo",
      ["Раньше для часовых поясов требовался pytz.", "Часовые пояса IANA для datetime в стандартной библиотеке.", "На Windows нужен пакет tzdata."],
      ["Time zones used to require pytz.", "IANA time zones for datetime in the standard library.", "On Windows the tzdata package is required."],
      { since: "3.9" }],
    ["datetime",
      ["Нужно хранить и считать даты и время.", "Базовый тип для дат; всегда используйте aware-значения для моментов времени.", "datetime.utcnow() помечен как устаревший с 3.12 — берите datetime.now(timezone.utc)."],
      ["You need to store and compute dates and times.", "The base type for dates; use aware values for points in time.", "datetime.utcnow() is deprecated since 3.12 — use datetime.now(timezone.utc)."],
      {}],
    ["logging",
      ["print() не годится для диагностики: нет уровней, маршрутизации, форматирования.", "Стандартный каркас логирования, на нём строятся structlog, loguru и RichHandler.", "Настраивайте только в точке входа; в модулях — logging.getLogger(__name__)."],
      ["print() is unsuitable for diagnostics: no levels, routing or formatting.", "The standard logging framework; structlog, loguru and RichHandler build on it.", "Configure only at the entry point; use logging.getLogger(__name__) in modules."],
      {}],
    ["subprocess",
      ["Нужно запускать внешние программы и читать их вывод.", "run() со списком аргументов, check=True и capture_output=True.", "Не используйте shell=True с пользовательским вводом — риск инъекции."],
      ["You need to launch external programs and read their output.", "run() with an argument list, check=True and capture_output=True.", "Do not use shell=True with user input — injection risk."],
      {}],
    ["json",
      ["Нужен обмен данными в самом распространённом текстовом формате.", "Без зависимостей, достаточно быстро для большинства задач.", "Нет поддержки datetime/UUID; для денег используйте parse_float=Decimal."],
      ["You need to exchange data in the most common text format.", "No dependencies, fast enough for most tasks.", "No datetime/UUID support; use parse_float=Decimal for money."],
      {}],
    ["tomllib",
      ["Для чтения TOML раньше требовался сторонний пакет.", "Чтение pyproject.toml и конфигураций без зависимостей.", "Только чтение; для записи — tomlkit или tomli-w."],
      ["Reading TOML used to need a third-party package.", "Reading pyproject.toml and configs with no dependencies.", "Read-only; for writing use tomlkit or tomli-w."],
      { since: "3.11" }],
    ["sqlite3",
      ["Нужна простая встроенная реляционная БД без сервера.", "Локальные данные, кэши, прототипы, тесты.", "Внешние ключи выключены по умолчанию (PRAGMA foreign_keys=ON); соединение привязано к потоку."],
      ["You need a simple built-in relational database with no server.", "Local data, caches, prototypes, tests.", "Foreign keys are off by default (PRAGMA foreign_keys=ON); connections are bound to a thread."],
      {}],
    ["argparse",
      ["Нужно разбирать аргументы командной строки без зависимостей.", "Небольшие утилиты и скрипты.", "Для вложенных команд и сложного UX удобнее click или typer."],
      ["You need to parse command-line arguments with no dependencies.", "Small utilities and scripts.", "For nested commands and richer UX, click or typer are handier."],
      {}],
    ["unittest",
      ["Нужен встроенный раннер тестов без зависимостей.", "Проекты, где нельзя ставить pytest; основа mock.", "Многословнее pytest; pytest умеет запускать unittest-тесты."],
      ["You need a built-in test runner with no dependencies.", "Projects that cannot install pytest; the home of mock.", "More verbose than pytest; pytest can run unittest tests."],
      {}],
    ["compression",
      ["Сжатие было разбросано по zlib, gzip, bz2, lzma, а Zstandard приходилось ставить отдельно.", "Единое пространство имён сжатия; compression.zstd — встроенный Zstandard.", "Появился в Python 3.14; на старых версиях используйте zstandard."],
      ["Compression was scattered across zlib, gzip, bz2, lzma, and Zstandard required a separate install.", "A unified compression namespace; compression.zstd is built-in Zstandard.", "Introduced in Python 3.14; use zstandard on older versions."],
      { since: "3.14" }],
    ["graphlib",
      ["Нужно упорядочить задачи с зависимостями.", "TopologicalSorter: порядок выполнения, обнаружение циклов, параллельные волны.", "Только топологическая сортировка; для других алгоритмов — networkx."],
      ["You need to order tasks that have dependencies.", "TopologicalSorter: execution order, cycle detection, parallel waves.", "Topological sorting only; use networkx for other algorithms."],
      { since: "3.9" }],
    ["secrets",
      ["random нельзя использовать для токенов и паролей.", "Криптостойкие токены, ключи сброса пароля, сравнение за постоянное время.", "Основан на os.urandom."],
      ["random must not be used for tokens and passwords.", "Cryptographically strong tokens, password-reset keys, constant-time comparison.", "Based on os.urandom."],
      { since: "3.6" }],
        ["requests",
      ["urllib многословен для повседневных HTTP-запросов, сессий и JSON.", "Синхронные скрипты, интеграции и поддержка существующего кода с огромным числом примеров.", "Нет async и HTTP/2; таймаут по умолчанию отсутствует — всегда передавайте timeout=(connect, read)."],
      ["urllib is verbose for everyday HTTP calls, sessions and JSON.", "Synchronous scripts, integrations and existing codebases with abundant examples.", "No async or HTTP/2; no default timeout — always pass timeout=(connect, read)."],
      { lic: "Apache-2.0" }],
    ["aiohttp",
      ["Нужен зрелый асинхронный HTTP-клиент и сервер в одном пакете для плотного asyncio-трафика.", "Высоконагруженные async-клиенты с тонкой настройкой пула соединений и лёгкие HTTP/WebSocket-серверы.", "API заметно отличается от requests/httpx; для синхронных вызовов нужен отдельный клиент."],
      ["You need a mature async HTTP client and server in one package for heavy asyncio traffic.", "High-throughput async clients with fine connection-pool control and lightweight HTTP/WebSocket servers.", "API differs from requests/httpx; synchronous code requires a separate client."],
      { lic: "Apache-2.0" }],
    ["pandas",
      ["Модуль csv читает строки без типов, индексов, группировок и операций над таблицами.", "Исследовательский анализ таблиц, временные ряды и совместимость со всей экосистемой ноутбуков.", "Выше расход памяти и однопоточное выполнение по умолчанию; на больших файлах быстрее polars или duckdb."],
      ["The csv module reads untyped rows with no indexing, grouping or table operations.", "Exploratory tabular analysis, time series and compatibility with the notebook ecosystem.", "Higher memory usage and single-threaded execution by default; polars or duckdb are faster on large files."],
      { lic: "BSD-3-Clause" }],
    ["alembic",
      ["SQLAlchemy описывает модели и запросы, но не хранит историю изменений схемы БД.", "Версионируемые миграции схемы (autogenerate, upgrade/downgrade) в проектах на SQLAlchemy.", "Автогенерация не видит часть изменений (например, переименования колонок) — скрипты миграций нужно проверять вручную."],
      ["SQLAlchemy describes models and queries, but does not track schema evolution.", "Versioned schema migrations (autogenerate, upgrade/downgrade) for SQLAlchemy projects.", "Autogenerate misses some changes (such as column renames) — always review generated revisions."],
      { lic: "MIT" }],
    ["hypothesis",
      ["Ручная параметризация проверяет только те граничные случаи, о которых автор вспомнил заранее.", "Поиск редких багов в парсерах, сериализаторах и бизнес-правилах через генерацию и сжатие контрпримеров.", "Тесты работают дольше обычных юнит-тестов — тяжёлые стратегии стоит ограничивать профилями."],
      ["Manual parametrization only tests edge cases the author thought of in advance.", "Finding subtle bugs in parsers, serializers and invariants via generated and shrunk counterexamples.", "Runs slower than plain unit tests — bound heavy strategies with profiles."],
      { lic: "MPL-2.0" }],
    ["tenacity",
      ["Самописные циклы повторов при сетевых сбоях быстро обрастают ошибками с таймаутами и задержками.", "Декоратор @retry с экспоненциальным backoff, джиттером, фильтром исключений и поддержкой asyncio.", "Повторяйте только идемпотентные операции или запросы с ключом идемпотентности."],
      ["Hand-rolled retry loops for flaky network calls quickly accumulate timeout and backoff bugs.", "The @retry decorator with exponential backoff, jitter, exception filters and asyncio support.", "Only retry idempotent operations or requests protected by an idempotency key."],
      { lic: "Apache-2.0" }],
    ["certifi",
      ["На части систем и минимальных образов нет актуального системного набора корневых сертификатов.", "Предсказуемый бандл корневых CA Mozilla для HTTP-клиентов и TLS-соединений.", "Не видит локальные корпоративные сертификаты ОС — для них подключайте truststore."],
      ["Some systems and minimal containers lack an up-to-date root certificate bundle.", "A predictable Mozilla root CA bundle for HTTP clients and TLS connections.", "Does not see local corporate OS certificates — pair with truststore for those."],
      { lic: "MPL-2.0" }],
    ["tomli-w",
      ["Встроенный tomllib умеет только читать TOML, а tomlkit избыточен при простой генерации файла.", "Лёгкая сериализация словарей в TOML без зависимостей, когда сохранять комментарии не требуется.", "Не сохраняет исходное форматирование и комментарии — для правки чужих конфигов берите tomlkit."],
      ["Built-in tomllib is read-only, while tomlkit is heavier than needed for plain file generation.", "Lightweight zero-dependency TOML dumping when comment preservation is not needed.", "Drops comments and original formatting — use tomlkit when editing hand-written configs."],
      { lic: "MIT" }],
    ["python-slugify",
      ["Обычная нормализация в unicodedata не транслитерирует кириллицу и не собирает чистые URL-идентификаторы.", "Преобразование заголовков и имён файлов на разных языках в аккуратные ASCII-slug.", "На PyPI есть одноимённый пакет slugify — ставьте именно python-slugify."],
      ["Plain unicodedata normalization does not transliterate Cyrillic or build clean URL identifiers.", "Turning multilingual titles and filenames into clean ASCII slugs.", "An unrelated slugify package exists on PyPI — install python-slugify specifically."],
      { lic: "MIT" }],
    ["tqdm",
      ["Для отображения хода длинного цикла или скачивания часто не нужен весь набор виджетов rich.", "Минималистичный прогресс-бар поверх любого итератора, CLI, потоков и ноутбуков.", "При параллельной записи логов используйте tqdm.write(), чтобы не ломать строку прогресса."],
      ["Tracking a long loop or download often does not justify pulling in all of rich.", "Minimal progress bars wrapping any iterable across CLIs, threads and notebooks.", "Use tqdm.write() when logging concurrently so output does not break the progress line."],
      { lic: "MIT / MPL-2.0" }],
    ["mypy",
      ["Аннотации типов в Python не проверяются во время выполнения без отдельного статического анализатора.", "Проверка типов в существующих проектах с большой базой плагинов (Django, SQLAlchemy, pydantic).", "На крупных проектах медленнее pyright/basedpyright и мягче по умолчанию без флага --strict."],
      ["Python type annotations are not checked at runtime without a static analyzer.", "Type checking in codebases relying on mature plugins (Django, SQLAlchemy, pydantic).", "Slower than pyright/basedpyright on large repos and looser by default without --strict."],
      { lic: "MIT" }],
    ["granian",
      ["Связка gunicorn + uvicorn требует отдельного менеджера процессов и лишней прослойки на Python.", "Запуск ASGI- и WSGI-приложений одним высокопроизводительным сервером на Rust (Tokio + Hyper).", "Меньше специфических флагов тюнинга, чем у связки gunicorn + uvicorn."],
      ["Pairing gunicorn + uvicorn requires a separate process manager and an extra Python layer.", "Serving ASGI and WSGI apps with a single high-throughput Rust server (Tokio + Hyper).", "Fewer niche tuning flags than the gunicorn + uvicorn stack."],
      { lic: "BSD-3-Clause" }],
    ["grpcio",
      ["Текстовый JSON поверх HTTP/1.1 и устаревший xmlrpc не дают строгих контрактов и двунаправленного стриминга.", "Межсервисное взаимодействие со строгими .proto-схемами, HTTP/2 и потоковой передачей.", "Сложнее отлаживать вручную, чем REST/JSON, и требуется кодогенерация из .proto-файлов."],
      ["Text JSON over HTTP/1.1 and legacy xmlrpc lack strict contracts and bidirectional streaming.", "Service-to-service communication with strict .proto schemas, HTTP/2 and streaming.", "Harder to inspect manually than REST/JSON and requires code generation from .proto files."],
      { lic: "Apache-2.0" }],
    ["selectolax",
      ["beautifulsoup4 заметно тормозит при массовом парсинге тысяч HTML-страниц.", "Быстрый разбор HTML с CSS-селекторами на базе C-движка Lexbor.", "Нет XPath и меньше терпимости к экзотической вёрстке — для XML и XPath берите lxml."],
      ["beautifulsoup4 becomes noticeably slow when parsing thousands of HTML pages.", "Fast HTML parsing with CSS selectors powered by the C-based Lexbor engine.", "No XPath and less forgiving on exotic markup — use lxml for XML and XPath."],
      { lic: "MIT" }],
    ["defusedxml",
      ["Стандартные XML-парсеры Python уязвимы к XXE и XML-бомбам на недоверенном входе.", "Безопасный разбор внешних XML-файлов и фидов без смены привычного API ElementTree.", "Защищает от атак на парсер, но не заменяет проверку бизнес-схемы документа."],
      ["Python's built-in XML parsers are vulnerable to XXE and XML bombs on untrusted input.", "Safely parsing external XML files and feeds while keeping the familiar ElementTree API.", "Protects against parser attacks, but does not replace business-schema validation."],
      { lic: "PSF-2.0" }],
    ["Babel",
      ["Модуль locale зависит от настроек ОС и плохо подходит для многоязычных веб-сервисов.", "Форматирование дат, чисел и валют по стандартам CLDR, извлечение строк и сборка .po/.mo.", "Имя пакета на PyPI пишется с заглавной буквы — Babel; для сложной грамматики склонений смотрите fluent.runtime."],
      ["The locale module depends on OS settings and fits poorly in multilingual web services.", "CLDR-based date, number and currency formatting, string extraction and .po/.mo compilation.", "The PyPI package name is capitalized (Babel); for complex grammar rules consider fluent.runtime."],
      { lic: "BSD-3-Clause" }],
    ["basedpyright",
      ["Pylance закрыт для сторонних редакторов, а базовый pyright требует ручной настройки строгих правил.", "Быстрая и строгая статическая проверка типов с подсветкой неиспользуемого кода и улучшенными подсказками.", "Строгие проверки по умолчанию могут выдать много ошибок на старой кодовой базе без аннотаций."],
      ["Pylance is proprietary to VS Code, while upstream pyright requires manual strictness tuning.", "Fast, strict static type checking with unused-code diagnostics and improved hints.", "Strict defaults can surface many errors on legacy untyped codebases."],
      { lic: "MIT" }],
    ["cyclopts",
      ["typer завязан на click и сложнее ведёт себя с вложенными dataclass и объединениями типов.", "Современные CLI на аннотациях типов, dataclass и docstring с оформлением справки через rich.", "Меньше сторонних плагинов и готовых рецептов, чем у click и typer."],
      ["typer is tied to click and gets awkward with nested dataclasses and union types.", "Modern CLIs driven by type hints, dataclasses and docstrings with rich help output.", "Fewer third-party plugins and tutorials than click and typer."],
      { lic: "Apache-2.0" }],
    ["cffi",
      ["ctypes требует вручную переписывать C-структуры и соглашения вызова, легко допустить ошибку в памяти.", "Подключение готовых C-библиотек и компиляция небольших C-обёрток по обычным C-заголовкам.", "Для новых расширений с нуля на Rust или C++ обычно удобнее PyO3 или nanobind."],
      ["ctypes requires hand-translating C structs and calling conventions, making memory bugs easy.", "Calling existing C libraries and compiling small C wrappers from standard C headers.", "For brand-new native extensions in Rust or C++, PyO3 or nanobind are usually nicer."],
      { lic: "MIT" }],
    ["PyO3",
      ["Писать быстрые C-расширения через Python C API сложно и опасно из-за ручного подсчёта ссылок.", "Создание высокопроизводительных модулей на Rust с безопасной работой с GIL и типами Python.", "Для сборки и публикации колёс используется в связке со сборочным инструментом maturin."],
      ["Writing fast extensions with the Python C API is error-prone due to manual reference counting.", "Building high-performance Rust extension modules with safe GIL and Python type bindings.", "Typically paired with the maturin build tool to compile and package wheels."],
      { lic: "Apache-2.0 / MIT" }],
    ["nanobind",
      ["pybind11 даёт крупные бинарники и медленную компиляцию на современных C++-шаблонах.", "Компактные и быстрые привязки к C++17 с минимальными накладными расходами при вызове.", "Требует компилятора с поддержкой C++17 и сборочного бэкенда вроде scikit-build-core."],
      ["pybind11 produces large binaries and slow compile times on modern C++ templates.", "Compact, low-overhead C++17 bindings with fast call dispatch.", "Requires a C++17 compiler and a build backend such as scikit-build-core."],
      { lic: "BSD-3-Clause" }],
    ["aiosqlite",
      ["Обычный sqlite3 блокирует event loop при тяжёлых запросах и записи на диск.", "Небольшие async-приложения и локальные кэши, где нужен привычный SQL поверх SQLite.", "Под капотом всё равно работает фоновый поток на соединение — для высокой конкурентной записи берите серверную СУБД."],
      ["Plain sqlite3 blocks the event loop on heavy queries and disk writes.", "Small async apps and local caches that need plain SQL on top of SQLite.", "Under the hood each connection runs in a background thread — use a client-server DB for heavy concurrent writes."],
      { lic: "MIT" }],
    ["charset-normalizer",
      ["Входящие байты без заголовка кодировки падают с UnicodeDecodeError при слепом decode('utf-8').", "Автоопределение кодировки текстовых файлов и HTTP-ответов на чистом Python (замена chardet).", "На очень коротких строках эвристика может ошибаться — если кодировка известна из протокола, передавайте её явно."],
      ["Incoming bytes without an encoding header fail with UnicodeDecodeError on blind decode('utf-8').", "Pure-Python encoding detection for text files and HTTP responses (a modern replacement for chardet).", "Heuristics can guess wrong on very short strings — pass the encoding explicitly when known."],
      { lic: "MIT" }],
    ["ftfy",
      ["Тексты из внешних источников часто приходят с «кракозябрами» (mojibake) из-за двойного перекодирования.", "Автоматическая починка битого Unicode, HTML-сущностей и кривых кавычек в одном вызове fix_text().", "Не запускайте на уже валидном тексте без нужды — редкие символы могут нормализоваться."],
      ["External text often arrives with mojibake caused by double-encoding.", "Automatically fixing broken Unicode, HTML entities and mangled quotes in a single fix_text() call.", "Avoid running it blindly on already clean text — rare symbols may be normalized."],
      { lic: "Apache-2.0" }],
    ["construct",
      ["Форматные строки struct плохо читаются на вложенных заголовках, битовых полях и массивах переменной длины.", "Декларативное описание бинарных протоколов и форматов файлов с разбором и сборкой в обе стороны.", "На очень горячих циклах медленнее ручного struct.unpack_from."],
      ["struct format strings become unreadable on nested headers, bitfields and variable-length arrays.", "Declarative binary protocol and file format definitions supporting both parsing and building.", "Slower than manual struct.unpack_from inside tight hot loops."],
      { lic: "MIT" }],
    ["joblib",
      ["multiprocessing требует много шаблонного кода для параллельных циклов и кэширования вычислений.", "Локальное распараллеливание независимых CPU-задач через Parallel/delayed и дисковый кэш Memory.", "Не заменяет распределённый кластер (для него — ray) и добавляет накладные расходы на мелких быстрых вызовах."],
      ["multiprocessing requires lots of boilerplate for parallel loops and result caching.", "Local CPU parallel loops via Parallel/delayed and disk-backed memoization with Memory.", "Not a distributed cluster runner (use ray for that) and adds overhead on tiny fast calls."],
      { lic: "BSD-3-Clause" }],

          ["asyncssh",
      ["paramiko рассчитан на синхронный код и потоки, что блокирует event loop в asyncio-приложениях.", "Асинхронные SSH-сессии, SFTP, проброс портов и параллельная работа с десятками хостов.", "Выше порог входа, чем у простого линейного сценария на paramiko."],
      ["paramiko is built around synchronous code and threads, blocking the event loop in asyncio apps.", "Async SSH sessions, SFTP, port forwarding and managing dozens of hosts concurrently.", "Steeper learning curve than a simple linear script with paramiko."],
      { lic: "EPL-2.0" }],
    ["aiosmtplib",
      ["Встроенный smtplib полностью блокирующий и останавливает цикл событий при отправке писем.", "Асинхронная отправка email (SMTP, STARTTLS, TLS) из asyncio-сервисов и фоновых воркеров.", "Сборку самого MIME-письма всё равно удобно делать через стандартный модуль email.message."],
      ["Built-in smtplib is blocking and stalls the event loop while sending mail.", "Async email delivery (SMTP, STARTTLS, TLS) from asyncio services and background workers.", "Building the MIME message itself is still best done with the stdlib email.message module."],
      { lic: "MIT" }],
    ["imap-tools",
      ["Стандартный imaplib оперирует сырыми байтами и строками протокола IMAP, требуя много ручного разбора.", "Высокоуровневая работа с почтовым ящиком: поиск, фильтрация, вложения, флаги и папки.", "Синхронный клиент; для специфических расширений IMAP4 может не хватать тонкого контроля."],
      ["Stdlib imaplib operates on raw bytes and protocol strings, requiring lots of manual parsing.", "High-level mailbox operations: search, filtering, attachments, flags and folders.", "Synchronous client; niche IMAP4 extensions may require lower-level control."],
      { lic: "Apache-2.0" }],
    ["IMAPClient",
      ["imaplib возвращает неразобранные кортежи ответов сервера и не помогает с кодировками и датами.", "Зрелый и предсказуемый IMAP-клиент с разбором ответов в словари Python и поддержкой IDLE.", "Синхронный API; ниже по уровню абстракции, чем imap-tools, но гибче для нестандартных команд."],
      ["imaplib returns raw response tuples and leaves encoding and date parsing to you.", "Mature, predictable IMAP client returning parsed Python dicts with IDLE support.", "Synchronous API; lower-level than imap-tools, but more flexible for custom commands."],
      { lic: "BSD-3-Clause" }],
    ["tree-sitter",
      ["Модуль ast разбирает только валидный Python и перестраивает дерево с нуля при каждой правке.", "Быстрый инкрементальный парсинг десятков языков даже с синтаксическими ошибками (IDE, линтеры, индексация).", "Поставляется как ядро парсера — грамматики конкретных языков ставятся отдельными пакетами (tree-sitter-python и др.)."],
      ["The ast module only parses valid Python and rebuilds the tree from scratch on every edit.", "Fast incremental parsing for dozens of languages even with syntax errors (IDEs, linters, indexing).", "Ships as the core runtime — language grammars are installed as separate packages (such as tree-sitter-python)."],
      { lic: "MIT" }],
    ["libcst",
      ["Стандартный ast отбрасывает комментарии, пустые строки и исходное форматирование при генерации кода.", "Автоматический рефакторинг и codemod-скрипты с полным сохранением пробелов и комментариев.", "Медленнее и сложнее ast из-за подробного дерева синтаксиса с учётом форматирования."],
      ["Stdlib ast discards comments, blank lines and original formatting when unparsing code.", "Automated refactoring and codemod scripts that preserve whitespace and comments verbatim.", "Slower and heavier than ast due to its lossless concrete syntax tree."],
      { lic: "MIT" }],
    ["fluent.runtime",
      ["gettext плохо справляется со сложными правилами склонений, родов и падежей в разных языках.", "Локализация на базе Project Fluent с естественной грамматикой склонений и контекстных вариантов.", "Свой синтаксис .ftl-файлов вместо привычных .po/.mo и меньшая экосистема редакторов."],
      ["gettext struggles with complex pluralization, gender and case rules across languages.", "Localization powered by Project Fluent with natural grammar rules and contextual variants.", "Uses .ftl files instead of traditional .po/.mo catalogs, with fewer third-party editors."],
      { lic: "Apache-2.0" }],
    ["taskiq",
      ["queue.Queue живёт в памяти одного процесса, а классический Celery тяжёл и плохо дружит с async/type hints.", "Распределённая очередь фоновых задач с нативной поддержкой asyncio, аннотаций типов и DI.", "Нужен внешний брокер и бэкенд результатов (Redis, RabbitMQ, NATS и др.)."],
      ["queue.Queue lives in a single process, while classic Celery is heavy and awkward with async and type hints.", "Distributed background task queue with native asyncio, type hints and dependency injection.", "Requires an external broker and result backend (Redis, RabbitMQ, NATS, etc.)."],
      { lic: "MIT" }],
    ["janus",
      ["queue.Queue блокирует event loop, а asyncio.Queue не потокобезопасна для обычных потоков.", "Общая очередь с двумя интерфейсами (.sync_q и .async_q) для обмена между потоками и asyncio.", "Нужен только на стыке sync-потоков и async-кода; внутри чистого asyncio достаточно asyncio.Queue."],
      ["queue.Queue blocks the event loop, while asyncio.Queue is not thread-safe across OS threads.", "A single queue exposing both .sync_q and .async_q views to bridge threads and asyncio.", "Only needed at the boundary between threads and asyncio; plain asyncio.Queue suffices inside async code."],
      { lic: "Apache-2.0" }],
    ["ray",
      ["multiprocessing и concurrent.futures ограничены ядрами одной машины и плохо масштабируют состояние.", "Распределённые задачи и акторы на кластере машин с общей объектной памятью.", "Тяжёлый рантайм с фоновыми процессами — избыточен для простых локальных скриптов."],
      ["multiprocessing and concurrent.futures are bound to one machine and awkward for stateful scaling.", "Distributed tasks and stateful actors across a cluster with a shared object store.", "Heavy runtime with background daemons — overkill for simple single-machine scripts."],
      { lic: "Apache-2.0" }],
    ["lmdb",
      ["shelve и dbm медленные, не рассчитаны на конкурентное чтение и чувствительны к сбоям записи.", "Сверхбыстрое встраиваемое key-value хранилище поверх memory-mapped B+tree с ACID-транзакциями.", "Требует заранее задать максимальный размер базы (map_size) и аккуратно работать в многопроцессной среде."],
      ["shelve and dbm are slow, weak on concurrent reads and fragile on crashes.", "Ultra-fast embedded key-value store backed by a memory-mapped B+tree with ACID transactions.", "Requires pre-sizing map_size and careful handling across multiple processes."],
      { lic: "OLDAP-2.8" }],
    ["blake3",
      ["SHA-256 из hashlib заметно медленнее на гигабайтах файлов и потоках данных.", "Сверхбыстрое криптографическое хеширование с SIMD и многопоточным деревом Меркла.", "Не используйте для хранения паролей (для паролей берите argon2-cffi) и проверяйте требования совместимости стандартов."],
      ["SHA-256 from hashlib is noticeably slower on multi-gigabyte files and streams.", "Ultra-fast cryptographic hashing using SIMD and a parallelizable Merkle tree.", "Do not use for password hashing (use argon2-cffi instead) and check compliance requirements."],
      { lic: "CC0-1.0 / Apache-2.0" }],
    ["scalene",
      ["Обычные профайлеры показывают время только по функциям и не разделяют Python, C-код, GPU и память.", "Построчный профайлер CPU, GPU и утечек памяти с низкими накладными расходами.", "Работает как CLI-обёртка запуска (`scalene script.py`), а не как встраиваемая библиотека."],
      ["Traditional profilers aggregate by function and fail to separate Python, C time, GPU and memory.", "Line-level CPU, GPU and memory-leak profiler with low overhead.", "Runs as a CLI launcher (`scalene script.py`) rather than an importable library."],
      { lic: "Apache-2.0" }],
    ["pyperf",
      ["timeit в одном процессе искажается фоновым шумом ОС, сборкой мусора и турбобустом CPU.", "Статистически строгие бенчмарки с прогревом, изоляцией воркеров и сравнением прогонов.", "Занимает заметно больше времени, чем быстрый прогон timeit в консоли."],
      ["Single-process timeit runs are skewed by OS noise, GC pauses and CPU frequency scaling.", "Statistically sound benchmarks with warmup, worker isolation and run comparisons.", "Takes noticeably longer to run than a quick timeit one-liner."],
      { lic: "MIT" }],
    ["pexpect",
      ["subprocess.communicate() не справляется с интерактивными консольными программами, ждущими ввод по ходу работы.", "Автоматизация интерактивных CLI-утилит (ssh, passwd, ftp) через псевдотерминал (PTY).", "Полноценный режим PTY поддерживается только на Unix-подобных системах (Linux, macOS)."],
      ["subprocess.communicate() cannot drive interactive terminal programs that prompt mid-execution.", "Automating interactive CLI tools (ssh, passwd, ftp) over a pseudo-terminal (PTY).", "Full PTY support is limited to Unix-like systems (Linux and macOS)."],
      { lic: "ISC" }],

          ["snakeviz",
      ["Табличный вывод pstats в консоли трудно читать, когда стек вызовов глубокий и ветвистый.", "Интерактивные sunburst- и icicle-диаграммы для файлов .prof в браузере.", "Визуализирует только готовые дампы cProfile/profile, не умеет подключаться к живому процессу как py-spy."],
      ["Tabular pstats output in the terminal is hard to read on deep, branching call stacks.", "Interactive sunburst and icicle flame charts for .prof dumps in the browser.", "Only visualizes saved cProfile/profile dumps; cannot attach to a live process like py-spy."],
      { lic: "BSD-3-Clause" }],
    ["tuna",
      ["Медленный старт CLI-утилиты или сервиса трудно разобрать по голому выводу python -X importtime.", "Наглядный просмотр времени импорта модулей (importtime) и профилей выполнения в браузере.", "Заточен именно под быструю диагностику старта и .prof-файлов без сложных фильтров."],
      ["Slow CLI or service startup is hard to untangle from raw python -X importtime logs.", "Visualizing module import time (importtime) and execution profiles in the browser.", "Focused specifically on startup diagnostics and .prof files without heavy filtering."],
      { lic: "GPL-3.0" }],
    ["rustworkx",
      ["networkx написан на чистом Python и становится узким местом на графах из сотен тысяч вершин.", "Быстрые графовые структуры и алгоритмы поиска путей, центральностей и изоморфизма на Rust.", "API отличается от networkx (индексы узлов целочисленные), поэтому перенос кода требует правки."],
      ["networkx is pure Python and becomes a bottleneck on graphs with hundreds of thousands of nodes.", "Fast graph data structures and algorithms for paths, centrality and isomorphism written in Rust.", "API differs from networkx (integer node indices), so migrating code requires changes."],
      { lic: "Apache-2.0" }],
    ["wcmatch",
      ["Встроенные glob и fnmatch не поддерживают исключения (!pattern), расширенные скобки и гибкие флаги.", "Мощный поиск файлов и фильтрация путей в стиле Bash/zsh с исключениями и globstar.", "На простых масках вроде '*.py' достаточно стандартного pathlib.Path.glob()."],
      ["Built-in glob and fnmatch lack negation (!pattern), brace expansion and flexible flags.", "Powerful Bash/zsh-style file matching and path filtering with negations and globstar.", "For simple patterns like '*.py', standard pathlib.Path.glob() is enough."],
      { lic: "MIT" }],
    ["re2",
      ["Стандартный модуль re использует backtracking и уязвим к ReDoS на шаблонах от пользователей.", "Безопасный разбор недоверенных регулярных выражений с гарантированным линейным временем.", "Не поддерживает обратные ссылки (backreferences) и lookaround; на PyPI ставится как google-re2."],
      ["Stdlib re uses backtracking and is vulnerable to ReDoS on user-supplied patterns.", "Safe matching of untrusted regular expressions with guaranteed linear runtime.", "Does not support backreferences or lookarounds; installed from PyPI as google-re2."],
      { lic: "BSD-3-Clause" }],
    ["gmpy2",
      ["Длинная целая арифметика Python и модуль fractions замедляются на миллионах операций и высокой точности.", "Сверхбыстрая арифметика произвольной точности поверх C-библиотек GMP, MPFR и MPC.", "Требует нативных колёс или системных библиотек GMP/MPFR при сборке из исходников."],
      ["Python bigints and stdlib fractions slow down over millions of high-precision operations.", "Ultra-fast arbitrary-precision arithmetic backed by C libraries GMP, MPFR and MPC.", "Requires prebuilt wheels or system GMP/MPFR headers when building from source."],
      { lic: "LGPL-3.0" }],
    ["pybase64",
      ["Стандартный base64 заметно тормозит при кодировании мегабайтных бинарных данных и медиа.", "Ускорение Base64 в несколько раз через SIMD-инструкции (AVX2/NEON) с совместимым API.", "Даёт выигрыш только на крупных буферах; для коротких токенов разница незаметна."],
      ["Stdlib base64 becomes a bottleneck when encoding megabytes of binary payloads or media.", "Multi-fold Base64 speedup via SIMD instructions (AVX2/NEON) with a drop-in API.", "Only pays off on large buffers; negligible difference for short tokens."],
      { lic: "BSD-2-Clause" }],
    ["isal",
      ["Стандартные gzip и zlib работают в один поток на старой C-реализации и упираются в CPU.", "Ускорение сжатия и распаковки gzip/zlib в 2–5 раз через библиотеку Intel ISA-L.", "Наибольший прирост на x86_64 и ARM64; интерфейс немного отличается от прямого zlib."],
      ["Stdlib gzip and zlib rely on legacy C routines and become CPU-bound on large streams.", "2–5x faster gzip/zlib compression and decompression powered by Intel ISA-L.", "Biggest gains on x86_64 and ARM64; API has minor differences from raw zlib."],
      { lic: "BSD-3-Clause" }],
    ["zlib-ng",
      ["Потоковое сжатие в zlib отстаёт по скорости на современных процессорах с векторными инструкциями.", "Быстрая замена zlib с оптимизациями SIMD и совместимыми функциями compress/decompress.", "Для максимальной степени сжатия при меньшем размере архива всё равно лучше Zstandard (zstandard / compression)."],
      ["Streaming compression in stdlib zlib lags on modern CPUs with vector instructions.", "Fast zlib replacement with SIMD optimizations and compatible compress/decompress functions.", "For better compression ratios at smaller sizes, Zstandard (zstandard / compression) is still superior."],
      { lic: "PSF-2.0 / Zlib" }],
    ["py7zr",
      ["Стандартная библиотека поддерживает ZIP, TAR, GZ, BZ2 и XZ, но не умеет открывать архивы .7z.", "Чтение и создание архивов 7-Zip (.7z), включая шифрование и многотомные файлы, на чистом Python.", "Медленнее консольного 7z на гигабайтных архивах; не поддерживает старый формат RAR."],
      ["The stdlib handles ZIP, TAR, GZ, BZ2 and XZ, but cannot read or write .7z archives.", "Reading and creating 7-Zip (.7z) archives, including encryption, in pure Python.", "Slower than the native 7z CLI on multi-gigabyte archives; does not support RAR."],
      { lic: "LGPL-2.1" }],
    ["netaddr",
      ["Модуль ipaddress работает с отдельными адресами и CIDR-подсетями, но не знает о MAC-адресах и произвольных диапазонах.", "Манипуляции с MAC-адресами (EUI-48/64), произвольными диапазонами IP (IPRange) и объединением списков сетей.", "Медленнее встроенного ipaddress на массовых операциях с одиночными IPv4/IPv6."],
      ["Stdlib ipaddress handles single addresses and CIDR subnets, but lacks MAC addresses and arbitrary IP ranges.", "Manipulating MAC addresses (EUI-48/64), arbitrary IPRange spans and CIDR merging.", "Slower than built-in ipaddress for bulk single-address operations."],
      { lic: "BSD-3-Clause" }],
    ["python-magic",
      ["mimetypes угадывает тип только по расширению имени файла и легко ошибается при подмене.", "Определение реального MIME-типа по магическим байтам заголовка через системную библиотеку libmagic.", "Требует установленной нативной библиотеки libmagic в ОС или Docker-образе."],
      ["mimetypes guesses solely from the filename extension and is easily fooled by renamed files.", "Detecting actual MIME types from file header magic bytes via system libmagic.", "Requires the native libmagic shared library installed in the OS or container image."],
      { lic: "MIT" }],
    ["filetype",
      ["Тащить нативную libmagic ради проверки типа загружаемой картинки или архива часто неудобно.", "Лёгкое определение типов изображений, видео, аудио и архивов по сигнатурам на чистом Python без зависимостей.", "Покрывает меньше экзотических и текстовых форматов, чем база libmagic в python-magic."],
      ["Pulling in native libmagic just to verify uploaded images or archives is often inconvenient.", "Zero-dependency pure-Python signature detection for images, video, audio and archives.", "Covers fewer niche and text formats than the full libmagic database in python-magic."],
      { lic: "MIT" }],
    ["distro",
      ["platform.linux_distribution() удалена из Python 3.8, а platform.platform() даёт лишь версию ядра.", "Надёжное определение имени, версии и кодового имени дистрибутива Linux (Ubuntu, Debian, Alpine и др.).", "Имеет смысл только на Linux — на Windows и macOS возвращает пустые значения."],
      ["platform.linux_distribution() was removed in Python 3.8, and platform.platform() only shows kernel info.", "Reliably detecting Linux distribution name, version and codename (Ubuntu, Debian, Alpine, etc.).", "Only useful on Linux — returns empty values on Windows and macOS."],
      { lic: "Apache-2.0" }],
    ["coloraide",
      ["Модуль colorsys ограничен старыми пространствами RGB, HSV и HLS без учёта восприятия глаза.", "Современные цветовые пространства (OKLCH, OKLab, CIELab, Display P3), контраст WCAG и интерполяция палитр.", "Избыточен для простой конвертации HEX ↔ RGB в пару строк."],
      ["Stdlib colorsys is limited to legacy RGB, HSV and HLS without perceptual uniformity.", "Modern color spaces (OKLCH, OKLab, CIELab, Display P3), WCAG contrast and palette interpolation.", "Overkill for a quick two-line HEX to RGB conversion."],
      { lic: "MIT" }],

          ["ulid-py",
      ["Классический UUIDv4 случаен и фрагментирует B-tree индексы БД, а UUIDv7 есть только в свежих версиях Python.", "Компактные 26-символьные лексикографически сортируемые по времени ID с обратной совместимостью с UUID.", "В Python 3.14+ появился стандартный uuid.uuid7() — для новых проектов часто хватает встроенного uuid."],
      ["Classic UUIDv4 is random and fragments DB B-tree indexes, while UUIDv7 is only in newer Pythons.", "Compact 26-character time-sortable IDs compatible with 128-bit UUIDs.", "Python 3.14+ ships stdlib uuid.uuid7() — built-in uuid often suffices for new projects."],
      { lic: "MIT" }],
    ["ipdb",
      ["Встроенный pdb не имеет подсветки синтаксиса, умного автодополнения и удобного просмотра объектов.", "Консольная отладка через привычный интерфейс IPython (понимает PYTHONBREAKPOINT=ipdb.set_trace).", "Для визуальной отладки с точками останова в редакторе лучше подходит debugpy."],
      ["Built-in pdb lacks syntax highlighting, smart completion and rich object inspection.", "Console debugging powered by IPython (works via PYTHONBREAKPOINT=ipdb.set_trace).", "For visual breakpoints inside an IDE, debugpy is a better fit."],
      { lic: "BSD-3-Clause" }],
    ["ptpython",
      ["Стандартный REPL не умеет подсветку при вводе, проверку типов на лету и многострочное редактирование.", "Продвинутый интерактивный REPL на базе prompt_toolkit с автодополнением, историей и режимом vi/emacs.", "Для ноутбуков и научных вычислений с магическими командами чаще берут ipython."],
      ["The default REPL lacks live syntax highlighting, inline signature hints and multi-line editing.", "An advanced REPL built on prompt_toolkit with completion, history and vi/emacs keybindings.", "For notebooks and scientific work with magic commands, ipython is more common."],
      { lic: "BSD-3-Clause" }],
    ["flanker",
      ["email.utils.parseaddr слишком мягко пропускает битые адреса и не проверяет синтаксис MIME-заголовков.", "Строгий парсинг и валидация email-адресов и сложных MIME-сообщений от Mailgun.", "Развивается менее активно, чем базовые парсеры — для простой проверки формы часто хватает email-validator."],
      ["email.utils.parseaddr accepts malformed addresses too leniently and barely validates MIME headers.", "Strict parsing and validation of email addresses and complex MIME messages from Mailgun.", "Less actively maintained than newer tools — for simple form checks email-validator is often enough."],
      { lic: "Apache-2.0" }],
    ["mail-parser",
      ["Разбор вложений, кодировок заголовков и дат из сырых .eml-файлов через stdlib email требует много ручного кода.", "Быстрое извлечение тела письма, заголовков, маршрута Received и вложений из .eml в удобный объект/JSON.", "Заточен именно под чтение и анализ входящих писем, а не под их отправку."],
      ["Extracting attachments, encoded headers and dates from raw .eml files via stdlib email is verbose.", "Turning raw .eml messages into structured objects/JSON with bodies, headers, Received hops and attachments.", "Focused on parsing incoming emails rather than composing or sending them."],
      { lic: "Apache-2.0" }],
    ["pex",
      ["Встроенный zipapp собирает только ваш код, но не умеет упаковать сторонние зависимости с колёсами.", "Самодостаточные исполняемые .pex-архивы со всеми зависимостями для воспроизводимого деплоя CLI и сервисов.", "Крупные нативные зависимости раздувают размер файла и замедляют первую распаковку при старте."],
      ["Stdlib zipapp bundles your own modules, but cannot package third-party wheel dependencies.", "Self-contained executable .pex archives bundling all dependencies for reproducible CLI and service deploys.", "Heavy native dependencies bloat archive size and slow down initial extraction at startup."],
      { lic: "Apache-2.0" }],
    ["shiv",
      ["Деплой Python-утилит на серверы без интернета требует либо сборки Docker-образа, либо ручного venv.", "Упаковка приложения и всех зависимостей в один исполняемый zipapp-файл (.pyz) с кэшем при запуске.", "При первом запуске распаковывает колёса в ~/.shiv — на read-only ФС нужно переопределять SHIV_ROOT."],
      ["Deploying Python tools onto air-gapped servers otherwise requires Docker images or manual venvs.", "Bundling an app and its dependencies into a single executable zipapp (.pyz) with launch caching.", "Extracts wheels into ~/.shiv on first run — override SHIV_ROOT on read-only filesystems."],
      { lic: "BSD-2-Clause" }],
    ["grimp",
      ["modulefinder находит только транзитивный список импортов, но не строит граф связей между слоями архитектуры.", "Построение графа зависимостей между модулями и поиск запрещённых импортов (основа import-linter).", "Анализирует статические импорты по AST — динамические вызовы importlib.import_module() не видит."],
      ["modulefinder only lists transitive imports without building a queryable architectural dependency graph.", "Building package import graphs and detecting forbidden cross-layer imports (powers import-linter).", "Analyzes static AST imports only — dynamic importlib.import_module() calls are not traced."],
      { lic: "BSD-2-Clause" }],
    ["PySide6",
      ["tkinter выглядит устаревшим и беден сложными виджетами (таблицы, графики, WebEngine, стили).", "Официальные привязки к Qt 6 для полноценных кроссплатформенных десктоп-приложений под LGPL.", "Крупный размер дистрибутива (десятки мегабайт) и более высокий порог входа с сигналами/слотами Qt."],
      ["tkinter looks dated and lacks rich widgets (data grids, charts, WebEngine, modern styling).", "Official Qt 6 bindings for full-featured cross-platform desktop apps under LGPL.", "Large bundle size (tens of megabytes) and a steeper learning curve around Qt signals/slots."],
      { lic: "LGPL-3.0" }],
    ["flet",
      ["Классические десктоп-фреймворки требуют знания C++/Qt или отдельного фронтенда на JS/HTML.", "Кроссплатформенные GUI для десктопа, веба и мобильных на движке Flutter целиком на Python.", "Тянет рантайм Flutter; для сложных нативных системных диалогов гибче PySide6."],
      ["Traditional desktop toolkits require Qt/C++ knowledge or a separate JS/HTML frontend.", "Cross-platform desktop, web and mobile UIs powered by Flutter written purely in Python.", "Bundles the Flutter runtime; for deep native OS integration PySide6 is more flexible."],
      { lic: "Apache-2.0" }],
    ["soundfile",
      ["Стандартный модуль wave читает только несжатый PCM WAV и не понимает FLAC, OGG или float-массивы.", "Чтение и запись WAV, FLAC, OGG и AIFF напрямую в массивы NumPy через C-библиотеку libsndfile.", "Не поддерживает проприетарный MP3 на старых сборках libsndfile и не воспроизводит звук в динамики (для этого sounddevice)."],
      ["Stdlib wave only handles uncompressed PCM WAV and lacks FLAC, OGG or float array support.", "Reading and writing WAV, FLAC, OGG and AIFF directly into NumPy arrays via libsndfile.", "Does not play audio to speakers (pair it with sounddevice for playback)."],
      { lic: "BSD-3-Clause" }],
    ["sounddevice",
      ["В Python нет встроенного кроссплатформенного API для захвата звука с микрофона и вывода в реальном времени.", "Запись и воспроизведение аудио через PortAudio с прямой передачей буферов NumPy и колбэками.", "В минимальных Linux-контейнерах требует установленной системной библиотеки libportaudio2."],
      ["Python has no built-in cross-platform API for live microphone capture or audio playback.", "Recording and playing audio via PortAudio with NumPy array buffers and stream callbacks.", "Requires the system libportaudio2 library in minimal Linux containers."],
      { lic: "MIT" }],
    ["sphinx",
      ["pydoc генерирует только плоские HTML-страницы без сквозного поиска, руководств и версионирования.", "Отраслевой стандарт документации Python с reST/MyST, автодокументацией из docstring и перекрёстными ссылками.", "Сложная конфигурация и синтаксис reStructuredText — для простых Markdown-сайтов быстрее mkdocs."],
      ["pydoc generates flat HTML pages without full-text search, guides or versioning.", "The Python ecosystem standard for documentation with reST/MyST, autodoc and cross-references.", "Heavier configuration and reStructuredText syntax — mkdocs is faster for plain Markdown sites."],
      { lic: "BSD-2-Clause" }],
    ["mkdocs",
      ["Настройка Sphinx избыточна, когда вся документация проекта пишется на обычном Markdown.", "Быстрая сборка современных сайтов документации из Markdown (особенно с темой Material for MkDocs).", "Автогенерация API-справки по Python-коду требует отдельного плагина mkdocstrings."],
      ["Sphinx setup is heavy when project docs are written entirely in plain Markdown.", "Fast static documentation sites from Markdown (especially with Material for MkDocs).", "Auto-generating Python API reference pages requires the separate mkdocstrings plugin."],
      { lic: "BSD-2-Clause" }],
    ["pygame-ce",
      ["Встроенный модуль turtle подходит только для учебных рисунков и не тянет спрайты, звук и 60 FPS.", "Активно развиваемый сообществом форк Pygame на SDL2 с улучшенной производительностью и поддержкой новых Python.", "Ставьте именно pygame-ce вместо старого pygame (оба импортируются как `import pygame`)."],
      ["Stdlib turtle is meant for educational drawing only and lacks sprites, audio and 60 FPS loops.", "Community-maintained Pygame fork on SDL2 with better performance and modern Python support.", "Install pygame-ce rather than legacy pygame (both import as `import pygame`)."],
      { lic: "LGPL-2.1" }],

          ["os",
      ["Нужно работать с переменными окружения, правами доступа и системными вызовами ОС.", "Переменные окружения (os.environ), низкоуровневые дескрипторы и системные вызовы.", "Для операций с путями вместо os.path берите pathlib; для запуска команд вместо os.system — subprocess."],
      ["You need environment variables, file permissions and low-level OS calls.", "Environment variables (os.environ), file descriptors and OS-level operations.", "Use pathlib instead of os.path for paths, and subprocess instead of os.system for commands."],
      {}],
    ["sys",
      ["Нужен доступ к аргументам запуска, путям поиска модулей, потокам ввода-вывода и выходу из процесса.", "sys.argv, sys.path, sys.stdin/stdout/stderr, sys.exit(), версия и платформа интерпретатора.", "Не мутируйте sys.path в библиотечном коде; для разбора флагов командной строки берите argparse, click или typer."],
      ["You need access to CLI arguments, module search paths, stdio streams and process exit.", "sys.argv, sys.path, sys.stdin/stdout/stderr, sys.exit(), interpreter version and platform info.", "Avoid mutating sys.path inside libraries; use argparse, click or typer for CLI flag parsing."],
      {}],
    ["typing",
      ["В коде не хватает статических подсказок типов для редакторов и проверщиков (mypy, basedpyright).", "Protocol, TypedDict, Literal, TypeVar, overload и базовые обобщённые типы.", "В Python 3.9+ для встроенных коллекций пишите list[int] и dict[str, Any] напрямую без typing.List/Dict."],
      ["Code lacks static type annotations for editors and type checkers (mypy, basedpyright).", "Protocol, TypedDict, Literal, TypeVar, overload and core typing constructs.", "In Python 3.9+ use built-in generics like list[int] and dict[str, Any] instead of typing.List/Dict."],
      { since: "3.5" }],
    ["shutil",
      ["pathlib удобен для одиночных файлов, но раньше не умел копировать и удалять целые деревья каталогов.", "Рекурсивное копирование (copytree), удаление непустых папок (rmtree), архивы make_archive и disk_usage.", "В Python 3.14+ базовые copy() и move() появились прямо у pathlib.Path."],
      ["pathlib handles single files well, but historically lacked recursive directory operations.", "Recursive copytree, rmtree, archive creation via make_archive and disk_usage.", "Python 3.14+ added copy() and move() directly onto pathlib.Path."],
      {}],
     ["os.path",
   ["Нужны низкоуровневые строковые операции над путями без выделения объектов Path или работа с сырыми слешами ОС.", "Совместимость со старым кодом и горячие циклы, где важна строковая обработка без нормализации.", "В прикладном коде гораздо удобнее и читаемее объектный pathlib.Path (или universal-pathlib для облаков)."],
   ["You need low-level string path manipulation without allocating Path objects or stripping trailing slashes.", "Legacy compatibility and tight loops where raw string handling without normalization matters.", "In application code, object-oriented pathlib.Path (or universal-pathlib for cloud storage) is far cleaner."],
   {}],

    ["time",
      ["Нужны паузы, замеры интервалов и Unix-метки времени без тяжести объектов datetime.", "Монотонные таймеры (perf_counter, monotonic), sleep() и текущий timestamp.", "Для измерения длительности всегда берите perf_counter() или monotonic(), а не time.time() — системные часы могут переводиться."],
      ["You need delays, elapsed-time measurements and Unix timestamps without datetime overhead.", "Monotonic timers (perf_counter, monotonic), sleep() and current timestamps.", "Always use perf_counter() or monotonic() for durations rather than time.time(), which can jump on clock adjustments."],
      {}],
    ["collections",
      ["Обычные list и dict медленны при удалении слева и громоздки при подсчёте частот и группировке.", "deque (очередь за O(1)), Counter, defaultdict, namedtuple и ChainMap.", "Для больших отсортированных коллекций берите sortedcontainers, а для типизированных структур — dataclasses."],
      ["Plain list and dict are slow for left pops and verbose for frequency counting or grouping.", "deque (O(1) ends), Counter, defaultdict, namedtuple and ChainMap.", "Use sortedcontainers for large sorted collections and dataclasses for typed records."],
      {}],
    ["re",
      ["Простых методов str.find() и str.replace() не хватает для поиска по шаблону и разбора строк.", "Регулярные выражения без внешних зависимостей, предкомпиляция через re.compile().", "Уязвим к катастрофическому откату (ReDoS) на шаблонах от пользователя — для недоверенных регулярок берите re2."],
      ["Basic str methods like find() and replace() fall short for pattern matching and extraction.", "Zero-dependency regular expressions with precompilation via re.compile().", "Vulnerable to catastrophic backtracking (ReDoS) on user patterns — use re2 for untrusted regexes."],
      {}],
    ["functools",
      ["Повторяющиеся вычисления, частичное применение аргументов и обёртки декораторов требуют шаблонного кода.", "lru_cache / cache, partial, wraps (обязателен в своих декораторах), singledispatch и reduce.", "lru_cache хранит ссылки на аргументы и не умеет TTL — для кэшей со временем жизни берите cachetools."],
      ["Repeated computations, partial application and decorator metadata wrappers take boilerplate.", "lru_cache / cache, partial, wraps (essential for custom decorators), singledispatch and reduce.", "lru_cache retains argument references and has no TTL — use cachetools for expiring caches."],
      {}],
    ["itertools",
      ["Циклы с комбинациями, группировкой и склейкой потоков данных раздувают код и память.", "Ленивые генераторы chain, islice, groupby, product, permutations, combinations и batched (3.12+).", "itertools.groupby() группирует только соседние одинаковые элементы — перед ним данные обычно нужно отсортировать."],
      ["Loops over combinations, grouping and stream chaining bloat code and memory.", "Lazy building blocks: chain, islice, groupby, product, permutations, combinations and batched (3.12+).", "itertools.groupby() only groups consecutive equal items — sort the input first when needed."],
      {}],
    ["urllib",
      ["Нужно разобрать URL на части или сделать простой HTTP-запрос без установки сторонних библиотек.", "urllib.parse (urlparse, urljoin, urlencode) для работы с адресами без внешних зависимостей.", "Для реальных HTTP-запросов в проектах неудобен (нет сессий и пулов) — берите httpx или requests."],
      ["You need to parse URLs or make a simple HTTP call without installing third-party packages.", "urllib.parse (urlparse, urljoin, urlencode) for zero-dependency URL manipulation.", "Clunky for real HTTP workloads (no sessions or pooling) — use httpx or requests instead."],
      {}],
    ["io",
      ["Нужно передать строку или байты в функцию, ожидающую файловый объект с read()/write().", "BytesIO, StringIO, BufferedReader/Writer и текстовые обёртки TextIOWrapper.", "Потоки в памяти нужно закрывать (или использовать через with), чтобы не держать буфер."],
      ["You need to pass strings or bytes into APIs expecting a file-like object with read()/write().", "BytesIO, StringIO, BufferedReader/Writer and TextIOWrapper.", "Close in-memory streams (or use a with block) to release their underlying buffers."],
      {}],
    ["enum",
      ["Магические строки и числовые константы в коде легко перепутать и нельзя проверить по исчерпываемости.", "Enum, IntEnum, StrEnum (3.11+) и битовые флаги Flag / IntFlag.", "StrEnum удобно сериализуется в JSON и логи как обычная строка без .value."],
      ["Magic strings and numeric constants are error-prone and cannot be exhaustively checked.", "Enum, IntEnum, StrEnum (3.11+) and bitwise Flag / IntFlag.", "StrEnum serializes cleanly to JSON and logs like a plain string without .value."],
      { since: "3.4" }],
    ["contextlib",
      ["Написание классов с __enter__/__exit__ и управление переменным числом ресурсов громоздко.", "Декоратор @contextmanager, ExitStack / AsyncExitStack, suppress() и nullcontext().", "В генераторе с @contextmanager оборачивайте yield в try...finally, если нужна гарантированная очистка при ошибке."],
      ["Writing __enter__/__exit__ classes and managing dynamic numbers of resources is verbose.", "@contextmanager, ExitStack / AsyncExitStack, suppress() and nullcontext().", "Inside @contextmanager generators, wrap yield in try...finally when cleanup must run on exceptions."],
      {}],
    ["tempfile",
      ["Создание временных файлов в /tmp вручную приводит к коллизиям имён, мусору и уязвимостям гонок.", "NamedTemporaryFile, TemporaryDirectory и SpooledTemporaryFile с автоматическим удалением через with.", "На Windows открытый NamedTemporaryFile нельзя повторно открыть по имени, пока он не закрыт (если не передан delete_on_close=False в 3.12+)."],
      ["Creating temporary files in /tmp by hand causes name collisions, leftover files and race conditions.", "NamedTemporaryFile, TemporaryDirectory and SpooledTemporaryFile with automatic cleanup via with.", "On Windows an open NamedTemporaryFile cannot be reopened by name until closed (unless delete_on_close=False in 3.12+)."],
      {}],
    ["concurrent",
      ["Нужно распараллелить сетевые запросы по потокам или CPU-задачи по процессам с единым API Future.", "ThreadPoolExecutor для I/O и ProcessPoolExecutor для CPU-нагрузки через as_completed() и map().", "Функции и аргументы для ProcessPoolExecutor должны сериализоваться через pickle и запускаться под if __name__ == '__main__'."],
      ["You need to parallelize I/O across threads or CPU work across processes with a unified Future API.", "ThreadPoolExecutor for I/O and ProcessPoolExecutor for CPU tasks with as_completed() and map().", "Callables and arguments for ProcessPoolExecutor must be picklable and guarded by if __name__ == '__main__'."],
      { since: "3.2" }],

          ["abc",
      ["Нужно задать строгий контракт интерфейса для наследников, чтобы отсутствие обязательных методов ловилось при создании объекта.", "Абстрактные базовые классы (ABC) и декоратор @abstractmethod для проектирования каркасов и плагинов.", "Для структурной утиной типизации без жёсткого наследования обычно удобнее typing.Protocol."],
      ["You need a strict interface contract so missing methods fail at instantiation time.", "Abstract base classes (ABC) and @abstractmethod for designing frameworks and plugin hierarchies.", "For structural duck typing without inheritance, typing.Protocol is usually more flexible."],
      {}],
    ["tempfile",
      ["Ручное создание временных файлов в /tmp с предсказуемыми именами порождает гонки и уязвимости.", "Контекстные менеджеры NamedTemporaryFile, TemporaryDirectory и SpooledTemporaryFile с автоочисткой.", "На Windows открытый NamedTemporaryFile нельзя повторно открыть по имени, пока он не закрыт (в 3.12+ помогает delete_on_close=False)."],
      ["Hand-rolling temp files in /tmp with predictable names causes race conditions and security bugs.", "Context managers NamedTemporaryFile, TemporaryDirectory and SpooledTemporaryFile with automatic cleanup.", "On Windows an open NamedTemporaryFile cannot be reopened by name until closed (use delete_on_close=False in 3.12+)."],
      {}],
    ["copy",
      ["Присваивание списков и словарей копирует только ссылку, а не содержимое вложенных структур.", "Поверхностное copy() и глубокое deepcopy() копирование составных Python-объектов.", "deepcopy() медленный на больших графах объектов — для неизменяемых моделей лучше dataclasses.replace() или model_copy()."],
      ["Assigning lists or dicts copies only the reference, not nested mutable structures.", "Shallow copy() and deep deepcopy() duplication of composite Python objects.", "deepcopy() is slow on large object graphs — prefer dataclasses.replace() or model_copy() on structured data."],
      {}],
    ["traceback",
      ["При перехвате исключений в фоновых задачах или логах нужно получить отформатированный стек вызовов.", "Извлечение и форматирование стектрейсов: format_exc(), print_exception(), extract_tb().", "Для наглядной отладки в терминале с подсветкой и локальными переменными удобнее rich.traceback."],
      ["When catching exceptions in background workers or loggers, you need a formatted call stack.", "Extracting and formatting tracebacks via format_exc(), print_exception() and extract_tb().", "For terminal debugging with syntax highlighting and local variables, rich.traceback is much easier to read."],
      {}],
    ["inspect",
      ["Декораторам, DI-контейнерам и генераторам документации нужно узнавать параметры функций и исходный код в рантайме.", "Анализ сигнатур (signature), проверка типов объектов (iscoroutinefunction, isclass) и инспекция стека.", "Вызовы inspect.stack() дорогие — не используйте их на горячем пути каждого запроса."],
      ["Decorators, DI containers and doc generators need function signatures and source info at runtime.", "Inspecting signatures (signature), object predicates (iscoroutinefunction, isclass) and call frames.", "inspect.stack() is expensive — avoid calling it on hot per-request paths."],
      {}],
    ["types",
      ["Нужен лёгкий объект с доступом через точку, неизменяемая обёртка над словарём или типы внутренних объектов рантайма.", "SimpleNamespace для быстрых структур, MappingProxyType для read-only словарей и типы вроде FunctionType/ModuleType.", "SimpleNamespace не проверяет схему полей — для структурированных моделей используйте dataclasses."],
      ["You need a lightweight dot-access object, a read-only dict wrapper or runtime internal types.", "SimpleNamespace for quick bags of attributes, MappingProxyType for read-only dicts and FunctionType/ModuleType.", "SimpleNamespace enforces no schema — use dataclasses for structured records."],
      {}],
    ["warnings",
      ["Нужно мягко предупредить пользователей библиотеки об устаревшем API без немедленного падения программы.", "Выпуск DeprecationWarning / UserWarning через warn() и фильтрация предупреждений в тестах (catch_warnings).", "По умолчанию Python скрывает DeprecationWarning в пользовательском коде — запускайте тесты с -W default или pytest."],
      ["You need to warn library users about deprecated APIs without breaking their code immediately.", "Emitting DeprecationWarning / UserWarning via warn() and filtering warnings in tests (catch_warnings).", "Python hides DeprecationWarning by default outside __main__ — run tests with -W default or pytest."],
      {}],
    ["threading",
      ["Нужно выполнять блокирующие операции параллельно в одном процессе с общей памятью.", "Потоки (Thread), примитивы синхронизации (Lock, RLock, Event, Semaphore) и локальные данные потока (local).", "Из-за GIL потоки CPython не ускоряют чистый CPU-код (кроме free-threaded сборок 3.13t+) — для I/O-пулов проще concurrent.futures."],
      ["You need concurrent execution of blocking I/O within a single process sharing memory.", "Threads (Thread), synchronization primitives (Lock, RLock, Event, Semaphore) and thread-local storage.", "Because of the GIL, CPython threads do not speed up pure Python CPU code (outside 3.13t+ free-threaded builds)."],
      {}],
    ["concurrent",
      ["Ручное управление потоками и процессами из threading/multiprocessing требует много кода для сбора результатов.", "Высокоуровневые пулы ThreadPoolExecutor и ProcessPoolExecutor с единым интерфейсом Future и as_completed().", "Не передавайте несериализуемые лямбды в ProcessPoolExecutor — для этого нужен cloudpickle или joblib."],
      ["Managing raw threads and processes manually requires boilerplate to collect results and errors.", "High-level ThreadPoolExecutor and ProcessPoolExecutor with unified Future objects and as_completed().", "ProcessPoolExecutor cannot pickle local lambdas — use cloudpickle or joblib when needed."],
      { since: "3.2" }],
    ["multiprocessing",
      ["CPU-тяжёлые вычисления на Python упираются в GIL одного процесса интерпретатора.", "Настоящий параллелизм процессов (Process, Pool), очереди (Queue) и разделяемая память (shared_memory).", "На Windows и macOS по умолчанию используется режим spawn (модуль импортируется заново) — обязательно защищайте точку входа `if __name__ == '__main__':`."],
      ["CPU-bound Python workloads hit the single-process GIL bottleneck.", "True multi-process parallelism (Process, Pool), IPC queues and shared_memory.", "Windows and macOS default to spawn (re-importing the main module) — always guard entry points with `if __name__ == '__main__':`."],
      {}],
    ["ssl",
      ["Сетевым сокетам и клиентам нужно шифрование TLS и проверка сертификатов сервера.", "Создание безопасного SSLContext (create_default_context) для обёртки TCP-сокетов и настройки TLS.", "Никогда не отключайте проверку сертификатов (CERT_NONE) в продакшене; на корпоративных машинах подключайте системные CA через truststore."],
      ["Network sockets and clients need TLS encryption and server certificate verification.", "Configuring SSLContext via create_default_context() to wrap TCP sockets and enforce TLS.", "Never disable certificate verification (CERT_NONE) in production; use truststore to load OS corporate CAs."],
      {}],
    ["hashlib",
      ["Нужны контрольные суммы файлов, дедупликация данных или криптографические дайджесты без зависимостей.", "Алгоритмы SHA-256, SHA-512, SHA-3, BLAKE2b/BLAKE2s и потоковое обновление через update().", "Не используйте быстрые хеши hashlib (MD5, SHA-1, чистый SHA-256) для хранения паролей — для паролей берите argon2-cffi."],
      ["You need file checksums, deduplication keys or cryptographic digests with zero dependencies.", "SHA-256, SHA-512, SHA-3, BLAKE2b/BLAKE2s and incremental hashing via update().", "Never use fast hashlib digests (MD5, SHA-1, plain SHA-256) for password storage — use argon2-cffi instead."],
      {}],
    ["random",
      ["Нужны случайные числа, перемешивание списков или выборки для симуляций, игр и тестов.", "Функции randint(), choice(), choices(), sample(), shuffle() и изолированные генераторы Random(seed).", "Генератор Mersenne Twister предсказуем — категорически нельзя использовать для паролей, токенов и CSRF-ключей (берите secrets)."],
      ["You need random numbers, shuffling or sampling for simulations, games and tests.", "Functions randint(), choice(), choices(), sample(), shuffle() and seeded Random(seed) instances.", "Mersenne Twister is predictable — never use it for passwords, tokens or security keys (use secrets)."],
      {}],
    ["math",
      ["Нужны стандартные математические функции, тригонометрия, логарифмы и комбинаторика над числами.", "Быстрые скалярные операции на C: sqrt, log, sin/cos, ceil/floor, isclose, comb, perm, gcd.", "Работает только со скалярными числами — для массивов и матриц нужен numpy, а для комплексных чисел — cmath."],
      ["You need standard trigonometry, logarithms, rounding and combinatorics on scalar numbers.", "Fast C-backed scalar functions: sqrt, log, sin/cos, ceil/floor, isclose, comb, perm, gcd.", "Works on scalar numbers only — use numpy for arrays/matrices and cmath for complex numbers."],
      {}],
    ["glob",
      ["Нужно найти файлы в каталоге по привычной маске вроде '*.py' или '**/*.json'.", "Поиск путей по шаблонам оболочки (glob, iglob) с поддержкой рекурсивного **.", "Для сложных правил с исключениями (!pattern) берите wcmatch, а для объектных путей обычно удобнее Path.glob()."],
      ["You need to find files matching shell-style wildcards like '*.py' or '**/*.json'.", "Wildcard path matching via glob() and iglob() with recursive ** support.", "For negations (!pattern) and extended syntax use wcmatch; for object paths Path.glob() is usually cleaner."],
      {}],

          ["configparser",
      ["Нужно читать или обновлять классические INI-файлы конфигурации без установки сторонних парсеров.", "Чтение секций, ключей, значений по умолчанию и интерполяция в .ini/.cfg файлах.", "Все значения по умолчанию читаются как строки (для чисел/булевых нужны getint/getboolean); для новых проектов обычно выбирают TOML (tomllib)."],
      ["You need to read or update classic INI configuration files without third-party parsers.", "Reading sections, keys, fallbacks and interpolation in .ini/.cfg files.", "Values default to strings (use getint/getboolean explicitly); for new projects TOML (tomllib) is generally preferred."],
      {}],
    ["csv",
      ["Нужно построчно прочитать или выгрузить табличный CSV/TSV-файл без тяжёлых зависимостей.", "Потоковая обработка больших файлов через reader/writer и DictReader/DictWriter с минимальной памятью.", "Не определяет типы столбцов сам (все ячейки — str); для аналитики и колоночных операций берите polars, pandas или duckdb."],
      ["You need row-by-row reading or exporting of CSV/TSV files with zero heavy dependencies.", "Streaming large files via reader/writer and DictReader/DictWriter with tiny memory footprint.", "Does not infer column types (all cells are str); use polars, pandas or duckdb for analytics."],
      {}],
    ["base64",
      ["Бинарные данные (ключи, картинки, токены) нужно передать через текстовый протокол, JSON или URL.", "Кодирование и декодирование Base64, URL-safe Base64 (urlsafe_b64encode), Base32 и Base16.", "Раздувает размер данных примерно на 33%; на многомегабайтных буферах заметно быстрее SIMD-пакет pybase64."],
      ["Binary payloads (keys, images, tokens) need to travel over text protocols, JSON or URLs.", "Encoding and decoding Base64, URL-safe Base64 (urlsafe_b64encode), Base32 and Base16.", "Expands payload size by ~33%; for multi-megabyte buffers, SIMD-accelerated pybase64 is much faster."],
      {}],
    ["string",
      ["В коде приходится вручную перечислять алфавиты символов или делать простую подстановку в шаблонах от пользователей.", "Готовые константы (ascii_letters, digits, punctuation) и безопасный класс Template ($var).", "Для генерации паролей и токенов берите символы из string, но выбирайте их только через secrets.choice(), а не random."],
      ["Code ends up listing character alphabets by hand or doing simple user-supplied template substitution.", "Built-in character constants (ascii_letters, digits, punctuation) and safe Template ($var) substitution.", "When generating passwords or tokens, pair string alphabets with secrets.choice(), never random."],
      {}],
    ["socket",
      ["Нужен прямой низкоуровневый доступ к TCP/UDP-сокетам, Unix-сокетам или сетевым таймаутам.", "Нестандартные бинарные протоколы, локальные IPC-сокеты (AF_UNIX) и диагностика соединений.", "Работа с сырыми сокетами сложна из-за частичных чтений/записей — для HTTP берите httpx, а для async-потоков anyio или asyncio."],
      ["You need direct low-level access to TCP/UDP sockets, Unix domain sockets or socket timeouts.", "Custom binary protocols, local Unix sockets (AF_UNIX) and low-level connection diagnostics.", "Raw sockets require handling partial reads/writes — use httpx for HTTP and anyio/asyncio for async streams."],
      {}],
    ["queue",
      ["Несколько рабочих потоков должны безопасно передавать задачи друг другу без ручных блокировок.", "Потокобезопасные очереди Queue (FIFO), LifoQueue, PriorityQueue и SimpleQueue с блокирующим get/put.", "Предназначен только для потоков в одном процессе — для asyncio используйте asyncio.Queue, а между процессами/серверами — redis или taskiq."],
      ["Multiple worker threads need to pass jobs safely without hand-rolled locking.", "Thread-safe FIFO Queue, LifoQueue, PriorityQueue and SimpleQueue with blocking get/put.", "For threads within a single process only — use asyncio.Queue for async code or redis/taskiq across processes."],
      {}],
    ["hmac",
      ["Нужно проверить подлинность вебхука или сообщения по общему секретному ключу (HMAC-SHA256).", "Вычисление HMAC-подписей и обязательное сравнение дайджестов за постоянное время через compare_digest().", "Никогда не сравнивайте подписи обычным оператором `==` — это открывает уязвимость атаки по времени (timing attack)."],
      ["You need to verify webhook authenticity or message integrity with a shared secret key (HMAC-SHA256).", "Computing HMAC digests and constant-time signature verification via compare_digest().", "Never compare MAC digests with `==` — always use hmac.compare_digest() to prevent timing attacks."],
      {}],
    ["decimal",
      ["Двоичная арифметика float даёт ошибки округления вроде `0.1 + 0.2 == 0.30000000000000004` в деньгах и счетах.", "Точная десятичная арифметика с настраиваемой точностью и правилами округления (ROUND_HALF_EVEN / ROUND_HALF_UP).", "Создавайте Decimal из строк (`Decimal('0.10')`), а не из float (`Decimal(0.1)`), иначе погрешность float попадёт внутрь."],
      ["Binary float rounding errors like `0.1 + 0.2 == 0.30000000000000004` break financial calculations.", "Exact decimal arithmetic with configurable precision and rounding modes (ROUND_HALF_EVEN / ROUND_HALF_UP).", "Construct Decimal from strings (`Decimal('0.10')`), never from floats (`Decimal(0.1)`), to avoid inheriting float inaccuracies."],
      {}],
    ["fractions",
      ["Деление целых чисел во float теряет точность в алгебраических и пропорциональных расчётах.", "Точные рациональные дроби Fraction(numerator, denominator) с автоматическим сокращением.", "Знаменатели могут разрастаться в длинных цепочках вычислений — при необходимости ограничивайте их через limit_denominator()."],
      ["Float division loses exactness in algebraic and ratio calculations.", "Exact rational numbers via Fraction(numerator, denominator) with automatic reduction.", "Denominators can grow huge across chained operations — bound them with limit_denominator() when needed."],
      {}],
    ["importlib",
      ["Нужно динамически загрузить модуль по строковому имени, прочитать ресурсы пакета или его метаданные.", "import_module(), importlib.resources (files/as_file для файлов внутри пакета) и importlib.metadata (версии и entry_points).", "Не используйте устаревший pkg_resources из setuptools — importlib.resources и importlib.metadata заменяют его в stdlib."],
      ["You need to dynamically import a module by name, read package data files or inspect package metadata.", "import_module(), importlib.resources (files/as_file) and importlib.metadata (version, entry_points).", "Prefer importlib.resources and importlib.metadata over legacy pkg_resources from setuptools."],
      { since: "3.1" }],
    ["platform",
      ["Коду или диагностике нужно узнать ОС, архитектуру процессора (x86_64/arm64) и версию Python.", "Функции system(), machine(), python_version() и platform() без зависимости от внешних утилит.", "Для точного названия дистрибутива Linux (Ubuntu, Alpine, Debian) используйте пакет distro."],
      ["Your code or diagnostics need the OS name, CPU architecture (x86_64/arm64) and Python version.", "Functions system(), machine(), python_version() and platform() with zero dependencies.", "For exact Linux distribution names (Ubuntu, Alpine, Debian), reach for the distro package."],
      {}],
    ["zipfile",
      ["Нужно создать, прочитать или распаковать .zip-архив без вызова внешних архиваторов.", "Работа с ZIP-архивами, чтение файлов потоком через ZipFile.open() и проверка содержимого.", "При распаковке недоверенных архивов проверяйте пути на Zip Slip (выход за пределы целевого каталога через `..`)."],
      ["You need to create, inspect or extract .zip archives without external CLI tools.", "Reading and writing ZIP archives, streaming members via ZipFile.open() and listing contents.", "Validate member paths against Zip Slip (`..` traversal) when extracting untrusted archives."],
      {}],
    ["gzip",
      ["Нужно сжать или прочитать одиночный .gz-файл, лог или сжатый HTTP-поток.", "Прозрачное чтение/запись .gz через gzip.open() и сжатие буферов через compress()/decompress().", "На многомегабайтных потоках однопоточный gzip медленнее SIMD-ускорителя isal и формата Zstandard (compression / zstandard)."],
      ["You need to compress or read a single .gz file, log or compressed stream.", "Transparent .gz file I/O via gzip.open() and in-memory compress()/decompress().", "On multi-megabyte streams, single-threaded gzip is slower than SIMD-accelerated isal or Zstandard (compression / zstandard)."],
      {}],
    ["tarfile",
      ["Нужно упаковать или распаковать Unix-архивы .tar, .tar.gz или .tar.xz с сохранением прав и структуры.", "Чтение и создание tar-архивов разных сжатий без зависимости от системной утилиты tar.", "При распаковке недоверенных архивов обязательно передавайте `filter='data'` (Python 3.12+), чтобы защититься от перезаписи произвольных файлов."],
      ["You need to pack or extract .tar, .tar.gz or .tar.xz archives while preserving structure and permissions.", "Creating and reading compressed tar archives without calling the external tar binary.", "Always pass `filter='data'` (Python 3.12+) when extracting untrusted archives to prevent path-traversal attacks."],
      {}],
    ["zlib",
      ["Нужен низкоуровневый доступ к алгоритму Deflate, потоковому сжатию без заголовков gzip или контрольным суммам CRC32/Adler32.", "Сжатие сетевых пакетов (compressobj/decompressobj) и быстрый расчёт zlib.crc32().", "Для обычных .gz-файлов удобнее gzip, а для максимальной скорости с тем же API подойдёт zlib-ng."],
      ["You need low-level Deflate compression, raw streams without gzip headers or CRC32/Adler32 checksums.", "Incremental stream compression (compressobj/decompressobj) and fast zlib.crc32() checksums.", "For regular .gz files use gzip; for higher throughput with a compatible API use zlib-ng."],
      {}],

          ["bz2",
      ["Нужно прочитать или создать сжатый файл .bz2 (часто встречается в старых дампах и архивах данных).", "Прозрачное потоковое чтение/запись .bz2 через bz2.open() и буферные compress()/decompress().", "Сжимает и распаковывает заметно медленнее современного Zstandard (compression / zstandard)."],
      ["You need to read or write .bz2 compressed files (common in legacy data dumps and archives).", "Transparent streaming .bz2 I/O via bz2.open() and in-memory compress()/decompress().", "Significantly slower at both compression and decompression than modern Zstandard (compression / zstandard)."],
      {}],
    ["lzma",
      ["Нужна высокая степень сжатия без потерь или работа с файлами .xz и .lzma.", "Чтение и запись .xz-архивов через lzma.open() с выбором уровня пресета сжатия.", "Очень требователен к CPU и памяти при сжатии — для быстрой потоковой работы берите compression / zstandard."],
      ["You need high lossless compression ratios or interoperability with .xz and .lzma files.", "Reading and writing .xz files via lzma.open() with configurable compression presets.", "Heavy on CPU and memory during compression — use compression / zstandard for fast streaming."],
      { since: "3.3" }],
    ["xml",
      ["Нужно разобрать или собрать простой доверенный XML-документ без установки внешних библиотек.", "Модуль xml.etree.ElementTree для базового обхода, поиска по тегам и генерации XML.", "Парсеры stdlib уязвимы к XXE и XML-бомбам на недоверенном входе (берите defusedxml), а для полного XPath/XSLT нужен lxml."],
      ["You need to parse or build simple, trusted XML documents with zero external dependencies.", "xml.etree.ElementTree for basic tree traversal, tag queries and XML serialization.", "Stdlib XML parsers are vulnerable to XXE and XML bombs on untrusted input (use defusedxml), and full XPath/XSLT requires lxml."],
      {}],
    ["html",
      ["Нужно экранировать пользовательский текст для вставки в HTML или потоково разобрать простую разметку.", "html.escape() / html.unescape() против XSS и потоковый парсер html.parser.HTMLParser.", "Для обхода неидеального реального HTML из интернета гораздо удобнее beautifulsoup4 или selectolax."],
      ["You need to escape user strings for HTML output or stream-parse simple markup.", "html.escape() / html.unescape() against XSS and the streaming html.parser.HTMLParser.", "For scraping messy real-world HTML pages, beautifulsoup4 or selectolax are far more convenient."],
      {}],
    ["contextvars",
      ["В асинхронном коде обычные глобальные переменные и threading.local() перемешиваются между параллельными задачами.", "Изолированное по задачам asyncio и потокам состояние (request_id, текущий пользователь, транзакция) через ContextVar.", "При создании фоновых потоков вручную не забывайте копировать контекст через copy_context().run()."],
      ["In async code, globals and threading.local() leak state across concurrent tasks.", "Task- and thread-isolated context state (request_id, current user, transaction) via ContextVar.", "When spawning worker threads manually, propagate state explicitly with copy_context().run()."],
      { since: "3.7" }],
    ["signal",
      ["Сервису или CLI нужно корректно завершаться по SIGINT (Ctrl+C) и SIGTERM в контейнерах.", "Регистрация обработчиков сигналов (signal.signal) и перехват SIGTERM/SIGINT для graceful shutdown.", "На Windows поддерживается лишь небольшой набор сигналов (нет SIGHUP, SIGUSR1), а в asyncio лучше использовать loop.add_signal_handler()."],
      ["A service or CLI needs graceful shutdown on SIGINT (Ctrl+C) and container SIGTERM signals.", "Registering signal handlers via signal.signal() for clean resource teardown.", "Windows supports only a tiny subset of signals (no SIGHUP/SIGUSR1); in asyncio prefer loop.add_signal_handler()."],
      {}],
    ["errno",
      ["При обработке OSError приходится сравнивать магические числовые коды ошибок ОС.", "Кроссплатформенные символьные имена кодов ошибок: errno.ENOENT, errno.EACCES, errno.EEXIST, errno.ENOSPC.", "В современном Python чаще достаточно ловить специализированные подклассы вроде FileNotFoundError или PermissionError."],
      ["Handling OSError raw errno numbers leads to unreadable platform-specific magic constants.", "Portable symbolic error codes: errno.ENOENT, errno.EACCES, errno.EEXIST, errno.ENOSPC.", "In modern Python, catching specific OSError subclasses like FileNotFoundError or PermissionError is usually cleaner."],
      {}],
    ["ipaddress",
      ["Нужно валидировать IPv4/IPv6-адреса, проверять принадлежность подсети CIDR или перебирать хосты.", "Объекты IPv4Address, IPv6Address, ip_network() и проверка вхождения через оператор `ip in net`.", "Работает с одиночными адресами и CIDR-сетями; для MAC-адресов и произвольных интервалов IP берите netaddr."],
      ["You need to validate IPv4/IPv6 addresses, check CIDR subnet membership or iterate hosts.", "IPv4Address, IPv6Address, ip_network() objects and membership checks via `ip in net`.", "Covers single addresses and CIDR networks; reach for netaddr if you need MAC addresses or arbitrary IP spans."],
      { since: "3.3" }],
    ["operator",
      ["В key-функциях sorted(), min(), max() и map() приходится писать однотипные медленные lambda.", "Быстрые C-функции itemgetter(), attrgetter(), methodcaller() и функциональные эквиваленты операторов (add, mul, xor).", "itemgetter('a', 'b') для нескольких ключей возвращает кортеж, а для одного — скалярное значение."],
      ["Key functions in sorted(), min(), max() and map() get cluttered with repetitive slow lambdas.", "Fast C-backed itemgetter(), attrgetter(), methodcaller() and operator functions (add, mul, xor).", "itemgetter('a', 'b') returns a tuple for multiple keys, whereas a single key returns a scalar value."],
      {}],
    ["weakref",
      ["Кэши, реестры подписчиков и графы объектов удерживают ссылки и мешают сборщику мусора освобождать память.", "Слабые ссылки ref(), словари WeakKeyDictionary / WeakValueDictionary и финализаторы weakref.finalize().", "Нельзя создать слабую ссылку на встроенные int, str, list или dict напрямую — только на пользовательские классы и объекты с __weakref__."],
      ["Caches, observer registries and object graphs hold strong references that prevent garbage collection.", "Weak references via ref(), WeakKeyDictionary / WeakValueDictionary and weakref.finalize().", "Built-in int, str, list and dict do not support weak references directly — only custom classes or objects with __weakref__."],
      {}],
    ["builtins",
      ["Нужно обратиться к встроенной функции или исключению, перекрытому локальным именем, или расширить область встроенных имён.", "Прямой доступ к builtins.open, builtins.len, базовым исключениям и интроспекция встроенного пространства имён.", "Не изменяйте атрибуты модуля builtins в библиотечном коде — это ломает весь процесс интерпретатора."],
      ["You need to access a built-in function shadowed by a local name or inspect built-in symbols.", "Direct access to builtins.open, builtins.len, core exceptions and the built-in namespace.", "Never monkey-patch builtins attributes in library code — it affects the entire interpreter process."],
      {}],
    ["__future__",
      ["Нужно включить поведение синтаксиса или типизации из будущих версий Python в текущем файле.", "Директива `from __future__ import annotations` для отложенных аннотаций без кавычек на старых версиях Python.", "Инструкция `from __future__ import ...` обязана стоять самой первой строкой кода в модуле (сразу после docstring)."],
      ["You need syntax or typing behavior from newer Python releases inside an older codebase.", "`from __future__ import annotations` for postponed annotation evaluation without string quotes.", "`from __future__ import ...` must appear at the very top of the file right after the module docstring."],
      {}],
    ["__main__",
      ["Нужно отличить прямой запуск скрипта от его импорта как модуля или описать точку входа пакета.", "Проверка `if __name__ == '__main__':` и файл `__main__.py` для запуска пакета через `python -m pkg`.", "Защита `if __name__ == '__main__':` критична при использовании multiprocessing на Windows и macOS."],
      ["You need to distinguish direct script execution from module import or define a `python -m` entry point.", "The `if __name__ == '__main__':` guard and `__main__.py` for runnable packages.", "The `__main__` guard is mandatory when using multiprocessing on Windows and macOS."],
      {}],
    ["venv",
      ["Установка пакетов в глобальный Python ломает системные утилиты и создаёт конфликты зависимостей между проектами.", "Создание изолированных виртуальных окружений командой `python -m venv .venv` без сторонних утилит.", "В повседневной разработке заметно уступает по скорости и удобству менеджеру uv (`uv venv` / `uv sync`)."],
      ["Installing packages into global Python breaks system tools and causes dependency conflicts across projects.", "Creating isolated virtual environments via `python -m venv .venv` with zero external tools.", "For daily workflows, uv (`uv venv` / `uv sync`) is orders of magnitude faster and manages lockfiles too."],
      { since: "3.3" }],
    ["ensurepip",
      ["В минимальных сборках Python или свежих окружениях может отсутствовать менеджер пакетов pip.", "Начальная установка встроенного в дистрибутив pip командой `python -m ensurepip --upgrade`.", "При использовании uv pip вообще не нужен — uv ставит пакеты напрямую без ensurepip."],
      ["Minimal Python installations or bare environments may lack the pip package installer.", "Bootstrapping the bundled pip installer via `python -m ensurepip --upgrade`.", "When using uv, ensurepip and pip are unnecessary — uv installs packages directly."],
      { since: "3.4" }],

          ["mimetypes",
      ["Веб-серверу или загрузчику нужно быстро определить Content-Type по имени файла без внешних библиотек.", "Сопоставление расширений файлов и MIME-типов через guess_type() и guess_extension().", "Смотрит только на суффикс имени файла и не проверяет содержимое — для проверки реальных байтов берите python-magic или filetype."],
      ["A web server or uploader needs to map filenames to Content-Type headers with zero dependencies.", "Guessing MIME types and file extensions via guess_type() and guess_extension().", "Inspects only the filename suffix, not file bytes — use python-magic or filetype for content sniffing."],
      {}],
    ["unicodedata",
      ["Строки с диакритикой, лигатурами или похожими символами не совпадают при обычном сравнении.", "Нормализация Unicode (normalize('NFC'/'NFKC', s)), проверка категорий символов (category) и поиск имён символов.", "Для полной транслитерации текста в URL-slug удобнее python-slugify, а для починки битых кодировок — ftfy."],
      ["Strings with diacritics, ligatures or compatibility characters fail plain equality checks.", "Unicode normalization (normalize('NFC'/'NFKC', s)), character categories and character name lookups.", "For full transliteration into URL slugs use python-slugify; for fixing broken encodings use ftfy."],
      {}],
    ["codecs",
      ["Нужно потоково перекодировать файлы или подключать нестандартные кодеки и обработчики ошибок кодирования.", "Потоковое чтение/запись в нужной кодировке (codecs.open), регистрация обработчиков ошибок (strict, ignore, replace).", "В современном Python для обычных текстовых файлов проще передавать `encoding='utf-8'` напрямую в встроенный open()."],
      ["You need streaming transcoding or custom codec error handlers.", "Stream-based encoding/decoding via codecs.open() and error handlers (strict, ignore, replace).", "In modern Python, passing `encoding='utf-8'` directly to built-in open() is cleaner for regular files."],
      {}],
    ["encodings",
      ["Интерпретатору Python нужна внутренняя таблица соответствия имён кодировок и их реализаций.", "Служебный пакет CPython, автоматически загружаемый при старте для поддержки UTF-8, ASCII, CP1251 и других кодировок.", "Напрямую в прикладном коде почти не импортируется — работайте через str.encode(), bytes.decode() и codecs."],
      ["The Python runtime needs an internal registry mapping encoding names to codec implementations.", "Internal CPython package loaded automatically at startup to support UTF-8, ASCII, CP1251 and other encodings.", "Rarely imported directly in application code — use str.encode(), bytes.decode() and codecs instead."],
      {}],
    ["pickle",
      ["Нужно быстро сохранить и восстановить произвольный граф Python-объектов в локальном кэше или между процессами.", "Встроенная бинарная сериализация Python-структур (dumps/loads) без описания схем.", "Никогда не десериализуйте pickle из недоверенных источников — формат позволяет выполнить произвольный код (RCE); для обмена данными берите json, msgspec или pydantic."],
      ["You need to quickly save and restore arbitrary Python object graphs in a local cache or IPC.", "Built-in binary serialization of Python structures (dumps/loads) with zero schema boilerplate.", "Never unpickle untrusted data — pickle allows arbitrary code execution (RCE); use json, msgspec or pydantic for external data."],
      {}],
    ["struct",
      ["Нужно упаковать или разобрать компактные бинарные заголовки, сетевые пакеты и форматы файлов по смещениям.", "Упаковка и распаковка примитивов C (pack, unpack, unpack_from) по форматным строкам с учётом endianness.", "На сложных вложенных протоколах форматные строки трудно читать — в таких случаях удобнее декларативный construct."],
      ["You need to pack or unpack compact binary headers, network packets and file structures.", "Packing and unpacking C primitives (pack, unpack, unpack_from) via format strings with explicit endianness.", "Format strings get hard to read on deeply nested protocols — reach for declarative construct when schemas grow complex."],
      {}],
    ["statistics",
      ["Нужно посчитать среднее, медиану, квантили или стандартное отклонение на небольшом списке чисел без NumPy.", "Базовая описательная статистика в прикладном коде: mean, fmean, median, quantiles, stdev, variance, correlation.", "На больших числовых массивах и матрицах уступает по скорости и возможностям связке numpy + scipy."],
      ["You need mean, median, quantiles or standard deviation on small lists without pulling in NumPy.", "Core descriptive statistics in application code: mean, fmean, median, quantiles, stdev, variance, correlation.", "On large numeric arrays and matrices, numpy + scipy are orders of magnitude faster and richer."],
      { since: "3.4" }],
    ["array",
      ["Обычный list хранит ссылки на объекты int/float и расходует много памяти на больших числовых буферах.", "Компактный одномерный массив однотипных C-примитивов ('i', 'f', 'd', 'B') с нулевыми зависимостями.", "Умеет только одномерные буферы без векторной математики — для матриц и вычислений берите numpy."],
      ["A standard list stores object pointers and wastes memory on large numeric buffers.", "Compact 1D buffer of homogeneous C primitives ('i', 'f', 'd', 'B') with zero external dependencies.", "Supports 1D storage only with no vectorized math — use numpy for multi-dimensional arrays and operations."],
      {}],
    ["getpass",
      ["При вводе пароля или API-ключа в терминале input() печатает символы на экран открытым текстом.", "Скрытый запрос секрета в консоли (getpass.getpass) без эха символов и получение имени пользователя (getuser).", "Только запрашивает ввод в текущей сессии и не сохраняет секрет — для хранения в связке ключей ОС используйте keyring."],
      ["Prompting for passwords or API keys with input() echoes characters in plain text on screen.", "Hidden terminal secret input via getpass.getpass() and current login lookup via getuser().", "Only reads input for the current session without persisting it — use keyring to store secrets in the OS vault."],
      {}],
    ["pdb",
      ["Принтов недостаточно, чтобы разобраться в состоянии переменных и пошагово пройти выполнение скрипта.", "Встроенный интерактивный консольный отладчик (вызывается через встроенную функцию breakpoint()).", "В терминале удобнее обёртка ipdb с подсветкой и автодополнением, а для отладки из IDE используйте debugpy."],
      ["Print debugging falls short when inspecting state and stepping through execution line by line.", "Built-in interactive console debugger triggered via the built-in breakpoint() function.", "In terminals ipdb adds syntax highlighting and tab completion, while debugpy powers IDE debugging."],
      {}],
    ["bdb",
      ["Нужно написать собственный кастомный отладчик, трассировщик или песочницу с точками останова.", "Базовый каркас отладчика CPython (класс Bdb), на котором построен стандартный pdb.", "В прикладной разработке напрямую почти не используется — для отладки запускайте pdb, ipdb или debugpy."],
      ["You need to build a custom debugger, execution tracer or breakpoint-driven tool.", "CPython's base debugger framework (the Bdb class) on which stdlib pdb is built.", "Rarely used directly in application code — use pdb, ipdb or debugpy for debugging."],
      {}],
    ["profiling",
      ["Инструменты профилирования в stdlib раньше были разбросаны по cProfile, profile и pstats.", "Единый пакет профилирования Python 3.15, объединяющий детерминированный tracing и сэмплирующий профайлер Tachyon.", "Появился только в Python 3.15; для профилирования продакшен-процессов без перезапуска по-прежнему удобен внешний py-spy."],
      ["Stdlib profiling tools used to be split across cProfile, profile and pstats.", "Unified Python 3.15 profiling package combining deterministic tracing and the Tachyon sampling profiler.", "Introduced in Python 3.15; for attaching to live production processes without restarts, py-spy remains handy."],
      { since: "3.15" }],
    ["timeit",
      ["Ручные замеры через time.time() в цикле дают шумные результаты из-за накладных расходов и сборки мусора.", "Быстрые микробенчмарки выражений и функций через timeit.timeit() и `python -m timeit`.", "Запускает код в текущем процессе; для строгих статистически воспроизводимых замеров в изолированных процессах берите pyperf."],
      ["Manual timing loops around time.time() are noisy due to loop overhead and garbage collection.", "Quick micro-benchmarks for snippets and functions via timeit.timeit() and `python -m timeit`.", "Runs in-process; for rigorous, statistically sound benchmarks across isolated processes use pyperf."],
      {}],
    ["tracemalloc",
      ["Приложение постепенно ест всё больше RAM, и непонятно, какие строки Python-кода удерживают объекты.", "Снимки выделенной памяти Python (take_snapshot) и сравнение прироста по файлам и номерам строк.", "Видит только аллокации самого Python и не отслеживает утечки внутри нативных C/C++-расширений (для этого нужен memray)."],
      ["An application's RAM usage keeps climbing and you need to pinpoint which Python lines allocate objects.", "Taking Python memory snapshots (take_snapshot) and diffing allocations by file and line number.", "Tracks Python-level allocations only and misses native C/C++ extension memory (use memray for native leaks)."],
      { since: "3.4" }],
    ["pstats",
      ["Сырые бинарные дампы профайлера нужно отсортировать по суммарному или собственному времени и отфильтровать по модулям.", "Загрузка, сортировка (sort_stats) и текстовый вывод статистики профилирования из файлов .prof.", "Для визуального разбора глубоких деревьев вызовов удобнее открыть дамп в snakeviz или tuna."],
      ["Raw profiler dumps need to be sorted by cumulative or self time and filtered by module.", "Loading, sorting (sort_stats) and printing text reports from saved .prof files.", "For visual exploration of deep call trees, open the dump in snakeviz or tuna."],
      {}],

          ["profile",
      ["Нужен профайлер на чистом Python без C-расширений, который легко расширить подклассированием.", "Учебная интроспекция и кастомные хуки профилирования, когда нельзя использовать C-модули.", "Вносит огромные накладные расходы и искажает время мелких функций — в продакшене и обычной работе берите profiling / cProfile или py-spy."],
      ["You need a pure-Python profiler with no C extensions that is easy to subclass.", "Educational inspection and custom profiling hooks where C extensions cannot be used.", "Adds heavy overhead that skews short function timings — use profiling / cProfile or py-spy in real workloads."],
      {}],
    ["pprint",
      ["Обычный print() выводит глубоко вложенные словари и списки в одну нечитаемую строку.", "Аккуратное форматирование вложенных структур с отступами и ограничением глубины (pprint, pformat).", "Не поддерживает цвета и подсветку синтаксиса — для наглядного вывода в терминале гораздо удобнее rich.pretty.pprint."],
      ["Plain print() dumps deeply nested dicts and lists onto a single unreadable line.", "Indented, width-aware formatting of nested data structures (pprint, pformat).", "Lacks colors and syntax highlighting — rich.pretty.pprint is far nicer for terminal inspection."],
      {}],
    ["textwrap",
      ["Многострочные тройные кавычки внутри функций тащат лишние отступы слева, а длинные абзацы вылезают за ширину экрана.", "Очистка отступов в многострочных строках (dedent), перенос строк по ширине (wrap, fill) и обрезка текста (shorten).", "Работает только с простым текстом без учёта ANSI-кодов цвета — для цветных строк и таблиц используйте rich."],
      ["Triple-quoted strings inside functions carry extra leading indentation, and long paragraphs overflow screen width.", "Stripping common indentation (dedent), line wrapping (wrap, fill) and truncation (shorten).", "Plain-text only without ANSI escape awareness — use rich for styled console text and tables."],
      {}],
    ["reprlib",
      ["Вывод repr() для огромного списка или рекурсивного словаря в логах может занять мегабайты текста.", "Безопасное усечение строкового представления больших и вложенных коллекций (reprlib.repr) и декоратор @recursive_repr.", "В пользовательских классах на Python 3.7+ стандартный @dataclass уже защищён от бесконечной рекурсии в __repr__."],
      ["Calling repr() on a huge list or self-referential dict in logs can dump megabytes of text.", "Bounded, truncated representations of large/nested containers (reprlib.repr) and @recursive_repr.", "On Python 3.7+, standard @dataclass already guards __repr__ against self-referential recursion."],
      {}],
    ["shlex",
      ["Разбор командной строки через str.split() ломается на кавычках и пробелах внутри путей.", "Токенизация строк в синтаксисе POSIX-оболочки (shlex.split) и безопасное экранирование аргументов (shlex.quote).", "Ориентирован на правила Unix-оболочек (sh/bash) и не повторяет правила экранирования cmd.exe на Windows."],
      ["Splitting shell command strings with str.split() breaks on quoted arguments and spaces in paths.", "POSIX shell-style tokenization (shlex.split) and safe argument quoting (shlex.quote).", "Follows Unix shell (sh/bash) quoting rules rather than Windows cmd.exe escaping."],
      {}],
    ["fnmatch",
      ["Нужно проверить, подходит ли имя файла под простую маску с `*` и `?`, без обхода каталогов.", "Сопоставление строк со стандартными шаблонами оболочки (fnmatch, fnmatchcase, filter) в памяти.", "Не поддерживает рекурсивный `**` и исключения `!pattern` — для расширенных масок используйте wcmatch."],
      ["You need to test whether a filename string matches a simple `*` / `?` wildcard without scanning disk.", "In-memory shell wildcard matching via fnmatch(), fnmatchcase() and filter().", "Does not support recursive `**` or `!pattern` negations — use wcmatch for extended globs."],
      {}],
    ["difflib",
      ["Нужно сравнить две версии текста, показать построчный unified diff или найти похожие слова без внешних пакетов.", "Генерация diff-патчей (unified_diff, ndiff), сравнение последовательностей (SequenceMatcher) и get_close_matches().", "SequenceMatcher работает за квадратичное время на длинных текстах — для быстрого нечёткого поиска по большим спискам берите rapidfuzz."],
      ["You need line-by-line text diffs or basic fuzzy string suggestions with zero third-party packages.", "Generating unified_diff / ndiff patches, SequenceMatcher comparisons and get_close_matches().", "SequenceMatcher scales quadratically on long inputs — use rapidfuzz for fast fuzzy search over large lists."],
      {}],
    ["heapq",
      ["При каждом добавлении элемента пересортировывать список ради поиска минимума слишком дорого.", "Очередь с приоритетами (min-куча поверх обычного list): heappush, heappop, nlargest, nsmallest за O(log n).", "Реализует только min-кучу (для max-кучи нужно инвертировать ключ), а для произвольного удаления/поиска по порядку удобнее sortedcontainers."],
      ["Re-sorting a list on every insertion just to pop the smallest item is too slow.", "In-place min-heap priority queues on top of list: heappush, heappop, nlargest, nsmallest in O(log n).", "Min-heap only (negate keys for max-heap); for arbitrary sorted lookup/deletion use sortedcontainers."],
      {}],
    ["bisect",
      ["Линейный поиск порога или точки вставки в отсортированном списке занимает O(n).", "Двоичный поиск (bisect_left, bisect_right) и вставка с сохранением порядка (insort) за O(log n).", "Сама вставка insort() в обычный list всё равно сдвигает хвост за O(n) — на больших коллекциях берите sortedcontainers.SortedList."],
      ["Linear scans for thresholds or insertion points in a sorted list take O(n) time.", "Binary search (bisect_left, bisect_right) and ordered insertion (insort) in O(log n) lookups.", "insort() on a Python list still shifts trailing elements in O(n) — use sortedcontainers.SortedList for large collections."],
      {}],
    ["ctypes",
      ["Нужно вызвать функцию из готовой системной библиотеки (.so, .dll, .dylib) или Win32 API без компиляции расширений.", "Прямая загрузка разделяемых библиотек (CDLL, WinDLL) и описание структур C (Structure) из чистого Python.", "Ошибки в типах аргументов или указателях приводят к немедленному segfault — для сложных C-заголовков безопаснее cffi."],
      ["You need to call functions in an existing shared library (.so, .dll, .dylib) or Win32 API without compiling C.", "Loading shared libraries (CDLL, WinDLL) and declaring C structs in pure Python.", "Wrong argument types or pointers cause immediate segfaults — cffi is safer for complex C headers."],
      {}],
    ["mmap",
      ["Построчное чтение многогигабайтных файлов через read() создаёт лишние копии буферов в памяти.", "Отображение файла в адресное пространство процесса как изменяемого буфера байтов (slice, find, regex).", "Размер файла должен быть больше нуля, а при изменении размера файла другим процессом возможны ошибки доступа."],
      ["Reading multi-gigabyte files via read() incurs extra buffer copies in user space.", "Memory-mapping files as byte buffers supporting slicing, find() and regex searches.", "Files must be non-empty, and external truncation while mapped can trigger bus errors."],
      {}],
    ["atexit",
      ["При нормальном завершении скрипта нужно закрыть соединения, сбросить буферы или удалить временные ресурсы.", "Регистрация функций очистки (atexit.register), выполняемых в обратном порядке при штатном выходе Python.", "Не срабатывает при жёстком убийстве процесса (SIGKILL), вызове os._exit() или фатальном падении C-расширения."],
      ["On normal script exit you need to flush buffers, close handles or clean up temporary state.", "Registering cleanup callbacks (atexit.register) executed in LIFO order on clean interpreter shutdown.", "Does not run on SIGKILL, os._exit() or fatal C-level crashes."],
      {}],
    ["gc",
      ["Подсчёт ссылок не освобождает объекты с циклическими ссылками, и нужно диагностировать утечки памяти.", "Управление сборщиком циклических ссылок (collect, disable/enable), просмотр поколений и поиск удерживающих ссылок (get_referrers).", "Отключение gc.disable() ускоряет короткие скрипты с массой аллокаций, но при наличии циклов приведёт к росту памяти."],
      ["Reference counting cannot reclaim reference cycles, and you need to diagnose retained objects.", "Controlling the cyclic garbage collector (collect, disable/enable) and inspecting object graphs (get_referrers).", "Calling gc.disable() can speed up short allocation-heavy runs, but leaks memory if reference cycles exist."],
      {}],
    ["faulthandler",
      ["При падении C-расширения (Segmentation fault) или зависании потоков обычный Python-трейсбек не выводится.", "Аварийный дамп стека всех потоков при SIGSEGV/SIGABRT (faulthandler.enable()) и по таймауту (dump_traceback_later).", "Включайте faulthandler.enable() при старте сервисов с нативными библиотеками (NumPy, PyTorch, C-драйверы БД)."],
      ["When a C extension segfaults or threads deadlock, Python prints no standard traceback.", "Dumping stack traces of all threads on SIGSEGV/SIGABRT (faulthandler.enable()) or watchdogs (dump_traceback_later).", "Enable faulthandler.enable() at startup in services using native libraries (NumPy, PyTorch, C DB drivers)."],
      { since: "3.3" }],
    ["ast",
      ["Разбирать код Python регулярными выражениями хрупко, а eval() на пользовательском выражении небезопасен.", "Разбор исходного кода в абстрактное синтаксическое дерево (ast.parse), безопасный разбор литералов (literal_eval) и обход (NodeVisitor).", "При обратном преобразовании ast.unparse() теряет комментарии — для lossless-рефакторинга берите libcst."],
      ["Parsing Python code with regexes is fragile, and eval() on untrusted expressions is unsafe.", "Parsing source into an AST (ast.parse), safe literal parsing (literal_eval) and tree visitors (NodeVisitor).", "ast.unparse() strips comments — use libcst when rewriting source code losslessly."],
      {}],

          ["tokenize",
      ["Модуль ast отбрасывает комментарии, пробелы и переводы строк, а для подсветки или линтера нужен поток лексем.", "Лексический разбор исходного кода Python в поток TokenInfo с точными координатами строк и столбцов.", "Для высокоуровневого рефакторинга с сохранением форматирования проще использовать libcst."],
      ["Stdlib ast discards comments, whitespace and newlines, whereas linters and formatters need lexical tokens.", "Lexical tokenization of Python source into TokenInfo streams with exact line/column coordinates.", "For high-level source rewriting that preserves formatting, libcst is usually easier to work with."],
      {}],
    ["annotationlib",
      ["Отложенное вычисление аннотаций типов (PEP 649 / PEP 749) требует безопасного способа читать аннотации в рантайме.", "Интроспекция аннотаций в форматах VALUE, FORWARDREF и STRING через get_annotations() в Python 3.14+.", "Появился в Python 3.14; для поддержки более старых версий используйте typing_extensions.get_annotations()."],
      ["Deferred evaluation of type annotations (PEP 649 / PEP 749) needs a safe runtime inspection API.", "Inspecting annotations in VALUE, FORWARDREF and STRING formats via get_annotations() in Python 3.14+.", "Introduced in Python 3.14; use typing_extensions.get_annotations() when supporting older Python versions."],
      { since: "3.14" }],
    ["dis",
      ["Непонятно, во какие именно инструкции CPython компилируется выражение и почему один вариант кода быстрее другого.", "Дизассемблирование байткода функций, генераторов и модулей через dis.dis() с привязкой к строкам исходника.", "Инструкции байткода (особенно с адаптивной специализацией) меняются между минорными версиями CPython."],
      ["You want to see which CPython bytecode instructions an expression compiles to and why one variant runs faster.", "Disassembling functions, generators and modules via dis.dis() mapped back to source lines.", "Bytecode opcodes (especially adaptive specialized instructions) change across minor CPython releases."],
      {}],
    ["keyword",
      ["В генераторах кода и валидаторах идентификаторов нужно проверить, не является ли строка зарезервированным словом Python.", "Проверка iskeyword(), issoftkeyword() (match, case, type, _) и списки kwlist / softkwlist.", "Обычный str.isidentifier() возвращает True даже для 'class' и 'for' — обязательно проверяйте в паре с keyword.iskeyword()."],
      ["Code generators and identifier validators must check whether a string is a reserved Python keyword.", "Checking iskeyword(), issoftkeyword() (match, case, type, _) and inspecting kwlist / softkwlist.", "str.isidentifier() returns True for 'class' and 'for' — always pair it with `not keyword.iskeyword()`."],
      {}],
    ["token",
      ["При работе с лексерами и библиотекой tokenize нужны числовые константы типов токенов.", "Именованные константы (NAME, NUMBER, STRING, OP, INDENT, DEDENT, NEWLINE) и словарь tok_name.", "В прикладном коде напрямую почти не используется — обычно импортируется вместе с tokenize."],
      ["Working with lexers and tokenize requires numeric token type constants.", "Named constants (NAME, NUMBER, STRING, OP, INDENT, DEDENT, NEWLINE) and the tok_name mapping.", "Rarely used directly in application code — typically imported alongside tokenize."],
      {}],
    ["symtable",
      ["Нужно узнать, какие имена внутри функции являются локальными, глобальными, свободными (замыкания) или неиспользуемыми.", "Анализ таблиц символов компилятора CPython (symtable.symtable) для статических анализаторов и IDE.", "Низкоуровневый API компилятора — для большинства задач анализа кода удобнее ast или ruff."],
      ["You need to inspect whether names inside a scope are local, global, free (closures) or referenced.", "Inspecting CPython compiler symbol tables (symtable.symtable) for static analyzers and tools.", "Low-level compiler API — ast or ruff are more convenient for most code analysis tasks."],
      {}],
    ["pyclbr",
      ["Нужно быстро получить список классов и функций верхнего уровня в Python-файле без его импорта и выполнения.", "Лёгкий просмотр дерева определений (readmodule, readmodule_ex) через tokenize без запуска кода модуля.", "Не строит полный AST и не видит динамически создаваемые атрибуты — для глубокого анализа используйте ast."],
      ["You need a quick outline of top-level classes and functions in a Python file without executing it.", "Lightweight class/function browser (readmodule, readmodule_ex) powered by tokenize without importing the module.", "Does not build a full AST or trace dynamic attributes — use ast for deeper inspection."],
      {}],
    ["email",
      ["Нужно собрать письмо с вложениями и HTML-альтернативой или разобрать сложную MIME-структуру.", "Современный API email.message.EmailMessage для создания писем и email.policy.default для парсинга.", "Используйте современный класс EmailMessage (Python 3.6+) вместо устаревшего legacy API MIMEText/MIMEMultipart."],
      ["You need to compose emails with attachments and HTML alternatives or parse complex MIME trees.", "The modern email.message.EmailMessage API for composing and email.policy.default for parsing.", "Prefer the modern EmailMessage class (Python 3.6+) over the legacy MIMEText/MIMEMultipart API."],
      {}],
    ["smtplib",
      ["Нужно отправить электронное письмо через SMTP-сервер из синхронного скрипта без сторонних зависимостей.", "Подключение к SMTP (SMTP / SMTP_SSL), аутентификация login(), starttls() и отправка через send_message().", "Блокирует поток на время сетевого обмена — для async-приложений используйте aiosmtplib."],
      ["You need to send email via an SMTP server from a synchronous script with zero external dependencies.", "Connecting via SMTP / SMTP_SSL, starttls(), login() and sending EmailMessage via send_message().", "Blocks the thread during network I/O — reach for aiosmtplib in async applications."],
      {}],
    ["imaplib",
      ["Нужно подключиться к почтовому ящику по IMAP из изолированного скрипта без установки внешних пакетов.", "Низкоуровневые IMAP4 / IMAP4_SSL сессии, выбор папок и поиск писем по протоколу IMAP.", "Возвращает сырые кортежи байтов и требует знания команд протокола — в прикладном коде гораздо удобнее imap-tools."],
      ["You need to read a mailbox over IMAP in a standalone script with no third-party packages.", "Low-level IMAP4 / IMAP4_SSL sessions, folder selection and protocol-level message search.", "Returns raw byte tuples and exposes low-level IMAP commands — imap-tools is much nicer in app code."],
      {}],
    ["poplib",
      ["Требуется забрать письма со старого почтового сервера, поддерживающего только протокол POP3.", "Синхронные клиенты POP3 и POP3_SSL для скачивания и удаления сообщений из почтового ящика.", "Протокол POP3 устарел и не поддерживает синхронизацию папок и флагов — везде, где возможно, используйте IMAP."],
      ["You need to fetch messages from a legacy mail server that only exposes POP3.", "Synchronous POP3 and POP3_SSL clients for downloading and deleting mailbox messages.", "POP3 is legacy and lacks folder/flag synchronization — prefer IMAP whenever supported."],
      {}],
    ["mailbox",
      ["Нужно прочитать, отфильтровать или конвертировать локальные архивы почты в форматах mbox, Maildir, MH или Babyl.", "Работа с локальными почтовыми хранилищами как со словарями писем (mbox, Maildir) без почтового сервера.", "При записи в общий mbox-файл обязательно используйте блокировки (lock/unlock), чтобы не повредить архив."],
      ["You need to read, filter or convert local mail archives in mbox, Maildir, MH or Babyl formats.", "Accessing on-disk mail stores as dictionary-like collections (mbox, Maildir) without a mail server.", "Always call lock()/unlock() when modifying shared mbox files to prevent archive corruption."],
      {}],
    ["quopri",
      ["В заголовках и теле старых писем встречаются строки в кодировке Quoted-Printable (вида `=D0=9F=D1=80=D0=B8...`).", "Кодирование и декодирование байтов в формат MIME Quoted-Printable (encodestring, decodestring).", "При разборе писем через email.message.EmailMessage декодирование выполняется автоматически."],
      ["Email headers and bodies often contain MIME Quoted-Printable sequences like `=D0=9F=D1=80=D0=B8...`.", "Encoding and decoding bytes in MIME Quoted-Printable format (encodestring, decodestring).", "When parsing messages via email.message.EmailMessage, decoding is handled automatically."],
      {}],
    ["gettext",
      ["Интерфейс CLI или локального приложения нужно перевести на несколько языков по стандартным каталогам .po/.mo.", "Классическая интернационализация GNU gettext: функции _(), ngettext() для множественных чисел и загрузка .mo-файлов.", "Для форматирования дат, валют и чисел по локалям используйте Babel, а для сложной грамматики — fluent.runtime."],
      ["A CLI or local application needs multi-language translation backed by standard .po/.mo catalogs.", "Classic GNU gettext i18n: _(), ngettext() for plurals and loading compiled .mo message catalogs.", "Pair with Babel for locale-aware dates/currencies/numbers, or fluent.runtime for complex grammar rules."],
      {}],
    ["locale",
      ["Нужно узнать системную локаль пользователя или отформатировать числа и даты по правилам текущей ОС.", "Чтение системных настроек локали (getlocale, getpreferredencoding) и локализованное форматирование.", "setlocale() меняет глобальное состояние всего процесса и не потокобезопасен — в веб-сервисах берите Babel."],
      ["You need the user's system locale or OS-native number and date formatting.", "Inspecting system locale settings (getlocale, getpreferredencoding) and locale-aware formatting.", "setlocale() mutates process-wide state and is not thread-safe — use Babel in multi-user web services."],
      {}],

          ["selectors",
      ["Низкоуровневый select неудобен и плохо масштабируется на большом числе открытых сетевых сокетов.", "Кроссплатформенная обёртка (DefaultSelector) над epoll (Linux), kqueue (macOS/BSD) и IOCP/select (Windows).", "В прикладном коде вместо ручного цикла опроса сокетов обычно берут высокоуровневые asyncio или anyio."],
      ["Raw select is clunky and scales poorly when watching large numbers of sockets.", "Cross-platform wrapper (DefaultSelector) over epoll (Linux), kqueue (macOS/BSD) and Windows polling.", "In application code, prefer high-level asyncio or anyio over writing a manual selector loop."],
      { since: "3.4" }],
    ["select",
      ["Нужен прямой доступ к системным вызовам select(), poll(), epoll() или kqueue() для неблокирующего ввода-вывода.", "Интеграция с низкоуровневыми файловыми дескрипторами ОС и кастомными циклами событий.", "На Windows select.select() работает только с сокетами и не принимает обычные файловые дескрипторы или каналы."],
      ["You need direct access to OS select(), poll(), epoll() or kqueue() syscalls for non-blocking I/O.", "Integrating low-level OS file descriptors and custom event loops.", "On Windows, select.select() works only on sockets and cannot poll regular files or pipes."],
      {}],
    ["binascii",
      ["Нужно быстро перевести сырые байты в шестнадцатеричную строку (hex), обратно или посчитать контрольную сумму CRC32.", "Функции hexlify(), unhexlify(), b2a_base64() и crc32() на C.", "Для обычного hex в современном Python удобнее методы байтов `data.hex()` и `bytes.fromhex(s)`."],
      ["You need fast conversion between raw bytes and hex strings or CRC32 checksums.", "C-backed hexlify(), unhexlify(), b2a_base64() and crc32() helpers.", "For plain hex conversions in modern Python, `data.hex()` and `bytes.fromhex(s)` are even more concise."],
      {}],
    ["sysconfig",
      ["Сборочным инструментам и диагностике нужно узнать пути установки пакетов (purelib/platlib), заголовков C и флаги компиляции Python.", "Чтение схемы путей (get_paths, get_path) и переменных конфигурации сборки (get_config_var).", "Заменяет устаревший и удалённый модуль distutils.sysconfig."],
      ["Build tools and diagnostics need site-packages paths (purelib/platlib), C include dirs and Python build flags.", "Querying install path schemes (get_paths, get_path) and build variables (get_config_var).", "Replaces the deprecated and removed distutils.sysconfig module."],
      { since: "3.2" }],
    ["site",
      ["Интерпретатору при старте нужно автоматически подключить каталоги site-packages и обработать .pth-файлы.", "Служебный модуль инициализации sys.path; полезен для просмотра пользовательского каталога пакетов (getusersitepackages).", "Флаг запуска `python -S` отключает импорт site для ускорения старта изолированных системных скриптов."],
      ["The interpreter needs to populate site-packages and process .pth files automatically at startup.", "Startup sys.path initialization module; useful for inspecting site-packages paths (getusersitepackages).", "Running `python -S` skips site initialization to speed up isolated system scripts."],
      {}],
    ["runpy",
      ["Нужно программно запустить модуль или пакет Python так же, как это делает флаг командной строки `python -m`.", "Функции run_module() и run_path() для реализации CLI-запускателей, профайлеров и тестовых раннеров.", "Выполняет код модуля в текущем процессе — учитывайте побочные эффекты на уровне модуля при повторном запуске."],
      ["You need to execute a Python module or script path programmatically just like `python -m`.", "Functions run_module() and run_path() for building CLI launchers, profilers and test runners.", "Executes module code inside the current process — mind top-level side effects on repeated runs."],
      {}],
    ["pkgutil",
      ["Плагинной системе нужно найти все подмодули внутри пакета или прочитать данные из пакета.", "Обход подмодулей и пакетов через iter_modules() и walk_packages().", "Для чтения файлов данных внутри установленных пакетов в современном коде используйте importlib.resources.files()."],
      ["A plugin system needs to discover all submodules inside a package namespace.", "Walking submodules and subpackages via iter_modules() and walk_packages().", "For reading package data files in modern Python, prefer importlib.resources.files() over pkgutil.get_data()."],
      {}],
    ["compileall",
      ["При сборке Docker-образа или системного пакета нужно заранее скомпилировать все .py-файлы в байткод .pyc.", "Массовая рекурсивная компиляция каталогов (`python -m compileall`) для ускорения первого запуска приложения.", "Не скрывает исходный код от декомпиляции — служит только для ускорения старта и проверки синтаксиса."],
      ["When building Docker images or system packages, you want to precompile all .py files into .pyc bytecode.", "Recursive directory bytecode compilation (`python -m compileall`) to speed up cold application startup.", "Does not protect source code from decompilation — meant strictly for startup speed and syntax checks."],
      {}],
    ["py_compile",
      ["Нужно скомпилировать один конкретный файл исходника в .pyc или проверить его синтаксис без запуска.", "Точечная компиляция файла (py_compile.compile) в скриптах сборки и установщиках.", "Для обработки целых папок удобнее compileall.compile_dir()."],
      ["You need to compile a single source file into .pyc bytecode or check its syntax without executing it.", "Single-file bytecode compilation (py_compile.compile) inside build scripts and installers.", "For whole directory trees, use compileall.compile_dir() instead."],
      {}],
    ["zipimport",
      ["Нужно импортировать Python-модули напрямую из .zip-архива без предварительной распаковки на диск.", "Встроенный загрузчик zipimporter, на котором работают исполняемые архивы zipapp, pex и shiv.", "Не умеет загружать скомпилированные C-расширения (.so/.pyd) напрямую из архива — для них нужна распаковка во временную папку."],
      ["You need to import Python modules directly from a .zip archive without extracting them to disk first.", "Built-in zipimporter loader powering executable zipapp, pex and shiv bundles.", "Cannot load native C extension modules (.so/.pyd) directly from inside a zip archive."],
      {}],
    ["stat",
      ["При разборе результата os.stat() приходится использовать восьмеричные маски прав доступа и битовые флаги вручную.", "Читаемые константы прав (S_IRUSR, S_IWUSR, S_IXUSR), проверки типа файла (S_ISDIR, S_ISREG) и filemode().", "Для повседневной проверки файлов и папок проще методы Path.is_file(), Path.is_dir() и Path.chmod()."],
      ["Inspecting os.stat() results manually requires raw octal permission masks and bitfields.", "Readable permission flags (S_IRUSR, S_IWUSR, S_IXUSR), type checks (S_ISDIR, S_ISREG) and filemode().", "For everyday filesystem checks, Path.is_file(), Path.is_dir() and Path.chmod() are simpler."],
      {}],
    ["filecmp",
      ["В тестах и утилитах резервного копирования нужно быстро сравнить два файла или два дерева каталогов.", "Побайтовое сравнение файлов (cmp) и рекурсивный отчёт о различиях папок (dircmp).", "Не вычисляет построчный текстовый diff — для просмотра изменений внутри текстовых файлов берите difflib."],
      ["Tests and backup scripts need a fast way to compare two files or two directory trees.", "Byte-level file comparison (cmp) and recursive directory diff reports (dircmp).", "Does not produce line-by-line text diffs — use difflib to inspect changes inside text files."],
      {}],
    ["fileinput",
      ["CLI-утилите нужно последовательно читать строки из нескольких файлов из sys.argv или из stdin как единый поток.", "Удобный итератор fileinput.input() в стиле Unix-утилит grep/sed с поддержкой inplace-перезаписи.", "В новых CLI-инструментах на typer или click явный обход путей через pathlib обычно читается прозрачнее."],
      ["A CLI filter needs to iterate lines across multiple files from sys.argv or stdin as a single stream.", "Unix grep/sed-style stream iteration via fileinput.input(), including optional in-place editing.", "In modern typer or click CLIs, explicit iteration over pathlib paths is usually easier to follow."],
      {}],
    ["linecache",
      ["Инструментам диагностики и форматирования стектрейсов нужно мгновенно получать конкретную строку исходника по номеру.", "Кэшированное чтение строк Python-файлов (linecache.getline) без повторного открытия файла с диска.", "Держит прочитанные файлы в памяти до вызова clearcache() — не используйте для чтения огромных логов или данных."],
      ["Diagnostic tools and traceback formatters need fast random access to source lines by line number.", "Cached line lookup for Python source files (linecache.getline) without reopening files repeatedly.", "Keeps file contents cached in memory until clearcache() — do not use it on huge logs or data files."],
      {}],
    ["ftplib",
      ["Нужно скачать или загрузить файлы со старого FTP/FTPS-сервера без установки сторонних библиотек.", "Синхронные клиенты FTP и FTP_TLS (рекомендуется для шифрования) для работы с классическим FTP.", "Не поддерживает SFTP (протокол поверх SSH) — для SFTP используйте paramiko или asyncssh."],
      ["You need to upload or download files from a legacy FTP/FTPS server with zero external dependencies.", "Synchronous FTP and FTP_TLS (preferred for encryption) clients for classic FTP servers.", "Does not support SFTP (SSH File Transfer Protocol) — use paramiko or asyncssh for SFTP."],
      {}],

          ["socketserver",
      ["Писать цикл accept() и создание потоков или процессов для каждого TCP/UDP-клиента вручную громоздко.", "Готовый каркас синхронных сетевых серверов (TCPServer, UDPServer, ThreadingMixIn, ForkingMixIn).", "Не поддерживает async/await — для высоконагруженных сетевых серверов берите asyncio, anyio или uvicorn/granian."],
      ["Writing accept() loops and spawning threads or processes per TCP/UDP client by hand is boilerplate-heavy.", "Synchronous network server framework (TCPServer, UDPServer, ThreadingMixIn, ForkingMixIn).", "Not async-aware — use asyncio, anyio or uvicorn/granian for high-concurrency network servers."],
      {}],
    ["wsgiref",
      ["Для локальных тестов или проверки WSGI-совместимости фреймворка нужен эталонный HTTP-сервер без зависимостей.", "Эталонная реализация PEP 3333 (wsgiref.simple_server.make_server) и валидатор wsgiref.validate.", "Однопоточный и не рассчитан на нагрузку или недоверенный трафик — в продакшене используйте gunicorn или granian."],
      ["Local testing and WSGI compliance checks need a zero-dependency reference HTTP server.", "Reference PEP 3333 implementation (wsgiref.simple_server.make_server) and wsgiref.validate.", "Single-threaded and not hardened for untrusted traffic — use gunicorn or granian in production."],
      {}],
    ["sched",
      ["Нужно выполнить несколько отложенных задач в заданное время внутри простого однопоточного скрипта.", "Лёгкий планировщик событий (sched.scheduler) с поддержкой монотонных таймеров time.monotonic.", "Не умеет cron-расписания, фоновый запуск и сохранение задач при перезапуске — для этого нужен APScheduler."],
      ["You need to run a handful of delayed tasks at scheduled times inside a simple single-threaded script.", "Lightweight event scheduler (sched.scheduler) supporting monotonic timers like time.monotonic.", "Lacks cron expressions, background workers and persistent job stores — use APScheduler for those."],
      {}],
    ["shelve",
      ["Нужно сохранить словарь Python-объектов на диск между запусками скрипта без поднятия полноценной СУБД.", "Постоянное key-value хранилище со словарным интерфейсом поверх dbm и pickle.", "Использует pickle для значений (небезопасно для недоверенных файлов) и не поддерживает параллельную запись из нескольких процессов — для конкурентного кэша берите diskcache или sqlite3."],
      ["You need to persist a dictionary of Python objects to disk across runs without a full database server.", "Persistent dict-like key-value storage built on top of dbm and pickle.", "Uses pickle for values (unsafe for untrusted files) and lacks multi-process write safety — use diskcache or sqlite3 for concurrent access."],
      {}],
    ["dbm",
      ["Нужно простое локальное хранилище пар «байты → байты» (или «строка → строка») без SQL-схемы.", "Единый словарный интерфейс поверх встроенных движков dbm.sqlite3 (3.13+), dbm.gnu и dbm.ndbm.", "Хранит только ключи и значения в виде байтов/строк и не поддерживает вторичные индексы или сложные запросы."],
      ["You need a simple local bytes-to-bytes key-value store with zero SQL schema boilerplate.", "Unified dict-like interface over dbm.sqlite3 (3.13+), dbm.gnu and dbm.ndbm backends.", "Stores only flat byte/string keys and values with no secondary indexes or complex queries."],
      {}],
    ["doctest",
      ["Примеры кода в docstring со временем устаревают и перестают соответствовать реальному поведению функций.", "Автоматический запуск интерактивных `>>>` примеров из строк документации как тестов.", "Не подходит для сложных сценариев с фикстурами и параметризацией — в проектах удобнее запускать doctest через `pytest --doctest-modules`."],
      ["Code examples inside docstrings drift out of sync with actual function behavior over time.", "Running interactive `>>>` sessions embedded in docstrings as automated tests.", "Awkward for complex fixtures and parametrization — run doctests via `pytest --doctest-modules` in real projects."],
      {}],
    ["cmd",
      ["Для внутренней утилиты или отладочной консоли нужен построчный интерактивный интерпретатор команд.", "Базовый класс cmd.Cmd с циклом ввода (cmdloop), диспетчеризацией методов do_* и справкой help_*.", "Ограничен простым построчным вводом — для автодополнения, меню и подсветки берите prompt_toolkit."],
      ["An internal tool or debug console needs a line-oriented interactive command interpreter.", "Base cmd.Cmd class providing a command loop (cmdloop), do_* dispatch and help_* docs.", "Limited to basic line-by-line input — use prompt_toolkit for completion menus and syntax styling."],
      {}],
    ["code",
      ["В приложение нужно встроить интерактивную консоль Python для отладки или сценариев пользователя.", "Классы InteractiveInterpreter и InteractiveConsole (code.interact()) с доступом к локальному пространству имён.", "Не добавляет магии, историю и богатую интроспекцию — для продвинутого REPL используйте ipython или ptpython."],
      ["An application needs an embedded interactive Python shell for live debugging or scripting.", "InteractiveInterpreter and InteractiveConsole (code.interact()) bound to a local namespace.", "Lacks magics, rich history and introspection — use ipython or ptpython for an enhanced REPL."],
      {}],
    ["rlcompleter",
      ["В интерактивной консоли Python по нажатию Tab не хватает автодополнения имён переменных, модулей и атрибутов.", "Модуль автодополнения идентификаторов и атрибутов для readline (автоматически активируется в стандартном REPL).", "Работает только в связке с readline; для контекстного автодополнения с подсказками сигнатур лучше prompt_toolkit."],
      ["An interactive Python shell needs Tab completion for variable names, modules and attributes.", "Identifier and attribute completer for readline (enabled automatically in Python's standard REPL).", "Requires readline support; for rich dropdown completion and signature hints use prompt_toolkit."],
      {}],
    ["codeop",
      ["При написании своего REPL нужно понять, завершена ли многострочная конструкция (if/for/def) или нужно ждать следующую строку.", "Функция compile_command(), отличающая законченный блок кода от неполного ввода и настоящей синтаксической ошибки.", "Низкоуровневый строительный блок — в прикладных оболочках уже используется внутри модуля code."],
      ["When building a custom REPL, you need to tell whether a multi-line block (if/for/def) is complete or awaits more input.", "compile_command() distinguishes complete statements from incomplete blocks and real syntax errors.", "Low-level building block — already handled for you by the higher-level code module."],
      {}],
    ["curses",
      ["Нужно управлять позицией курсора, цветами и клавиатурой в терминале на Unix без сторонних пакетов.", "Обёртка над системной библиотекой ncurses для псевдографических консольных интерфейсов на Linux и macOS.", "Не входит в стандартную поставку Python на Windows (нужен пакет windows-curses), а для современных TUI гораздо удобнее textual."],
      ["You need cursor positioning, colors and raw key handling in a Unix terminal with zero external packages.", "Bindings to the system ncurses library for terminal UIs on Linux and macOS.", "Not included in standard Windows Python builds (requires windows-curses), and textual is far nicer for modern TUIs."],
      {}],
    ["readline",
      ["В консольном вводе через input() не работают стрелки истории команд, поиск Ctrl+R и автодополнение.", "Интеграция с GNU Readline или libedit для истории команд, привязок клавиш и автодополнения в Unix-терминалах.", "Недоступен на Windows из коробки; для кроссплатформенного интерактивного ввода берите prompt_toolkit."],
      ["Line input via input() lacks command history arrows, Ctrl+R reverse search and tab completion.", "GNU Readline / libedit integration for history, keybindings and completion in Unix terminals.", "Not built into Windows Python; reach for prompt_toolkit for cross-platform interactive input."],
      {}],
    ["termios",
      ["Для работы с последовательными портами или низкоуровневым режимом терминала нужно менять флаги tty POSIX.", "Прямое управление атрибутами терминала Unix (tcgetattr, tcsetattr, скорость бод, эхо и канонический режим).", "Работает только на POSIX-системах (Linux/macOS); для высокоуровневых сценариев удобнее tty или pexpect."],
      ["Serial port I/O or low-level terminal control requires modifying POSIX tty flags directly.", "Direct Unix terminal attribute control (tcgetattr, tcsetattr, baud rates, echo and canonical mode).", "POSIX-only (Linux/macOS); prefer tty or pexpect for higher-level terminal control."],
      {}],
    ["pty",
      ["Запущенная через subprocess программа определяет отсутствие терминала (isatty() == False) и меняет буферизацию или отключает вывод.", "Создание псевдотерминалов (pty.openpty, pty.fork) на Unix для обмана программ, требующих настоящий tty.", "Работает только на Unix-подобных ОС; для автоматизации интерактивных консольных утилит проще использовать pexpect."],
      ["A child process detects a pipe (isatty() == False) and changes buffering or disables interactive prompts.", "Allocating pseudo-terminals (pty.openpty, pty.fork) on Unix for programs requiring a real tty.", "Unix-only; for automating interactive CLI tools, pexpect provides a much friendlier API."],
      {}],
    ["tty",
      ["При чтении одиночных нажатий клавиш в терминале нужно переключить tty из построчного режима в посимвольный (raw/cbreak).", "Вспомогательные функции setraw() и setcbreak() поверх termios для посимвольного чтения с терминала.", "Работает только на POSIX и требует обязательно восстановить исходные настройки termios при выходе (обычно через try...finally)."],
      ["Reading single keypresses in a terminal requires switching the tty from line-buffered mode to raw or cbreak mode.", "Helper functions setraw() and setcbreak() over termios for character-by-character terminal input.", "POSIX-only, and you must restore the original termios flags on exit (typically via try...finally)."],
      {}],

          ["fcntl",
      ["На Linux и macOS нужно поставить рекомендательную блокировку на файл или вызвать системный ioctl/fcntl.", "Системные вызовы fcntl(), flock() и ioctl() на POSIX-системах для координации доступа к файлам и устройствам.", "Работает только на POSIX (на Windows отсутствует) — для переносимых файловых блокировок используйте filelock."],
      ["On Linux and macOS you need advisory file locking or raw ioctl/fcntl system calls.", "POSIX fcntl(), flock() and ioctl() calls for coordinating file and device access.", "POSIX-only (unavailable on Windows) — use filelock for cross-platform file locks."],
      {}],
    ["winreg",
      ["Утилите администрирования или установщику на Windows нужно читать или менять параметры системного реестра.", "Прямой доступ к веткам реестра Windows (HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE), ключам и значениям без сторонних библиотек.", "Доступен исключительно на Windows; при записи в HKLM требуются права администратора."],
      ["A Windows admin utility or installer needs to read or update Windows Registry keys.", "Direct access to Windows Registry hives (HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE), keys and values with zero dependencies.", "Windows-only; writing to HKLM requires administrator privileges."],
      {}],
    ["resource",
      ["На Unix-сервере нужно проверить пиковое потребление памяти (RSS) процесса или задать лимиты открытых файлов и CPU.", "Чтение статистики ресурсов (getrusage) и управление лимитами процесса (getrlimit, setrlimit, RLIMIT_NOFILE).", "Доступен только на Unix-подобных системах — для кроссплатформенного мониторинга памяти и CPU берите psutil."],
      ["On a Unix server you need peak process memory (RSS) or to configure open-file and CPU limits.", "Reading resource usage (getrusage) and adjusting process limits (getrlimit, setrlimit, RLIMIT_NOFILE).", "Unix-only — reach for psutil for cross-platform memory and CPU monitoring."],
      {}],
    ["msvcrt",
      ["На Windows нужен низкоуровневый доступ к консольному вводу без ожидания Enter, блокировкам файлов или режиму потоков CRT.", "Функции среды выполнения Microsoft Visual C++: kbhit(), getch(), locking() и setmode() на Windows.", "Доступен только на Windows; для кроссплатформенных блокировок файлов лучше filelock, а для TUI — prompt_toolkit."],
      ["On Windows you need non-blocking console key reads, file locking or CRT stream mode control.", "Microsoft Visual C++ runtime helpers: kbhit(), getch(), locking() and setmode() on Windows.", "Windows-only; prefer filelock for portable file locks and prompt_toolkit for terminal UIs."],
      {}],
    ["posix",
      ["Интерпретатору Python нужен прямой доступ к низкоуровневым системным вызовам ядра на Linux, macOS и BSD.", "Внутренний платформенный бэкенд POSIX, который автоматически реэкспортируется через переносимый модуль os.", "Не импортируйте posix напрямую в прикладном коде — используйте стандартный модуль os."],
      ["The Python runtime needs direct bindings to low-level kernel syscalls on Linux, macOS and BSD.", "Internal POSIX platform backend automatically re-exported through the portable os module.", "Never import posix directly in application code — always import os instead."],
      {}],
    ["nt",
      ["Интерпретатору Python на Windows нужен низкоуровневый слой вызова Win32 API для работы с файлами и процессами.", "Внутренний платформенный бэкенд Windows, автоматически подключаемый через стандартный модуль os.", "Не импортируйте nt напрямую в прикладном коде — работайте через переносимый модуль os."],
      ["The Python runtime on Windows needs low-level Win32 syscall bindings for files and processes.", "Internal Windows platform backend automatically exposed through the standard os module.", "Never import nt directly in application code — use the portable os module instead."],
      {}],
    ["pwd",
      ["На Unix-системе нужно получить UID, домашний каталог или командную оболочку пользователя по имени из /etc/passwd.", "Чтение записей базы пользователей Unix через getpwnam(), getpwuid() и getpwall().", "Доступен только на POSIX-системах; для получения пути домашнего каталога кроссплатформенно используйте Path.home()."],
      ["On Unix you need to look up a user's UID, home directory or login shell from /etc/passwd.", "Querying the Unix user database via getpwnam(), getpwuid() and getpwall().", "POSIX-only; for cross-platform home directory lookups use Path.home() instead."],
      {}],
    ["grp",
      ["Системному скрипту на Linux/macOS нужно проверить GID группы или список её участников из /etc/group.", "Поиск записей групп Unix через getgrnam(), getgrgid() и getgrall().", "Доступен только на POSIX-системах (на Windows отсутствует)."],
      ["A system script on Linux/macOS needs to inspect group GIDs or member lists from /etc/group.", "Querying the Unix group database via getgrnam(), getgrgid() and getgrall().", "POSIX-only (unavailable on Windows)."],
      {}],
    ["syslog",
      ["Демону или системной службе на Linux/Unix нужно отправлять события напрямую в системный журнал syslogd/journald.", "Прямая запись сообщений с уровнями приоритета (LOG_INFO, LOG_ERR) в локальный Unix syslog через openlog() и syslog().", "Работает только на Unix-системах и принимает только плоские строки — для структурных JSON-логов удобнее structlog."],
      ["A Unix daemon or system service needs to emit messages directly to the local syslogd/journald daemon.", "Direct local syslog logging with priority levels (LOG_INFO, LOG_ERR) via openlog() and syslog().", "Unix-only and plain-text only — reach for structlog when you need structured JSON logs."],
      {}],
    ["xmlrpc",
      ["Нужно интегрироваться с устаревшим сервисом по протоколу XML-RPC без установки сторонних пакетов.", "Встроенные клиент (xmlrpc.client.ServerProxy) и простой сервер (xmlrpc.server) для вызовов XML-RPC.", "XML-RPC многословен, не поддерживает стриминг и уступает современным REST/JSON (httpx) и gRPC (grpcio); не открывайте xmlrpc.server в публичную сеть без защиты от XML-бомб."],
      ["You need to integrate with a legacy service speaking XML-RPC with zero third-party packages.", "Built-in XML-RPC client (xmlrpc.client.ServerProxy) and basic server (xmlrpc.server).", "XML-RPC is verbose and lacks streaming compared to REST/JSON (httpx) or gRPC (grpcio); never expose xmlrpc.server publicly without XML-bomb protections."],
      {}],
    ["webbrowser",
      ["CLI-утилите (например, при OAuth-авторизации или просмотре локального отчёта) нужно открыть ссылку в браузере пользователя.", "Кроссплатформенный запуск браузера по умолчанию через webbrowser.open() и open_new_tab().", "На headless-серверах без графической среды вызов может открыть консольный браузер (lynx/w3m) или вернуть False."],
      ["A CLI tool (such as OAuth login flows or local HTML reports) needs to open a URL in the user's browser.", "Cross-platform default browser launch via webbrowser.open() and open_new_tab().", "On headless servers without a GUI session it may launch a text browser or return False."],
      {}],
    ["zipapp",
      ["Нужно упаковать небольшой многофайловый Python-скрипт на чистом stdlib в один исполняемый файл .pyz.", "Создание исполняемых zip-приложений с shebang через `python -m zipapp` и zipapp.create_archive().", "Не включает сторонние зависимости с PyPI и C-расширения — для сборки с зависимостями берите shiv или pex."],
      ["You need to package a multi-file pure-stdlib Python script into a single executable .pyz file.", "Building executable zip apps with a shebang via `python -m zipapp` and zipapp.create_archive().", "Does not bundle third-party PyPI wheels or C extensions — use shiv or pex when dependencies are required."],
      { since: "3.5" }],
    ["modulefinder",
      ["При сборке автономного дистрибутива нужно узнать полный список модулей, от которых зависит точка входа скрипта.", "Статический анализ импортов скрипта (ModuleFinder.run_script) и выявление отсутствующих модулей.", "Не видит динамические импорты через importlib.import_module() — для анализа архитектурных графов удобнее grimp."],
      ["When packaging standalone distributions, you need the full set of modules imported by an entry script.", "Static import discovery (ModuleFinder.run_script) and reporting missing module dependencies.", "Does not trace dynamic importlib.import_module() calls — use grimp for architectural dependency graphs."],
      {}],
    ["cmath",
      ["Обычный модуль math выбрасывает ValueError на квадратном корне из отрицательного числа и не работает с complex.", "Математические функции для комплексных чисел: phase, polar, rect, exp, log, sqrt, sin, cos.", "Работает со скалярными complex — для векторизованных массивов комплексных чисел используйте numpy."],
      ["Stdlib math raises ValueError on negative square roots and does not accept complex numbers.", "Complex-number math helpers: phase, polar, rect, exp, log, sqrt, sin and cos.", "Operates on scalar complex values only — use numpy for vectorized complex arrays."],
      {}],
    ["numbers",
      ["В библиотечном коде нужно проверить, является ли аргумент числом вообще (int, float, Decimal, Fraction, numpy.number).", "Абстрактная иерархия числовых базовых классов: Number, Complex, Real, Rational и Integral для isinstance().", "Содержит только ABC без реализации арифметики; проверяет номинальную/виртуальную регистрацию, а не наличие методов."],
      ["Library code needs to check whether an argument is a numeric type (int, float, Decimal, Fraction, numpy.number).", "Abstract numeric tower base classes: Number, Complex, Real, Rational and Integral for isinstance() checks.", "Contains ABCs only with no arithmetic implementation; checks ABC registration rather than duck-typed methods."],
      {}],

          ["colorsys",
      ["Нужно перевести цвет из RGB в HSV/HLS или обратно без установки графических пакетов.", "Базовая конвертация координат цвета (rgb_to_hsv, hsv_to_rgb, rgb_to_hls, hls_to_rgb) на числах в диапазоне 0.0–1.0.", "Не поддерживает перцептивные пространства OKLCH/Lab и цветовые профили — для современной работы с цветом берите coloraide."],
      ["You need to convert colors between RGB and HSV/HLS with zero external packages.", "Basic color coordinate conversion (rgb_to_hsv, hsv_to_rgb, rgb_to_hls, hls_to_rgb) on 0.0–1.0 floats.", "Lacks perceptual color spaces like OKLCH/Lab — reach for coloraide for modern color manipulation."],
      {}],
    ["marshal",
      ["Интерпретатору CPython нужно быстро читать и записывать скомпилированные объекты кода (code objects) в файлы .pyc.", "Служебная низкоуровневая сериализация внутренних примитивов Python (dumps/loads) для кеша байткода.", "Формат не гарантирует совместимость даже между минорными версиями Python и небезопасен на недоверенных данных — для обмена данными берите json или msgspec."],
      ["CPython needs fast internal serialization of compiled code objects into .pyc files.", "Low-level internal serialization of primitive Python objects (dumps/loads) for bytecode caching.", "Format compatibility is not guaranteed across Python versions and is unsafe on untrusted input — use json or msgspec."],
      {}],
    ["netrc",
      ["CLI-утилите или HTTP-клиенту нужно подхватить сохранённые логины и пароли для хостов из стандартного файла ~/.netrc.", "Чтение и разбор учётных записей (login, account, password) из файла .netrc через netrc.netrc().", "Файл хранит пароли открытым текстом и требует прав доступа 0600 на Unix — для безопасного хранения секретов в ОС используйте keyring."],
      ["A CLI tool or HTTP client needs to read host credentials from the standard ~/.netrc file.", "Parsing host authenticators (login, account, password) from .netrc via netrc.netrc().", "Stores passwords in plain text (requiring 0600 permissions on Unix) — use keyring for OS-encrypted secret storage."],
      {}],
    ["tkinter",
      ["Нужно быстро собрать простое окно с кнопками, полями ввода или диалогом выбора файла без установки зависимостей.", "Встроенная обёртка над Tcl/Tk (tkinter и стилизованные виджеты tkinter.ttk) из стандартной поставки Python.", "В минимальных Linux-сборках требует системного пакета python3-tk, а для сложных современных десктоп-интерфейсов лучше PySide6 или flet."],
      ["You need a quick desktop window, form or file picker dialog with zero third-party installs.", "Built-in Tcl/Tk GUI bindings (tkinter and themed tkinter.ttk widgets) shipped with Python.", "Requires the system python3-tk package on minimal Linux builds; for rich modern desktop apps use PySide6 or flet."],
      {}],
    ["wave",
      ["Нужно прочитать заголовок, частоту дискретизации или сырые PCM-сэмплы из простого .wav-файла без внешних библиотек.", "Чтение и запись несжатых аудиофайлов WAV (wave.open) в изолированных скриптах.", "Понимает только несжатый PCM WAV и не работает со сжатым WAV, FLAC, OGG или массивами NumPy — для этого берите soundfile."],
      ["You need to inspect sample rates or read/write raw PCM frames in a .wav file with zero dependencies.", "Reading and writing uncompressed PCM WAV audio files (wave.open) in standalone scripts.", "Supports uncompressed PCM WAV only and lacks FLAC, OGG or NumPy array support — use soundfile for real audio pipelines."],
      {}],
    ["winsound",
      ["Скрипту на Windows нужно подать системный звуковой сигнал или проиграть короткий WAV-файл без установки библиотек.", "Воспроизведение системных звуков Windows (MessageBeep) и аудиофайлов (PlaySound) из стандартной библиотеки.", "Доступен исключительно на Windows — для кроссплатформенного вывода звука используйте sounddevice."],
      ["A Windows script needs to trigger a system alert beep or play a short WAV file with zero dependencies.", "Playing Windows system sounds (MessageBeep) and WAV files (PlaySound) from the stdlib.", "Windows-only — reach for sounddevice for cross-platform audio playback."],
      {}],
    ["pydoc",
      ["Нужно быстро посмотреть справку по модулю или классу в терминале или поднять локальный сервер документации.", "Генерация текстовой и HTML-документации из docstring (`python -m pydoc` и встроенная функция help()).", "Не подходит для сборки полноценных сайтов документации с разделами и руководствами — для проектов используйте sphinx или mkdocs."],
      ["You need quick module/class reference in the terminal or a local docstring server.", "Generating text and HTML reference pages from docstrings (`python -m pydoc` and built-in help()).", "Not meant for full project documentation sites with guides and navigation — use sphinx or mkdocs."],
      {}],
    ["pydoc_data",
      ["Модулю pydoc и встроенной функции help() нужны готовые справочные таблицы по ключевым словам и темам Python.", "Служебный пакет данных стандартной библиотеки, содержащий тексты справки для help('topics') и help('keywords').", "В прикладном коде напрямую не импортируется — вызывается автоматически через pydoc и help()."],
      ["Stdlib pydoc and built-in help() need bundled reference tables for Python keywords and topics.", "Internal stdlib data package holding reference text for help('topics') and help('keywords').", "Never imported directly in application code — consumed automatically by pydoc and help()."],
      {}],
    ["optparse",
      ["Приходится поддерживать старый код эпохи Python 2, где аргументы командной строки разбирались до появления argparse.", "Устаревший парсер опций командной строки, сохранённый в stdlib ради обратной совместимости.", "Не добавляйте optparse в новые скрипты — в stdlib используйте argparse, а для удобных CLI — typer, click или cyclopts."],
      ["You are maintaining legacy Python 2-era code that parsed CLI flags before argparse existed.", "Deprecated option parser kept in the standard library strictly for backwards compatibility.", "Do not use optparse in new code — use argparse in the stdlib or typer, click or cyclopts."],
      {}],
    ["getopt",
      ["Нужно перенести старый скрипт с C-стилем разбора флагов (`-v`, `--output=file`) один в один.", "Минималистичный разбор коротких и длинных флагов командной строки в стиле функции C getopt().", "Не генерирует справку --help автоматически и не проверяет типы аргументов — берите argparse, click или typer."],
      ["You need a 1-to-1 port of a legacy script using C-style `-v` / `--output=file` flag parsing.", "Minimalist command-line flag parser modeled after the C getopt() function.", "Does not auto-generate --help or validate argument types — use argparse, click or typer instead."],
      {}],
    ["idlelib",
      ["На машине без интернета и сторонних редакторов нужен встроенный графический редактор и интерактивная оболочка Python.", "Внутренний пакет стандартной библиотеки, реализующий встроенную среду разработки IDLE на базе tkinter.", "В повседневной разработке уступает современным редакторам и инструментам вроде ruff и basedpyright."],
      ["On an offline machine without third-party editors, you need a built-in GUI editor and Python shell.", "Internal stdlib package implementing Python's bundled IDLE editor on top of tkinter.", "For day-to-day development, modern editors paired with ruff and basedpyright are far more capable."],
      {}],
    ["turtle",
      ["Для обучения детей и новичков программированию нужна наглядная графика с мгновенной обратной связью.", "Встроенная черепашья графика поверх tkinter для рисования фигур, фракталов и простых анимаций.", "Не рассчитан на реальные игры и высокую частоту кадров — для 2D-игр берите pygame-ce."],
      ["Teaching beginners programming fundamentals benefits from visual graphics with immediate feedback.", "Built-in turtle graphics on top of tkinter for drawing shapes, fractals and simple animations.", "Not built for real games or high frame rates — use pygame-ce for 2D game development."],
      {}],

          ["turtledemo",
      ["Новичкам и преподавателям нужны готовые визуальные примеры возможностей модуля turtle прямо из коробки.", "Встроенный набор интерактивных демонстрационных скриптов черепашьей графики (`python -m turtledemo`).", "Учебный пакет примеров — в прикладном коде не импортируется."],
      ["Beginners and teachers want ready-to-run visual examples of turtle graphics out of the box.", "Bundled suite of interactive turtle graphics demos (`python -m turtledemo`).", "Educational demo package — not meant to be imported in application code."],
      {}],
    ["test",
      ["Разработчикам самого интерпретатора CPython нужен полный набор регрессионных тестов языка и стандартной библиотеки.", "Внутренний тестовый пакет CPython (`python -m test`) и вспомогательный модуль test.support.", "Предназначен для тестирования сборки самого Python, а не пользовательских проектов — для прикладного кода берите pytest или unittest."],
      ["CPython core developers need a full regression test suite for the interpreter and standard library.", "CPython's internal test suite (`python -m test`) and test.support helpers.", "Meant for testing Python builds themselves, not application code — use pytest or unittest for your projects."],
      {}],
    ["this",
      ["Разработчикам нужна лаконичная памятка о философии дизайна и читаемости кода в Python.", "Встроенная пасхалка: `import this` печатает «Дзен Python» Тима Питерса (PEP 20).", "Не импортируйте в библиотеках или горячем коде — при первом импорте модуль сразу печатает текст в stdout."],
      ["Developers want a concise reminder of Python's design philosophy and readability principles.", "Built-in easter egg: `import this` prints Tim Peters's 'The Zen of Python' (PEP 20).", "Do not import in libraries or production paths — importing it immediately prints to stdout."],
      {}],
    ["antigravity",
      ["Иногда хочется быстро показать классический комикс xkcd о том, насколько легко в Python подключаются библиотеки.", "Встроенная пасхалка: `import antigravity` открывает в браузере комикс xkcd #353 (а функция geohash() считает геохеш).", "При импорте запускает системный браузер через webbrowser — не оставляйте в рабочих скриптах и тестах."],
      ["Sometimes you want to share the classic xkcd comic celebrating Python's batteries-included ecosystem.", "Built-in easter egg: `import antigravity` opens xkcd #353 in your browser (and exposes geohash()).", "Importing it launches the system browser via webbrowser — never leave it in production code or tests."],
      {}],
    ["uuid",
      ["Распределённым системам и базам данных нужны уникальные идентификаторы без центрального координатора.", "Генерация RFC 9562 идентификаторов: случайный uuid4(), детерминированный uuid5() и сортируемый по времени uuid7() (в новых версиях Python).", "Для сортируемых по времени 128-битных ID в компактной 26-символьной записи или на старых версиях Python смотрите ulid-py."],
      ["Distributed systems and databases need globally unique identifiers without a central coordinator.", "Generating RFC 9562 UUIDs: random uuid4(), deterministic uuid5() and time-ordered uuid7() (in recent Python releases).", "For compact 26-character time-sortable IDs or older Python versions, consider ulid-py."],
      {}],
    ["copyreg",
      ["Пользовательские C-типы или нестандартные объекты нужно научить корректно сериализоваться через pickle и copy.", "Регистрация функций-конструкторов (__reduce__-подобных) для сериализации и копирования нестандартных типов.", "Используется редко — обычные Python-классы и @dataclass поддерживаются pickle и copy автоматически."],
      ["Custom C types or exotic objects need custom serialization hooks for pickle and copy.", "Registering constructor functions to pickle and copy non-standard types.", "Rarely needed — regular Python classes and @dataclass types work with pickle and copy out of the box."],
      {}],
    ["pickletools",
      ["При отладке или аудите безопасности нужно разобрать бинарный поток pickle без его выполнения и риска RCE.", "Безопасный дизассемблер опкодов pickle (dis()), оптимизация потока (optimize()) и извлечение импортируемых модулей (genops()).", "Позволяет безопасно проинспектировать содержимое pickle-файла перед тем, как решать, можно ли его загружать."],
      ["For debugging or security auditing, you want to inspect a binary pickle stream without executing it.", "Safe pickle opcode disassembler (dis()), stream optimizer (optimize()) and opcode inspector (genops()).", "Lets you inspect what classes and functions a pickle payload references without triggering code execution."],
      {}],
    ["stringprep",
      ["Сетевым протоколам (XMPP, LDAP, старые профили IDNA) нужна строгая нормализация и фильтрация запрещённых символов Unicode.", "Таблицы символов и проверки по стандарту RFC 3454 для подготовки идентификаторов в сетевых протоколах.", "Узкоспециализированный модуль для авторов сетевых протоколов — в обычном коде используйте unicodedata.normalize()."],
      ["Network protocols (XMPP, LDAP, legacy IDNA profiles) require strict Unicode normalization and prohibited-character checks.", "Character tables and membership predicates implementing RFC 3454 string preparation.", "Niche module for protocol authors — in everyday application code use unicodedata.normalize()."],
      {}],
    ["plistlib",
      ["На macOS и iOS конфигурации, Info.plist и настройки приложений хранятся в формате Apple Property List (XML или бинарном).", "Кроссплатформенное чтение и запись файлов .plist (load, dump, loads, dumps) без зависимости от macOS.", "Поддерживает как текстовый XML-формат plist, так и компактный бинарный FMT_BINARY."],
      ["On macOS and iOS, app metadata, Info.plist and preferences use Apple's Property List format (XML or binary).", "Cross-platform reading and writing of .plist files (load, dump, loads, dumps) on any OS.", "Supports both XML property lists and Apple's compact binary FMT_BINARY format."],
      {}],
    ["_thread",
      ["Модулю threading и библиотекам синхронизации нужен прямой доступ к низкоуровневым примитивам потоков и блокировок.", "Внутренний C-модуль базовых потоков и блокировок (start_new_thread, allocate_lock, get_ident).", "Низкоуровневый API без отслеживания завершения потоков — в прикладном коде всегда используйте threading или concurrent.futures."],
      ["The threading module and sync primitives need direct access to low-level OS thread and lock primitives.", "Internal C module providing raw threads and locks (start_new_thread, allocate_lock, get_ident).", "Low-level API without thread lifecycle management — always prefer threading or concurrent.futures in app code."],
      {}],
    ["trace",
      ["При разборе запутанного чужого скрипта нужно увидеть каждую выполненную строку кода или посчитать покрытие без внешних утилит.", "Построчная трассировка выполнения (`python -m trace --trace`) и базовый подсчёт покрытия инструкций (--count).", "Сильно замедляет выполнение и неудобен в больших проектах — для покрытия тестов используйте pytest-cov / coverage.py."],
      ["When untangling unfamiliar scripts, you want to print every executed line or count line coverage with zero installs.", "Line-by-line execution tracing (`python -m trace --trace`) and basic statement coverage counts (--count).", "Adds heavy runtime overhead — use pytest-cov / coverage.py for test coverage in real projects."],
      {}],
    ["tabnanny",
      ["В старых файлах со смешанными табами и пробелами визуальный отступ может не совпадать с тем, как его понимает парсер Python.", "Автоматическая проверка исходников на неоднозначные отступы (`python -m tabnanny`).", "В Python 3 смешивание табов и пробелов уже запрещено синтаксисом (TabError), поэтому в современных проектах это закрывает ruff."],
      ["In legacy files mixing tabs and spaces, visual indentation can differ from how Python parses blocks.", "Automated check for ambiguous indentation (`python -m tabnanny`).", "Python 3 already rejects mixed tabs and spaces with TabError, and ruff enforces formatting in modern projects."],
      {}],

  ];

  // Порядок популярности членов по модулям (от самого частого к редкому):
  const POPULAR_API = {
    os: ["os.environ", "os.getenv", "os.getcwd", "os.makedirs", "os.remove", "os.rename", "os.listdir", "os.walk", "os.scandir", "os.system"],
    "os.path": ["os.path.join", "os.path.exists", "os.path.isfile", "os.path.isdir", "os.path.dirname", "os.path.basename", "os.path.splitext", "os.path.abspath", "os.path.expanduser"],
    pathlib: ["pathlib.Path", "pathlib.Path.read_text", "pathlib.Path.write_text", "pathlib.Path.exists", "pathlib.Path.is_file", "pathlib.Path.is_dir", "pathlib.Path.mkdir", "pathlib.Path.glob", "pathlib.Path.rglob", "pathlib.Path.iterdir", "pathlib.Path.unlink", "pathlib.Path.resolve", "pathlib.Path.open"],
    shutil: ["shutil.copy2", "shutil.copytree", "shutil.rmtree", "shutil.move", "shutil.which", "shutil.disk_usage", "shutil.make_archive"],
    datetime: ["datetime.datetime", "datetime.date", "datetime.time", "datetime.timedelta", "datetime.timezone", "datetime.datetime.now", "datetime.datetime.fromisoformat", "datetime.datetime.strftime", "datetime.datetime.strptime"],
    time: ["time.sleep", "time.perf_counter", "time.monotonic", "time.time"],
    zoneinfo: ["zoneinfo.ZoneInfo", "zoneinfo.available_timezones"],
    json: ["json.loads", "json.dumps", "json.load", "json.dump"],
    csv: ["csv.reader", "csv.writer", "csv.DictReader", "csv.DictWriter"],
    tomllib: ["tomllib.loads", "tomllib.load"],
    sqlite3: ["sqlite3.connect", "sqlite3.Connection", "sqlite3.Connection.execute", "sqlite3.Cursor", "sqlite3.Row"],
    collections: ["collections.Counter", "collections.defaultdict", "collections.deque", "collections.namedtuple", "collections.ChainMap"],
    itertools: ["itertools.chain", "itertools.islice", "itertools.groupby", "itertools.product", "itertools.combinations", "itertools.permutations", "itertools.batched"],
    functools: ["functools.lru_cache", "functools.cache", "functools.partial", "functools.wraps", "functools.singledispatch", "functools.reduce"],
    operator: ["operator.itemgetter", "operator.attrgetter", "operator.methodcaller", "operator.add", "operator.mul"],
    dataclasses: ["dataclasses.dataclass", "dataclasses.field", "dataclasses.asdict", "dataclasses.astuple", "dataclasses.replace"],
    typing: ["typing.Any", "typing.Protocol", "typing.TypedDict", "typing.Literal", "typing.TypeVar", "typing.Annotated", "typing.Final", "typing.Self", "typing.overload", "typing.cast"],
    enum: ["enum.Enum", "enum.IntEnum", "enum.StrEnum", "enum.Flag", "enum.auto"],
    abc: ["abc.ABC", "abc.abstractmethod"],
    contextlib: ["contextlib.contextmanager", "contextlib.asynccontextmanager", "contextlib.suppress", "contextlib.ExitStack", "contextlib.AsyncExitStack", "contextlib.nullcontext"],
    asyncio: ["asyncio.run", "asyncio.create_task", "asyncio.gather", "asyncio.TaskGroup", "asyncio.timeout", "asyncio.sleep", "asyncio.Queue", "asyncio.Lock", "asyncio.Semaphore", "asyncio.to_thread"],
    subprocess: ["subprocess.run", "subprocess.CompletedProcess", "subprocess.CalledProcessError", "subprocess.Popen", "subprocess.PIPE"],
    threading: ["threading.Thread", "threading.Lock", "threading.RLock", "threading.Event", "threading.Semaphore"],
    "concurrent.futures": ["concurrent.futures.ThreadPoolExecutor", "concurrent.futures.ProcessPoolExecutor", "concurrent.futures.as_completed", "concurrent.futures.Future"],
    re: ["re.search", "re.findall", "re.finditer", "re.sub", "re.split", "re.compile", "re.fullmatch", "re.match"],
    logging: ["logging.getLogger", "logging.basicConfig", "logging.Logger", "logging.StreamHandler", "logging.FileHandler"],
    argparse: ["argparse.ArgumentParser", "argparse.ArgumentParser.add_argument", "argparse.ArgumentParser.parse_args"],
    unittest: ["unittest.TestCase", "unittest.main", "unittest.mock.patch", "unittest.mock.MagicMock", "unittest.mock.Mock"],
    hashlib: ["hashlib.sha256", "hashlib.blake2b", "hashlib.file_digest", "hashlib.md5"],
    secrets: ["secrets.token_urlsafe", "secrets.token_hex", "secrets.token_bytes", "secrets.choice", "secrets.randbelow", "secrets.compare_digest"],
    random: ["random.randint", "random.choice", "random.choices", "random.sample", "random.shuffle", "random.uniform", "random.random", "random.seed"],
    math: ["math.sqrt", "math.ceil", "math.floor", "math.log", "math.log10", "math.isclose", "math.gcd", "math.comb", "math.perm", "math.pi", "math.inf"],
    functions: ["len", "range", "enumerate", "zip", "sorted", "reversed", "map", "filter", "any", "all", "sum", "min", "max", "isinstance", "issubclass", "getattr", "setattr", "hasattr", "open", "print", "dict", "list", "set", "tuple", "str", "int", "float", "bool", "bytes", "type", "property", "classmethod", "staticmethod", "super"],

          // Порция 2: ввод-вывод, строки, математика, структуры и метапрограммирование
    sys: ["sys.argv", "sys.path", "sys.exit", "sys.stdin", "sys.stdout", "sys.stderr", "sys.version_info", "sys.platform", "sys.modules", "sys.exc_info"],
    io: ["io.BytesIO", "io.StringIO", "io.TextIOWrapper", "io.BufferedReader", "io.BufferedWriter", "io.FileIO"],
    tempfile: ["tempfile.NamedTemporaryFile", "tempfile.TemporaryDirectory", "tempfile.SpooledTemporaryFile", "tempfile.mkstemp", "tempfile.gettempdir"],
    glob: ["glob.glob", "glob.iglob", "glob.escape"],
    fnmatch: ["fnmatch.fnmatch", "fnmatch.filter", "fnmatch.fnmatchcase"],
    string: ["string.ascii_letters", "string.ascii_lowercase", "string.ascii_uppercase", "string.digits", "string.hexdigits", "string.punctuation", "string.Template", "string.Formatter"],
    textwrap: ["textwrap.dedent", "textwrap.fill", "textwrap.wrap", "textwrap.shorten", "textwrap.indent"],
    pprint: ["pprint.pprint", "pprint.pformat", "pprint.pp"],
    difflib: ["difflib.unified_diff", "difflib.get_close_matches", "difflib.SequenceMatcher", "difflib.ndiff"],
    heapq: ["heapq.heappush", "heapq.heappop", "heapq.heapify", "heapq.nlargest", "heapq.nsmallest", "heapq.heappushpop", "heapq.heapreplace", "heapq.merge"],
    bisect: ["bisect.bisect_left", "bisect.bisect_right", "bisect.insort_left", "bisect.insort_right"],
    weakref: ["weakref.WeakValueDictionary", "weakref.WeakKeyDictionary", "weakref.WeakSet", "weakref.finalize", "weakref.ref", "weakref.proxy"],
    copy: ["copy.deepcopy", "copy.copy"],
    decimal: ["decimal.Decimal", "decimal.localcontext", "decimal.getcontext", "decimal.ROUND_HALF_UP", "decimal.ROUND_HALF_EVEN", "decimal.InvalidOperation"],
    fractions: ["fractions.Fraction"],
    statistics: ["statistics.fmean", "statistics.mean", "statistics.median", "statistics.stdev", "statistics.variance", "statistics.quantiles", "statistics.mode", "statistics.correlation"],

          // Интерпретатор, интроспекция, AST, метапрограммирование и отладка
    sys: ["sys.argv", "sys.path", "sys.exit", "sys.stdin", "sys.stdout", "sys.stderr", "sys.version", "sys.version_info", "sys.platform", "sys.executable", "sys.modules", "sys.exc_info"],
    inspect: ["inspect.signature", "inspect.getmembers", "inspect.getsource", "inspect.getfile", "inspect.isfunction", "inspect.isclass", "inspect.iscoroutinefunction", "inspect.Parameter", "inspect.Signature"],
    ast: ["ast.parse", "ast.literal_eval", "ast.walk", "ast.dump", "ast.unparse", "ast.NodeVisitor", "ast.NodeTransformer"],
    tokenize: ["tokenize.tokenize", "tokenize.generate_tokens", "tokenize.TokenInfo"],
    dis: ["dis.dis", "dis.Bytecode"],
    warnings: ["warnings.warn", "warnings.filterwarnings", "warnings.catch_warnings", "warnings.simplefilter"],
    traceback: ["traceback.format_exc", "traceback.print_exc", "traceback.format_exception", "traceback.extract_tb"],
    weakref: ["weakref.WeakKeyDictionary", "weakref.WeakValueDictionary", "weakref.WeakSet", "weakref.finalize", "weakref.ref"],
    copy: ["copy.deepcopy", "copy.copy"],
    types: ["types.SimpleNamespace", "types.MappingProxyType", "types.ModuleType", "types.FunctionType", "types.MethodType", "types.GenericAlias"],
    importlib: ["importlib.import_module", "importlib.reload", "importlib.resources.files", "importlib.resources.as_file", "importlib.metadata.version", "importlib.metadata.entry_points"],

    // Математика, статистика, алгоритмы и структуры данных
    decimal: ["decimal.Decimal", "decimal.getcontext", "decimal.localcontext", "decimal.ROUND_HALF_UP", "decimal.ROUND_HALF_EVEN", "decimal.InvalidOperation"],
    fractions: ["fractions.Fraction"],
    statistics: ["statistics.mean", "statistics.fmean", "statistics.median", "statistics.stdev", "statistics.variance", "statistics.quantiles", "statistics.mode"],
    heapq: ["heapq.heappush", "heapq.heappop", "heapq.heapify", "heapq.nlargest", "heapq.nsmallest", "heapq.heappushpop"],
    bisect: ["bisect.bisect_left", "bisect.bisect_right", "bisect.insort", "bisect.insort_left"],
    array: ["array.array"],
    cmath: ["cmath.phase", "cmath.polar", "cmath.rect", "cmath.sqrt", "cmath.exp", "cmath.log"],
    graphlib: ["graphlib.TopologicalSorter", "graphlib.CycleError"],

    // Параллелизм, контекст, сигналы, безопасность и диагностика
    multiprocessing: ["multiprocessing.Process", "multiprocessing.Queue", "multiprocessing.Pool", "multiprocessing.Lock", "multiprocessing.Event", "multiprocessing.Value", "multiprocessing.Array", "multiprocessing.cpu_count"],
    queue: ["queue.Queue", "queue.LifoQueue", "queue.PriorityQueue", "queue.SimpleQueue", "queue.Empty", "queue.Full"],
    contextvars: ["contextvars.ContextVar", "contextvars.copy_context", "contextvars.Token"],
    signal: ["signal.signal", "signal.SIGINT", "signal.SIGTERM", "signal.SIGKILL", "signal.alarm"],
    uuid: ["uuid.uuid4", "uuid.uuid7", "uuid.uuid5", "uuid.uuid1", "uuid.UUID"],
    hmac: ["hmac.new", "hmac.compare_digest", "hmac.digest"],
    getpass: ["getpass.getpass", "getpass.getuser"],
    pdb: ["pdb.set_trace", "pdb.post_mortem"],
    timeit: ["timeit.timeit", "timeit.repeat", "timeit.Timer"],
    tracemalloc: ["tracemalloc.start", "tracemalloc.stop", "tracemalloc.take_snapshot", "tracemalloc.get_traced_memory"],
    gc: ["gc.collect", "gc.disable", "gc.enable", "gc.get_referrers", "gc.get_objects"],
    atexit: ["atexit.register", "atexit.unregister"],
    faulthandler: ["faulthandler.enable", "faulthandler.dump_traceback", "faulthandler.dump_traceback_later"],
    ctypes: ["ctypes.CDLL", "ctypes.WinDLL", "ctypes.Structure", "ctypes.c_int", "ctypes.c_char_p", "ctypes.c_void_p", "ctypes.POINTER", "ctypes.byref"],
    pickle: ["pickle.dumps", "pickle.loads", "pickle.dump", "pickle.load"],


          // Платформа, системные вызовы, файлы и сериализация
    platform: ["platform.system", "platform.machine", "platform.python_version", "platform.platform", "platform.release", "platform.processor"],
    sysconfig: ["sysconfig.get_paths", "sysconfig.get_path", "sysconfig.get_config_var", "sysconfig.get_platform"],
    runpy: ["runpy.run_module", "runpy.run_path"],
    pkgutil: ["pkgutil.iter_modules", "pkgutil.walk_packages", "pkgutil.get_data"],
    compileall: ["compileall.compile_dir", "compileall.compile_file"],
    shlex: ["shlex.split", "shlex.quote", "shlex.join"],
    stat: ["stat.S_ISDIR", "stat.S_ISREG", "stat.S_ISLNK", "stat.filemode", "stat.S_IRUSR", "stat.S_IWUSR", "stat.S_IXUSR"],
    filecmp: ["filecmp.cmp", "filecmp.cmpfiles", "filecmp.dircmp"],
    fileinput: ["fileinput.input", "fileinput.filename", "fileinput.lineno"],
    linecache: ["linecache.getline", "linecache.getlines", "linecache.clearcache"],
    mimetypes: ["mimetypes.guess_type", "mimetypes.guess_extension", "mimetypes.add_type"],
    pickle: ["pickle.dumps", "pickle.loads", "pickle.dump", "pickle.load", "pickle.HIGHEST_PROTOCOL"],
    shelve: ["shelve.open"],
    dbm: ["dbm.open"],
    plistlib: ["plistlib.loads", "plistlib.dumps", "plistlib.load", "plistlib.dump", "plistlib.FMT_BINARY", "plistlib.FMT_XML"],
    netrc: ["netrc.netrc"],

    // Локализация, терминал, GUI, звук, системные модули ОС
    locale: ["locale.getlocale", "locale.setlocale", "locale.getpreferredencoding"],
    gettext: ["gettext.translation", "gettext.install", "gettext.gettext", "gettext.ngettext"],
    errno: ["errno.ENOENT", "errno.EACCES", "errno.EEXIST", "errno.ENOSPC", "errno.EPIPE", "errno.ECONNREFUSED", "errno.errorcode"],
    curses: ["curses.wrapper", "curses.initscr", "curses.newwin", "curses.color_pair"],
    cmd: ["cmd.Cmd"],
    code: ["code.interact", "code.InteractiveConsole"],
    doctest: ["doctest.testmod", "doctest.testfile"],
    tkinter: ["tkinter.Tk", "tkinter.ttk.Frame", "tkinter.ttk.Button", "tkinter.ttk.Label", "tkinter.ttk.Entry", "tkinter.filedialog.askopenfilename", "tkinter.messagebox.showinfo"],
    wave: ["wave.open"],
    winsound: ["winsound.PlaySound", "winsound.MessageBeep"],
    ctypes: ["ctypes.CDLL", "ctypes.WinDLL", "ctypes.Structure", "ctypes.POINTER", "ctypes.byref", "ctypes.sizeof", "ctypes.c_int", "ctypes.c_char_p", "ctypes.c_void_p"],
    fcntl: ["fcntl.flock", "fcntl.fcntl", "fcntl.ioctl", "fcntl.LOCK_EX", "fcntl.LOCK_UN"],
    winreg: ["winreg.OpenKey", "winreg.QueryValueEx", "winreg.SetValueEx", "winreg.CreateKey", "winreg.HKEY_CURRENT_USER", "winreg.HKEY_LOCAL_MACHINE"],
    resource: ["resource.getrusage", "resource.getrlimit", "resource.setrlimit", "resource.RUSAGE_SELF", "resource.RLIMIT_NOFILE"],
    pwd: ["pwd.getpwnam", "pwd.getpwuid", "pwd.getpwall"],
    grp: ["grp.getgrnam", "grp.getgrgid", "grp.getgrall"],
    keyword: ["keyword.iskeyword", "keyword.issoftkeyword", "keyword.kwlist", "keyword.softkwlist"],
    calendar: ["calendar.monthrange", "calendar.isleap", "calendar.month", "calendar.Calendar", "calendar.day_name", "calendar.month_name"],
    colorsys: ["colorsys.rgb_to_hsv", "colorsys.hsv_to_rgb", "colorsys.rgb_to_hls", "colorsys.hls_to_rgb"],


  };

  const POPULAR_RANK = new Map();
  for (const list of Object.values(POPULAR_API)) {
    list.forEach((id, idx) => { if (!POPULAR_RANK.has(id)) POPULAR_RANK.set(id, idx); });
  }



  /* ====================================================================
   *  ЛОКАЛИЗАЦИЯ
   * ==================================================================== */

  const ROLE_I18N = {
    "полная замена": { ru: "полная замена", en: "full replacement" },
    "компаньон": { ru: "компаньон", en: "companion" },
    "ускоритель / drop-in": { ru: "ускоритель / drop-in", en: "accelerator / drop-in" },
    "расширение задачи": { ru: "расширение задачи", en: "task extension" },
    "надмножество": { ru: "надмножество", en: "superset" },
    stdlib: { ru: "stdlib", en: "stdlib" },
  };

  const ROLE_LEGEND = {
    ru: {
      "полная замена": "Вытесняет импорт стандартного модуля, задавая собственный API, модель данных или рантайм.",
      "компаньон": "Живёт в одном файле рядом со стандартным модулем и добирает недостающие функции или данные.",
      "ускоритель / drop-in": "Повторяет задачу или интерфейс stdlib, но меняет движок (C/Rust/SIMD) ради скорости, памяти или безопасности.",
      "расширение задачи": "Перекрывает stdlib лишь краем, а в основном добавляет новый класс возможностей.",
      stdlib: "Встроенный модуль стандартной библиотеки Python (ставится вместе с интерпретатором).",
      "надмножество": "Вмещает в себя API стандартного модуля (подкласс или совместимый интерфейс) и добавляет сверху новые возможности — переучиваться с нуля не нужно.",
    },
    en: {
      "полная замена": "Displaces the stdlib import by defining its own API, data model or runtime.",
      "компаньон": "Sits next to a stdlib module and fills in missing features or data.",
      "ускоритель / drop-in": "Repeats the task or interface of a stdlib module but swaps the engine (C/Rust/SIMD) for speed, memory or safety.",
      "расширение задачи": "Overlaps the stdlib only at the edge and mainly adds a new class of capabilities.",
      stdlib: "A built-in module of the Python standard library (ships with the interpreter).",
      "надмножество": "Contains the stdlib module's API (subclass or compatible interface) and adds new capabilities on top — no need to relearn from scratch.",
    },
  };

  const COMPLEXITY_META = {
    1: { dots: "●○○", ru: "просто", en: "easy" },
    2: { dots: "●●○", ru: "средне", en: "medium" },
    3: { dots: "●●●", ru: "сложно", en: "hard" },
  };

  const I18N = {
    ru: {
      titlePk: (n) => `Пакеты (${n})`,
      titleApi: (n) => `Указатель API (${n})`,
      phPk: "Фильтр пакетов…",
      phFn: "Фильтр (t:c, t:e, t:f, t:m, t:@, t:a, t:v)…",
      emptyApiPage: "На этой странице нет определений классов, функций или атрибутов.",
      noPopNotice: "Для этого модуля рейтинг популярности ещё не составлен — показаны советы и порядок из документации.",
      themeAutoDark: "◐ Авто (тёмная)",
      themeAutoLight: "◐ Авто (светлая)",

            sortTopic: "По темам", sortTopicTip: "По № темы (внутри — по доле)",
      sortAlpha: "А–Я", sortAlphaTip: "Категории и пакеты по алфавиту",
      sortOut: "С заменой", sortOutTip: "Сначала категории с полной заменой",
      apiSortDoc: "По доке", apiSortDocTip: "В порядке появления в документации",
      apiSortRank: "По важности", apiSortRankTip: "Сначала ключевые и популярные элементы API",

      apiSortAlpha: "A–Z", apiSortAlphaTip: "По алфавиту (A–Z)",

            dockTip: "Пристыковать к правому краю / плавающее окно",
       impl_rust: "Rust", impl_c: "C / C++", impl_cython: "Cython",
 implTip_rust: "Ядро пакета написано на Rust и скомпилировано в машинный код: работает в разы быстрее чистого Python и безопасно по памяти, но требует готового бинарного пакета (wheel) под вашу ОС.",
 implTip_c: "Критичная часть написана на C/C++ как нативное расширение CPython: даёт высокую скорость, но на редких платформах может потребовать компилятор при установке.",
 implTip_cython: "Код скомпилирован через Cython в C-расширение: заметно ускоряет работу без полного переписывания на C.",

            shareKind: "доля в задаче",
      trend_up: "Доля в экосистеме растёт", trend_down: "Доля в экосистеме снижается",



      share: (v) => (v > 0 ? `≥ ${v}% от std` : "Отн.: все"),
      shareTip: "Минимальная доля относительно самого stdlib-модуля (0% — показывать все)",
                     st_deprecated: "deprecated", st_soft: "soft deprecated", st_alt: "есть конкуренты", st_alt_api: "альтернатива в PyPI", st_alt_std: "аналог в stdlib",


      st_active: "актуально", st_outranked: "вытеснен",
               hint_stdlib: "современный stdlib", hint_eco: "экосистема PyPI", hint_ctx: "контекст / ловушка",
        apiModeFold: "Выкл.: сворачивать", apiModeHide: "Выкл.: скрывать",
    expandAll: "▾ Развернуть всё", resetFold: "▸ По умолчанию",
        statusHelp: "Что означают статусы",
    footerHint: "ⓘ Справка и дисклеймер",

    stDesc_deprecated: "Официально устарел в документации Python (вызывает DeprecationWarning и может быть удалён). Не используйте в новом коде.",
    stDesc_soft: "Мягко устарел (PEP 387): предупреждений при запуске нет и удаление не планируется, но для нового кода рекомендован более современный способ.",
    stDesc_outranked: "Вытеснен: в экосистеме есть более популярная и не более сложная полная замена или надмножество.",
    stDesc_alt_lib: "Есть конкуренты: у модуля есть востребованные альтернативы или дополнения на PyPI.",
     stDesc_alt_std: "Аналог в stdlib: в самой стандартной библиотеке Python есть более современный, удобный или безопасный способ.",
 stDesc_alt_api: "Альтернатива в PyPI: задача лучше или быстрее решается популярным пакетом из экосистемы PyPI.",

    stDesc_active_lib: "Актуально: основной рабочий инструмент в своей задаче.",
    stDesc_active_api: "Актуально: современный и рекомендуемый API без прямой замены.",




      self: "текущий модуль", noAlt: "Сторонних альтернатив нет",
      hidden: (n, min, m) => `Скрыто (ниже ${min}% от доли ${m}): ${n}`,
      linked: (n, l) => `Связан со stdlib (${n}): ${l}`,
      cover: (p, n) => `Покрытие: ${p} (${n})`, coverClear: "Сбросить подсветку покрытия",
      pin: (n) => `Подсветить все связанные модули stdlib (${n})`,
      legend: "Что означают роли и ●○○",
      scale: "Сложность: ●○○ просто (10–15 мин), ●●○ средне (нужна модель понятий), ●●● сложно (большой API или низкий уровень).",
      openDocs: (n) => `Открыть документацию ${n}`, openPypi: (n) => `Открыть ${n} на PyPI`,
      level: (l, n) => `Порог входа: ${l} (${n}/3)`,
      more: "Подробнее", problem: "Какую проблему решает", when: "Когда выбирать",
      note: "Нюансы и подводные камни", install: "Установка", license: "Лицензия",
      since: "Появился в Python", alsoIn: "Также встречается в темах", links: "Ссылки",
      noDeep: "Подробный разбор для этого пакета пока не написан — смотрите краткое описание и ссылки.",
      inStd: "Входит в стандартную библиотеку — ничего ставить не нужно.",
      copy: "копировать", copied: "скопировано ✓", noRepl: "замены нет",
      catalog: "Каталог", catalogTitle: "Каталог: stdlib и современная экосистема",
      catSearch: "Поиск по темам, пакетам, описаниям, проблемам…",
      lvlAny: "Любая сложность", lvl1: "Только просто (●○○)", lvl2: "До средней (≤ ●●○)",
      stats: (t, e, d) => `${t} тем · ${e} записей · ${d} подробных карточек`,
      results: (a, b) => `Показано тем: ${a}, записей: ${b}`,
      empty: "Ничего не найдено",
              matchedTerms: (n) => `Справочные термины и зависимости (${n})`,
      symKindCls: "класс", symKindFn: "функция", depKind: "пакет PyPI",

        close: "Закрыть",
      exportJson: "Экспорт JSON", exportMd: "Экспорт Markdown",
    themeAuto: "Авто", themeDark: "Тёмная", themeLight: "Светлая",
    lblLang: "Язык", lblTheme: "Тема", lblSort: "Порядок", lblLevel: "Сложность",
    prefsTip: "Настройки отображения и фильтры",
    langTip: "Язык интерфейса", collapse: "Свернуть / развернуть", catalogTip: "Открыть каталог (Alt+K)",

      src: "Доли и оценки сложности — редакторская оценка, а не телеметрия. Лицензии и версии приведены для справки — проверяйте на PyPI.",
      keys: "Горячие клавиши",
      keysList: ["Alt+K — каталог", "Alt+M — показать/скрыть панель", "Alt+L — язык RU/EN", "/ — фокус на фильтр", "Esc — закрыть окно"],
      ctxSummary: (topics, n) => `Python Docs Navigator · ${topics}${n > 0 ? ` · альтернатив: ${n}` : " · альтернатив нет"}`,
      topicWord: "тема", jump: "перейти к теме",
      dataIssues: "Проблемы в данных скрипта",
    },
    en: {
      titlePk: (n) => `Packages (${n})`,
      titleApi: (n) => `API index (${n})`,
      phPk: "Filter packages…",
      phFn: "Filter (t:c, t:e, t:f, t:m, t:@, t:a, t:v)…",
      emptyApiPage: "This page contains no class, function, or attribute definitions.",
      noPopNotice: "No popularity ranking has been curated for this module yet — showing hints and doc order.",
      themeAutoDark: "◐ Auto (dark)",
      themeAutoLight: "◐ Auto (light)",

            sortTopic: "By topic", sortTopicTip: "By topic № (inside — by share)",
      sortAlpha: "A–Z", sortAlphaTip: "Categories and packages alphabetically",
      sortOut: "Replaced", sortOutTip: "Categories with full replacements first",
      apiSortDoc: "Doc order", apiSortDocTip: "Order of appearance in docs",
      apiSortRank: "By importance", apiSortRankTip: "Key & popular APIs first",

      apiSortAlpha: "A–Z", apiSortAlphaTip: "Alphabetical (A–Z)",

            dockTip: "Dock to right edge / floating window",
       impl_rust: "Rust", impl_c: "C / C++", impl_cython: "Cython",
 implTip_rust: "Core engine is written in Rust and compiled to native machine code: orders of magnitude faster than pure Python and memory-safe, requiring a prebuilt wheel for your OS.",
 implTip_c: "Performance-critical parts are written in C/C++ as a native CPython extension: delivers high speed, though uncommon platforms may need a C compiler to build from source.",
 implTip_cython: "Compiled via Cython into a native C extension: speeds up execution without rewriting from scratch in C.",

            shareKind: "domain share",
      trend_up: "Ecosystem share growing", trend_down: "Ecosystem share declining",



      share: (v) => (v > 0 ? `≥ ${v}% of std` : "Rel.: all"),
      shareTip: "Minimum share relative to the stdlib module itself (0% — show all)",
                     st_deprecated: "deprecated", st_soft: "soft deprecated", st_alt: "has alternatives", st_alt_api: "PyPI alternative", st_alt_std: "stdlib alternative",


      st_active: "current", st_outranked: "outranked",
               hint_stdlib: "modern stdlib", hint_eco: "PyPI ecosystem", hint_ctx: "context / caveat",
        apiModeFold: "Off: collapse", apiModeHide: "Off: hide",
    expandAll: "▾ Expand all", resetFold: "▸ Reset fold",
        statusHelp: "What statuses mean",
    footerHint: "ⓘ Help & disclaimer",

    stDesc_deprecated: "Officially deprecated in Python docs (emits DeprecationWarning and may be removed). Avoid in new code.",
    stDesc_soft: "Soft deprecated (PEP 387): emits no runtime warning and won't be removed soon, but a newer approach is preferred for new code.",
    stDesc_outranked: "Outranked: the ecosystem has a more popular, no-harder full replacement or superset.",
    stDesc_alt_lib: "Has alternatives: popular PyPI replacements or companions exist for this module.",
     stDesc_alt_std: "Stdlib alternative: Python's own standard library already offers a newer, cleaner or safer API.",
 stDesc_alt_api: "PyPI alternative: a popular third-party package from PyPI solves this much faster or cleaner.",

    stDesc_active_lib: "Current: the primary go-to tool for its domain.",
    stDesc_active_api: "Current: modern, recommended API with no direct replacement.",




      self: "current module", noAlt: "No third-party alternatives",
      hidden: (n, min, m) => `Hidden (below ${min}% of ${m}'s share): ${n}`,
      linked: (n, l) => `Linked to stdlib (${n}): ${l}`,
      cover: (p, n) => `Coverage: ${p} (${n})`, coverClear: "Clear coverage highlight",
      pin: (n) => `Highlight all linked stdlib modules (${n})`,
      legend: "What roles and ●○○ mean",
      scale: "Difficulty: ●○○ easy (10–15 min), ●●○ medium (needs a mental model), ●●● hard (large API or low level).",
      openDocs: (n) => `Open ${n} documentation`, openPypi: (n) => `Open ${n} on PyPI`,
      level: (l, n) => `Learning curve: ${l} (${n}/3)`,
      more: "Details", problem: "Problem it solves", when: "When to choose it",
      note: "Caveats and pitfalls", install: "Install", license: "License",
      since: "Available since Python", alsoIn: "Also appears in topics", links: "Links",
      noDeep: "A detailed write-up for this package has not been written yet — see the short description and links.",
      inStd: "Part of the standard library — nothing to install.",
      copy: "copy", copied: "copied ✓", noRepl: "no replacement",
      catalog: "Catalog", catalogTitle: "Catalog: stdlib and the modern ecosystem",
      catSearch: "Search topics, packages, descriptions, problems…",
      lvlAny: "Any difficulty", lvl1: "Easy only (●○○)", lvl2: "Up to medium (≤ ●●○)",
      stats: (t, e, d) => `${t} topics · ${e} entries · ${d} detailed cards`,
      results: (a, b) => `Showing topics: ${a}, entries: ${b}`,
      empty: "Nothing found",
              matchedTerms: (n) => `Reference symbols & dependencies (${n})`,
      symKindCls: "class", symKindFn: "function", depKind: "PyPI package",

        close: "Close",
      exportJson: "Export JSON", exportMd: "Export Markdown",
    themeAuto: "Auto", themeDark: "Dark", themeLight: "Light",
    lblLang: "Language", lblTheme: "Theme", lblSort: "Order", lblLevel: "Difficulty",
    prefsTip: "Display settings & filters",
    langTip: "Interface language", collapse: "Collapse / expand", catalogTip: "Open catalog (Alt+K)",

      src: "Shares and difficulty ratings are an editorial estimate, not telemetry. Licenses and versions are for reference — verify on PyPI.",
      keys: "Hotkeys",
      keysList: ["Alt+K — catalog", "Alt+M — show/hide panel", "Alt+L — language RU/EN", "/ — focus the filter", "Esc — close dialog"],
      ctxSummary: (topics, n) => `Python Docs Navigator · ${topics}${n > 0 ? ` · alternatives: ${n}` : " · no alternatives"}`,
      topicWord: "topic", jump: "jump to topic",
      dataIssues: "Data issues in the script",
    },
  };

  /* ====================================================================
   *  НАСТРОЙКИ
   * ==================================================================== */

  const LS_KEY = "pdn:settings:v3";
    const DEFAULTS = {
        lang: (navigator.language || "en").toLowerCase().startsWith("ru") ? "ru" : "en",
        minShare: 20, maxLevel: 3, sort: "topic", apiSort: "doc", collapsed: false, prefsOpen: false, theme: "auto",

        pos: null, height: null, docked: false, dockWidth: 330,
        libStatuses: ["outranked", "alt", "active"],
             apiStatuses: ["deprecated", "soft", "alt_std", "alt", "active"],

        offMode: "fold",
    };



  const S = (() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(LS_KEY) || "{}") }; }
    catch { return { ...DEFAULTS }; }
  })();
  function saveSettings() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch { /* ignore */ } }

  const t = (key, ...args) => {
    const v = (I18N[S.lang] || I18N.ru)[key] ?? I18N.ru[key] ?? key;
    return typeof v === "function" ? v(...args) : v;
  };
  const roleLabel = (role) => (ROLE_I18N[role] || ROLE_I18N.stdlib)[S.lang];

  /* ====================================================================
   *  УТИЛИТЫ
   * ==================================================================== */

  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "style") e.style.cssText = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2).toLowerCase(), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid);
    return e;
  };

  const base = location.pathname.replace(/[^/]+$/, "");
  const PANEL_ID = "pdn-panel";
  const TOOLTIP_ID = "pdn-tooltip";
  const MODAL_ID = "pdn-catalog";
  const STYLE_ID = "pdn-style";
  const INLINE_ID = "pdn-inline";
  for (const id of [PANEL_ID, TOOLTIP_ID, MODAL_ID, STYLE_ID, INLINE_ID, "py-modernizer-panel", "py-modernizer-tooltip"]) {
    document.getElementById(id)?.remove();
  }

  const parseShare = (share) => {
    const m = String(share || "").match(/(\d+(?:\.\d+)?)/);
    return m ? Number.parseFloat(m[1]) : null;
  };

  function getLinkedStdMods(topicNum, extName, entries) {
    const explicit = EXPLICIT_LINKS[`${topicNum}:${extName}`];
    if (explicit) return explicit;
    return entries.filter(([, role]) => role === "stdlib").map(([name]) => name);
  }

  const PYPI_SLUGS = { re2: "google-re2", PyO3: "maturin" };
  const pypiSlug = (name) => PYPI_SLUGS[name] || name;

  function entryUrl(name, role) {
    if (role === "stdlib") return { href: `${base}${name}.html`, external: false };
    return { href: `https://pypi.org/project/${encodeURIComponent(pypiSlug(name))}/`, external: true };
  }

  const cleanRu = (d) => (d || "").replace(/\s*[;,]\s*замены нет\.?$/i, "").replace(/^замены нет\.?$/i, "").trim();
  const noReplacement = (d) => /замены нет/i.test(d || "");
  const topicName = (num, ru) => (S.lang === "en" ? TOPIC_EN[num - 1] || ru : ru);
    const topicDesc = (num) => {
    const pair = TOPIC_DESC[num];
    if (!pair) return "";
    return (S.lang === "en" ? pair[1] : pair[0]) || pair[0] || "";
  };

  const descOf = (name, ru) => (S.lang === "en" ? DESC_EN[name] || cleanRu(ru) : cleanRu(ru));

  // Подробные карточки: имя -> { ru:{p,w,n}, en:{p,w,n}, meta }
  const PKG = {};
  for (const [name, ru, en, meta] of PKG_RAW) {
    PKG[name] = { ru: { p: ru[0], w: ru[1], n: ru[2] }, en: { p: en[0], w: en[1], n: en[2] }, meta: meta || {} };
  }




  /* ====================================================================
   *  ИНДЕКСЫ
   * ==================================================================== */

  const STDLIB_INDEX = new Map();
  const EXTERNAL_INDEX = new Map();
  const ALL_INDEX = new Map(); // имя -> [{num, topic, role}]
  for (const [num, topic, entries] of TOPICS) {
    for (const [name, role] of entries) {
      if (!ALL_INDEX.has(name)) ALL_INDEX.set(name, []);
      ALL_INDEX.get(name).push({ num, topic, role });
      if (role === "stdlib") {
        if (!STDLIB_INDEX.has(name)) STDLIB_INDEX.set(name, []);
        STDLIB_INDEX.get(name).push({ num, topic, entries });
      }
    }
    for (const [name, role, share, desc] of entries) {
      if (role === "stdlib") continue;
      const linkedStd = getLinkedStdMods(num, name, entries);
      if (!EXTERNAL_INDEX.has(name)) EXTERNAL_INDEX.set(name, { stdMods: new Set(), links: [] });
      const info = EXTERNAL_INDEX.get(name);
      linkedStd.forEach((m) => info.stdMods.add(m));
      info.links.push({ num, topic, role, share, desc, stdMods: linkedStd });
    }
  }


    // Известные символы/классы/декораторы stdlib, встречающиеся в текстах:
  // "термин": ["модуль_stdlib", "краткое_пояснение_RU", "краткое_пояснение_EN"]
  const SYMBOL_REFS = {
    lru_cache: ["functools", "Декоратор кэширования результатов функций в памяти", "Decorator for memoizing function calls in memory"],
    partial: ["functools", "Фиксация части аргументов функции", "Pre-fills a subset of a function's arguments"],
    wraps: ["functools", "Сохранение имени и docstring при написании декораторов", "Preserves function metadata when writing decorators"],
    singledispatch: ["functools", "Перегрузка функций по типу первого аргумента", "Generic function overloading by first argument type"],
    TaskGroup: ["asyncio", "Группа задач с автоматической отменой при ошибке (Python 3.11+)", "Structured concurrency task group with auto-cancellation (3.11+)", "asyncio-task.html#asyncio.TaskGroup"],
    EventLoop: ["asyncio", "Цикл событий для выполнения асинхронных задач", "Core loop executing async tasks and I/O", "asyncio-eventloop.html#asyncio.EventLoop"],
    deque: ["collections", "Двусторонняя очередь с O(1) добавлением/удалением с краёв", "Double-ended queue with O(1) appends and pops on both ends"],
    Counter: ["collections", "Словарь для быстрого подсчёта количества элементов", "Dict subclass for counting hashable objects"],
    defaultdict: ["collections", "Словарь со значением по умолчанию для новых ключей", "Dict that calls a factory function for missing keys"],
    ElementTree: ["xml", "Встроенный парсер и генератор XML-деревьев", "Built-in XML tree parser and serializer", "xml.etree.elementtree.html#xml.etree.ElementTree.ElementTree"],
    BytesIO: ["io", "Поток байтов в памяти с интерфейсом файла", "In-memory byte stream with a file-like interface"],
    StringIO: ["io", "Текстовый поток в памяти с интерфейсом файла", "In-memory text stream with a file-like interface"],
    ThreadPoolExecutor: ["concurrent", "Пул потоков для параллельного выполнения I/O-задач", "Thread pool for concurrent I/O execution", "concurrent.futures.html#concurrent.futures.ThreadPoolExecutor"],
    ProcessPoolExecutor: ["concurrent", "Пул процессов для параллельных CPU-вычислений в обход GIL", "Process pool for parallel CPU execution bypassing the GIL", "concurrent.futures.html#concurrent.futures.ProcessPoolExecutor"],
    ExitStack: ["contextlib", "Динамическое управление переменным числом контекстных менеджеров", "Dynamic management of a variable number of context managers"],
    ContextVar: ["contextvars", "Переменная контекста, изолированная для каждой async-задачи", "Context-local variable isolated per async task or thread"],
    Path: ["pathlib", "Объектно-ориентированный путь к файлу или каталогу", "Object-oriented filesystem path"],
  };

    // Сторонние пакеты/инструменты, упомянутые в описаниях, но не имеющие отдельной карточки в TOPICS:
  // "имя": ["slug_на_PyPI", "пояснение_RU", "пояснение_EN"]
  const DEP_REFS = {
    fsspec: ["fsspec", "Единый интерфейс файловых систем (S3, GCS, HTTP, ZIP) для Python", "Unified filesystem interface (S3, GCS, HTTP, ZIP) for Python"],
    maturin: ["maturin", "Инструмент сборки и публикации Python-пакетов на Rust (PyO3)", "Build and publish tool for Rust-based Python extensions (PyO3)"],
    s3fs: ["s3fs", "Файловый интерфейс к хранилищам Amazon S3 поверх fsspec", "Pythonic filesystem interface to Amazon S3 built on fsspec"],
    gcsfs: ["gcsfs", "Файловый интерфейс к Google Cloud Storage поверх fsspec", "Pythonic filesystem interface to Google Cloud Storage built on fsspec"],
    Starlette: ["starlette", "Лёгкий ASGI-фреймворк, на котором построен FastAPI", "Lightweight ASGI framework powering FastAPI"],
    FastAPI: ["fastapi", "Современный асинхронный веб-фреймворк на базе Starlette и Pydantic", "Modern async web framework built on Starlette and Pydantic"],
    Jupyter: ["jupyterlab", "Интерактивные блокноты и среда для анализа данных и вычислений", "Interactive notebooks and computing environment for data science"],
    Celery: ["celery", "Классическая распределённая очередь фоновых задач для Python", "Classic distributed task queue for Python"],
  };


    // Точечные замены и современные аналоги для конкретных функций/классов stdlib (по dt.id):
  // "dt.id": [категория, "замена", "пояснение_RU", "пояснение_EN", "цель"]
  // - категория: "stdlib" | "экосистема" | "контекст"
  // - цель: "#id_на_странице" | "имя_пакета_в_каталоге" | null
  const API_HINTS = {
    // os & os.path -> pathlib / subprocess / shutil
    "os.system": ["stdlib", "subprocess.run()", "Запускает оболочку shell (риск инъекций) и не перехватывает вывод", "Invokes a shell (injection risk) and cannot capture output", "subprocess"],
    "os.popen": ["stdlib", "subprocess.run()", "Устаревший стиль запуска процессов через текстовый пайп; используйте subprocess.run()", "Legacy pipe-based process spawning; prefer subprocess.run()", "subprocess"],
    "os.makedirs": ["stdlib", "Path.mkdir(parents=True, exist_ok=True)", "Объектный метод pathlib.Path читается чище и не требует строковых путей", "Object-oriented pathlib.Path.mkdir() is cleaner than string paths", "pathlib"],
    "os.mkdir": ["stdlib", "Path.mkdir()", "Объектный метод pathlib.Path вместо работы со строковыми путями", "Object-oriented pathlib.Path.mkdir() instead of string paths", "pathlib"],
    "os.remove": ["stdlib", "Path.unlink(missing_ok=True)", "Path.unlink() поддерживает флаг missing_ok=True без блока try/except FileNotFoundError", "Path.unlink() supports missing_ok=True without try/except FileNotFoundError", "pathlib"],
    "os.unlink": ["stdlib", "Path.unlink()", "Объектный метод pathlib.Path вместо низкоуровневого os.unlink()", "Object-oriented pathlib.Path.unlink() instead of low-level os.unlink()", "pathlib"],
    "os.rmdir": ["stdlib", "Path.rmdir()", "Объектный метод pathlib.Path (для непустых папок берите shutil.rmtree)", "Object-oriented pathlib.Path.rmdir() (use shutil.rmtree for non-empty trees)", "pathlib"],
    "os.rename": ["stdlib", "Path.rename()", "Объектный метод pathlib.Path вместо строковых путей", "Object-oriented pathlib.Path.rename() instead of string paths", "pathlib"],
    "os.replace": ["stdlib", "Path.replace()", "Атомарная замена файла через объектный API pathlib.Path", "Atomic file replacement via object-oriented pathlib.Path", "pathlib"],
    "os.listdir": ["stdlib", "Path.iterdir()", "Возвращает готовые объекты Path вместо списка имён строк (для больших папок — os.scandir)", "Yields Path objects directly instead of bare name strings (use os.scandir for huge dirs)", "pathlib"],
    "os.walk": ["stdlib", "Path.walk() / Path.rglob()", "В Python 3.12+ появился Path.walk(), а для поиска по маске удобнее Path.rglob()", "Python 3.12+ added Path.walk(), and Path.rglob() is cleaner for pattern matching", "pathlib"],
    "os.getcwd": ["stdlib", "Path.cwd()", "Возвращает сразу объект Path вместо строки", "Returns a Path object directly instead of a raw string", "pathlib"],
    "os.chmod": ["stdlib", "Path.chmod()", "Объектный метод смены прав доступа на экземпляре Path", "Object-oriented permission change directly on a Path instance", "pathlib"],
    "os.stat": ["stdlib", "Path.stat()", "Объектный метод получения метаданных файла через pathlib.Path", "Object-oriented file metadata lookup via pathlib.Path", "pathlib"],
    "os.path.join": ["stdlib", "Path / 'sub' / 'file'", "Оператор / в pathlib.Path избавляет от вложенных вызовов os.path.join()", "The / operator on pathlib.Path avoids nested os.path.join() calls", "pathlib"],
    "os.path.exists": ["stdlib", "Path.exists()", "Метод объекта Path вместо передачи строкового пути", "Method on a Path instance instead of passing string paths", "pathlib"],
    "os.path.isfile": ["stdlib", "Path.is_file()", "Метод объекта Path вместо строкового пути", "Method on a Path instance instead of passing string paths", "pathlib"],
    "os.path.isdir": ["stdlib", "Path.is_dir()", "Метод объекта Path вместо строкового пути", "Method on a Path instance instead of passing string paths", "pathlib"],
    "os.path.abspath": ["stdlib", "Path.resolve()", "Path.resolve() заодно раскрывает симлинки и нормализует путь", "Path.resolve() also resolves symlinks and normalizes the path", "pathlib"],
    "os.path.realpath": ["stdlib", "Path.resolve()", "Канонический путь с раскрытием символических ссылок через pathlib.Path", "Canonical symlink-resolved path via pathlib.Path", "pathlib"],
    "os.path.dirname": ["stdlib", "Path.parent", "Свойство .parent у объекта Path вместо вызова функции над строкой", "The .parent property on Path instead of wrapping strings in function calls", "pathlib"],
    "os.path.basename": ["stdlib", "Path.name", "Свойство .name у объекта Path вместо строковых функций", "The .name property on Path instead of string helpers", "pathlib"],
    "os.path.splitext": ["stdlib", "Path.suffix / Path.stem", "Свойства .suffix и .stem у Path избавляют от распаковки кортежа [0]/[1]", "Path.suffix and Path.stem avoid error-prone tuple indexing [0]/[1]", "pathlib"],
    "os.path.expanduser": ["stdlib", "Path.expanduser() / Path.home()", "Удобнее и нагляднее через методы объекта Path", "Cleaner and more readable via Path instance methods", "pathlib"],

    // datetime и time
    "datetime.datetime.today": ["stdlib", "datetime.now()", "Не принимает часовой пояс tz; в современном коде используйте datetime.now(timezone.utc) или ZoneInfo", "Accepts no tz argument; prefer datetime.now(timezone.utc) or ZoneInfo in modern code", "#datetime.datetime.now"],
    "datetime.datetime.utcnow": ["stdlib", "datetime.now(timezone.utc)", "Возвращает naive UTC и помечен deprecated в Python 3.12 — передавайте timezone.utc в datetime.now()", "Returns naive UTC and is deprecated since 3.12 — pass timezone.utc to datetime.now()", "#datetime.datetime.now"],
    "datetime.datetime.utcfromtimestamp": ["stdlib", "datetime.fromtimestamp(ts, timezone.utc)", "Возвращает naive UTC и помечен deprecated в 3.12 — передавайте tz=timezone.utc в fromtimestamp()", "Returns naive UTC and is deprecated since 3.12 — pass tz=timezone.utc to fromtimestamp()", "#datetime.datetime.fromtimestamp"],
    "datetime.datetime.utctimetuple": ["stdlib", "dt.astimezone(timezone.utc).timetuple()", "На naive-объектах даёт неверный сдвиг, если системный пояс не UTC; лучше привести к aware UTC", "Produces misleading results on naive objects when system timezone is not UTC; normalize to aware UTC first", "#datetime.datetime.astimezone"],
    "time.time": ["контекст", "time.perf_counter() / time.monotonic()", "Для замеров длительности и таймаутов не используйте time.time() (системные часы могут переводиться) — берите perf_counter() или monotonic()", "Never use time.time() to measure durations or timeouts (wall clocks can jump) — use perf_counter() or monotonic()", "#time.perf_counter"],

    // urllib -> httpx / requests / yarl
    "urllib.request.urlopen": ["полная замена", "httpx.get() / requests.get()", "Нет пулов соединений, сессий, HTTP/2 и удобного разбора JSON — в прикладном коде берите httpx или requests", "No connection pooling, sessions, HTTP/2 or .json() helper — use httpx or requests in application code", "httpx"],
    "urllib.request.urlretrieve": ["полная замена", "httpx.stream() / requests", "В самой документации помечен как унаследованный интерфейс (legacy) — для скачивания файлов используйте потоковый httpx.stream()", "Documented as a legacy interface — use streaming httpx.stream() for reliable file downloads", "httpx"],
    "urllib.parse.urlparse": ["полная замена", "yarl.URL", "Возвращает громоздкий именованный кортеж строк; для удобной сборки и правки URL и query-параметров берите yarl.URL", "Returns a clunky string namedtuple; use yarl.URL for immutable URL building and query manipulation", "yarl"],
    "urllib.parse.urljoin": ["полная замена", "yarl.URL / 'path'", "Легко теряет последний сегмент базового URL без завершающего слэша; в yarl.URL пути соединяются безопасно через /", "Easily drops the last base path segment without a trailing slash; yarl.URL joins paths safely with /", "yarl"],

    // random и hashlib (безопасность и контекст)
    "random.random": ["контекст", "secrets.token_bytes() / SystemRandom", "Предсказуемый генератор Mersenne Twister — если нужны токены, ключи или сессии, используйте модуль secrets", "Predictable Mersenne Twister PRNG — if you need tokens, keys or session IDs, use the secrets module", "secrets"],
    "random.randint": ["контекст", "secrets.randbelow()", "Не подходит для генерации PIN-кодов и одноразовых кодов подтверждения — используйте secrets.randbelow()", "Unsuitable for PINs and one-time verification codes — use secrets.randbelow() instead", "secrets"],
    "random.choice": ["контекст", "secrets.choice()", "Для генерации паролей и случайных токенов из алфавита берите исключительно secrets.choice()", "For generating passwords and random tokens from an alphabet, always use secrets.choice()", "secrets"],
    "random.choices": ["контекст", "secrets.choice() в цикле", "Предсказуем — для случайных паролей или секретных строк собирайте символы через secrets.choice()", "Predictable — assemble secret strings or passwords using secrets.choice() instead", "secrets"],
    "hashlib.md5": ["контекст", "hashlib.sha256() / blake3", "Криптографически взломан (возможны коллизии) — годится только для некриптографических контрольных сумм, но не для подписей и паролей", "Cryptographically broken (collision attacks) — use only for non-security checksums, never for integrity or passwords", "#hashlib.sha256"],
    "hashlib.sha1": ["контекст", "hashlib.sha256() / blake3", "Уязвим к коллизиям — для проверки целостности и подписей используйте SHA-256, BLAKE2 или blake3", "Vulnerable to collision attacks — use SHA-256, BLAKE2 or blake3 for integrity and signatures", "#hashlib.sha256"],
    "hashlib.pbkdf2_hmac": ["расширение задачи", "argon2-cffi (Argon2id)", "Уступает современному алгоритму Argon2id, устойчивому к перебору на GPU/ASIC — для новых систем хранения паролей берите argon2-cffi", "Superseded by modern GPU/ASIC-resistant Argon2id — prefer argon2-cffi for new password storage", "argon2-cffi"],

    // tempfile
    "tempfile.mktemp": ["stdlib", "NamedTemporaryFile / mkstemp()", "Уязвим к состоянию гонки (TOCTOU) и помечен deprecated — используйте NamedTemporaryFile или TemporaryDirectory", "Vulnerable to race conditions (TOCTOU) and deprecated — use NamedTemporaryFile or TemporaryDirectory", "#tempfile.NamedTemporaryFile"],
    "tempfile.mkstemp": ["stdlib", "NamedTemporaryFile()", "Возвращает сырой числовой дескриптор ОС, который нужно закрывать и удалять вручную; в обычном коде удобнее NamedTemporaryFile", "Returns a raw OS file descriptor that you must close and unlink manually; NamedTemporaryFile is cleaner", "#tempfile.NamedTemporaryFile"],
    // xml и html
    "xml.etree.ElementTree.parse": ["компаньон", "defusedxml.ElementTree.parse()", "Уязвим к XXE и XML-бомбам при чтении файлов из недоверенных источников — берите defusedxml", "Vulnerable to XXE and XML bombs when parsing untrusted files — use defusedxml instead", "defusedxml"],
    "xml.etree.ElementTree.fromstring": ["компаньон", "defusedxml.ElementTree.fromstring()", "Небезопасно на внешних XML-строках без защиты от расширения сущностей — используйте defusedxml", "Unsafe on untrusted XML strings without entity-expansion limits — use defusedxml", "defusedxml"],
    "html.parser.HTMLParser": ["полная замена", "beautifulsoup4 / selectolax", "Низкоуровневый событийный парсер без построения дерева и CSS-селекторов", "Low-level event-driven parser with no DOM tree or CSS selector queries", "beautifulsoup4"],

    // pickle и json
    "pickle.loads": ["полная замена", "msgspec / pydantic / json", "Никогда не вызывайте на недоверенных данных — формат pickle допускает выполнение произвольного кода (RCE)", "Never call on untrusted bytes — pickle allows arbitrary code execution (RCE)", "msgspec"],
    "pickle.load": ["полная замена", "msgspec / pydantic / json", "Небезопасно загружать pickle-файлы из внешних источников (риск RCE); используйте json или msgspec", "Unsafe to load pickle files from untrusted sources (RCE risk); prefer json or msgspec", "msgspec"],
    "json.dumps": ["ускоритель / drop-in", "orjson.dumps() / msgspec", "На горячих API-путях медленнее orjson/msgspec и не умеет сериализовать datetime, UUID и dataclass без default=", "On hot API paths, slower than orjson/msgspec and lacks native datetime/UUID/dataclass support", "orjson"],

    // re и difflib
    "re.match": ["stdlib", "re.search() / re.fullmatch()", "Проверяет совпадение только с самого начала строки (частая причина багов) — в Python 3.15 помечен soft deprecated", "Matches only at the very start of the string (a frequent bug source) — soft deprecated in Python 3.15", "#re.search"],
    "re.Pattern.match": ["stdlib", "Pattern.search() / fullmatch()", "Совпадает только с начала позиции pos; для всей строки берите fullmatch(), для поиска — search()", "Matches only at pos; use fullmatch() for whole-string checks or search() to find anywhere", "#re.Pattern.search"],
    "difflib.get_close_matches": ["полная замена", "rapidfuzz.process.extract()", "Квадратичная сложность на больших списках строк — rapidfuzz на C++ работает в десятки раз быстрее", "Quadratic scaling on large string lists — C++-backed rapidfuzz is orders of magnitude faster", "rapidfuzz"],

    // functools и itertools
    "functools.lru_cache": ["компаньон", "cachetools.TTLCache", "Хранит записи бесконечно (пока не вытеснятся по размеру) и не поддерживает время жизни (TTL)", "Retains entries indefinitely until evicted by size and supports no time-to-live (TTL)", "cachetools"],
    "functools.reduce": ["stdlib", "sum() / any() / all() / цикл for", "Для сложения, поиска и проверок встроенные sum(), any(), all() или явный цикл читаются гораздо понятнее", "For sums, reductions and predicates, built-in sum(), any(), all() or an explicit loop are far clearer", "functions.html#sum"],

    // asyncio и threading
    "asyncio.gather": ["stdlib", "asyncio.TaskGroup() (3.11+)", "При ошибке в одной задаче gather() по умолчанию не отменяет остальные; TaskGroup надёжнее управляет временем жизни", "On failure in one task, gather() does not cancel siblings by default; TaskGroup manages lifetimes safely", "asyncio-task.html#asyncio.TaskGroup"],
    "asyncio.wait_for": ["stdlib", "asyncio.timeout() (3.11+)", "Контекстный менеджер `async with asyncio.timeout(5):` удобнее для ограничения целого блока из нескольких await", "The `async with asyncio.timeout(5):` context manager cleanly bounds an entire block of awaits", "asyncio-task.html#asyncio.timeout"],
    "asyncio.get_event_loop": ["stdlib", "asyncio.run() / get_running_loop()", "В современном asyncio для запуска верхнего уровня берите asyncio.run(), а внутри корутин — get_running_loop()", "In modern asyncio use asyncio.run() as entry point and get_running_loop() inside coroutines", "asyncio-eventloop.html#asyncio.get_running_loop"],
    "threading.Thread": ["stdlib", "ThreadPoolExecutor / asyncio", "Для пула I/O-задач со сбором результатов и исключений удобнее concurrent.futures.ThreadPoolExecutor", "For I/O worker pools collecting results and exceptions, concurrent.futures.ThreadPoolExecutor is cleaner", "concurrent.futures.html#concurrent.futures.ThreadPoolExecutor"],

    // sqlite3 и subprocess
    "sqlite3.connect": ["компаньон", "aiosqlite.connect() (в async)", "Синхронное соединение блокирует event loop в asyncio-приложениях — для async используйте aiosqlite", "Synchronous connections block the event loop in asyncio apps — use aiosqlite in async code", "aiosqlite"],
    "subprocess.call": ["stdlib", "subprocess.run(..., check=True)", "Устаревший высокоуровневый вызов из Python 2; используйте универсальный subprocess.run()", "Legacy Python 2 era helper; use the unified subprocess.run() API instead", "#subprocess.run"],
    "subprocess.check_output": ["stdlib", "subprocess.run(..., capture_output=True, check=True)", "Все возможности check_output покрывает единый subprocess.run() с более гибким управлением потоками", "All check_output capabilities are covered by unified subprocess.run() with richer stream control", "#subprocess.run"],

          // shutil, glob, pathlib
    "shutil.copyfile": ["stdlib", "shutil.copy2() / Path.copy() (3.14+)", "copyfile() не копирует права доступа и метаданные; в Python 3.14+ есть объектный метод Path.copy()", "copyfile() drops permissions and metadata; Python 3.14+ adds object-oriented Path.copy()", "pathlib.html#pathlib.Path.copy"],
    "shutil.move": ["stdlib", "Path.move() (3.14+) / Path.replace()", "В Python 3.14+ перемещение путей доступно прямо как метод объекта Path.move()", "In Python 3.14+, moving paths is built directly into Path.move()", "pathlib.html#pathlib.Path.move"],
    "glob.glob": ["stdlib", "Path.glob() / wcmatch", "Возвращает список строк вместо итератора объектов Path; для исключений (!pattern) берите wcmatch", "Returns a list of strings instead of Path objects; reach for wcmatch when you need !pattern negations", "pathlib.html#pathlib.Path.glob"],

    // csv, json, logging
    "csv.reader": ["полная замена", "polars.read_csv() / duckdb", "Читает всё как строки без типов и фильтрации; для аналитики и больших таблиц в разы быстрее polars или duckdb", "Reads everything as untyped strings; polars or duckdb are vastly faster for tabular analytics", "polars"],
    "logging.basicConfig": ["полная замена", "structlog / loguru", "Подходит только для простых скриптов; для JSON-логов с контекстом берите structlog, а для быстрого старта — loguru", "Fine for quick scripts; use structlog for structured JSON logs or loguru for batteries-included setup", "structlog"],

    // collections, itertools, typing
    "collections.namedtuple": ["stdlib", "typing.NamedTuple / @dataclass(frozen=True)", "Не поддерживает аннотации типов и значения по умолчанию так удобно, как typing.NamedTuple или @dataclass(slots=True)", "Lacks clean type annotations and defaults compared to typing.NamedTuple or @dataclass(slots=True)", "dataclasses.html#dataclasses.dataclass"],
    "collections.OrderedDict": ["stdlib", "встроенный dict (3.7+)", "Обычный dict сохраняет порядок вставки с Python 3.7+; OrderedDict нужен только ради move_to_end() или сравнения с учётом порядка", "Plain dict preserves insertion order since Python 3.7+; OrderedDict is only needed for move_to_end() or order-sensitive equality", "stdtypes.html#dict"],
    "itertools.islice": ["stdlib", "itertools.batched() (3.12+)", "Если вы нарезаете поток на равные куски (чанки), в Python 3.12+ есть готовый itertools.batched()", "If you are chunking an iterable into fixed-size batches, Python 3.12+ provides itertools.batched()", "#itertools.batched"],
    "typing.Union": ["stdlib", "X | Y (3.10+)", "В Python 3.10+ оператор | читается короче и не требует импорта из typing", "In Python 3.10+, the | operator is cleaner and requires no import from typing", "stdtypes.html#types-union"],
    "typing.Optional": ["stdlib", "X | None (3.10+)", "В Python 3.10+ запись `str | None` короче и нагляднее, чем `Optional[str]`", "In Python 3.10+, `str | None` is shorter and clearer than `Optional[str]`", "stdtypes.html#types-union"],
    "typing.TypedDict": ["полная замена", "pydantic.BaseModel / msgspec.Struct", "TypedDict проверяется только статически линтером и не валидирует реальные данные во время выполнения", "TypedDict is checked statically only and performs zero runtime validation on incoming data", "pydantic"],

    // ssl, socket, tarfile, zipfile
    "ssl._create_unverified_context": ["контекст", "ssl.create_default_context() / truststore", "Отключает проверку TLS-сертификатов (уязвимость MITM); для корпоративных сертификатов используйте truststore", "Disables TLS certificate verification (MITM vulnerability); use truststore for corporate CAs", "truststore"],
    "socket.create_connection": ["полная замена", "anyio.connect_tcp() / httpx", "Блокирует поток и требует ручного управления буферами; для HTTP берите httpx, для async-потоков — anyio", "Blocks the thread and requires manual framing; use httpx for HTTP or anyio for async streams", "anyio"],
    "tarfile.TarFile.extractall": ["контекст", "extractall(..., filter='data') (3.12+)", "Без параметра filter='data' распаковка архивов из ненадёжных источников уязвима к перезаписи файлов (Path Traversal)", "Without filter='data', extracting untrusted archives is vulnerable to arbitrary file overwrite (path traversal)", "#tarfile.data_filter"],
    "zipfile.ZipFile.extractall": ["контекст", "проверка путей (Zip Slip)", "Не проверяет выход путей за пределы целевого каталога (`..`) на архивах от пользователей — валидируйте пути перед распаковкой", "Does not guard against `..` path traversal on untrusted archives — validate member paths before extracting", "#zipfile.ZipFile.open"],

    // pprint, copy, unittest, sys, importlib
    "pprint.pprint": ["расширение задачи", "rich.pretty.pprint()", "Не подсвечивает синтаксис и типы цветами — для наглядного вывода в терминале гораздо удобнее rich", "Lacks syntax coloring and type styling — rich.pretty.pprint is much nicer for terminal debugging", "rich"],
    "copy.deepcopy": ["stdlib", "dataclasses.replace() / model_copy()", "Медленно обходит весь граф объектов; для структур данных быстрее и безопаснее создавать обновлённую копию через replace()", "Slowly traverses the entire object graph; for structured records, dataclasses.replace() or model_copy() is faster", "dataclasses.html#dataclasses.replace"],
    "unittest.TestCase": ["полная замена", "pytest (обычные функции + assert)", "Требует наследования классов и методов self.assert*; в современных проектах стандартом стал pytest", "Requires class inheritance and self.assert* methods; pytest functions with plain assert are the modern default", "pytest"],
    "sys.exit": ["stdlib", "raise SystemExit() / click / typer", "В библиотечном коде лучше выбрасывать исключения, а для CLI-приложений использовать typer или click", "Avoid calling sys.exit() inside libraries; raise exceptions or use typer / click for CLIs", "typer"],
    "importlib.resources.read_text": ["stdlib", "importlib.resources.files() (3.9+)", "Функции верхнего уровня read_text/open_text устарели в пользу объектного API `files(pkg).joinpath(...).read_text()`", "Top-level read_text/open_text helpers are superseded by `files(pkg).joinpath(...).read_text()`", "#importlib.resources.files"],
    "importlib.resources.path": ["stdlib", "importlib.resources.as_file(files(...))", "Используйте связку `as_file(files(pkg) / 'file')` для безопасного доступа к файлам внутри zip-пакетов", "Use `as_file(files(pkg) / 'file')` to safely access package data files inside zipped wheels", "#importlib.resources.as_file"],
    "base64.b64encode": ["ускоритель / drop-in", "pybase64.b64encode()", "На многомегабайтных буферах SIMD-реализация в pybase64 работает в несколько раз быстрее стандартного base64", "On multi-megabyte buffers, pybase64's SIMD implementation runs several times faster than stdlib base64", "pybase64"],
    "dataclasses.dataclass": ["полная замена", "pydantic.BaseModel / msgspec.Struct", "Не проверяет типы данных при создании объекта — если данные приходят из JSON/API, используйте pydantic или msgspec", "Performs no runtime type validation — use pydantic or msgspec when parsing external JSON or API payloads", "pydantic"],
    "__future__.annotations": ["stdlib", "PEP 649 / 749 (встроено в 3.14+)", "В Python 3.14+ отложенное вычисление аннотаций работает из коробки без `from __future__ import annotations`", "In Python 3.14+, deferred annotation evaluation works out of the box without `from __future__ import annotations`", "annotationlib.html"],

          // pathlib и shutil
    "pathlib.Path.open": ["stdlib", "Path.read_text() / write_text()", "Для чтения или записи всего файла целиком однострочники read_text(encoding='utf-8') и write_text() короче блока with", "For reading or writing an entire file at once, read_text(encoding='utf-8') and write_text() are shorter than a with block", "#pathlib.Path.read_text"],
    "shutil.copy": ["stdlib", "shutil.copy2() / Path.copy() (3.14+)", "copy() не сохраняет время модификации и метаданные файла — обычно лучше copy2() или Path.copy()", "copy() drops file timestamps and metadata — prefer copy2() or Path.copy() in most cases", "#shutil.copy2"],
    "shutil.rmtree": ["контекст", "rmtree(..., onexc=...)", "Уничтожает дерево каталогов без корзины; с Python 3.12 используйте обработчик ошибок onexc= вместо устаревшего onerror=", "Permanently deletes directory trees; since Python 3.12 use onexc= instead of deprecated onerror=", "#shutil.rmtree"],

    // inspect и warnings
    "inspect.getargspec": ["stdlib", "inspect.signature()", "Удалена в Python 3.11; для разбора параметров с поддержкой keyword-only и аннотаций используйте inspect.signature()", "Removed in Python 3.11; use inspect.signature() for keyword-only parameters and annotations", "#inspect.signature"],
    "inspect.getfullargspec": ["stdlib", "inspect.signature()", "Сохранена только для совместимости со старым кодом; для нового кода всегда берите inspect.signature()", "Kept for backwards compatibility only; always use inspect.signature() in new code", "#inspect.signature"],
    "inspect.stack": ["контекст", "sys._getframe() / traceback.extract_stack()", "inspect.stack() читает и парсит строки исходника для каждого кадра — не вызывайте его на горячем пути", "inspect.stack() reads and parses source lines for every frame — avoid calling it on hot paths", "traceback.html#traceback.extract_stack"],
    "warnings.warn": ["stdlib", "warnings.warn(..., stacklevel=2)", "Без stacklevel=2 предупреждение указывает на строку внутри вашей библиотеки, а не на место вызова в коде пользователя", "Without stacklevel=2, the warning points inside your library instead of the caller's line", "#warnings.warn"],

    // string, email, smtplib, imaplib, http
    "string.Template": ["расширение задачи", "Jinja2 (для сложных шаблонов)", "Template подходит только для простой подстановки $var; для циклов, условий и HTML с автоэкранированием берите Jinja2", "Template only handles basic $var substitution; use Jinja2 for loops, conditionals and auto-escaped HTML", "Jinja2"],
    "email.mime.text.MIMEText": ["stdlib", "email.message.EmailMessage", "Устаревший legacy-API из Python 2; современный класс EmailMessage проще обрабатывает вложения, UTF-8 и HTML", "Legacy Python 2 era API; modern EmailMessage handles attachments, UTF-8 and HTML much cleaner", "#email.message.EmailMessage"],
    "email.mime.multipart.MIMEMultipart": ["stdlib", "email.message.EmailMessage", "Вместо ручной сборки MIMEMultipart используйте EmailMessage с методами set_content() и add_attachment()", "Instead of assembling MIMEMultipart by hand, use EmailMessage.set_content() and add_attachment()", "#email.message.EmailMessage"],
    "smtplib.SMTP": ["полная замена", "aiosmtplib.SMTP (в async)", "Блокирует поток на время сетевого обмена; в asyncio-сервисах используйте неблокирующий aiosmtplib", "Blocks the thread during network I/O; use non-blocking aiosmtplib inside asyncio services", "aiosmtplib"],
    "imaplib.IMAP4_SSL": ["полная замена", "imap-tools (MailBox)", "Возвращает сырые кортежи протокола IMAP; для поиска писем и скачивания вложений гораздо удобнее imap-tools", "Returns raw IMAP protocol tuples; imap-tools is far cleaner for searching messages and downloading attachments", "imap-tools"],
    "http.client.HTTPSConnection": ["полная замена", "httpx.Client / requests.Session", "Низкоуровневый клиент без автоматических редиректов, кук, повторов и удобного декодирования JSON", "Low-level HTTP client lacking automatic redirects, cookies, retries and JSON decoding", "httpx"],

    // enum, ast, decimal, types
    "enum.Enum": ["stdlib", "enum.StrEnum (3.11+) / IntEnum", "Если значения перечисления — строки для JSON, конфигов или логов, удобнее наследовать от StrEnum", "When enum members represent strings for JSON, configs or logs, subclass StrEnum directly", "#enum.StrEnum"],
    "ast.parse": ["контекст", "ast.literal_eval() (для данных)", "Если нужно безопасно распарсить строку со словарём/списком/числом от пользователя, берите literal_eval() без компиляции кода", "If you only need to safely parse a literal dict/list/number string, use literal_eval() instead", "#ast.literal_eval"],
    "decimal.Decimal": ["контекст", "Decimal('0.10') из строки", "Никогда не передавайте двоичный float вроде Decimal(0.1) — создавайте Decimal только из строки или целого числа", "Never construct from a binary float like Decimal(0.1) — always pass a string or integer", "#decimal.Decimal"],
    "types.SimpleNamespace": ["stdlib", "@dataclass(slots=True)", "SimpleNamespace не проверяет имена полей при опечатках; для фиксированной схемы объекта лучше @dataclass(slots=True)", "SimpleNamespace does not catch typos in attribute names; prefer @dataclass(slots=True) for fixed schemas", "dataclasses.html#dataclasses.dataclass"],
    "functools.partial": ["stdlib", "lambda / замыкание (для простых случаев)", "partial удобен для сериализации и интроспекции сигнатуры, но при фиксации ключевых аргументов проверяйте имена параметров", "partial shines for pickling and signature inspection, though keyword binding still checks names at call time", "#functools.partial"],

          // threading и multiprocessing
    "threading.Lock": ["контекст", "with lock: (контекстный менеджер)", "Всегда захватывайте блокировку через `with lock:`, а не ручные acquire()/release(), иначе исключение оставит её заблокированной навсегда", "Always use `with lock:` rather than manual acquire()/release() so exceptions never leave the lock stuck", "#threading.Lock"],
    "multiprocessing.Pool": ["stdlib", "concurrent.futures.ProcessPoolExecutor", "ProcessPoolExecutor даёт современный унифицированный API Future, as_completed() и одинаковый интерфейс с потоками", "ProcessPoolExecutor provides a modern unified Future API, as_completed() and symmetry with threads", "concurrent.futures.html#concurrent.futures.ProcessPoolExecutor"],
    "multiprocessing.Process": ["контекст", "if __name__ == '__main__':", "На Windows и macOS (режим spawn) запуск без защиты `if __name__ == '__main__':` приводит к бесконечному порождению процессов", "On Windows and macOS (spawn mode), omitting the `if __name__ == '__main__':` guard causes recursive process spawning", "#multiprocessing.Process"],

    // logging и hmac
    "logging.debug": ["контекст", "logging.getLogger(__name__)", "Вызовы корневого логгера logging.info()/debug() неявно запускают basicConfig() — в модулях и библиотеках всегда создавайте именованный getLogger(__name__)", "Root logging.info()/debug() calls implicitly trigger basicConfig() — always use named getLogger(__name__) in modules", "#logging.getLogger"],
    "hmac.new": ["контекст", "hmac.compare_digest()", "При проверке полученной подписи HMAC никогда не сравнивайте строки через `==` — используйте compare_digest() против атак по времени", "When verifying an incoming HMAC signature, never compare strings with `==` — always use compare_digest()", "#hmac.compare_digest"],

    // statistics и binascii
    "statistics.mean": ["stdlib", "statistics.fmean() (3.8+)", "fmean() конвертирует числа во float на C и работает заметно быстрее обычного mean() на больших выборках", "fmean() converts inputs to float in C and runs significantly faster than mean() on larger datasets", "#statistics.fmean"],
    "binascii.hexlify": ["stdlib", "bytes.hex() / bytes.fromhex()", "В современном Python перевод байтов в hex и обратно встроен прямо в методы `data.hex()` и `bytes.fromhex(s)`", "In modern Python, hex encoding and decoding are built directly into `data.hex()` and `bytes.fromhex(s)`", "stdtypes.html#bytes.hex"],
    "binascii.unhexlify": ["stdlib", "bytes.fromhex()", "Метод `bytes.fromhex()` читается проще, игнорирует пробелы и не требует импорта binascii", "The `bytes.fromhex()` classmethod reads cleaner, ignores whitespace and needs no binascii import", "stdtypes.html#bytes.fromhex"],

    // pkgutil, sysconfig, zipapp
    "pkgutil.get_data": ["stdlib", "importlib.resources.files()", "В современном Python доступ к файлам данных внутри установленного пакета делают через `importlib.resources.files(pkg).joinpath(...)`", "In modern Python, reading package data files is done via `importlib.resources.files(pkg).joinpath(...)`", "importlib.resources.html#importlib.resources.files"],
    "zipapp.create_archive": ["полная замена", "shiv / pex (если нужны пакеты PyPI)", "zipapp упаковывает только чистый Python без зависимостей с PyPI и C-расширений — для самодостаточных архивов берите shiv или pex", "zipapp bundles pure-Python code without PyPI dependencies or C extensions — use shiv or pex for full bundles", "shiv"],

    // signal, ipaddress, weakref, webbrowser, tempfile
    "signal.signal": ["stdlib", "loop.add_signal_handler() (в asyncio)", "Внутри asyncio-приложений вместо обычного signal.signal() используйте loop.add_signal_handler(), чтобы безопасно планировать корутины", "Inside asyncio applications, prefer loop.add_signal_handler() over signal.signal() to safely schedule coroutines", "asyncio-eventloop.html#asyncio.loop.add_signal_handler"],
    "ipaddress.ip_network": ["контекст", "ip_network(..., strict=False)", "По умолчанию ip_network('192.168.1.5/24') выбрасывает ValueError из-за установленных битов хоста — передавайте strict=False для парсинга адреса с маской", "By default ip_network('192.168.1.5/24') raises ValueError if host bits are set — pass strict=False for interface CIDR strings", "#ipaddress.ip_network"],
    "weakref.ref": ["stdlib", "weakref.finalize() / WeakValueDictionary", "Для очистки ресурсов при удалении объекта weakref.finalize() надёжнее колбэка в weakref.ref(), а для кэшей удобнее WeakValueDictionary", "For resource cleanup on garbage collection, weakref.finalize() is safer than weakref.ref() callbacks, and WeakValueDictionary fits caches", "#weakref.finalize"],
    "webbrowser.open": ["контекст", "webbrowser.open_new_tab()", "На headless-серверах без графической среды webbrowser.open() может запустить консольный браузер (lynx/w3m) — проверяйте окружение в серверных утилитах", "On headless servers without a GUI, webbrowser.open() may launch a terminal browser (lynx/w3m) — guard against headless environments", "#webbrowser.open_new_tab"],
    "tempfile.TemporaryFile": ["stdlib", "NamedTemporaryFile / SpooledTemporaryFile", "TemporaryFile на Unix не имеет имени в файловой системе — если путь нужно передать внешней CLI-утилите, используйте NamedTemporaryFile", "TemporaryFile has no filesystem path on Unix — use NamedTemporaryFile when passing a filename to external tools", "#tempfile.NamedTemporaryFile"],
    "json.loads": ["ускоритель / drop-in", "orjson.loads() / msgspec.json.decode()", "Для разбора больших JSON-ответов или валидации входных данных по схеме заметно быстрее orjson и msgspec", "For decoding large JSON payloads or validating schemas on the fly, orjson and msgspec are much faster", "msgspec"],
    "re.compile": ["контекст", "re2.compile() (для шаблонов от пользователей)", "На сложных пользовательских регулярках стандартный re подвержен зависаниям (ReDoS) — для недоверенных шаблонов берите google-re2", "On untrusted user regexes, stdlib re can suffer from catastrophic backtracking (ReDoS) — use google-re2 for user patterns", "re2"],
    "pathlib.Path.glob": ["надмножество", "wcmatch.glob (для исключений !pattern)", "Встроенный Path.glob() не поддерживает исключающие маски `!*.tmp` и расширенные скобки — для сложных фильтров берите wcmatch", "Built-in Path.glob() lacks negation patterns like `!*.tmp` and brace expansion — reach for wcmatch for complex filters", "wcmatch"],

          // subprocess и sqlite3
    "subprocess.Popen": ["stdlib", "subprocess.run() (для простых задач)", "Popen нужен только для потокового чтения stdout на лету; если достаточно дождаться завершения команды, берите subprocess.run()", "Popen is only needed for live stdout streaming; when waiting for completion, subprocess.run() is safer and simpler", "#subprocess.run"],
    "sqlite3.Connection.execute": ["контекст", "параметры (?, ?) вместо f-строк", "Никогда не подставляйте пользовательские данные в SQL через f-строки — передавайте кортеж или словарь параметров `(val,)` против SQL-инъекций", "Never interpolate user input into SQL via f-strings — always pass parameter placeholders `(val,)` to prevent SQL injection", "#sqlite3.Cursor.execute"],

    // tarfile и zipfile
    "tarfile.open": ["контекст", "extractall(..., filter='data') (3.12+)", "При распаковке внешних tar-архивов всегда передавайте `filter='data'`, чтобы заблокировать перезапись системных файлов и опасные ссылки", "When extracting external tar archives, always pass `filter='data'` to block path traversal and unsafe links", "#tarfile.data_filter"],
    "zipfile.ZipFile": ["контекст", "проверка имён файлов перед extract", "В отличие от tarfile, ZipFile не имеет встроенного filter='data' — проверяйте, что целевой путь лежит внутри каталога распаковки", "Unlike tarfile, ZipFile lacks a built-in filter='data' — verify resolved member paths stay inside the target directory", "#zipfile.ZipFile.open"],

    // терминал и REPL: curses, readline, cmd, doctest
    "curses.wrapper": ["полная замена", "textual / rich", "Низкоуровневое управление терминалом на базе ncurses не работает на Windows без windows-curses — для современных TUI берите textual", "Low-level ncurses terminal control lacks out-of-the-box Windows support — use textual for modern TUIs", "textual"],
    "readline.parse_and_bind": ["полная замена", "prompt_toolkit", "Работает только в Unix-терминалах с GNU Readline/libedit; для кроссплатформенного автодополнения и меню используйте prompt_toolkit", "Limited to Unix terminals with GNU Readline/libedit; use prompt_toolkit for cross-platform completion and menus", "prompt_toolkit"],
    "cmd.Cmd": ["полная замена", "prompt_toolkit / typer", "Подходит только для простых построчных оболочек без подсветки и выпадающих подсказок; для богатого CLI/REPL берите prompt_toolkit", "Suited only for basic line-oriented shells without syntax highlighting or completion menus — use prompt_toolkit", "prompt_toolkit"],
    "doctest.testmod": ["полная замена", "pytest --doctest-modules", "В реальных проектах удобнее запускать doctest через pytest, чтобы объединить их с обычными тестами, фикстурами и отчётом покрытия", "In real projects, run doctests via pytest to unify them with fixtures, unit tests and coverage reports", "pytest"],

    // GUI, звук, справка: tkinter, wave, pydoc
    "tkinter.Tk": ["полная замена", "PySide6 / flet", "Подходит для простых внутренних утилит без установок, но для современных десктоп-приложений с таблицами и стилями берите PySide6 или flet", "Great for quick zero-dependency utilities, while modern desktop apps with rich widgets favor PySide6 or flet", "PySide6"],
    "wave.open": ["расширение задачи", "soundfile.read() / write()", "Читает только несжатый PCM WAV и возвращает сырые байты; для FLAC, OGG и прямой работы с массивами NumPy берите soundfile", "Supports uncompressed PCM WAV bytes only; use soundfile for FLAC, OGG and direct NumPy array I/O", "soundfile"],
    "pydoc.writedoc": ["полная замена", "sphinx / mkdocs", "Генерирует плоские HTML-страницы без навигации и руководств; для полноценной документации проекта используйте mkdocs или sphinx", "Generates flat HTML pages without guides or navigation; use mkdocs or sphinx for full project documentation", "mkdocs"],

    // sys, contextlib, zoneinfo, pathlib
    "sys.path": ["stdlib", "настройка venv / pyproject.toml", "Изменение sys.path.append(...) в коде затрудняет отладку и ломает статический анализ — настраивайте пакеты через editable-установку (`uv pip install -e .`)", "Mutating sys.path.append(...) at runtime hurts static analysis and portability — use editable installs (`uv pip install -e .`)", "uv"],
    "contextlib.suppress": ["контекст", "не глушите широкий Exception", "Передавайте в suppress() только узкие ожидаемые исключения (например, FileNotFoundError), а не общий Exception", "Only pass narrow, expected exceptions (such as FileNotFoundError) to suppress(), never broad Exception", "#contextlib.suppress"],
    "zoneinfo.ZoneInfo": ["компаньон", "пакет tzdata (для Windows / Docker)", "На Windows и в урезанных контейнерах системной базы часовых поясов IANA нет — добавьте tzdata в зависимости проекта", "Windows and minimal containers lack the system IANA timezone database — include tzdata in project dependencies", "tzdata"],
    "pathlib.Path.read_bytes": ["контекст", "потоковое Path.open('rb')", "Читает весь файл целиком в память — для многогигабайтных файлов открывайте поток через `with path.open('rb') as f:`", "Loads the entire file into RAM at once — stream multi-gigabyte files via `with path.open('rb') as f:`", "#pathlib.Path.open"],
    "urllib.parse.urlencode": ["полная замена", "httpx.Client(params=...) / yarl", "При выполнении HTTP-запросов не собирайте query-строку вручную через urlencode — передавайте словарь params= напрямую в httpx или requests", "When making HTTP requests, avoid manual query building via urlencode — pass a params= dict directly to httpx or requests", "httpx"],
    "http.server.HTTPServer": ["полная замена", "uvicorn / granian / gunicorn", "В самой документации отмечен как не предназначенный для продакшена (нет защиты от медленных клиентов и многопоточности) — берите uvicorn или granian", "Explicitly documented as unsuitable for production (no hardening or concurrency) — use uvicorn or granian instead", "uvicorn"],
    "asyncio.create_task": ["контекст", "сохраняйте ссылку или TaskGroup", "Event loop хранит только слабую ссылку на фоновую задачу — сохраняйте её в множество set или используйте asyncio.TaskGroup()", "The event loop only keeps a weak reference to background tasks — store references in a set or use asyncio.TaskGroup()", "asyncio-task.html#asyncio.TaskGroup"],

  };




  const ALL_LINKABLE = new Set([...ALL_INDEX.keys(), ...Object.keys(SYMBOL_REFS), ...Object.keys(DEP_REFS)]);

  const REF_NAMES = [...ALL_LINKABLE].sort((a, b) => b.length - a.length);
    const REF_RE = new RegExp(`(?<![A-Za-z0-9_.-])(${REF_NAMES.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![A-Za-z0-9_-])`, "g");


   let symTipEl = null;
  function hideSymTip() {
    symTipEl?.remove();
    symTipEl = null;
  }
function showSymTip(anchorEl, titleText, desc, kindLabel) {
  hideSymTip();
  symTipEl = h("div", { class: "pdn pdn-sym-tip" },
    h("i", { text: `${kindLabel} ·` }),
    h("b", { text: titleText }),
    h("span", { text: ` — ${desc}` })
  );
  paintVars(symTipEl, getPalette(isDarkTheme()));
  document.body.append(symTipEl);
  const r = anchorEl.getBoundingClientRect();
  const tr = symTipEl.getBoundingClientRect();
  const left = Math.min(Math.max(8, r.left), window.innerWidth - tr.width - 8);
  const top = r.top - tr.height - 6 >= 8 ? r.top - tr.height - 6 : r.bottom + 6;
  symTipEl.style.left = `${left}px`;
  symTipEl.style.top = `${top}px`;
}



  function renderLinkedText(text, selfName) {
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of text.matchAll(REF_RE)) {
      const name = m[1];
      if (name === selfName) continue;
      if (m.index > last) frag.append(text.slice(last, m.index));

      const sym = SYMBOL_REFS[name];
      const dep = !sym ? DEP_REFS[name] : null;
      const targetPkg = sym ? sym[0] : name;
      if (!sym && !dep && targetPkg === selfName) continue;

      if (dep) {
        const span = h("span", { class: "pdn-ref pdn-dep", text: name });
        const kindLabel = S.lang === "en" ? "PyPI package" : "пакет PyPI";
        span.addEventListener("mouseenter", () => showSymTip(span, dep[0], S.lang === "en" ? dep[2] : dep[1], kindLabel));
        span.addEventListener("mouseleave", hideSymTip);
        frag.append(span);
      } else {
        const isClass = sym && (/^[A-Z]/.test(name) || name === "deque" || name === "defaultdict");
        const link = h("span", {
          class: "pdn-ref" + (sym ? " pdn-sym" : ""),
          "data-kind": sym ? (isClass ? "C" : "ƒ") : null,
          role: "button",
          tabindex: "0",
          text: name,
          title: sym ? null : (S.lang === "en" ? `Jump to ${name}` : `Перейти к ${name}`),
          onClick: (e) => {
            e.stopPropagation();
            hideSymTip();
            if (sym) {
              const targetRel = sym[3] || `${sym[0]}.html#${sym[0]}.${name}`;
              location.href = `${base}${targetRel}`;
              return;
            }
            jumpToPackage(targetPkg, e.currentTarget);
          },
        });

        if (sym) {
          const kindLabel = S.lang === "en" ? (isClass ? "class" : "function") : (isClass ? "класс" : "функция");
          link.addEventListener("mouseenter", () => showSymTip(link, `${sym[0]}.${name}`, S.lang === "en" ? sym[2] : sym[1], kindLabel));
          link.addEventListener("mouseleave", hideSymTip);
        }
        frag.append(link);
      }
      last = m.index + name.length;


    }
    if (last < text.length) frag.append(text.slice(last));
    return frag;
  }



   function flashCard(cardEl) {
    if (!cardEl) return;
    cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
    cardEl.classList.add("pdn-flash");
    setTimeout(() => cardEl.classList.remove("pdn-flash"), 1600);
  }

  function flashDocRow(modName) {
    if (!isLibraryIndexPage) return;
    const anchor = pillRefs.find((p) => p.modName === modName)?.el?.previousElementSibling;
    if (!anchor) return;
    const prevBg = anchor.style.backgroundColor;
    const prevRadius = anchor.style.borderRadius;
    const prevPad = anchor.style.padding;
    anchor.style.backgroundColor = getPalette(isDarkTheme()).highlight;
    anchor.style.borderRadius = "4px";
    anchor.style.padding = "0 3px";
    setTimeout(() => {
      anchor.style.backgroundColor = prevBg;
      anchor.style.borderRadius = prevRadius;
      anchor.style.padding = prevPad;
    }, 1600);
  }

  function jumpToPackage(targetName, triggerEl) {
    // 1. Если карточка уже есть в открытой всплывашке, inline-блоке или каталоге — подсвечиваем на месте
    const localHost = triggerEl?.closest(`#${TOOLTIP_ID}, #${INLINE_ID}, #${MODAL_ID}`);
    if (localHost) {
      const localCard = [...localHost.querySelectorAll(".pdn-card")].find((el) => el.dataset.pkg === targetName);
      if (localCard) {
        flashCard(localCard);
        if (STDLIB_INDEX.has(targetName)) flashDocRow(targetName);
        return;
      }
    }

    // 2. Если это другой модуль stdlib на странице library/ — скроллим к строке в оглавлении, подсвечиваем её и открываем подсказку
    if (STDLIB_INDEX.has(targetName) && isLibraryIndexPage) {
      const pillRef = pillRefs.find((p) => p.modName === targetName);
      const anchor = pillRef?.el?.previousElementSibling;
      if (pillRef && anchor) {
        hideTooltipNow();
        anchor.scrollIntoView({ behavior: "smooth", block: "center" });
        flashDocRow(targetName);
        setTimeout(() => showTooltip(pillRef.el, targetName, pillRef.records), 260);
        return;
      }
    }

    // 3. Сторонний пакет или переход со страницы отдельного модуля — открываем каталог и подсвечиваем все карточки пакета
    if (tooltip.style.display === "block") hideTooltipNow();
    catalog.openCatalog();
    catalog.focusPackage(targetName);
  }

  const REPLACING_ROLES = new Set(["полная замена", "надмножество"]);

  function isOutrankedStdlib(modName, records) {
    const selfLevel = COMPLEXITY[modName];
    return records.some((rec) => {
      const self = rec.entries.find(([n, r]) => n === modName && r === "stdlib");
      const selfShare = parseShare(self?.[2]);
      if (selfShare === null) return false;
      return rec.entries.some((entry) => {
        const [n, role, share] = entry;
        if (n === modName || !REPLACING_ROLES.has(role)) return false;
        if (!getLinkedStdMods(rec.num, n, rec.entries).includes(modName)) return false;
        const otherShare = parseShare(share);
        if (otherShare === null || otherShare <= selfShare) return false;
        const otherLevel = COMPLEXITY[n];
        if (selfLevel !== undefined && otherLevel !== undefined) return otherLevel <= selfLevel;
        return true;
      });
    });
  }

  function getSelfShareInRecord(rec, modName) {
    const self = rec.entries.find(([n, r]) => n === modName && r === "stdlib");
    return parseShare(self?.[2]);
  }
  function passesShareThreshold(otherShare, selfShare) {
    const ratio = Number(S.minShare) || 0;
    if (ratio <= 0) return true;
    const otherVal = parseShare(otherShare);
    if (otherVal === null) return false;
    if (selfShare === null) return true;
    return otherVal >= selfShare * (ratio / 100);
  }
  function passesLevelThreshold(name) {
    const maxLvl = Number(S.maxLevel) || 3;
    const lvl = COMPLEXITY[name];
    return lvl === undefined || lvl <= maxLvl;
  }
  function altNamesFor(modName, records) {
    return new Set(
      records.flatMap((r) => {
        const selfShare = getSelfShareInRecord(r, modName);
        return r.entries
          .filter(([n, role, share]) =>
            role !== "stdlib" && getLinkedStdMods(r.num, n, r.entries).includes(modName) &&
            passesShareThreshold(share, selfShare) && passesLevelThreshold(n))
          .map(([n]) => n);
      })
    );
  }


  /* ---------- проверка целостности данных ---------- */
  (function validateData() {
    const issues = [];
    const seen = new Set();
    for (const [num, , entries] of TOPICS) {
      if (!TOPIC_EN[num - 1]) issues.push(`#${num}: нет английского названия темы`);
              if (!TOPIC_DESC[num]?.[0] || !TOPIC_DESC[num]?.[1]) issues.push(`#${num}: нет RU или EN описания категории`);

      for (const [name, role] of entries) {
        if (!ROLE_I18N[role]) issues.push(`#${num} ${name}: неизвестная роль «${role}»`);
        if (!(name in COMPLEXITY)) issues.push(`#${num} ${name}: нет оценки сложности`);
        if (!(name in DESC_EN)) issues.push(`#${num} ${name}: нет английского описания`);
        seen.add(name);
      }
    }
    for (const k of Object.keys(PKG)) if (!seen.has(k)) issues.push(`PKG_RAW: «${k}» нет в TOPICS`);
    for (const k of Object.keys(COMPLEXITY)) if (!seen.has(k)) issues.push(`COMPLEXITY: «${k}» нет в TOPICS`);
    for (const [key, mods] of Object.entries(EXPLICIT_LINKS)) {
      const num = Number(key.split(":")[0]);
      const topic = TOPICS.find((x) => x[0] === num);
      if (!topic) { issues.push(`EXPLICIT_LINKS ${key}: нет такой темы`); continue; }
      for (const m of mods) if (!topic[2].some(([n, r]) => n === m && r === "stdlib")) {
        issues.push(`EXPLICIT_LINKS ${key}: «${m}» не stdlib-запись этой темы`);
      }
    }
    const seenEdges = new Set();
    for (const [num, from, to, ru, en, kind] of FAMILY_EDGES) {
      const topic = TOPICS.find((x) => x[0] === num);
      if (!topic) { issues.push(`FAMILY_EDGES #${num}: нет такой темы`); continue; }
      const roleByName = new Map(topic[2].map(([n, r]) => [n, r]));
      if (!roleByName.has(from)) issues.push(`FAMILY_EDGES #${num}: «${from}» нет в теме`);
      if (!roleByName.has(to)) issues.push(`FAMILY_EDGES #${num}: «${to}» нет в теме`);
      if (from === to) issues.push(`FAMILY_EDGES #${num}: самопетля на «${from}»`);
      if (roleByName.has(from) && roleByName.has(to)) {
        const fromIsStd = roleByName.get(from) === "stdlib";
        const toIsStd = roleByName.get(to) === "stdlib";
        if (fromIsStd !== toIsStd) {
          issues.push(`FAMILY_EDGES #${num}: связь ${from} -> ${to} смешивает stdlib и PyPI (это зона пилюль ролей)`);
        }
      }
      if (!EDGE_KINDS[kind]) issues.push(`FAMILY_EDGES #${num}: неизвестный тип связи «${kind}»`);
      const edgeKey = `${num}:${from}->${to}`;
      if (seenEdges.has(edgeKey)) issues.push(`FAMILY_EDGES: дубль ${edgeKey}`);
      seenEdges.add(edgeKey);
      if (!ru || !en) issues.push(`FAMILY_EDGES ${edgeKey}: пустой текст RU или EN`);
    }

        const recTopics = new Set();
    for (const [key, note] of Object.entries(RECOMMENDED)) {
      const [numStr, name] = key.split(":");
      const num = Number(numStr);
      const topic = TOPICS.find((x) => x[0] === num);
      if (!topic) { issues.push(`RECOMMENDED ${key}: нет такой темы`); continue; }
      if (!topic[2].some(([n]) => n === name)) {
        issues.push(`RECOMMENDED ${key}: «${name}» нет в теме`);
      }
      if (recTopics.has(num)) {
        issues.push(`RECOMMENDED #${num}: больше одного «стандарта де-факто» в теме`);
      }
      recTopics.add(num);
      if (!Array.isArray(note) || !note[0] || !note[1]) {
        issues.push(`RECOMMENDED ${key}: пустое обоснование RU или EN`);
      }
    }

    const validHintKinds = new Set(["stdlib", "контекст", ...Object.keys(ROLE_I18N)]);
    for (const [apiId, tuple] of Object.entries(API_HINTS)) {
      if (!Array.isArray(tuple) || tuple.length < 4) {
        issues.push(`API_HINTS ${apiId}: некорректный формат кортежа`);
        continue;
      }
      const [kind, repl, ruDesc, enDesc, target] = tuple;
      if (!validHintKinds.has(kind)) issues.push(`API_HINTS ${apiId}: неизвестная категория «${kind}»`);
      if (!repl) issues.push(`API_HINTS ${apiId}: пустая подпись замены`);
      if (!ruDesc || !enDesc) issues.push(`API_HINTS ${apiId}: пустой текст RU или EN`);
      if (target && !target.startsWith("#") && !/\.html(?:#|$)/.test(target) && !ALL_INDEX.has(target)) {
        issues.push(`API_HINTS ${apiId}: целевой пакет «${target}» не найден в ALL_INDEX`);
      }
    }

    if (issues.length) console.warn(`[Python Docs Navigator] ${t("dataIssues")} (${issues.length}):\n` + issues.join("\n"));
  })();


  /* ====================================================================
   *  ТЕМА / ПАЛИТРА
   * ==================================================================== */

  function isDarkTheme() {
    if (S.theme === "dark") return true;
    if (S.theme === "light") return false;
    const html = document.documentElement;
    const body = document.body;
    const attr = (html.getAttribute("data-theme") || body.getAttribute("data-theme") || "").toLowerCase();
    if (attr === "dark") return true;
    if (attr === "light") return false;
    if (html.classList.contains("dark-theme") || body.classList.contains("dark-theme")) return true;
    try {
      const docTheme = (localStorage.getItem("currentTheme") || "").toLowerCase();
      if (docTheme === "dark") return true;
      if (docTheme === "light") return false;
    } catch { /* ignore */ }
    const rgb = getComputedStyle(body).backgroundColor.match(/\d+/g);

    if (rgb && rgb.length >= 3) {
      return (Number(rgb[0]) * 299 + Number(rgb[1]) * 587 + Number(rgb[2]) * 114) / 1000 < 128;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  let isSyncingTheme = false;

  function syncDocsTheme(mode) {
    isSyncingTheme = true;
    try {
      const selects = [...document.querySelectorAll("select")];
      const nativeSelect = selects.find((sel) => {
        const vals = [...sel.options].map((o) => o.value);
        return vals.includes("dark") && vals.includes("light");
      });

      if (nativeSelect) {
        const target = [...nativeSelect.options].some((o) => o.value === mode)
          ? mode
          : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        nativeSelect.value = target;
        nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }

      try { localStorage.setItem("currentTheme", mode); } catch { /* ignore */ }
      if (typeof window.activateTheme === "function") {
        try { window.activateTheme(mode); } catch { /* ignore */ }
      }
    } finally {
      setTimeout(() => { isSyncingTheme = false; }, 50);
    }
  }




  function getPalette(dark) {
    if (dark) {
      return {
        bg: "#161b22", headerBg: "#1c2128", border: "#30363d", shadow: "0 14px 36px rgba(0,0,0,.5)",
        fg: "#f0f6fc", muted: "#9ba3ae", desc: "#c9d1d9", cardBg: "#1c2128", selfCardBg: "#222933",
        inputBg: "#0d1117", btnBg: "#21262d", link: "#79c0ff", highlight: "#3b3214",
        roles: {
          // 1. Замена (красный спектр)
          "полная замена":       { bg: "#3b181c", border: "#8c2d38", fg: "#ffb4be" },
          // 2. Расширения поверх stdlib (градиент от светло-голубого к глубокому индиго)
          "компаньон":           { bg: "#172a3e", border: "#2c547d", fg: "#a8d1ff" },
          "надмножество":        { bg: "#12343b", border: "#256d7a", fg: "#8ce8f2" },
          "расширение задачи":   { bg: "#241f42", border: "#4d408c", fg: "#cfc2ff" },
          // 3. База stdlib (нейтральный) и турбо-ускоритель (зелёный)
          stdlib:                { bg: "#252a32", border: "#424b57", fg: "#d0d7de" },
          "ускоритель / drop-in":{ bg: "#17331d", border: "#2f6e3c", fg: "#9be9a8" },
        },
        statuses: {
          deprecated: { rowBg: "#331418", border: "#8e2f3b", dot: "#ff5c5c" },
          outranked:  { rowBg: "#331418", border: "#8e2f3b", dot: "#ff5c5c" },
          soft:       { rowBg: "#261a1d", border: "#663c44", dot: "#e0858c" },
          alt_std:    { rowBg: "#2b2313", border: "#856422", dot: "#e3b341" },
          alt:        { rowBg: "#152538", border: "#2f5685", dot: "#58a6ff" },
          active:     { rowBg: "#14261a", border: "#2d6a40", dot: "#3fb950" },
        },

      };
    }
    return {
      bg: "#ffffff", headerBg: "#f3f5f8", border: "#d0d7de", shadow: "0 14px 36px rgba(31,35,40,.18)",
      fg: "#1f2328", muted: "#59636e", desc: "#32383f", cardBg: "#f6f8fa", selfCardBg: "#eef2f6",
      inputBg: "#ffffff", btnBg: "#ffffff", link: "#0969da", highlight: "#fff3b0",
      roles: {
        // 1. Замена (красный спектр)
        "полная замена":       { bg: "#ffebe9", border: "#ff8182", fg: "#82071e" },
        // 2. Расширения поверх stdlib (градиент от светло-голубого к глубокому индиго)
        "компаньон":           { bg: "#e6f4ff", border: "#7cc0ff", fg: "#0a3b75" },
        "надмножество":        { bg: "#d6f3f5", border: "#42a8b0", fg: "#074a50" },
        "расширение задачи":   { bg: "#eeeaff", border: "#a996ff", fg: "#371f7a" },
        // 3. База stdlib (нейтральный) и турбо-ускоритель (зелёный)
        stdlib:                { bg: "#eaeef2", border: "#afb8c1", fg: "#24292f" },
        "ускоритель / drop-in":{ bg: "#dafbe1", border: "#4ac26b", fg: "#116329" },
      },
      statuses: {
        deprecated: { rowBg: "#fdeaea", border: "#e08b8b", dot: "#c62828" },
        outranked:  { rowBg: "#fdeaea", border: "#e08b8b", dot: "#c62828" },
        soft:       { rowBg: "#fdf5f5", border: "#e8bcbc", dot: "#d46a6a" },
        alt_std:    { rowBg: "#fff9e6", border: "#e6c25a", dot: "#b7791f" },
        alt:        { rowBg: "#eef6ff", border: "#79b8ff", dot: "#0969da" },
        active:     { rowBg: "#f2fbf4", border: "#b7dec0", dot: "#2e7d32" },
      },

    };
  }


  function paintVars(el, pal) {
    const v = {
      bg: pal.bg, hbg: pal.headerBg, bd: pal.border, sh: pal.shadow, fg: pal.fg, mut: pal.muted,
      dsc: pal.desc, card: pal.cardBg, self: pal.selfCardBg, inp: pal.inputBg, btn: pal.btnBg,
      lnk: pal.link, hl: pal.highlight, ok: pal.statuses.active.dot, warn: pal.statuses.alt.dot,
    };
    for (const [k, val] of Object.entries(v)) el.style.setProperty(`--pdn-${k}`, val);
  }


  const CSS = `
.pdn{font:12.5px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:$fg}
.pdn *{box-sizing:border-box}
.pdn a{text-decoration:none}
.pdn button,.pdn select,.pdn input{font:inherit}
.pdn-btn{border:1px solid $bd;background:$btn;color:$fg;border-radius:6px;padding:1px 7px;min-height:22px;line-height:1.3;cursor:pointer}
.pdn-btn:hover{border-color:$lnk}
.pdn-btn[aria-pressed="true"]{background:$lnk;color:$bg;border-color:$lnk}
.pdn-input{background:$inp;color:$fg;border:1px solid $bd;border-radius:6px;padding:4px 7px;outline:none}
.pdn-input:focus{border-color:$lnk}
.pdn-card{display:flex;flex-direction:column;gap:4px;padding:7px 10px;border-radius:8px;background:$card;border:1px solid $bd}
.pdn-card.pdn-self{background:$self;border-color:$lnk;border-left:4px solid $lnk;padding:9px 11px}
.pdn-card{transition:opacity .12s ease,border-color .12s ease,box-shadow .12s ease}
.pdn-card.pdn-rel{border-color:$lnk}
.pdn-card.pdn-rel-dim{opacity:.45}
.pdn-top{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.pdn-name{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;font-size:14px;color:$lnk}
.pdn-self .pdn-name{color:$fg;font-size:15px}
.pdn-badge{font-size:12px;padding:1px 8px;border-radius:999px;font-weight:500;border:1px solid}
.pdn-tag{font-size:11px;padding:1px 7px;border-radius:999px;font-weight:600;background:$lnk;color:$bg}
.pdn-chip{font-size:11.5px;padding:1px 7px;border-radius:999px;border:1px solid $bd;color:$mut;font-family:ui-monospace,Menlo,Consolas,monospace}
.pdn-bar{height:4px;border-radius:2px;background:$bd;overflow:hidden}
.pdn-bar i{display:block;height:100%;opacity:.85}
.pdn-desc{font-size:13px;color:$dsc}
.pdn-muted{font-size:11.5px;color:$mut}
.pdn-more>summary{cursor:pointer;font-size:12px;color:$lnk;user-select:none}
.pdn-deep{display:flex;flex-direction:column;gap:8px;margin-top:8px;padding-top:8px;border-top:1px dashed $bd;font-size:12.5px;color:$dsc}
.pdn-row{display:flex;flex-direction:column;gap:2px}
.pdn-row>b{display:flex;align-items:center;gap:5px;font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:$mut;font-weight:700}
.pdn-row>b::before{content:"•";color:$mut;font-size:11px;line-height:1}
.pdn-row.pdn-row-when>b::before{content:"✓"}
.pdn-row.pdn-row-warn>b::before{content:"!"}
.pdn-row.pdn-row-meta>b::before{display:none}
.pdn-code{font-family:ui-monospace,Menlo,Consolas,monospace;background:$inp;border:1px solid $bd;border-radius:5px;padding:2px 6px;font-size:12px;color:$fg}
.pdn-inl{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.pdn-topic{font-size:12.5px;color:$mut;margin-bottom:8px;font-weight:500}
.pdn-list{position:relative;display:flex;flex-direction:column;gap:7px}
.pdn-sep{height:1px;background:$bd;margin:10px 0}
.pdn-legend{margin-top:10px;padding-top:8px;border-top:1px solid $bd;font-size:12px;color:$mut}
.pdn-legend>summary{cursor:pointer;user-select:none;font-weight:600}
.pdn-legend-box{display:flex;flex-direction:column;gap:5px;margin-top:6px}
#${TOOLTIP_ID}{position:fixed;z-index:2147483647;max-width:470px;min-width:290px;max-height:78vh;overflow:auto;padding:14px 16px;border-radius:12px;background:$bg;border:1px solid $bd;box-shadow:$sh;font-size:14px;line-height:1.48;display:none;opacity:0;transform:translateY(4px);transition:opacity .12s ease,transform .12s ease}
#${PANEL_ID}{position:fixed;z-index:9999;width:min(320px,94vw);height:62vh;max-height:92vh;display:flex;flex-direction:column;border-radius:10px;background:$bg;border:1px solid $bd;box-shadow:$sh;overflow:hidden}
#${PANEL_ID}.pdn-collapsed{height:auto !important}
#${PANEL_ID}.pdn-docked{top:0 !important;right:0 !important;bottom:0 !important;left:auto !important;height:100vh !important;max-height:none !important;border-radius:0 !important;border-top:0;border-right:0;border-bottom:0;box-shadow:none}
#${PANEL_ID}.pdn-docked.pdn-collapsed{height:auto !important;bottom:auto !important;border-bottom:1px solid $bd;border-left:1px solid $bd;border-bottom-left-radius:8px !important}
#${PANEL_ID} .pdn-resizer{position:absolute;top:0;left:10px;right:10px;height:6px;cursor:ns-resize;z-index:2}
#${PANEL_ID}.pdn-docked .pdn-resizer{top:0;bottom:0;left:0;right:auto;width:6px;height:auto;cursor:ew-resize}
#${PANEL_ID}.pdn-collapsed .pdn-resizer{display:none}
#${PANEL_ID}.pdn-snapped{border-radius:10px 10px 0 0;border-bottom:0}
#${PANEL_ID} .pdn-hdr{display:flex;align-items:center;gap:4px;padding:7px 8px 7px 10px;border-radius:10px 10px 0 0;font-weight:600;user-select:none;background:$hbg;border-bottom:1px solid $bd;cursor:grab}
#${PANEL_ID}.pdn-docked .pdn-hdr{border-radius:0;cursor:default}
.pdn-kind-tag{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-right:5px;border-radius:3px;border:1px solid $bd;background:$inp;color:$mut;font:700 9.5px/1 ui-monospace,Menlo,Consolas,monospace;flex-shrink:0;cursor:default}
.pdn-tree-rail{position:relative;width:11px;align-self:stretch;margin:-4px 3px -4px -2px;flex-shrink:0}
.pdn-tree-rail::before,.pdn-tree-rail::after{content:"";position:absolute;background:$lnk;opacity:.75}
.pdn-tree-anchor .pdn-tree-rail::before{left:4px;top:50%;bottom:-4px;width:1.5px}
.pdn-tree-anchor .pdn-tree-rail::after{left:1.5px;top:calc(50% - 3px);width:6.5px;height:6.5px;border-radius:50%;background:$lnk;opacity:1}
.pdn-tree-pass .pdn-tree-rail::before{left:4px;top:-4px;bottom:-4px;width:1.5px;opacity:.45}
.pdn-tree-mid .pdn-tree-rail::before{left:4px;top:-4px;bottom:-4px;width:1.5px}
.pdn-tree-mid .pdn-tree-rail::after{left:4px;top:50%;right:0;height:1.5px}
.pdn-tree-last .pdn-tree-rail::before{left:4px;top:-4px;height:calc(50% + 4px);width:1.5px}
.pdn-tree-last .pdn-tree-rail::after{left:4px;top:50%;right:0;height:1.5px}


#${PANEL_ID}.pdn-collapsed:not(.pdn-snapped) .pdn-hdr{border-radius:10px;border-bottom:0}
#${PANEL_ID}.pdn-collapsed.pdn-snapped .pdn-hdr{border-bottom:0}
#${PANEL_ID} .pdn-hdr .pdn-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#${PANEL_ID} .pdn-body{position:relative;display:flex;flex-direction:column;min-height:0;flex:1}
.pdn-ftr-wrap{position:relative;border-top:1px solid $bd;background:$hbg;flex-shrink:0}
.pdn-ftr-bar{display:flex;align-items:center;justify-content:space-between;padding:4px 10px;font-size:10.5px;color:$mut;cursor:help;user-select:none}
.pdn-ftr-pop{position:absolute;left:0;right:0;bottom:100%;max-height:52vh;overflow-y:auto;padding:8px 10px;background:$bg;border-top:1px solid $bd;box-shadow:0 -8px 20px rgba(0,0,0,.18);font-size:10.5px;color:$mut;display:none;flex-direction:column;gap:5px;z-index:3}
.pdn-ftr-wrap:hover .pdn-ftr-pop,.pdn-ftr-wrap:focus-within .pdn-ftr-pop{display:flex}
.pdn-seg{display:inline-flex}
.pdn-seg .pdn-btn{border-radius:0;padding:1px 6px}
.pdn-seg .pdn-btn:first-child{border-radius:6px 0 0 6px}
.pdn-seg .pdn-btn:not(:first-child){border-left:0}
.pdn-seg .pdn-btn:last-child{border-radius:0 6px 6px 0}
.pdn-seg .pdn-btn+.pdn-btn{border-left:0}
.pdn-prefs{display:flex;flex-direction:column;gap:6px;padding:7px 8px;background:$hbg;border-bottom:1px solid $bd;font-size:11px}
.pdn-prefs-row{display:flex;align-items:center;justify-content:space-between;gap:6px}
.pdn-prefs-row>span{color:$mut;white-space:nowrap}
.pdn-prefs-row>select{flex:1;min-width:0;padding:2px 6px;font-size:11px}
.pdn-row-item{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:4px 7px;border-radius:6px}
.pdn-view-layer{position:absolute;inset:0;pointer-events:none;z-index:2}
.pdn-view-box{position:absolute;left:4px;right:4px;border-radius:8px;border:1.5px solid $lnk;background:color-mix(in srgb,$lnk 9%,transparent)}
.pdn-row-item a{font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:600;word-break:break-all;color:$fg}
.pdn-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}
.pdn-dlg{width:min(1180px,96vw);height:92vh;display:flex;flex-direction:column;background:$bg;border:1px solid $bd;border-radius:12px;box-shadow:$sh;overflow:hidden}
.pdn-dlg-hdr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;background:$hbg;border-bottom:1px solid $bd}
.pdn-dlg-hdr h2{margin:0;padding:0;font-size:16px;border:0;color:$fg;background:none}
.pdn-bar-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 14px;border-bottom:1px solid $bd}
.pdn-srch-wrap{position:relative;display:flex;align-items:center;flex:1;min-width:220px}
.pdn-srch-wrap .pdn-input{width:100%;padding-right:24px}
.pdn-srch-clr{position:absolute;right:5px;border:0;background:transparent;color:$mut;cursor:pointer;font-size:14px;line-height:1;padding:2px 4px;display:none}
.pdn-srch-clr:hover{color:$fg}
.pdn-dlg-main{display:flex;flex:1;min-height:0}
.pdn-nav{width:260px;overflow:auto;border-right:1px solid $bd;padding:8px;display:flex;flex-direction:column;gap:2px}
.pdn-nav button{text-align:left;border:0;background:transparent;color:$fg;border-radius:6px;padding:3px 6px;cursor:pointer;font-size:12px}
.pdn-nav button:hover{background:$card}
.pdn-content{flex:1;overflow:auto;padding:12px 16px;display:flex;flex-direction:column;gap:18px}
.pdn-topic-h{margin:0 0 8px;font-size:14.5px;font-weight:700;color:$fg;background:none;border:0;padding:0}
.pdn-topic-desc{margin:-4px 0 10px;font-size:12.5px;line-height:1.45;color:$mut}
.pdn-grid{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:8px;align-items:start}
.pdn-inline{margin:10px 0;border:1px solid $bd;border-radius:8px;background:$bg;padding:6px 10px}
.pdn-inline>summary{cursor:pointer;font-weight:600;color:$fg}
.pdn-inline-body{margin-top:10px}
.pdn-card{position:relative}
.pdn-mark{position:absolute;top:-1px;right:12px;width:12px;height:15px;background:$lnk;clip-path:polygon(0 0,100% 0,100% 100%,50% 72%,0 100%);cursor:help}
.pdn-ref{color:$lnk;border-bottom:1px dashed $lnk;cursor:pointer;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.94em}
.pdn-ref:hover{border-bottom-style:solid}
.pdn-ref.pdn-sym::before{content:attr(data-kind);display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;margin-right:2px;border-radius:3px;border:1px solid $bd;background:$inp;color:$mut;font:700 9.5px/1 ui-monospace,Menlo,Consolas,monospace;vertical-align:1px}
.pdn-ref.pdn-dep{color:$dsc;border-bottom:1px dotted $mut;cursor:help}
.pdn-ref.pdn-dep:hover{color:$lnk;border-bottom-color:$lnk}
.pdn-sym-tip{position:fixed;z-index:2147483647;max-width:340px;padding:6px 10px;border-radius:8px;background:$bg;border:1px solid $lnk;box-shadow:$sh;font-size:12px;line-height:1.35;color:$fg;pointer-events:none}
.pdn-sym-tip b{font-family:ui-monospace,Menlo,Consolas,monospace;color:$lnk}
.pdn-card.pdn-flash{outline:2px solid $lnk;background:$hl}
@media (max-width:760px){.pdn-nav{display:none}}
`.replace(/\$(\w+)/g, "var(--pdn-$1)");

  const styleEl = h("style", { id: STYLE_ID, text: CSS });
  document.head.appendChild(styleEl);

  /* ====================================================================
   *  КАРТОЧКИ
   * ==================================================================== */

  let pinnedExtPkg = null;
  let hoverExtPkg = null;
  let rows = [];
  const pillRefs = [];

  async function copyText(text, btn) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = h("textarea", { style: "position:fixed;opacity:0" });
      ta.value = text;
      document.body.append(ta); ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      ta.remove();
    }
    if (btn) {
      const old = btn.textContent;
      btn.textContent = t("copied");
      setTimeout(() => { btn.textContent = old; }, 1200);
    }
  }

  function buildDeep(name, role, onTopic) {
    const box = h("div", { class: "pdn-deep" });
    const info = PKG[name];
    const loc = info && (info[S.lang] || info.ru);
    const meta = info?.meta || {};
    const row = (label, node, mod = "pdn-row-meta") =>
      h("div", { class: "pdn-row" + (mod ? ` ${mod}` : "") }, h("b", { text: label }), node);

    if (loc) {
      if (loc.p) box.append(row(t("problem"), h("span", {}, renderLinkedText(loc.p, name)), ""));
      if (loc.w) box.append(row(t("when"), h("span", {}, renderLinkedText(loc.w, name)), "pdn-row-when"));
      if (loc.n) box.append(row(t("note"), h("span", {}, renderLinkedText(loc.n, name)), "pdn-row-warn"));
    }
 else {
      box.append(h("div", { class: "pdn-muted", text: ROLE_LEGEND[S.lang][role] || "" }));
      box.append(h("div", { class: "pdn-muted", text: t("noDeep") }));
    }

    if (role === "stdlib") {
      box.append(row(t("install"), h("span", { text: t("inStd") })));
      if (meta.since) box.append(row(t("since"), h("span", { text: `${meta.since}+` })));
    } else {
      const slug = pypiSlug(name);
      const pipCmd = meta.inst || `pip install ${slug}`;
      const uvCmd = meta.inst ? null : `uv add ${slug}`;
      const line = h("div", { class: "pdn-inl" }, h("code", { class: "pdn-code", text: pipCmd }));
      const b1 = h("button", { type: "button", class: "pdn-btn", text: t("copy"), onClick: () => copyText(pipCmd, b1) });
      line.append(b1);
      if (uvCmd) {
        const b2 = h("button", { type: "button", class: "pdn-btn", text: "uv", title: uvCmd, onClick: () => copyText(uvCmd, b2) });
        line.append(b2);
      }
      box.append(row(t("install"), line));
      if (meta.lic) box.append(row(t("license"), h("span", { text: meta.lic })));
    }

    const others = (ALL_INDEX.get(name) || []);
    if (others.length > 1 || (others.length === 1 && onTopic)) {
      const wrap = h("div", { class: "pdn-inl" });
      for (const o of others) {
        const label = `#${o.num} ${topicName(o.num, o.topic)}`;
        wrap.append(onTopic
          ? h("button", { type: "button", class: "pdn-btn", text: label, title: t("jump"), onClick: () => onTopic(o.num) })
          : h("span", { class: "pdn-chip", text: label }));
      }
      if (others.length > 1) box.append(row(t("alsoIn"), wrap));
    }

    const links = h("div", { class: "pdn-inl" });
    const { href, external } = entryUrl(name, role);
    links.append(h("a", { href, target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null, text: external ? "PyPI ↗" : "docs" }));
    if (external) {
      links.append(h("a", { href: `https://pypistats.org/packages/${encodeURIComponent(pypiSlug(name))}`, target: "_blank", rel: "noopener noreferrer", text: "pypistats ↗" }));
    }
    box.append(row(t("links"), links));
    return box;
  }

  function collectConnectedEdges(topicNum, startName) {
    const topicEdges = FAMILY_EDGES
      .filter(([num]) => num === topicNum)
      .map(([, from, to, ru, en, kind]) => ({ from, to, ru, en, kind }));

    const visited = new Set([startName]);
    const queue = [startName];
    while (queue.length) {
      const cur = queue.shift();
      for (const e of topicEdges) {
        if (e.from === cur && !visited.has(e.to)) {
          visited.add(e.to);
          queue.push(e.to);
        } else if (e.to === cur && !visited.has(e.from)) {
          visited.add(e.from);
          queue.push(e.from);
        }
      }
    }

    return topicEdges.filter((e) => visited.has(e.from) && visited.has(e.to));
  }

  function clearFamilyArrows() {
    document.querySelectorAll(".pdn-edges").forEach((el) => el.remove());
    document.querySelectorAll(".pdn-rel,.pdn-rel-dim").forEach((el) => {
      el.classList.remove("pdn-rel", "pdn-rel-dim");
    });
  }

  function drawFamilyArrows(host, activeName, topicNum) {
    clearFamilyArrows();
    const cards = [...host.querySelectorAll(".pdn-card")];
    const cardMap = new Map(cards.map((el) => [el.dataset.pkg, el]));

    const edges = collectConnectedEdges(topicNum, activeName)
      .filter(({ from, to }) => cardMap.has(from) && cardMap.has(to));
    if (!edges.length) return;

    const NS = ["http:", "", "www.w3.org", "2000", "svg"].join("/");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pdn-edges");
    svg.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;overflow:visible;z-index:2147483647";

    const defs = document.createElementNS(NS, "defs");
    const marker = document.createElementNS(NS, "marker");
    marker.setAttribute("id", "pdn-arrow");
    marker.setAttribute("viewBox", "0 0 10 10");
    marker.setAttribute("refX", "8.5");
    marker.setAttribute("refY", "5");
    marker.setAttribute("markerWidth", "6.5");
    marker.setAttribute("markerHeight", "6.5");
    marker.setAttribute("orient", "auto");
    const tip = document.createElementNS(NS, "path");
    tip.setAttribute("d", "M 1 1.5 L 8.5 5 L 1 8.5 z");
    tip.setAttribute("fill", "var(--pdn-lnk)");
    marker.append(tip);
    defs.append(marker);
    svg.append(defs);

    const pal = getPalette(isDarkTheme());
    svg.style.setProperty("--pdn-lnk", pal.link);
    svg.style.setProperty("--pdn-bg", pal.bg);
    svg.style.setProperty("--pdn-fg", pal.fg);

    document.body.append(svg);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;
    const r = 4;

    const overlaps = (a, b, gap = 4) =>
      !(a.right + gap < b.left || a.left - gap > b.right || a.bottom + gap < b.top || a.top - gap > b.bottom);

    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

    const orthoPath = (pts) => {
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const [px, py] = pts[i - 1];
        const [cx, cy] = pts[i];
        const [nx, ny] = pts[i + 1];
        const d1x = Math.sign(cx - px);
        const d1y = Math.sign(cy - py);
        const d2x = Math.sign(nx - cx);
        const d2y = Math.sign(ny - cy);
        const len1 = Math.hypot(cx - px, cy - py);
        const len2 = Math.hypot(nx - cx, ny - cy);
        const rad = Math.min(r, len1 / 2, len2 / 2);
        d += ` L ${cx - d1x * rad} ${cy - d1y * rad}`;
        d += ` Q ${cx} ${cy} ${cx + d2x * rad} ${cy + d2y * rad}`;
      }
      const last = pts[pts.length - 1];
      return `${d} L ${last[0]} ${last[1]}`;
    };

    const segBox = ([x1, y1], [x2, y2]) => ({
      left: Math.min(x1, x2) - 3,
      right: Math.max(x1, x2) + 3,
      top: Math.min(y1, y2) - 3,
      bottom: Math.max(y1, y2) + 3,
    });

    const cardBoxes = cards.map((el) => {
      const rc = el.getBoundingClientRect();
      return {
        pkg: el.dataset.pkg,
        left: rc.left,
        right: rc.right,
        top: rc.top,
        bottom: rc.bottom,
      };
    });
    const innerCardBoxes = cardBoxes.map((c) => ({
      pkg: c.pkg,
      left: c.left + 4,
      right: c.right - 4,
      top: c.top + 4,
      bottom: c.bottom - 4,
    }));
    const headingBoxes = [...(host.parentElement?.querySelectorAll(".pdn-topic-h, .pdn-topic") || [])]
      .map((el) => {
        const rc = el.getBoundingClientRect();
        return { left: rc.left, right: rc.right, top: rc.top, bottom: rc.bottom };
      });
    const gridLeft = Math.min(...cardBoxes.map((c) => c.left));
    const gridRight = Math.max(...cardBoxes.map((c) => c.right));

    const occupiedPills = [];
    const occupiedSegs = [];
    const sideUsage = { top: 0, bottom: 0, left: 0, right: 0 };
    const linked = new Set([activeName]);
    const pendingDraw = [];

    edges.forEach(({ from, to, ru, en, kind }) => {
      linked.add(from);
      linked.add(to);

      const ra = cardMap.get(from).getBoundingClientRect();
      const rb = cardMap.get(to).getBoundingClientRect();
      const kindInfo = EDGE_KINDS[kind];
      const kindPrefix = kindInfo ? `${kindInfo[S.lang]} · ` : "";
      const rawText = (S.lang === "en" ? en : ru) || ru || en || "";
      const labelText = kindPrefix + rawText.replaceAll("{from}", from).replaceAll("{to}", to);
      const pillStyle = kindInfo ? pal.roles[kindInfo.role] : { bg: pal.bg, border: pal.link, fg: pal.fg };

      let pillW = 0;
      const pillH = 19;
      if (labelText) {
        const probe = document.createElementNS(NS, "text");
        probe.setAttribute("font-size", "10.5");
        probe.setAttribute("font-family", "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif");
        probe.setAttribute("font-weight", "600");
        probe.textContent = labelText;
        svg.append(probe);
        pillW = Math.max(48, probe.getComputedTextLength() + 16);
        probe.remove();
      }

      const order = ["left", "right", "top", "bottom"];

      const buildCandidate = (side, tier) => {
        const off = 22 + tier * 24;
        let pts;
        let lx;
        let ly;

        if (side === "top") {
          const x1 = ra.left + ra.width * 0.42;
          const x2 = rb.left + rb.width * 0.58;
          const y = Math.max(pad + pillH / 2, Math.min(ra.top, rb.top) - off);
          pts = [[x1, ra.top], [x1, y], [x2, y], [x2, rb.top]];
          lx = (x1 + x2) / 2;
          ly = y;
        } else if (side === "bottom") {
          const x1 = ra.left + ra.width * 0.42;
          const x2 = rb.left + rb.width * 0.58;
          const y = Math.min(vh - pad - pillH / 2, Math.max(ra.bottom, rb.bottom) + off);
          pts = [[x1, ra.bottom], [x1, y], [x2, y], [x2, rb.bottom]];
          lx = (x1 + x2) / 2;
          ly = y;
        } else if (side === "left") {
          const y1 = ra.top + ra.height * 0.44;
          const y2 = rb.top + rb.height * 0.56;
          const x = Math.max(pad + 10, Math.min(ra.left, rb.left, gridLeft) - off);
          pts = [[ra.left, y1], [x, y1], [x, y2], [rb.left, y2]];
          lx = x;
          ly = (y1 + y2) / 2;
        } else {
          const y1 = ra.top + ra.height * 0.44;
          const y2 = rb.top + rb.height * 0.56;
          const x = Math.min(vw - pad - 10, Math.max(ra.right, rb.right, gridRight) + off);
          pts = [[ra.right, y1], [x, y1], [x, y2], [rb.right, y2]];
          lx = x;
          ly = (y1 + y2) / 2;
        }

        const cx = pillW ? clamp(lx, pillW / 2 + pad, vw - pillW / 2 - pad) : lx;
        const cy = clamp(ly, pillH / 2 + pad, vh - pillH / 2 - pad);
        const pillBox = pillW
          ? { left: cx - pillW / 2, right: cx + pillW / 2, top: cy - pillH / 2, bottom: cy + pillH / 2 }
          : null;
        const segs = [];
        for (let i = 0; i < pts.length - 1; i++) segs.push(segBox(pts[i], pts[i + 1]));

        let score = sideUsage[side] * 8 + tier * 20;
        if (pillBox) {
          for (const p of occupiedPills) if (overlaps(pillBox, p, 5)) score += 120;
          for (const s of occupiedSegs) if (overlaps(pillBox, s, 2)) score += 60;
          for (const c of cardBoxes) if (overlaps(pillBox, c, 2)) score += 90;
          for (const hb of headingBoxes) if (overlaps(pillBox, hb, 2)) score += 90;
        }
        for (const s of segs) {
          for (const c of innerCardBoxes) if (overlaps(s, c, 0)) score += 200;
          for (const os of occupiedSegs) if (overlaps(s, os, 1)) score += 35;
          for (const p of occupiedPills) if (overlaps(s, p, 2)) score += 50;
        }
        return { side, pts, labelText, cx, cy, pillW, pillH, pillBox, pillStyle, segs, score };
      };

      let best = null;
      for (const side of order) {
        for (let tier = 0; tier < 3; tier++) {
          const cand = buildCandidate(side, tier);
          if (!best || cand.score < best.score) best = cand;
        }
      }

      sideUsage[best.side] += 1;
      if (best.pillBox) occupiedPills.push(best.pillBox);
      occupiedSegs.push(...best.segs);
      pendingDraw.push(best);
    });

    // Проход 1: все линии снизу
    for (const item of pendingDraw) {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", orthoPath(item.pts));
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "var(--pdn-lnk)");
      path.setAttribute("stroke-width", "1.75");
      path.setAttribute("marker-end", "url(#pdn-arrow)");
      svg.append(path);
    }

    // Проход 2: цветные капсулы типов связи поверх линий
    for (const { labelText, cx, cy, pillW, pillH, pillStyle } of pendingDraw) {
      if (!labelText) continue;
      const pill = document.createElementNS(NS, "rect");
      pill.setAttribute("x", String(cx - pillW / 2));
      pill.setAttribute("y", String(cy - pillH / 2));
      pill.setAttribute("width", String(pillW));
      pill.setAttribute("height", String(pillH));
      pill.setAttribute("rx", "9.5");
      pill.setAttribute("fill", pillStyle.bg);
      pill.setAttribute("stroke", pillStyle.border);
      pill.setAttribute("stroke-width", "1");
      svg.append(pill);

      const txt = document.createElementNS(NS, "text");
      txt.setAttribute("x", String(cx));
      txt.setAttribute("y", String(cy + 0.5));
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("dominant-baseline", "central");
      txt.setAttribute("fill", pillStyle.fg);
      txt.setAttribute("font-size", "10.5");
      txt.setAttribute("font-family", "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif");
      txt.setAttribute("font-weight", "600");
      txt.textContent = labelText;
      svg.append(txt);
    }

    for (const cardEl of cards) {
      cardEl.classList.add(linked.has(cardEl.dataset.pkg) ? "pdn-rel" : "pdn-rel-dim");
    }
  }



  function entryCard(o) {
    const [name, role, share, desc] = o.entry;
    const pal = o.pal;
    const isSelf = !!o.self;
    const rs = pal.roles[role] || pal.roles.stdlib;
        const card = h("div", { class: "pdn-card" + (isSelf ? " pdn-self" : ""), "data-pkg": name });
    if (o.topicNum != null) {
      card.addEventListener("mouseenter", () => {
        if (card.parentElement) drawFamilyArrows(card.parentElement, name, o.topicNum);
      });
      card.addEventListener("mouseleave", clearFamilyArrows);
    }
    const top = h("div", { class: "pdn-top" });
    const { href, external } = entryUrl(name, role);
    top.append(h("a", {
      class: "pdn-name", href, target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null,
      title: external ? t("openPypi", name) : t("openDocs", name), text: external ? `${name} ↗` : name,
    }));

    const recNote = o.topicNum != null ? RECOMMENDED[`${o.topicNum}:${name}`] : null;
    if (recNote) {
      const reason = S.lang === "en" ? recNote[1] : recNote[0];
      const prefix = S.lang === "en" ? "De facto standard: " : "Стандарт де-факто: ";
      card.append(h("span", { class: "pdn-mark", title: prefix + reason, "aria-label": prefix + reason }));
    }

    if (!isSelf && EXTERNAL_INDEX.has(name)) {
      const extInfo = EXTERNAL_INDEX.get(name);
      const pin = h("button", {
        type: "button", class: "pdn-btn", style: "border-radius:999px;padding:0 6px;font-size:12px;color:" + pal.link,
        text: pinnedExtPkg === name ? "◉" : "◎", title: t("pin", extInfo.stdMods.size),
      });
      pin.addEventListener("mouseenter", (e) => { e.stopPropagation(); hoverExtPkg = name; applyCoverageHighlight(); });
      pin.addEventListener("mouseleave", (e) => { e.stopPropagation(); hoverExtPkg = null; applyCoverageHighlight(); });
      pin.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        pinnedExtPkg = pinnedExtPkg === name ? null : name;
        pin.textContent = pinnedExtPkg === name ? "◉" : "◎";
        applyCoverageHighlight();
      });
      top.append(pin);
    }
    if (isSelf) top.append(h("span", { class: "pdn-tag", text: t("self") }));

    top.append(h("span", {
      class: "pdn-badge",
      text: roleLabel(role),
      style: `background:${rs.bg};border-color:${rs.border};color:${rs.fg}`,
    }));

    const tr = TREND[name];
    if (share) {
      const shareChip = h("span", {
        class: "pdn-chip",
        style: tr ? "cursor:help" : null,
        text: share,
      });
      if (tr) {
        shareChip.append(h("span", {
          text: tr === "up" ? " ▲" : " ▼",
          style: "font-size:11px;margin-left:1px",
        }));
        shareChip.addEventListener("mouseenter", () => {
          showSymTip(shareChip, `${name} · ${share}`, t(`trend_${tr}`), S.lang === "en" ? "share & trend" : "доля и динамика");
        });
        shareChip.addEventListener("mouseleave", hideSymTip);
      }
      top.append(shareChip);
    }



 const implKey = IMPL[name];
 if (implKey) {
   const implChip = h("span", {
     class: "pdn-chip",
     style: "cursor:help",
     text: t(`impl_${implKey}`),
   });

   implChip.addEventListener("mouseenter", () => {
     const kindLabel = S.lang === "en" ? "Implementation" : "Реализация ядра";
     showSymTip(implChip, t(`impl_${implKey}`), t(`implTip_${implKey}`), kindLabel);
   });
   implChip.addEventListener("mouseleave", hideSymTip);
   top.append(implChip);
 }



    const level = COMPLEXITY[name];
    const cm = COMPLEXITY_META[level];
    if (cm) top.append(h("span", { class: "pdn-chip", text: `${cm.dots} ${cm[S.lang]}`, title: t("level", cm[S.lang], level) }));
    if (noReplacement(desc)) top.append(h("span", { class: "pdn-chip", text: t("noRepl") }));
    card.append(top);

    const shareVal = parseShare(share);
    if (shareVal !== null) {
      card.append(h("div", { class: "pdn-bar", role: "presentation" }, h("i", { style: `width:${Math.min(100, shareVal)}%;background:${rs.fg}` })));
    }
    const d = descOf(name, desc);
    if (d) card.append(h("div", { class: "pdn-desc" }, renderLinkedText(d, name)));

    if (o.extra) card.append(o.extra);

    const det = h("details", { class: "pdn-more" }, h("summary", { text: t("more") }));
    let built = false;
    const build = () => { if (built) return; built = true; det.append(buildDeep(name, role, o.onTopic)); };
    det.addEventListener("toggle", () => { if (det.open) build(); });
    card.append(det);
    return card;
  }

  function legendBlock(roles, pal) {
    const usedRoles = [...new Set(roles)].filter((r) => ROLE_LEGEND[S.lang][r]);
    if (!usedRoles.length) return null;
    const det = h("details", { class: "pdn-legend" }, h("summary", { text: t("legend") }));
    const box = h("div", { class: "pdn-legend-box" });
    for (const role of usedRoles) {
      const rs = pal.roles[role] || pal.roles.stdlib;
      box.append(h("div", { style: "display:flex;flex-direction:column;gap:2px" },
        h("span", { class: "pdn-badge", style: `align-self:flex-start;font-size:11px;background:${rs.bg};border-color:${rs.border};color:${rs.fg}`, text: roleLabel(role) }),
        h("span", { class: "pdn-muted", style: `color:${pal.desc}`, text: ROLE_LEGEND[S.lang][role] })));
    }
    box.append(h("div", { class: "pdn-muted", style: `margin-top:4px;padding-top:4px;border-top:1px dashed ${pal.border};font-size:11px`, text: t("scale") }));
    det.append(box);
    return det;
  }

  // Содержимое карточки модуля: темы, текущий модуль, подходящие альтернативы
  function renderRecords(container, modName, records, pal) {
    records.forEach((rec, idx) => {
      if (idx > 0) container.append(h("div", { class: "pdn-sep" }));
            const td = topicDesc(rec.num);
      const topicRow = h("div", { class: "pdn-topic", style: "display:flex;align-items:center;gap:6px" },
        h("span", { text: `#${rec.num} · ${topicName(rec.num, rec.topic)}` })
      );
      if (td) {
        topicRow.append(h("span", {
          class: "pdn-chip",
          text: "?",
          title: td,
          style: "cursor:help;padding:0 5px;font-weight:700",
        }));
      }
      container.append(topicRow);

      const list = h("div", { class: "pdn-list" });

      const targeted = rec.entries.filter((e) =>
        e[0] !== modName && e[1] !== "stdlib" && getLinkedStdMods(rec.num, e[0], rec.entries).includes(modName));
      const selfShare = getSelfShareInRecord(rec, modName);
      const relevant = rec.entries.filter((e) =>
        e[0] === modName || (targeted.includes(e) && passesShareThreshold(e[2], selfShare) && passesLevelThreshold(e[0])));


      for (const entry of relevant) {
        const isSelf = entry[0] === modName;
        let extra = null;
        if (!isSelf && EXTERNAL_INDEX.has(entry[0])) {
          const covered = [...EXTERNAL_INDEX.get(entry[0]).stdMods];
          if (covered.length) extra = h("div", { class: "pdn-muted", text: t("linked", covered.length, covered.join(", ")) });
        }
        list.append(entryCard({ entry, self: isSelf, pal, extra, topicNum: rec.num }));
      }

      const shown = relevant.filter((e) => e[0] !== modName && e[1] !== "stdlib").length;
      const hiddenN = targeted.length - shown;
      if (targeted.length === 0) list.append(h("div", { class: "pdn-muted", text: t("noAlt") }));
      else if (hiddenN > 0) list.append(h("div", { class: "pdn-muted", text: t("hidden", hiddenN, S.minShare, modName) }));
      container.append(list);
    });

    const legend = legendBlock(records.flatMap((rec) =>
      rec.entries.filter(([n, r]) => n === modName || r !== "stdlib").map(([, r]) => r)), pal);
    if (legend) container.append(legend);
  }

  /* ====================================================================
   *  ПОДСКАЗКА (tooltip)
   * ==================================================================== */

  const tooltip = h("div", { id: TOOLTIP_ID, class: "pdn", role: "dialog" });
  document.body.appendChild(tooltip);
  let hideTimer = null;
  let activeTip = null;

  function fillTooltip(modName, records) {
    const pal = getPalette(isDarkTheme());
    paintVars(tooltip, pal);
    tooltip.textContent = "";
    const head = h("div", { style: `display:flex;align-items:center;gap:8px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid ${pal.border}` });
    head.append(h("a", {
      href: `${base}${modName}.html`, text: modName,
      style: `font-family:monospace;font-size:16px;font-weight:700;color:${pal.fg};flex:1;` +
        (isOutrankedStdlib(modName, records) ? "text-decoration:line-through" : ""),
    }));
    head.append(h("button", { type: "button", class: "pdn-btn", text: "×", title: t("close"), onClick: hideTooltipNow }));
    tooltip.append(head);
    renderRecords(tooltip, modName, records, pal);
  }

  function showTooltip(anchorEl, modName, records) {
    clearTimeout(hideTimer);
    activeTip = { modName, records };
    fillTooltip(modName, records);
    tooltip.style.display = "block";
    const rect = anchorEl.getBoundingClientRect();
    const tipRect = tooltip.getBoundingClientRect();
    const margin = 12;
    let left = rect.left;
    if (left + tipRect.width > window.innerWidth - margin) left = Math.max(margin, window.innerWidth - tipRect.width - margin);
    let top = rect.bottom + 8;
    if (top + tipRect.height > window.innerHeight - margin) top = Math.max(margin, rect.top - tipRect.height - 8);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    requestAnimationFrame(() => { tooltip.style.opacity = "1"; tooltip.style.transform = "translateY(0)"; });
  }

  function hideTooltipNow() {
    clearTimeout(hideTimer);
    tooltip.style.opacity = "0";
    tooltip.style.transform = "translateY(4px)";
    setTimeout(() => { if (tooltip.style.opacity === "0") tooltip.style.display = "none"; }, 130);
    activeTip = null;
  }
  function scheduleHideTooltip() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideTooltipNow, 220);
  }
  tooltip.addEventListener("mouseenter", () => clearTimeout(hideTimer));
  tooltip.addEventListener("mouseleave", scheduleHideTooltip);

  function modNameFromHref(href, allowParent = true) {
    if (!href) return null;
    const clean = href.split("#")[0].split("?")[0];
    const m = clean.match(/(?:^|\/)([A-Za-z0-9_.]+)\.html$/);
    if (!m) return null;
    const full = m[1];
    if (STDLIB_INDEX.has(full)) return full;
    if (!allowParent) return null;
    const top = full.split(".")[0];
    return STDLIB_INDEX.has(top) ? top : null;
  }


  /* ====================================================================
   *  СКАНИРОВАНИЕ СТРАНИЦЫ
   * ==================================================================== */

  const isLibraryIndexPage = /(?:^|\/)library\/(?:index\.html|superseded\.html)?$/.test(location.pathname);
  const items = [];
  const counts = { deprecated: 0, soft: 0, outranked: 0, alt_std: 0, alt: 0, active: 0 };

  const sigBadgeRefs = [];
  const dlRefs = [];

  if (isLibraryIndexPage) {
    const seenModules = new Set();
    document.querySelectorAll(".toctree-wrapper a.reference.internal").forEach((anchor) => {
      if (anchor.dataset.pkgMarked) return;
      const modName = modNameFromHref(anchor.getAttribute("href"), true);


      if (!modName) return;
      const records = STDLIB_INDEX.get(modName);
      anchor.dataset.pkgMarked = "1";

      const altCount = altNamesFor(modName, records).size;
      const outranked = isOutrankedStdlib(modName, records);
      const status = outranked ? "outranked" : altCount > 0 ? "alt" : "active";
      if (outranked) anchor.style.textDecoration = "line-through";

      const pill = h("span", {
        class: "pdn", tabindex: "0", role: "button",
        style: "margin-left:5px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px;height:16px;border-radius:999px;font:600 10.5px/1 sans-serif;vertical-align:middle;cursor:help;",
        text: altCount > 0 ? `+${altCount}` : "✓",
      });
      pillRefs.push({ el: pill, status, modName, records });
      const open = () => showTooltip(pill, modName, records);
      pill.addEventListener("mouseenter", open);
      pill.addEventListener("focus", open);
      pill.addEventListener("click", (e) => { e.preventDefault(); open(); });
      pill.addEventListener("mouseleave", scheduleHideTooltip);
      anchor.insertAdjacentElement("afterend", pill);

      if (!seenModules.has(modName)) {
        seenModules.add(modName);
        counts[status] += 1;
        items.push({ id: modName, el: anchor, status, records, outranked });
      }
    });
    } else {
    const NOT_DEPRECATED = new Set([
      "classmethod", "complex", "re.sub", "re.split",
      "base64.b64decode", "base64.urlsafe_b64decode",
      "urllib.parse.parse_qs", "urllib.parse.urlencode",
      "asyncio.gather", "asyncio.Future", "asyncio.Task",
      "select.epoll", "xml.etree.ElementTree.iterparse",
    ]);
    const partialDepRe = /\b(?:argument|arguments|parameter|parameters)\s+(?:is|are)\s+deprecated\b|\bpassing\b.+\bas\s+positional\b|\bthe\s+loop\s+parameter\b/i;

    document.querySelectorAll("dl.py").forEach((dl) => {
      const dts = [...dl.querySelectorAll(":scope > dt.sig")];
      const dd = dl.querySelector(":scope > dd");
      if (dts.length === 0 || !dd) return;

      const dtIds = dts.map((dt) => dt.id || dt.textContent.trim().split("(")[0].trim()).filter(Boolean);
      const isExempt = dtIds.length > 0 && dtIds.every((id) => NOT_DEPRECATED.has(id));

      const depBlocks = isExempt ? [] : [...dd.querySelectorAll(".deprecated, .deprecated-removed, .versionmodified.deprecated")]
        .filter((el) => el.closest("dd") === dd && !partialDepRe.test(el.textContent));
      const ownText = [...dd.children].filter((el) => el.tagName !== "DL").map((el) => el.textContent).join(" ");

      let baseStatus = "active";
      let noteText = "";
      if (!isExempt) {
        if (depBlocks.length > 0) {
          const txt = depBlocks.map((el) => el.textContent).join(" ");
          baseStatus = /soft[\s-]+deprecated/i.test(txt) ? "soft" : "deprecated";
          noteText = txt.replace(/\s+/g, " ").trim().slice(0, 140);
        } else if (/\bsoft[\s-]+deprecated\b/i.test(ownText)) {
          baseStatus = "soft"; noteText = ownText.replace(/\s+/g, " ").trim().slice(0, 140);
        } else if (/\bdeprecated\s+since\b/i.test(ownText) && !partialDepRe.test(ownText)) {
          baseStatus = "deprecated"; noteText = ownText.replace(/\s+/g, " ").trim().slice(0, 140);
        }
      }

            const dlCls = dl.classList;
      let entityKind = "ƒ";
      if (dlCls.contains("class") || dlCls.contains("exception")) entityKind = "C";
      else if (dlCls.contains("method") || dlCls.contains("classmethod") || dlCls.contains("staticmethod")) entityKind = "m";
      else if (dlCls.contains("attribute") || dlCls.contains("data") || dlCls.contains("property")) entityKind = "v";
      else if ([...dts[0].querySelectorAll("em.property")].some((el) => /\basync\b/.test(el.textContent))) entityKind = "a";

      const seenDlIds = new Set();
      dts.forEach((dt, dtIdx) => {
        const id = dt.id || dt.textContent.trim().split("(")[0].trim();
        if (!id) return;
        const isPrimary = dt.id ? !seenDlIds.has(id) : dtIdx === 0 && !seenDlIds.has(id);
        seenDlIds.add(id);

     const hint = API_HINTS[id];
     const hintStatus = hint ? ((hint[0] === "stdlib" || hint[0] === "контекст") ? "alt_std" : "alt") : "active";
     const status = baseStatus !== "active" ? baseStatus : hintStatus;


        if (isPrimary) {
          const sigTxt = dt.textContent.trim();
          const isException = dl.classList.contains("exception") || /^exception\b/.test(sigTxt);
          const isDecorator = dl.classList.contains("decorator") || sigTxt.startsWith("@");
          const hasParens = sigTxt.includes("(");
          const isAsync = /\basync\b/.test(sigTxt);
          const isClass = !isException && (dl.classList.contains("class") || /^class\b/.test(sigTxt));
          const parts = id.split(".");
          const prevPart = parts.length >= 2 ? parts[parts.length - 2] : "";
          const isMethod = !isClass && !isException && !isDecorator && hasParens && /^[A-Z]/.test(prevPart);
          const parentDl = dl.parentElement?.closest("dl.py");
          const parentId = parentDl?.querySelector(":scope > dt.sig")?.id || "";
          const memberKind = isException ? "E" : isDecorator ? "@" : isClass ? "C" : isAsync ? "a" : (isMethod || (parentId && !isClass && !isDecorator && hasParens)) ? "m" : hasParens ? "ƒ" : "v";
          counts[status] += 1;
          items.push({ id, el: dt, status, noteText, outranked: false, memberKind, parentId, hasHint: !!hint, docOrder: items.length });

        }



        if (!isPrimary || dt.dataset.modernized) return;
        dt.dataset.modernized = "1";


        const setFolded = (folded) => {
          dd.style.display = folded ? "none" : "";
          dl.style.opacity = folded ? (status === "soft" ? "0.75" : status === "deprecated" ? "0.55" : "0.7") : "1";
          toggle.textContent = folded ? "▸" : "▾";
        };

        const badge = h("span", { class: "pdn", style: "margin-left:8px;display:inline-flex;align-items:center;gap:4px;font-size:0.8em;vertical-align:middle;" });
        const toggle = h("button", { type: "button", text: "▾", style: "padding:1px 5px;border-radius:4px;cursor:pointer;line-height:1.2;" });
        toggle.addEventListener("click", () => setFolded(dd.style.display !== "none"));

        if (baseStatus !== "active") {
          const tag = h("span", { style: "padding:1px 6px;border-radius:999px;font-weight:600;" });
          sigBadgeRefs.push({ tag, toggle, status: baseStatus });
          badge.append(tag, toggle);
          setFolded(true);
        } else {
          sigBadgeRefs.push({ toggle, status: null });
          badge.append(toggle);
        }
        dt.appendChild(badge);
        dlRefs.push({ dl, status, setFolded });


        if (hint) {
          const [kind, repl, ruDesc, enDesc, target] = hint;
          const pill = h("span", {
            class: "pdn",
            role: target ? "button" : null,
            tabindex: target ? "0" : null,
            text: `→ ${repl}`,
            style: `margin-left:8px;display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font:600 11px/1.3 ui-monospace,Menlo,Consolas,monospace;vertical-align:middle;cursor:${target ? "pointer" : "help"};`,
          });
          const getKindLabel = () => kind === "stdlib"
            ? t("hint_stdlib")
            : kind === "контекст"
              ? t("hint_ctx")
              : (ROLE_I18N[kind] ? roleLabel(kind) : t("hint_eco"));
          pill.addEventListener("mouseenter", () => showSymTip(pill, repl, S.lang === "en" ? enDesc : ruDesc, getKindLabel()));
          pill.addEventListener("mouseleave", hideSymTip);
          if (target) {
            pill.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              hideSymTip();
              if (target.startsWith("#")) {
                const elTarget = document.getElementById(target.slice(1));
                if (elTarget) {
                  elTarget.scrollIntoView({ behavior: "smooth", block: "center" });
                  const prev = elTarget.style.backgroundColor;
                  elTarget.style.backgroundColor = getPalette(isDarkTheme()).highlight;
                  setTimeout(() => { elTarget.style.backgroundColor = prev; }, 1600);
                }
              } else if (/\.html(?:#|$)/.test(target)) {
                location.href = `${base}${target}`;
              } else {
                catalog.openCatalog();
                catalog.focusPackage(target);
              }
            });
          }
          sigBadgeRefs.push({ pill, kind });
          dt.appendChild(pill);
        }
      });
    });
  }


  /* ---------- встроенный блок «модуль в контексте» на странице модуля ---------- */
  const inlineRefresh = [];
  if (!isLibraryIndexPage) {
    const modName = modNameFromHref(location.pathname);
    const h1 = document.querySelector("h1");
    if (modName && h1) {
      const records = STDLIB_INDEX.get(modName);
      const det = h("details", { id: INLINE_ID, class: "pdn pdn-inline" });
      const sum = h("summary");
      const body = h("div", { class: "pdn-inline-body" });
      det.append(sum, body);
      const fill = () => { body.textContent = ""; renderRecords(body, modName, records, getPalette(isDarkTheme())); };
      det.addEventListener("toggle", () => { if (det.open) fill(); });
      inlineRefresh.push(() => {
        paintVars(det, getPalette(isDarkTheme()));
        const topics = records.map((r) => `#${r.num} ${topicName(r.num, r.topic)}`).join("; ");
        sum.textContent = t("ctxSummary", topics, altNamesFor(modName, records).size);
        if (det.open) fill();
      });
      h1.insertAdjacentElement("afterend", det);
    }
  }

  /* ====================================================================
   *  ПАНЕЛЬ
   * ==================================================================== */

     const visibleStatuses = isLibraryIndexPage ? ["outranked", "alt", "active"] : ["deprecated", "soft", "alt_std", "alt", "active"];

    const savedStatuses = isLibraryIndexPage ? S.libStatuses : S.apiStatuses;
    const enabled = new Set(
        Array.isArray(savedStatuses)
        ? savedStatuses.filter((k) => visibleStatuses.includes(k))
        : visibleStatuses
    );

  const panel = h("aside", { id: PANEL_ID, class: "pdn" });
  const header = h("div", { class: "pdn-hdr" });

    const title = h("span", { class: "pdn-title" });
  const catBtn = h("button", {
    type: "button", class: "pdn-btn",
    style: "display:inline-flex;align-items:center;gap:4px;font-weight:600;",
    onClick: () => toggleCatalog(),
  });
  const prefsBtn = h("button", {
    type: "button", class: "pdn-btn", text: "⚙",
    onClick: () => {
      S.prefsOpen = !S.prefsOpen;
      saveSettings();
      prefsBox.style.display = S.prefsOpen ? "flex" : "none";
      prefsBtn.setAttribute("aria-pressed", String(!!S.prefsOpen));
      placePanel();
    },
  });
  prefsBtn.setAttribute("aria-pressed", String(!!S.prefsOpen));

const dockBtn = h("button", { type: "button", class: "pdn-btn", text: "◫", onClick: () => {
 S.docked = !S.docked;
 if (S.docked && S.collapsed) S.collapsed = false;
 saveSettings();
 dockBtn.setAttribute("aria-pressed", String(!!S.docked));
 setCollapsed(!!S.collapsed);
} });

  dockBtn.setAttribute("aria-pressed", String(!!S.docked));

  const collapseBtn = h("button", { type: "button", class: "pdn-btn", text: "–" });
  header.append(title, catBtn, prefsBtn, dockBtn, collapseBtn);

  const langLabelEl = h("span");
  const langSeg = h("span", { class: "pdn-seg" });
  const langBtns = ["ru", "en"].map((l) => {
    const b = h("button", { type: "button", class: "pdn-btn", text: l.toUpperCase(), onClick: () => setLang(l) });
    langSeg.append(b);
    return { l, b };
  });

  const themeLabelEl = h("span");
  const themeSeg = h("span", { class: "pdn-seg" });
  const themeBtns = [["auto", "themeAuto"], ["dark", "themeDark"], ["light", "themeLight"]].map(([mode, key]) => {
    const b = h("button", {
      type: "button", class: "pdn-btn", "data-k": key,
      onClick: () => {
        S.theme = mode;
        saveSettings();
        syncDocsTheme(mode);
        applyTheme();
      },
    });
    themeSeg.append(b);
    return { mode, b };
  });

  const sortLabelEl = h("span");
  const levelLabelEl = h("span");


  panel.appendChild(header);

  const resizer = h("div", { class: "pdn-resizer" });
panel.appendChild(resizer);

  const body = h("div", { class: "pdn-body" });
  const legend = h("div", { style: "display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px 4px;font-size:11px;" });
  const search = h("input", { type: "text", class: "pdn-input", style: "width:100%;padding-right:22px;font-size:12px" });
  const searchClr = h("button", {
    type: "button", class: "pdn-srch-clr", text: "×", style: "right:4px;",
    onClick: () => { search.value = ""; searchClr.style.display = "none"; search.focus(); renderList(); },
  });
  const searchWrap = h("div", { style: "position:relative;display:flex;align-items:center;margin:6px 8px 2px;" }, search, searchClr);

    const sortSeg = h("div", { class: "pdn-seg", style: "display:flex;margin:3px 8px 4px;" });
  const sortModes = isLibraryIndexPage
    ? [["topic", "sortTopic", "sortTopicTip"], ["alpha", "sortAlpha", "sortAlphaTip"], ["outranked", "sortOut", "sortOutTip"]]
    : [["doc", "apiSortDoc", "apiSortDocTip"], ["rank", "apiSortRank", "apiSortRankTip"], ["alpha", "apiSortAlpha", "apiSortAlphaTip"]];
  const sortBtns = sortModes.map(([val, key, tipKey]) => {
    const b = h("button", {
      type: "button",
      class: "pdn-btn",
      style: "flex:1;font-size:11px;min-height:21px;padding:1px 4px;text-align:center;",
      onClick: () => {
        if (isLibraryIndexPage) S.sort = val;
        else S.apiSort = val;
        saveSettings();
        sortBtns.forEach(({ val: v, b: btn }) => btn.setAttribute("aria-pressed", String((isLibraryIndexPage ? S.sort : S.apiSort) === v)));
        renderList();
      },
    });
    sortSeg.append(b);
    return { val, key, tipKey, b };
  });



  const shareLabel = h("span", { style: "white-space:nowrap;font-variant-numeric:tabular-nums;min-width:74px;" });
  const minShareSlider = h("input", { type: "range", min: "0", max: "100", step: "5", style: "flex:1;margin:0;cursor:pointer" });
  minShareSlider.value = String(S.minShare);
  const shareBar = h("div", { style: "display:flex;align-items:center;gap:8px;padding:4px 8px 2px;font-size:11px;" }, shareLabel, minShareSlider);
  if (!isLibraryIndexPage) shareBar.style.display = "none";

    const levelSelect = h("select", { class: "pdn-input", style: "margin:2px 8px 4px;padding:3px 6px;font-size:11.5px" });
  [["3", "lvlAny"], ["1", "lvl1"], ["2", "lvl2"]].forEach(([val, key]) => {
    levelSelect.append(h("option", { value: val, "data-k": key }));
  });
  levelSelect.value = String(S.maxLevel);
  if (!isLibraryIndexPage) levelSelect.style.display = "none";


  const coverageBanner = h("div", { style: "display:none;align-items:center;justify-content:space-between;gap:6px;margin:4px 8px 2px;padding:4px 8px;border-radius:6px;font-size:11.5px;font-weight:600;" });
  const coverageText = h("span");
  const coverageClear = h("button", { type: "button", text: "×", style: "border:none;background:transparent;color:inherit;cursor:pointer;font-size:14px;line-height:1;padding:0 3px;",
    onClick: () => { pinnedExtPkg = null; applyCoverageHighlight(); } });
  coverageBanner.append(coverageText, coverageClear);

  const list = h("div", { style: "position:relative;flex:1;min-height:0;overflow-y:auto;padding:6px 8px;display:flex;flex-direction:column;gap:4px;" });
  const viewLayer = h("div", { class: "pdn-view-layer" });


    const footer = h("div", { class: "pdn-ftr-wrap" });
  const footerBar = h("div", { class: "pdn-ftr-bar", tabindex: "0" });
  const footerBarLabel = h("span");
  footerBar.append(footerBarLabel, h("span", { text: "▲", style: "font-size:8px;opacity:.7" }));

  const footerPop = h("div", { class: "pdn-ftr-pop" });
  const footerText = h("div");
  const stDet = h("details");

  const stSum = h("summary", { style: "cursor:pointer;font-weight:600" });
  const stBox = h("div", { style: "display:flex;flex-direction:column;gap:4px;margin-top:4px;" });
  stDet.append(stSum, stBox);

  const keysDet = h("details");
  const keysSum = h("summary", { style: "cursor:pointer;font-weight:600" });
  const keysBox = h("div");
  keysDet.append(keysSum, keysBox);
  footerPop.append(footerText, stDet, keysDet);
  footer.append(footerBar, footerPop);



  function setPillStyles(pal) {
    pillRefs.forEach(({ el, status }) => {
      const st = pal.statuses[status];
      el.style.background = st.rowBg; el.style.border = `1px solid ${st.border}`; el.style.color = st.dot;
    });
  }

 const KIND_TITLES = {
 "@": ["Декоратор", "Decorator"],
 C: ["Класс", "Class"],
 "E": ["Исключение (Exception)", "Exception"],

    m: ["Метод", "Method"],
    ƒ: ["Функция", "Function"],
    a: ["Асинхронная функция (async)", "Async coroutine function"],
    v: ["Атрибут / константа / свойство", "Attribute / constant / property"],
  };


  rows = items.map(({ id, el, status, records, noteText, outranked, memberKind, hasHint, docOrder, parentId }) => {
    const row = h("div", { class: "pdn-row-item" });
    const leftWrap = h("div", { style: "display:flex;align-items:center;min-width:0;flex:1;" });
    let kindBadgeEl = null;
    if (!isLibraryIndexPage && memberKind) {
      leftWrap.append(h("span", { class: "pdn-tree-rail" }));
      kindBadgeEl = h("span", { class: "pdn-kind-tag", text: memberKind });
      leftWrap.append(kindBadgeEl);
    }


    const jump = h("a", { href: el.id ? `#${el.id}` : "#", text: id, style: outranked ? "text-decoration:line-through" : "" });
    jump.addEventListener("click", (e) => {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const prev = el.style.backgroundColor;
      el.style.backgroundColor = getPalette(isDarkTheme()).highlight;
      setTimeout(() => { el.style.backgroundColor = prev; }, 1200);
    });
    leftWrap.append(jump);
    row.append(leftWrap);

    const primary = records?.[0] || null;
    const selfEntry = primary?.entries.find(([n, r]) => n === id && r === "stdlib");
    const selfShare = parseShare(selfEntry?.[2]) ?? -1;
    if (selfShare >= 0 && isLibraryIndexPage) {
      row.append(h("span", { text: `${selfShare}%`, style: "font-size:10.5px;opacity:.7;margin-left:6px;flex-shrink:0;" }));
    }
    if (!records && noteText) row.title = noteText;

    const searchableParts = [id.toLowerCase()];
    if (records) {
      for (const rec of records) {
        searchableParts.push(rec.topic.toLowerCase(), (TOPIC_EN[rec.num - 1] || "").toLowerCase());
        for (const [altName, , , desc] of rec.entries) {
          searchableParts.push(altName.toLowerCase(), desc.toLowerCase(), (DESC_EN[altName] || "").toLowerCase());
        }
      }
    }
 return {
   id, el, searchable: searchableParts.join(" "), status, row, jump, outranked, selfShare,
   topicNum: primary ? primary.num : 9999, topicTitle: primary ? primary.topic : "—",
   memberKind, kindBadgeEl, hasHint, docOrder, parentId ,
 };

  });


const KIND_ALIAS = {
c: "C", class: "C", cls: "C",
e: "E", exc: "E", exception: "E", err: "E", error: "E",
    f: "ƒ", fn: "ƒ", func: "ƒ", function: "ƒ",
    m: "m", method: "m",
    d: "@", dec: "@", decorator: "@", "@": "@",
    a: "a", async: "a",
    v: "v", var: "v", attr: "v", prop: "v", const: "v",
  };

  function parseApiQuery(raw) {
    let kindFilter = null;
    const words = [];
    for (const tok of raw.trim().toLowerCase().split(/\s+/).filter(Boolean)) {
      const m = tok.match(/^(?:t|type):(.+)$/);
      if (m && KIND_ALIAS[m[1]]) {
        kindFilter = KIND_ALIAS[m[1]];
      } else {
        words.push(tok);
      }
    }
    return { kindFilter, q: words.join(" ") };
  }

  function matchScore(id, q) {
    if (!q) return 0;
    const low = id.toLowerCase();
    const shortName = low.split(".").pop();
    if (low === q || shortName === q) return 0;
    if (low.startsWith(q) || shortName.startsWith(q)) return 1;
    if (low.includes(q)) return 2;
    return 3;
  }

  function renderList() {
    const rawQ = search.value;
    const { kindFilter, q } = isLibraryIndexPage ? { kindFilter: null, q: rawQ.trim().toLowerCase() } : parseApiQuery(rawQ);
    const filtered = rows.filter(({ searchable, status, memberKind }) =>
      enabled.has(status) &&
      (!kindFilter || memberKind === kindFilter) &&
      (!q || searchable.includes(q))
    );
    list.textContent = "";

    if (!isLibraryIndexPage) {
      if (items.length === 0) {
        list.append(h("div", { class: "pdn-muted", style: "padding:12px 8px;text-align:center;line-height:1.45;", text: t("emptyApiPage") }));
        return;
      }

      const curMod = modNameFromHref(location.pathname, false) || location.pathname.match(/([^/]+)\.html$/)?.[1] || "";
      const aMode = S.apiSort || "doc";
      if (aMode === "rank" && curMod && !(curMod in POPULAR_API)) {
        list.append(h("div", {
          class: "pdn-muted",
          style: "padding:5px 7px;margin-bottom:2px;border-radius:6px;border:1px dashed var(--pdn-bd);font-size:11px;line-height:1.35;",
          text: t("noPopNotice"),
        }));
      }

         const statusWeight = { alt_std: 0, alt: 1, active: 2, soft: 3, deprecated: 4 };

      const sortedApi = [...filtered].sort((a, b) => {
        if (q) {
          const sa = matchScore(a.id, q);
          const sb = matchScore(b.id, q);
          if (sa !== sb) return sa - sb;
        }
        if (aMode === "alpha") return a.id.localeCompare(b.id);
        if (aMode === "rank") {
          const pa = POPULAR_RANK.has(a.id) ? POPULAR_RANK.get(a.id) : 99999;
          const pb = POPULAR_RANK.has(b.id) ? POPULAR_RANK.get(b.id) : 99999;
          if (pa !== pb) return pa - pb;
          const wa = statusWeight[a.status] ?? 9;
          const wb = statusWeight[b.status] ?? 9;
          if (wa !== wb) return wa - wb;
          const da = a.id.split(".").length;
          const db = b.id.split(".").length;
          if (da !== db) return da - db;
        }
        return (a.docOrder ?? 0) - (b.docOrder ?? 0);
      });
      const showTree = (aMode === "doc" || aMode === "alpha") && !q && !kindFilter;
      const classIds = new Set(
        sortedApi.filter((x) => x.memberKind === "C" || x.memberKind === "E").map((x) => x.id)
      );
      const ownerOf = (it) => {
        if (it.parentId && classIds.has(it.parentId)) return it.parentId;
        if (it.memberKind === "C" || it.memberKind === "E") return "";
        const dot = it.id.lastIndexOf(".");
        if (dot <= 0) return "";
        const cand = it.id.slice(0, dot);
        return classIds.has(cand) ? cand : "";
      };

      // Находим индекс первого (якорного) и последнего потомка для каждого класса
      const firstChildIdx = new Map();
      const lastChildIdx = new Map();
      if (showTree) {
        sortedApi.forEach((it, idx) => {
          const own = ownerOf(it);
          if (!own) return;
          if (!firstChildIdx.has(own)) firstChildIdx.set(own, idx);
          lastChildIdx.set(own, idx);
        });
      }

      let activeOwner = "";
      sortedApi.forEach((it, idx) => {
        it.row.classList.remove("pdn-tree-anchor", "pdn-tree-pass", "pdn-tree-mid", "pdn-tree-last");
        if (showTree) {
          const own = ownerOf(it);
          if (!activeOwner && classIds.has(it.id) && lastChildIdx.has(it.id) && lastChildIdx.get(it.id) > idx) {
            activeOwner = it.id;
            it.row.classList.add("pdn-tree-anchor");
          } else if (activeOwner) {
            if (own === activeOwner) {
              const isLast = lastChildIdx.get(activeOwner) === idx;
              it.row.classList.add(isLast ? "pdn-tree-last" : "pdn-tree-mid");
              if (isLast) activeOwner = "";
            } else {
              it.row.classList.add("pdn-tree-pass");
            }
          }
        }
        list.appendChild(it.row);
      });



      requestAnimationFrame(updateViewportBox);
      return;
    }


    const mode = S.sort || "topic";
    const groups = new Map();
    for (const it of filtered) {
      if (!groups.has(it.topicNum)) groups.set(it.topicNum, { num: it.topicNum, title: it.topicTitle, bestMatch: 3, entries: [] });
      const g = groups.get(it.topicNum);
      if (q) g.bestMatch = Math.min(g.bestMatch, matchScore(it.id, q));
      g.entries.push(it);
    }
    const sorted = [...groups.values()].sort((a, b) => {
      if (q && a.bestMatch !== b.bestMatch) return a.bestMatch - b.bestMatch;
      if (mode === "alpha") return topicName(a.num, a.title).localeCompare(topicName(b.num, b.title), S.lang);
      if (mode === "outranked") {
        const ao = a.entries.some((x) => x.outranked) ? 0 : 1;
        const bo = b.entries.some((x) => x.outranked) ? 0 : 1;
        if (ao !== bo) return ao - bo;
      }
      return a.num - b.num;
    });
    for (const grp of sorted) {
      const td = topicDesc(grp.num);
      const grpHead = h("div", {
        style: "margin-top:4px;padding:2px 4px;font-size:10.5px;font-weight:700;color:var(--pdn-mut);border-bottom:1px solid var(--pdn-bd);display:flex;align-items:center;justify-content:space-between;gap:4px;",
      }, h("span", { text: `#${grp.num} · ${topicName(grp.num, grp.title)}` }));

      if (td) {
        grpHead.append(h("span", {
          class: "pdn-chip",
          text: "?",
          title: td,
          style: "cursor:help;padding:0 4px;font-size:9.5px;line-height:1.3;flex-shrink:0;",
        }));
      }
      list.appendChild(grpHead);

      grp.entries.sort((a, b) => {
        if (q) {
          const sa = matchScore(a.id, q);
          const sb = matchScore(b.id, q);
          if (sa !== sb) return sa - sb;
        }
        if (mode === "alpha") return a.id.localeCompare(b.id);
        if (mode === "outranked" && a.outranked !== b.outranked) return a.outranked ? -1 : 1;
        return b.selfShare - a.selfShare || a.id.localeCompare(b.id);
      });
      grp.entries.forEach(({ row }) => list.appendChild(row));
    }

    requestAnimationFrame(updateViewportBox);
  }


  function updateViewportBox() {
    if (isLibraryIndexPage || S.collapsed) return;
    if (!viewLayer.isConnected) list.appendChild(viewLayer);
    viewLayer.textContent = "";

    const vh = window.innerHeight;
    const visibleSet = new Set();
    for (const item of rows) {
      if (!item.row.isConnected) continue;
      const dl = item.el.closest("dl.py");
      const hasNestedDl = dl && dl.querySelector("dd dl.py");
      const target = hasNestedDl ? item.el : (dl || item.el);
      const r = target.getBoundingClientRect();
      if (r.height > 0 && r.bottom > 24 && r.top < vh - 24) {
        visibleSet.add(item.row);
      }
    }


 if (!visibleSet.size) return;

 const clusters = [];
 let cur = null;
 for (const child of list.children) {
   if (child === viewLayer) continue;
   if (child.classList.contains("pdn-row-item") && visibleSet.has(child)) {
     if (!cur) cur = [child, child];
     else cur[1] = child;
   } else if (cur) {
     clusters.push(cur);
     cur = null;
   }
 }
 if (cur) clusters.push(cur);

    for (const [first, last] of clusters) {
      const top = Math.max(0, first.offsetTop - 2);
      const height = (last.offsetTop + last.offsetHeight) - first.offsetTop + 4;
      viewLayer.appendChild(h("div", {
        class: "pdn-view-box",
        style: `top:${top}px;height:${Math.max(18, height)}px;`,
      }));
    }

    const isDocOrder = !isLibraryIndexPage && (S.apiSort || "doc") === "doc" && !search.value.trim();
    if (isDocOrder && clusters.length && !panel.matches(":hover")) {
      const [first, last] = clusters[0];
      const boxTop = first.offsetTop - 6;
      const boxBot = last.offsetTop + last.offsetHeight + 6;
      const viewTop = list.scrollTop;
      const viewBot = viewTop + list.clientHeight;
      if (boxTop < viewTop) {
        list.scrollTop = Math.max(0, boxTop);
      } else if (boxBot > viewBot) {
        list.scrollTop = Math.min(boxTop, boxBot - list.clientHeight);
      }
    }
  }

  let lastListScrollAt = 0;
  list.addEventListener("wheel", () => { lastListScrollAt = Date.now(); }, { passive: true });
  list.addEventListener("pointerdown", () => { lastListScrollAt = Date.now(); }, { passive: true });




  function syncStatusFold(key) {
    if (isLibraryIndexPage) return;
    const active = enabled.has(key);
    const hideMode = S.offMode === "hide";
    for (const item of dlRefs) {
      if (item.status !== key) continue;
      if (active) {
        item.dl.style.display = "";
        item.setFolded(key === "deprecated" || key === "soft");
      } else if (hideMode) {
        item.dl.style.display = "none";
      } else {
        item.dl.style.display = "";
        item.setFolded(true);
      }
    }
  }

  let allExpanded = false;
  const offModeBtn = h("button", {
    type: "button",
    class: "pdn-btn",
    style: "flex:1;padding:2px 6px;font-size:11px;text-align:center;",
    onClick: () => {
      S.offMode = S.offMode === "hide" ? "fold" : "hide";
      saveSettings();
      offModeBtn.textContent = t(S.offMode === "hide" ? "apiModeHide" : "apiModeFold");
      allExpanded = false;
      expandAllBtn.textContent = t("expandAll");
      visibleStatuses.forEach(syncStatusFold);
    },
  });
  const expandAllBtn = h("button", {
    type: "button",
    class: "pdn-btn",
    style: "padding:2px 6px;font-size:11px;white-space:nowrap;",
    onClick: () => {
      allExpanded = !allExpanded;
      expandAllBtn.textContent = t(allExpanded ? "resetFold" : "expandAll");
      if (allExpanded) {
        for (const item of dlRefs) {
          if (!enabled.has(item.status) && S.offMode === "hide") continue;
          item.dl.style.display = "";
          item.setFolded(false);
        }
      } else {
        visibleStatuses.forEach(syncStatusFold);
      }
    },
  });
  const apiCtrlBar = h("div", { style: "display:flex;align-items:center;gap:4px;margin:2px 8px 4px;" }, offModeBtn, expandAllBtn);
  if (isLibraryIndexPage) apiCtrlBar.style.display = "none";


  const chipRefs = visibleStatuses.map((key) => {

    const dot = h("span", { style: "width:7px;height:7px;border-radius:50%;display:inline-block;" });
    const label = document.createTextNode("");
    const chip = h("button", { type: "button", style: "display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:999px;font-size:10.5px;cursor:pointer;" }, dot, label);
    chip.style.opacity = enabled.has(key) ? "1" : "0.4";
    chip.addEventListener("click", () => {
      if (enabled.has(key)) { enabled.delete(key); chip.style.opacity = "0.4"; }
      else { enabled.add(key); chip.style.opacity = "1"; }
      if (isLibraryIndexPage) S.libStatuses = [...enabled];
      else S.apiStatuses = [...enabled];
      saveSettings();
      renderList();
      syncStatusFold(key);
    });
    legend.appendChild(chip);
    syncStatusFold(key);
    return { key, chip, dot, label };
  });



  function applyCoverageHighlight() {
    const activePkg = hoverExtPkg || pinnedExtPkg;
    const info = activePkg ? EXTERNAL_INDEX.get(activePkg) : null;
    const pal = getPalette(isDarkTheme());
    if (pinnedExtPkg && EXTERNAL_INDEX.has(pinnedExtPkg)) {
      coverageBanner.style.display = "flex";
      coverageBanner.style.background = pal.selfCardBg;
      coverageBanner.style.border = `1px solid ${pal.link}`;
      coverageBanner.style.color = pal.fg;
      coverageText.textContent = t("cover", pinnedExtPkg, EXTERNAL_INDEX.get(pinnedExtPkg).stdMods.size);
    } else coverageBanner.style.display = "none";
    coverageClear.title = t("coverClear");

    pillRefs.forEach(({ el, modName }) => {
      const link = el.previousElementSibling;
      if (!link) return;
      if (!info) {
        link.style.opacity = ""; link.style.backgroundColor = ""; link.style.borderRadius = ""; link.style.padding = ""; el.style.opacity = "";
        return;
      }
      const hit = info.stdMods.has(modName);
      link.style.opacity = hit ? "1" : "0.32"; el.style.opacity = hit ? "1" : "0.32";
      link.style.backgroundColor = hit ? pal.highlight : ""; link.style.borderRadius = hit ? "4px" : ""; link.style.padding = hit ? "0 3px" : "";
    });
    rows.forEach(({ id, row }) => {
      if (!info) { row.style.opacity = ""; row.style.outline = ""; return; }
      const hit = info.stdMods.has(id);
      row.style.opacity = hit ? "1" : "0.3";
      row.style.outline = hit ? `2px solid ${pal.link}` : "";
    });
  }

  function applyI18n() {
    title.textContent = isLibraryIndexPage ? t("titlePk", items.length) : t("titleApi", items.length);
    search.placeholder = isLibraryIndexPage ? t("phPk") : t("phFn");
sortBtns.forEach(({ val, key, tipKey, b }) => {
  b.textContent = t(key);
  b.title = t(tipKey);
  b.setAttribute("aria-pressed", String((isLibraryIndexPage ? S.sort : (S.apiSort || "doc")) === val));
});

    dockBtn.title = t("dockTip");

      [...levelSelect.options].forEach((o) => { o.textContent = t(o.dataset.k); });

    shareLabel.textContent = t("share", Number(S.minShare) || 0);
    minShareSlider.title = t("shareTip");
      langLabelEl.textContent = t("lblLang");
  themeLabelEl.textContent = t("lblTheme");
  sortLabelEl.textContent = t("lblSort");
  levelLabelEl.textContent = t("lblLevel");
  langSeg.title = t("langTip");
  langBtns.forEach(({ l, b }) => b.setAttribute("aria-pressed", String(S.lang === l)));
    const darkNow = isDarkTheme();
    themeBtns.forEach(({ mode, b }) => {
      b.textContent = mode === "auto"
        ? t(darkNow ? "themeAutoDark" : "themeAutoLight")
        : t(b.dataset.k);
      b.setAttribute("aria-pressed", String(S.theme === mode));
    });


  offModeBtn.textContent = t(S.offMode === "hide" ? "apiModeHide" : "apiModeFold");
  expandAllBtn.textContent = t(allExpanded ? "resetFold" : "expandAll");

  catBtn.textContent = `☰ ${t("catalog")}`;
  catBtn.title = t("catalogTip");
  prefsBtn.title = t("prefsTip");
  collapseBtn.title = t("collapse");

        footerBarLabel.textContent = t("footerHint");
    footerText.textContent = t("src");

        stSum.textContent = t("statusHelp");
    rows.forEach(({ memberKind, kindBadgeEl }) => {
      if (kindBadgeEl && memberKind && KIND_TITLES[memberKind]) {
        kindBadgeEl.title = S.lang === "en" ? KIND_TITLES[memberKind][1] : KIND_TITLES[memberKind][0];
      }
    });

    keysSum.textContent = t("keys");

    keysBox.textContent = "";
    t("keysList").forEach((k) => keysBox.append(h("div", { text: k })));
  }

  function applyTheme() {
    const pal = getPalette(isDarkTheme());
    paintVars(panel, pal);
    paintVars(tooltip, pal);
    const stNameKey = (k) => (k === "alt" && !isLibraryIndexPage) ? "st_alt_api" : `st_${k}`;
    const stDescKey = (k) => (k === "alt" || k === "active") ? `stDesc_${k}_${isLibraryIndexPage ? "lib" : "api"}` : `stDesc_${k}`;
    stBox.textContent = "";
    chipRefs.forEach(({ key, chip, dot, label }) => {
      const st = pal.statuses[key];
      const nameTxt = t(stNameKey(key));
      const descTxt = t(stDescKey(key));
      chip.style.background = st.rowBg; chip.style.border = `1px solid ${st.border}`; chip.style.color = pal.fg;
      chip.title = descTxt;
      dot.style.background = st.dot;
      label.nodeValue = `${nameTxt} (${counts[key] ?? 0})`;

      stBox.append(h("div", { style: "display:flex;align-items:baseline;gap:5px;line-height:1.35;" },
        h("span", { style: `width:7px;height:7px;border-radius:50%;background:${st.dot};flex-shrink:0;transform:translateY(-1px);` }),
        h("span", {},
          h("b", { style: `color:${pal.fg};`, text: `${nameTxt}: ` }),
          document.createTextNode(descTxt)
        )
      ));
    });


    rows.forEach(({ status, row, jump }) => {
      const st = pal.statuses[status];
      row.style.background = st.rowBg; row.style.border = `1px solid ${st.border}`; row.style.borderLeft = `3px solid ${st.dot}`;
      jump.style.color = pal.fg;
    });
    setPillStyles(pal);
    sigBadgeRefs.forEach((ref) => {
      if (ref.pill) {
        const st = (ref.kind === "stdlib" || ref.kind === "контекст")
          ? pal.statuses.alt_std
          : pal.statuses.alt;
        ref.pill.style.background = st.rowBg;
        ref.pill.style.border = `1px solid ${st.border}`;
        ref.pill.style.color = st.dot;
        return;
      }

      const { tag, toggle, status } = ref;
      if (tag && status) {
        const st = pal.statuses[status];
        tag.textContent = t("st_" + status);
        tag.style.background = st.rowBg; tag.style.border = `1px solid ${st.border}`; tag.style.color = st.dot;
      }
      toggle.style.background = pal.btnBg; toggle.style.color = pal.fg; toggle.style.border = `1px solid ${pal.border}`;
    });


    applyI18n();
    renderList();
    refreshPills();
    inlineRefresh.forEach((fn) => fn());
    if (activeTip && tooltip.style.display === "block") fillTooltip(activeTip.modName, activeTip.records);
    if (catalog.open) catalog.render();
    applyCoverageHighlight();
  }

  function refreshPills() {
    pillRefs.forEach(({ el, modName, records }) => {
      const n = altNamesFor(modName, records).size;
      el.textContent = n > 0 ? `+${n}` : "✓";
    });
  }

  function setLang(l) {
    S.lang = l; saveSettings(); applyTheme();
  }

    search.addEventListener("input", () => {
    searchClr.style.display = search.value ? "block" : "none";
    renderList();
  });

    minShareSlider.addEventListener("input", () => {
    S.minShare = Number(minShareSlider.value) || 0;
    saveSettings();
    shareLabel.textContent = t("share", S.minShare);
    refreshPills();
    inlineRefresh.forEach((fn) => fn());
    if (activeTip && tooltip.style.display === "block") fillTooltip(activeTip.modName, activeTip.records);
  });
  levelSelect.addEventListener("change", () => {
    S.maxLevel = Number(levelSelect.value) || 3;
    saveSettings();
    refreshPills();
    inlineRefresh.forEach((fn) => fn());
    if (activeTip && tooltip.style.display === "block") fillTooltip(activeTip.modName, activeTip.records);
  });

  const setCollapsed = (c) => {
    const next = S.docked ? false : !!c;
    S.collapsed = next; saveSettings();
    body.style.display = next ? "none" : "flex";
    panel.classList.toggle("pdn-collapsed", next);
    collapseBtn.textContent = next ? "+" : "–";
    placePanel();
  };

  collapseBtn.addEventListener("click", () => setCollapsed(!S.collapsed));

  const levelRow = h("div", { class: "pdn-prefs-row" }, levelLabelEl, levelSelect);
  if (!isLibraryIndexPage) levelRow.style.display = "none";

  const prefsBox = h("div", { class: "pdn-prefs", style: S.prefsOpen ? "" : "display:none" },
    h("div", { class: "pdn-prefs-row" }, langLabelEl, langSeg),
    h("div", { class: "pdn-prefs-row" }, themeLabelEl, themeSeg),
    levelRow,
    shareBar
  );
  levelSelect.style.margin = "0";
  shareBar.style.padding = "2px 0 0";

  body.append(prefsBox, searchWrap, sortSeg, legend, apiCtrlBar, coverageBanner, list, footer);
      if (!isLibraryIndexPage && items.length === 0) {
    legend.style.display = "none";
    apiCtrlBar.style.display = "none";
    searchWrap.style.display = "none";
    sortSeg.style.display = "none";
  }









  panel.appendChild(body);
  document.body.appendChild(panel);

  // позиция панели и перетаскивание
  const SNAP_PX = 12;

  function getPanelMinHeight() {
    if (S.collapsed) return 0;
    const fixedPartsH = [...body.children]
      .filter((el) => el !== list)
      .reduce((acc, el) => acc + el.getBoundingClientRect().height, 0);
    return Math.ceil(header.getBoundingClientRect().height + fixedPartsH + 56);
  }

  function placePanel() {
    panel.classList.toggle("pdn-docked", !!S.docked);
    collapseBtn.style.display = S.docked ? "none" : "";
    if (S.docked) {
      if (S.collapsed) {
        S.collapsed = false;
        body.style.display = "flex";
        panel.classList.remove("pdn-collapsed");
        collapseBtn.textContent = "–";
      }
      const w = Math.min(Math.max(260, Number(S.dockWidth) || 330), Math.max(280, Math.floor(window.innerWidth * 0.5)));
      panel.style.width = `${w}px`;
      panel.style.left = "auto";
      panel.style.right = "0px";
      panel.style.top = "0px";
      panel.style.bottom = "0px";
      panel.style.height = "100vh";
      panel.style.maxHeight = "100vh";
      panel.classList.remove("pdn-snapped");
      document.documentElement.style.overflow = "hidden";
      document.documentElement.style.height = "100%";
      document.body.style.overflowY = "auto";
      document.body.style.overflowX = "hidden";
      document.body.style.height = "100vh";
      document.body.style.width = `calc(100vw - ${w}px)`;
      document.body.style.margin = "0";
      return;
    }

    document.documentElement.style.overflow = "";
    document.documentElement.style.height = "";
    document.body.style.overflowY = "";
    document.body.style.overflowX = "";
    document.body.style.height = "";
    document.body.style.width = "";
    document.body.style.margin = "";
    panel.style.width = "";



    if (S.pos && Number.isFinite(S.pos.x)) {
      const x = Math.min(Math.max(0, S.pos.x), Math.max(0, window.innerWidth - 80));
      panel.style.left = `${x}px`;
      panel.style.right = "auto";
      if (S.pos.snappedBottom) {
        panel.style.top = "auto";
        panel.style.bottom = "0px";
        panel.classList.add("pdn-snapped");
      } else {
        const y = Math.min(Math.max(0, Number(S.pos.y) || 0), Math.max(0, window.innerHeight - 40));
        panel.style.top = `${y}px`;
        panel.style.bottom = "auto";
        panel.classList.remove("pdn-snapped");
      }
    } else {
      panel.style.left = "";
      panel.style.top = "auto";
      panel.style.right = "16px";
      panel.style.bottom = "0px";
      panel.classList.add("pdn-snapped");
    }

    if (!S.collapsed && Number.isFinite(S.height) && S.height > 0) {
      const minH = getPanelMinHeight();
      const clampedH = Math.min(Math.max(minH, S.height), window.innerHeight - 16);
      panel.style.height = `${clampedH}px`;
      panel.style.maxHeight = "none";
    } else {
      panel.style.height = "";
      panel.style.maxHeight = "";
    }
  }

  placePanel();

  header.addEventListener("pointerdown", (e) => {
    if (S.docked || e.target.closest("button")) return;
    const r = panel.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    header.setPointerCapture(e.pointerId);
    header.style.cursor = "grabbing";

    const move = (ev) => {
      const x = Math.min(Math.max(0, ev.clientX - dx), Math.max(0, window.innerWidth - 80));
      const rawY = Math.min(Math.max(0, ev.clientY - dy), Math.max(0, window.innerHeight - 40));
      const distToBottom = window.innerHeight - (rawY + r.height);
      const snap = distToBottom <= SNAP_PX;

      panel.style.left = `${x}px`;
      panel.style.right = "auto";
      if (snap) {
        panel.style.top = "auto";
        panel.style.bottom = "0px";
        panel.classList.add("pdn-snapped");
      } else {
        panel.style.top = `${rawY}px`;
        panel.style.bottom = "auto";
        panel.classList.remove("pdn-snapped");
      }
    };

    const up = () => {
      header.releasePointerCapture(e.pointerId);
      header.removeEventListener("pointermove", move);
      header.removeEventListener("pointerup", up);
      header.style.cursor = "";
      const rr = panel.getBoundingClientRect();
      const snappedBottom = panel.classList.contains("pdn-snapped");
      S.pos = { x: Math.round(rr.left), y: Math.round(rr.top), snappedBottom };
      saveSettings();
    };

    header.addEventListener("pointermove", move);
    header.addEventListener("pointerup", up);
  });

  header.addEventListener("dblclick", (e) => {
    if (e.target.closest("button")) return;
    S.pos = null;
    S.height = null;
    S.dockWidth = 330;
    placePanel();
    saveSettings();
  });

  resizer.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const r = panel.getBoundingClientRect();
    const startX = e.clientX;
    const startW = r.width;
    const startY = e.clientY;
    const startH = r.height;
    const startBottom = r.bottom;
    const snapped = panel.classList.contains("pdn-snapped");
    const minH = getPanelMinHeight();
    resizer.setPointerCapture(e.pointerId);

    const move = (ev) => {
   if (S.docked) {
     const w = Math.min(Math.max(260, startW + (startX - ev.clientX)), Math.max(280, Math.floor(window.innerWidth * 0.5)));
     panel.style.width = `${Math.round(w)}px`;
     document.body.style.width = `calc(100vw - ${Math.round(w)}px)`;
     return;
   }

      const dy = startY - ev.clientY;
      if (snapped) {
        const h = Math.min(Math.max(minH, startH + dy), window.innerHeight - 16);
        panel.style.maxHeight = "none";
        panel.style.height = `${Math.round(h)}px`;
      } else {
        const maxH = startBottom - 8;
        const h = Math.min(Math.max(minH, startH + dy), maxH);
        panel.style.maxHeight = "none";
        panel.style.height = `${Math.round(h)}px`;
        panel.style.top = `${Math.round(startBottom - h)}px`;
      }
    };

    const up = () => {
      resizer.releasePointerCapture(e.pointerId);
      resizer.removeEventListener("pointermove", move);
      resizer.removeEventListener("pointerup", up);
      const rr = panel.getBoundingClientRect();
      if (S.docked) {
        S.dockWidth = Math.round(rr.width);
      } else {
        S.height = Math.round(rr.height);
        if (!snapped && S.pos) S.pos.y = Math.round(rr.top);
      }
      saveSettings();
    };

    resizer.addEventListener("pointermove", move);
    resizer.addEventListener("pointerup", up);
  });


  /* ====================================================================
   *  КАТАЛОГ
   * ==================================================================== */

  const catalog = (() => {
    const state = { q: "", roles: new Set(), maxLevel: 3 };
    let overlay = null, content = null, nav = null, resultsInfo = null;
    const api = { open: false };

        const deepTexts = (name) => {
      const p = PKG[name];
      return p ? [p.ru.p, p.ru.w, p.ru.n, p.en.p, p.en.w, p.en.n].join(" ") : "";
    };
    const entryText = (name, role, desc) =>
      [name, role, ROLE_I18N[role]?.en, desc, DESC_EN[name] || "", KEYWORDS[name] || "", deepTexts(name)].join(" ").toLowerCase();

    function filtered() {
      const tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const out = [];
      for (const [num, topic, entries] of TOPICS) {
        const [tdRu, tdEn] = TOPIC_DESC[num] || ["", ""];
        const topicText = `${topic} ${TOPIC_EN[num - 1] || ""} ${tdRu} ${tdEn} #${num}`.toLowerCase();

        const topicHit = tokens.length > 0 && tokens.every((tk) => topicText.includes(tk));
        const ents = entries.filter(([name, role, , desc]) => {
          if (state.roles.size && !state.roles.has(role)) return false;
          const lvl = COMPLEXITY[name];
          if (lvl !== undefined && lvl > state.maxLevel) return false;
          if (!tokens.length || topicHit) return true;
          const text = entryText(name, role, desc);
          return tokens.every((tk) => text.includes(tk) || topicText.includes(tk));
        });
        if (ents.length) {
          let bestShare = -1;
          let exactMatch = false;
          if (tokens.length) {
            for (const [name, , share] of ents) {
              const nl = name.toLowerCase();
              if (tokens.some((tk) => nl === tk)) exactMatch = true;
              if (tokens.some((tk) => nl.includes(tk))) {
                const sv = parseShare(share);
                if (sv !== null && sv > bestShare) bestShare = sv;
              }
            }
          }
          out.push({ num, topic, entries, ents, bestShare, exactMatch });
        }
      }
      if (tokens.length) {
        out.sort((a, b) =>
          (b.exactMatch ? 1 : 0) - (a.exactMatch ? 1 : 0) ||
          b.bestShare - a.bestShare ||
          a.num - b.num
        );
      }
      return out;
    }


        function matchedRefEntries() {
      const tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!tokens.length) return [];
      const hits = [];

      for (const [name, [mod, ru, en]] of Object.entries(SYMBOL_REFS)) {
        const hay = `${name} ${mod}.${name}`.toLowerCase();
        if (tokens.every((tk) => hay.includes(tk))) {
          const isClass = /^[A-Z]/.test(name) || name === "deque" || name === "defaultdict";
          hits.push({
            title: `${mod}.${name}`,
            kind: isClass ? t("symKindCls") : t("symKindFn"),
            desc: S.lang === "en" ? en : ru,
            targetMod: mod,
          });
        }
      }

      for (const [name, [slug, ru, en]] of Object.entries(DEP_REFS)) {
        const hay = `${name} ${slug}`.toLowerCase();
        if (tokens.every((tk) => hay.includes(tk))) {
          hits.push({
            title: name,
            kind: t("depKind"),
            desc: S.lang === "en" ? en : ru,
            targetMod: null,
          });
        }
      }
      return hits;
    }


    function exportFile(filename, mime, text) {
      const url = URL.createObjectURL(new Blob([text], { type: mime }));
      const a = h("a", { href: url, download: filename });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    function exportJson() {
      const data = TOPICS.map(([num, topic, entries]) => ({
        num, title_ru: topic, title_en: TOPIC_EN[num - 1],
        entries: entries.map(([name, role, share, desc]) => {
          const p = PKG[name];
          return {
            name, role, share, complexity: COMPLEXITY[name] ?? null,
            desc_ru: cleanRu(desc), desc_en: DESC_EN[name] || null,
            linked_stdlib: role === "stdlib" ? [] : getLinkedStdMods(num, name, entries),
            install: role === "stdlib" ? null : (p?.meta.inst || `pip install ${pypiSlug(name)}`),
            license: p?.meta.lic || null, since: p?.meta.since || null,
            details: p ? { ru: p.ru, en: p.en } : null,
          };
        }),
      }));
      exportFile("python-stdlib-vs-ecosystem.json", "application/json", JSON.stringify(data, null, 2));
    }

    function exportMd() {
      const en = S.lang === "en";
      const lines = [`# ${t("catalogTitle")}`, ""];
      for (const grp of filtered()) {
        lines.push(`## #${grp.num} ${topicName(grp.num, grp.topic)}`, "");
          const td = topicDesc(grp.num);
if (td) lines.push(`> ${td}`, "");
        for (const [name, role, share, desc] of grp.ents) {
          const p = PKG[name]; const loc = p && (p[S.lang] || p.ru);
          lines.push(`- **${name}** — ${roleLabel(role)}${share ? ` · ${share}` : ""}${COMPLEXITY_META[COMPLEXITY[name]] ? ` · ${COMPLEXITY_META[COMPLEXITY[name]].dots}` : ""}: ${descOf(name, desc)}`);
          if (loc?.p) lines.push(`  - ${t("problem")}: ${loc.p}`);
          if (loc?.w) lines.push(`  - ${t("when")}: ${loc.w}`);
          if (loc?.n) lines.push(`  - ${t("note")}: ${loc.n}`);
          if (role !== "stdlib") lines.push(`  - ${t("install")}: \`${p?.meta.inst || `pip install ${pypiSlug(name)}`}\``);
        }
        lines.push("");
      }
      exportFile(en ? "python-stdlib-vs-ecosystem.en.md" : "python-stdlib-vs-ecosystem.ru.md", "text/markdown", lines.join("\n"));
    }

    function build() {
      overlay = h("div", { id: MODAL_ID, class: "pdn pdn-ov" });
      overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
      const dlg = h("div", { class: "pdn-dlg", role: "dialog", "aria-modal": "true" });

      const hdr = h("div", { class: "pdn-dlg-hdr" });
      const h2 = h("h2");
      const stats = h("span", { class: "pdn-muted", style: "flex:1" });
      const seg = h("span", { class: "pdn-seg" });
      const lbs = ["ru", "en"].map((l) => { const b = h("button", { type: "button", class: "pdn-btn", text: l.toUpperCase(), onClick: () => setLang(l) }); seg.append(b); return { l, b }; });
      const bJson = h("button", { type: "button", class: "pdn-btn", onClick: exportJson });
      const bMd = h("button", { type: "button", class: "pdn-btn", onClick: exportMd });
      const bClose = h("button", { type: "button", class: "pdn-btn", text: "×", onClick: close });
      hdr.append(h2, stats, seg, bJson, bMd, bClose);

      const tools = h("div", { class: "pdn-bar-tools" });
      const input = h("input", { type: "text", class: "pdn-input", value: state.q });
      const clrBtn = h("button", {
        type: "button", class: "pdn-srch-clr", text: "×",
        onClick: () => { state.q = ""; input.value = ""; clrBtn.style.display = "none"; input.focus(); render(); },
      });
      if (state.q) clrBtn.style.display = "block";
      input.addEventListener("input", () => {
        state.q = input.value;
        clrBtn.style.display = state.q ? "block" : "none";
        render();
      });
      const srchWrap = h("div", { class: "pdn-srch-wrap" }, input, clrBtn);


      const roleBtns = Object.keys(ROLE_I18N).map((role) => {
        const b = h("button", { type: "button", class: "pdn-btn", "aria-pressed": String(state.roles.has(role)) });
        b.addEventListener("click", () => {
          state.roles.has(role) ? state.roles.delete(role) : state.roles.add(role);
          render();
        });
        return { role, b };
      });
      const lvl = h("select", { class: "pdn-input" });
      [["3", "lvlAny"], ["1", "lvl1"], ["2", "lvl2"]].forEach(([v, k]) => lvl.append(h("option", { value: v, "data-k": k })));
      lvl.value = String(state.maxLevel);
      lvl.addEventListener("change", () => { state.maxLevel = Number(lvl.value); render(); });
      resultsInfo = h("span", { class: "pdn-muted" });
      tools.append(srchWrap, ...roleBtns.map((x) => x.b), lvl, resultsInfo);

      const main = h("div", { class: "pdn-dlg-main" });
      nav = h("div", { class: "pdn-nav" });
      content = h("div", { class: "pdn-content" });
      main.append(nav, content);
      dlg.append(hdr, tools, main);
      overlay.append(dlg);

            api.refs = { h2, stats, lbs, bJson, bMd, bClose, input, clrBtn, roleBtns, lvl };

      document.body.append(overlay);
      setTimeout(() => input.focus(), 30);
    }

    function render() {
      if (!overlay) return;
      const pal = getPalette(isDarkTheme());
      paintVars(overlay, pal);
      const r = api.refs;
      r.h2.textContent = t("catalogTitle");
      const totalEntries = TOPICS.reduce((a, x) => a + x[2].length, 0);
      r.stats.textContent = t("stats", TOPICS.length, totalEntries, Object.keys(PKG).length);
      r.lbs.forEach(({ l, b }) => b.setAttribute("aria-pressed", String(S.lang === l)));
      r.bJson.textContent = t("exportJson"); r.bMd.textContent = t("exportMd"); r.bClose.title = t("close");
      r.input.placeholder = t("catSearch");
              r.clrBtn.style.display = r.input.value ? "block" : "none";

      r.roleBtns.forEach(({ role, b }) => { b.textContent = roleLabel(role); b.setAttribute("aria-pressed", String(state.roles.has(role))); });
      [...r.lvl.options].forEach((o) => { o.textContent = t(o.dataset.k); });

      const groups = filtered();
      nav.textContent = ""; content.textContent = "";

            const refHits = matchedRefEntries();
      if (refHits.length) {
        const refSec = h("section");
        refSec.append(h("h3", { class: "pdn-topic-h", text: t("matchedTerms", refHits.length) }));
        const refGrid = h("div", { class: "pdn-grid" });
        for (const item of refHits) {
          const top = h("div", { class: "pdn-top" },
            h("span", { class: "pdn-name", style: "color:var(--pdn-fg)", text: item.title }),
            h("span", { class: "pdn-chip", text: item.kind })
          );
          if (item.targetMod) {
            top.append(h("button", {
              type: "button",
              class: "pdn-btn",
              text: `→ ${item.targetMod}`,
              onClick: () => focusPackage(item.targetMod),
            }));
          }
          refGrid.append(h("div", { class: "pdn-card", style: "background:var(--pdn-self)" },
            top,
            h("div", { class: "pdn-desc" }, renderLinkedText(item.desc, item.title))
          ));
        }
        refSec.append(refGrid);
        content.append(refSec);
      }


      let entryCount = 0;
      const sections = new Map();
      for (const grp of groups) {
        const sec = h("section", { id: `pdn-t${grp.num}` });
        sections.set(grp.num, sec);
        sec.append(h("h3", { class: "pdn-topic-h", text: `#${grp.num} · ${topicName(grp.num, grp.topic)}` }));
          const td = topicDesc(grp.num);
          if (td) sec.append(h("p", { class: "pdn-topic-desc", text: td }));
        const grid = h("div", { class: "pdn-grid" });
        for (const entry of grp.ents) {
          entryCount += 1;
          grid.append(entryCard({
            entry, pal, self: false, topicNum: grp.num,
            onTopic: (num) => { state.q = ""; r.input.value = ""; state.roles.clear(); render(); document.getElementById(`pdn-t${num}`)?.scrollIntoView({ block: "start" }); },
          }));
        }
        sec.append(grid);
        content.append(sec);
        nav.append(h("button", { type: "button", text: `#${grp.num} ${topicName(grp.num, grp.topic)}`, onClick: () => sec.scrollIntoView({ block: "start", behavior: "smooth" }) }));
      }
      if (!groups.length && !refHits.length) content.append(h("div", { class: "pdn-muted", style: "font-size:14px", text: t("empty") }));
      resultsInfo.textContent = t("results", groups.length, entryCount);
    }

    function open() {
      if (!overlay) build();
      api.open = true;
      render();
    }
    function close() {
      overlay?.remove(); overlay = null; api.open = false;
    }
        function focusPackage(targetName) {
      if (!overlay) {
        build();
        api.open = true;
      }
      state.q = targetName;
      api.refs.input.value = targetName;
      state.roles.clear();
      state.maxLevel = 3;
      api.refs.lvl.value = "3";
      render();
      const card = [...overlay.querySelectorAll(".pdn-card")].find((el) => el.dataset.pkg === targetName);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("pdn-flash");
        setTimeout(() => card.classList.remove("pdn-flash"), 1600);
      }
    }

    Object.assign(api, { openCatalog: open, closeCatalog: close, render, focusPackage });
    return api;
  })();


  function toggleCatalog() { catalog.open ? catalog.closeCatalog() : catalog.openCatalog(); }

  /* ====================================================================
   *  ГОРЯЧИЕ КЛАВИШИ И ЗАПУСК
   * ==================================================================== */

  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") || e.target?.isContentEditable;
    if (e.key === "Escape") {
      clearFamilyArrows();
      hideSymTip();
      if (catalog.open) { catalog.closeCatalog(); return; }
      if (tooltip.style.display === "block") hideTooltipNow();
      return;
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.code === "KeyK") { e.preventDefault(); toggleCatalog(); }
      else if (e.code === "KeyM") { e.preventDefault(); setCollapsed(!S.collapsed); }
      else if (e.code === "KeyL") { e.preventDefault(); setLang(S.lang === "ru" ? "en" : "ru"); }
      return;
    }
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !catalog.open) {
      e.preventDefault();
      if (S.collapsed) setCollapsed(false);
      search.focus();
    }
  });
  let spyRaf = 0;
document.addEventListener("scroll", () => {
clearFamilyArrows();
hideSymTip();
if (!spyRaf) {
 spyRaf = requestAnimationFrame(() => { spyRaf = 0; updateViewportBox(); });
}
}, true);


  setCollapsed(!!S.collapsed);
  if (S.theme !== "auto") syncDocsTheme(S.theme);

  applyTheme();

      const syncFromDocsUi = () => {
    if (isSyncingTheme) return;
    let nextMode = null;
    try {
      const cur = (localStorage.getItem("currentTheme") || "").toLowerCase();
      if (cur === "auto" || cur === "dark" || cur === "light") nextMode = cur;
    } catch { /* ignore */ }
    if (!nextMode) {
      S.theme = "auto";
      nextMode = isDarkTheme() ? "dark" : "light";
    }
    if (S.theme !== nextMode) {
      S.theme = nextMode;
      saveSettings();
    }
    applyTheme();
  };

  document.addEventListener("change", (e) => {
    if (isSyncingTheme || !e.isTrusted) return;
    const sel = e.target;
    if (sel?.tagName === "SELECT" && [...sel.options].some((o) => o.value === "dark") && [...sel.options].some((o) => o.value === "light")) {
      const v = sel.value;
      if (v === "auto" || v === "dark" || v === "light") {
        S.theme = v;
        saveSettings();
      }
      applyTheme();
      setTimeout(syncFromDocsUi, 60);
    }
  }, true);

  let themeTimer = 0;
  const scheduleThemeSync = () => {
    if (isSyncingTheme) return;
    clearTimeout(themeTimer);
    themeTimer = setTimeout(syncFromDocsUi, 60);
  };


  const themeObserver = new MutationObserver(scheduleThemeSync);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  if (document.head) {
    themeObserver.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "media", "href"] });
  }
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (S.theme === "auto") applyTheme();
  });


  window.addEventListener("pageshow", () => {
    try {
      Object.assign(S, DEFAULTS, JSON.parse(localStorage.getItem(LS_KEY) || "{}"));
    } catch { /* ignore */ }
    setCollapsed(!!S.collapsed);
    applyTheme();
  });

  window.addEventListener("resize", placePanel);

  if (location.hash && location.hash.length > 1) {
    const hashTarget = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (hashTarget) {
      setTimeout(() => {
        hashTarget.scrollIntoView({ behavior: "smooth", block: "center" });
        const prev = hashTarget.style.backgroundColor;
        hashTarget.style.backgroundColor = getPalette(isDarkTheme()).highlight;
        setTimeout(() => { hashTarget.style.backgroundColor = prev; }, 1600);
      }, 120);
    }
  }

})();


