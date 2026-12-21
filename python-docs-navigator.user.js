// ==UserScript==
// @name         Python Docs Navigator: stdlib vs modern ecosystem
// @name:ru      Python Docs Navigator: stdlib и современная экосистема
// @namespace    https://github.com/ktyz1992/python-docs-navigator
// @version      3.1.0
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
    [4, "Файловые пути и операции с деревом каталогов", [["pathlib", "stdlib", "62%", "объектные локальные пути"], ["shutil", "stdlib", "30%", "копирование, удаление и disk_usage"], ["universal-pathlib", "надмножество", "8%", "единый Path для S3, GCS и HTTP"]]],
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
    [11, "Функциональные обёртки и кэш", [["functools", "stdlib", "76%", "lru_cache, partial, wraps"], ["cachetools", "компаньон", "16%", "TTL/LFU-кэши"], ["toolz", "компаньон", "5%", "композиция и каррирование"], ["cytoolz", "ускоритель / drop-in", "3%", "быстрая Cython-версия toolz"]]],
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
    [51, "Функции над операторами", [["operator", "stdlib", "84%", "itemgetter, attrgetter и операторы"], ["toolz", "компаньон", "11%", "функциональные комбинаторы"], ["cytoolz", "ускоритель / drop-in", "5%", "ускоренная версия toolz"]]],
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
    pathlib: 1, shutil: 1, "universal-pathlib": 1,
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

      const EXPLICIT_LINKS = {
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


  // Направленные связи, которые НЕ дублируют пилюлю роли «пакет ↔ stdlib»:
  // 1) реальные связки, общий API и вложенность между сторонними пакетами;
  // 2) внутренние зависимости между двумя модулями внутри самого stdlib.
  const FAMILY_EDGES = [
    // Сторонние пакеты между собой
    [6, "msgspec", "pydantic", "у pydantic богаче валидаторы и JSON Schema, но выше вес, чем у msgspec", "pydantic has richer validators and JSON Schema, but more overhead than msgspec"],
    [11, "toolz", "cytoolz", "cytoolz повторяет API toolz в скомпилированной Cython-реализации", "cytoolz mirrors the toolz API in a compiled Cython implementation"],
    [15, "trio", "anyio", "anyio переносит модель TaskGroup и CancelScope из trio на asyncio и trio", "anyio brings trio's TaskGroup and CancelScope model to both asyncio and trio"],
    [18, "click", "typer", "typer использует click как зависимость и работает поверх него", "typer depends on click and runs on top of it"],
    [46, "lxml", "beautifulsoup4", "beautifulsoup4 умеет использовать lxml как быстрый парсер под капотом", "beautifulsoup4 can use lxml as its underlying parser backend"],
    [103, "click", "typer", "typer использует click как зависимость и работает поверх него", "typer depends on click and runs on top of it"],

    // Внутренние зависимости внутри самого stdlib
    [64, "bdb", "pdb", "pdb построен поверх базового движка точек останова bdb", "pdb is built on top of the bdb breakpoint framework"],
    [76, "token", "tokenize", "tokenize возвращает числовые коды токенов из token", "tokenize emits token type constants defined in token"],
    [89, "codeop", "code", "code компилирует неполный многострочный ввод через codeop", "code compiles incomplete multi-line input via codeop"],
          [14, "requests", "httpx", "httpx сохраняет привычный стиль API requests, добавляя async и HTTP/2", "httpx keeps a requests-like API while adding async and HTTP/2"],
    [14, "yarl", "aiohttp", "aiohttp использует yarl для представления и сборки URL", "aiohttp uses yarl to represent and build URLs"],
    [22, "SQLAlchemy", "alembic", "alembic строит миграции схемы поверх моделей SQLAlchemy", "alembic manages schema migrations on top of SQLAlchemy models"],
    [36, "pandas", "polars", "polars решает ту же задачу DataFrame, что и pandas, но на Rust и с ленивыми запросами", "polars solves the same DataFrame problem as pandas, built in Rust with lazy queries"],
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

  const DESC_EN = {
    "os": "Core OS calls and environment variables", "psutil": "CPU, memory, disk and process monitoring",
    "anyio": "Structured concurrency on top of asyncio/trio", "sys": "argv, path, modules, stdin/stdout/stderr",
    "typing": "Core types, Protocol, Literal, TypedDict", "typing_extensions": "Backports of new typing features",
    "pathlib": "Object-oriented filesystem paths", "shutil": "Copy, move, delete trees, disk usage",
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
      ["pathlib работает только с локальной файловой системой.", "Единый Path для S3, GCS, HTTP и других через fsspec.", "Нужны отдельные backend-пакеты (s3fs, gcsfs и т. п.)."],
      ["pathlib only works with the local filesystem.", "A single Path API for S3, GCS, HTTP and more via fsspec.", "Requires backend packages (s3fs, gcsfs, etc.)."],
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

  ];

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
      phFn: "Фильтр функций…",
      sortTopic: "Категории: по № темы (внутри — по доле)",
      sortAlpha: "Категории: по алфавиту (внутри — А–Я)",
      sortOut: "Категории: сначала с полной заменой",
      share: (v) => (v > 0 ? `≥ ${v}% от std` : "Отн.: все"),
      shareTip: "Минимальная доля относительно самого stdlib-модуля (0% — показывать все)",
      st_deprecated: "deprecated", st_soft: "soft deprecated", st_alt: "есть конкуренты",
      st_active: "актуально", st_outranked: "вытеснен",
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
      empty: "Ничего не найдено", close: "Закрыть",
      exportJson: "Экспорт JSON", exportMd: "Экспорт Markdown",
      themeAuto: "Тема: авто", themeDark: "Тема: тёмная", themeLight: "Тема: светлая",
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
      phFn: "Filter functions…",
      sortTopic: "Categories: by topic № (inside — by share)",
      sortAlpha: "Categories: alphabetical (inside — A–Z)",
      sortOut: "Categories: full replacements first",
      share: (v) => (v > 0 ? `≥ ${v}% of std` : "Rel.: all"),
      shareTip: "Minimum share relative to the stdlib module itself (0% — show all)",
      st_deprecated: "deprecated", st_soft: "soft deprecated", st_alt: "has alternatives",
      st_active: "current", st_outranked: "outranked",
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
      empty: "Nothing found", close: "Close",
      exportJson: "Export JSON", exportMd: "Export Markdown",
      themeAuto: "Theme: auto", themeDark: "Theme: dark", themeLight: "Theme: light",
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
    minShare: 20, maxLevel: 3, sort: "topic", collapsed: false, theme: "auto", pos: null,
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
    for (const [num, from, to, ru, en] of FAMILY_EDGES) {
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
    const rgb = getComputedStyle(body).backgroundColor.match(/\d+/g);
    if (rgb && rgb.length >= 3) {
      return (Number(rgb[0]) * 299 + Number(rgb[1]) * 587 + Number(rgb[2]) * 114) / 1000 < 128;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function syncDocsTheme(mode) {
    const selects = [...document.querySelectorAll("select")];
    const nativeSelect = selects.find((sel) => {
      const vals = [...sel.options].map((o) => o.value);
      const hasThemeOpts = vals.includes("dark") && vals.includes("light");
      const onchange = sel.getAttribute("onchange") || "";
      return hasThemeOpts && (
        /theme/i.test(onchange) ||
        /theme/i.test(sel.id) ||
        /theme/i.test(sel.className) ||
        !!sel.closest(".theme-selector")
      );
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
  }



  function getPalette(dark) {
    if (dark) {
      return {
        bg: "#161b22", headerBg: "#1c2128", border: "#30363d", shadow: "0 14px 36px rgba(0,0,0,.5)",
        fg: "#f0f6fc", muted: "#9ba3ae", desc: "#c9d1d9", cardBg: "#1c2128", selfCardBg: "#222933",
        inputBg: "#0d1117", btnBg: "#21262d", link: "#79c0ff", highlight: "#3b3214",
        roles: {
          "полная замена": { bg: "#3b1d22", border: "#7a2e38", fg: "#ffb4be" },
          "компаньон": { bg: "#1a2d44", border: "#2f5685", fg: "#a8d1ff" },
          "ускоритель / drop-in": { bg: "#1f351a", border: "#3d6b32", fg: "#b7ecaa" },
          "расширение задачи": { bg: "#2c1f44", border: "#5b3f8c", fg: "#d6bfff" },
          stdlib: { bg: "#272c34", border: "#454e5c", fg: "#d0d7de" },
          "надмножество": { bg: "#143538", border: "#2c6e73", fg: "#93e5eb" },
        },
        statuses: {
          deprecated: { rowBg: "#2b1619", border: "#7a2e38", dot: "#f85149" },
          soft: { rowBg: "#231b35", border: "#5b3f8c", dot: "#a371f7" },
          alt: { rowBg: "#2b2313", border: "#7c5c1f", dot: "#d29922" },
          active: { rowBg: "#15261b", border: "#2f6b41", dot: "#3fb950" },
          outranked: { rowBg: "#2b1619", border: "#7a2e38", dot: "#f85149" },
        },
      };
    }
    return {
      bg: "#ffffff", headerBg: "#f3f5f8", border: "#d0d7de", shadow: "0 14px 36px rgba(31,35,40,.18)",
      fg: "#1f2328", muted: "#59636e", desc: "#32383f", cardBg: "#f6f8fa", selfCardBg: "#eef2f6",
      inputBg: "#ffffff", btnBg: "#ffffff", link: "#0969da", highlight: "#fff3b0",
      roles: {
        "полная замена": { bg: "#ffebe9", border: "#ff8182", fg: "#82071e" },
        "компаньон": { bg: "#ddf4ff", border: "#54aeff", fg: "#0a3069" },
        "ускоритель / drop-in": { bg: "#dafbe1", border: "#4ac26b", fg: "#116329" },
        "расширение задачи": { bg: "#fbefff", border: "#c297ff", fg: "#3e1f79" },
        stdlib: { bg: "#eaeef2", border: "#afb8c1", fg: "#24292f" },
        "надмножество": { bg: "#e3f7f8", border: "#4eb3ba", fg: "#0b4f54" },
      },
      statuses: {
        deprecated: { rowBg: "#fdf2f2", border: "#e5a3a3", dot: "#c62828" },
        soft: { rowBg: "#f3f1fc", border: "#c2b7eb", dot: "#5e35b1" },
        alt: { rowBg: "#fffaf0", border: "#e6c770", dot: "#b7791f" },
        active: { rowBg: "#f6fbf7", border: "#cce3d0", dot: "#2e7d32" },
        outranked: { rowBg: "#fdf2f2", border: "#e5a3a3", dot: "#c62828" },
      },
    };
  }

  function paintVars(el, pal) {
    const v = { bg: pal.bg, hbg: pal.headerBg, bd: pal.border, sh: pal.shadow, fg: pal.fg, mut: pal.muted,
      dsc: pal.desc, card: pal.cardBg, self: pal.selfCardBg, inp: pal.inputBg, btn: pal.btnBg, lnk: pal.link, hl: pal.highlight };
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
.pdn-deep{display:flex;flex-direction:column;gap:6px;margin-top:6px;font-size:12.5px;color:$dsc}
.pdn-row>b{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:$mut;font-weight:600}
.pdn-code{font-family:ui-monospace,Menlo,Consolas,monospace;background:$inp;border:1px solid $bd;border-radius:5px;padding:2px 6px;font-size:12px;color:$fg}
.pdn-inl{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.pdn-topic{font-size:12.5px;color:$mut;margin-bottom:8px;font-weight:500}
.pdn-list{position:relative;display:flex;flex-direction:column;gap:7px}
.pdn-sep{height:1px;background:$bd;margin:10px 0}
.pdn-legend{margin-top:10px;padding-top:8px;border-top:1px solid $bd;font-size:12px;color:$mut}
.pdn-legend>summary{cursor:pointer;user-select:none;font-weight:600}
.pdn-legend-box{display:flex;flex-direction:column;gap:5px;margin-top:6px}
#${TOOLTIP_ID}{position:fixed;z-index:2147483647;max-width:470px;min-width:290px;max-height:78vh;overflow:auto;padding:14px 16px;border-radius:12px;background:$bg;border:1px solid $bd;box-shadow:$sh;font-size:14px;line-height:1.48;display:none;opacity:0;transform:translateY(4px);transition:opacity .12s ease,transform .12s ease}
#${PANEL_ID}{position:fixed;z-index:9999;width:min(320px,94vw);max-height:62vh;display:flex;flex-direction:column;border-radius:10px;background:$bg;border:1px solid $bd;box-shadow:$sh}
#${PANEL_ID}.pdn-snapped{border-radius:10px 10px 0 0;border-bottom:0}
#${PANEL_ID} .pdn-hdr{display:flex;align-items:center;gap:4px;padding:7px 8px 7px 10px;border-radius:10px 10px 0 0;font-weight:600;user-select:none;background:$hbg;border-bottom:1px solid $bd;cursor:grab}
#${PANEL_ID}.pdn-collapsed:not(.pdn-snapped) .pdn-hdr{border-radius:10px;border-bottom:0}
#${PANEL_ID}.pdn-collapsed.pdn-snapped .pdn-hdr{border-bottom:0}
#${PANEL_ID} .pdn-hdr .pdn-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#${PANEL_ID} .pdn-body{display:flex;flex-direction:column;min-height:0;flex:1}
.pdn-seg{display:inline-flex}
.pdn-seg .pdn-btn{border-radius:0;padding:1px 6px}
.pdn-seg .pdn-btn:first-child{border-radius:6px 0 0 6px}
.pdn-seg .pdn-btn:last-child{border-radius:0 6px 6px 0;border-left:0}
.pdn-row-item{display:flex;align-items:center;justify-content:space-between;padding:4px 7px;border-radius:6px}
.pdn-row-item a{font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:600;word-break:break-all;color:$fg}
.pdn-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}
.pdn-dlg{width:min(1180px,96vw);height:92vh;display:flex;flex-direction:column;background:$bg;border:1px solid $bd;border-radius:12px;box-shadow:$sh;overflow:hidden}
.pdn-dlg-hdr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;background:$hbg;border-bottom:1px solid $bd}
.pdn-dlg-hdr h2{margin:0;padding:0;font-size:16px;border:0;color:$fg;background:none}
.pdn-bar-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 14px;border-bottom:1px solid $bd}
.pdn-dlg-main{display:flex;flex:1;min-height:0}
.pdn-nav{width:260px;overflow:auto;border-right:1px solid $bd;padding:8px;display:flex;flex-direction:column;gap:2px}
.pdn-nav button{text-align:left;border:0;background:transparent;color:$fg;border-radius:6px;padding:3px 6px;cursor:pointer;font-size:12px}
.pdn-nav button:hover{background:$card}
.pdn-content{flex:1;overflow:auto;padding:12px 16px;display:flex;flex-direction:column;gap:18px}
.pdn-topic-h{margin:0 0 8px;font-size:14.5px;font-weight:700;color:$fg;background:none;border:0;padding:0}
.pdn-grid{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:8px;align-items:start}
.pdn-inline{margin:10px 0;border:1px solid $bd;border-radius:8px;background:$bg;padding:6px 10px}
.pdn-inline>summary{cursor:pointer;font-weight:600;color:$fg}
.pdn-inline-body{margin-top:10px}
.pdn-card{position:relative}
.pdn-mark{position:absolute;top:-1px;right:12px;width:12px;height:15px;background:$lnk;clip-path:polygon(0 0,100% 0,100% 100%,50% 72%,0 100%);cursor:help}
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
    const row = (label, node) => h("div", { class: "pdn-row" }, h("b", { text: label }), node);

    if (loc) {
      if (loc.p) box.append(row(t("problem"), h("span", { text: loc.p })));
      if (loc.w) box.append(row(t("when"), h("span", { text: loc.w })));
      if (loc.n) box.append(row(t("note"), h("span", { text: loc.n })));
    } else {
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
      .map(([, from, to, ru, en]) => ({ from, to, ru, en }));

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

    edges.forEach(({ from, to, ru, en }) => {
      linked.add(from);
      linked.add(to);

      const ra = cardMap.get(from).getBoundingClientRect();
      const rb = cardMap.get(to).getBoundingClientRect();
      const rawText = (S.lang === "en" ? en : ru) || ru || en || "";
      const labelText = rawText.replaceAll("{from}", from).replaceAll("{to}", to);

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
          // Штрафуем проход линии сквозь тело ЛЮБОЙ карточки, включая сами from и to
          for (const c of innerCardBoxes) if (overlaps(s, c, 0)) score += 200;
          for (const os of occupiedSegs) if (overlaps(s, os, 1)) score += 35;
          for (const p of occupiedPills) if (overlaps(s, p, 2)) score += 50;
        }
        return { side, pts, labelText, cx, cy, pillW, pillH, pillBox, segs, score };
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

    // Проход 2: все капсулы с текстом поверх линий
    for (const { labelText, cx, cy, pillW, pillH } of pendingDraw) {
      if (!labelText) continue;
      const pill = document.createElementNS(NS, "rect");
      pill.setAttribute("x", String(cx - pillW / 2));
      pill.setAttribute("y", String(cy - pillH / 2));
      pill.setAttribute("width", String(pillW));
      pill.setAttribute("height", String(pillH));
      pill.setAttribute("rx", "9.5");
      pill.setAttribute("fill", "var(--pdn-bg)");
      pill.setAttribute("stroke", "var(--pdn-lnk)");
      pill.setAttribute("stroke-width", "1");
      svg.append(pill);

      const txt = document.createElementNS(NS, "text");
      txt.setAttribute("x", String(cx));
      txt.setAttribute("y", String(cy + 0.5));
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("dominant-baseline", "central");
      txt.setAttribute("fill", "var(--pdn-fg)");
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
      class: "pdn-badge", text: share ? `${roleLabel(role)} · ${share}` : roleLabel(role),
      style: `background:${rs.bg};border-color:${rs.border};color:${rs.fg}`,
    }));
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
    if (d) card.append(h("div", { class: "pdn-desc", text: d }));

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
      container.append(h("div", { class: "pdn-topic", text: `#${rec.num} · ${topicName(rec.num, rec.topic)}` }));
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

  function modNameFromHref(href) {
    if (!href) return null;
    const clean = href.split("#")[0].split("?")[0];
    const m = clean.match(/(?:^|\/)([A-Za-z0-9_.]+)\.html$/);
    if (!m) return null;
    const full = m[1];
    if (STDLIB_INDEX.has(full)) return full;
    const top = full.split(".")[0];
    return STDLIB_INDEX.has(top) ? top : null;
  }

  /* ====================================================================
   *  СКАНИРОВАНИЕ СТРАНИЦЫ
   * ==================================================================== */

  const isLibraryIndexPage = /(?:^|\/)library\/(?:index\.html|superseded\.html)?$/.test(location.pathname);
  const items = [];
  const counts = { deprecated: 0, soft: 0, outranked: 0, alt: 0, active: 0 };
  const sigBadgeRefs = [];

  if (isLibraryIndexPage) {
    const seenModules = new Set();
    document.querySelectorAll(".toctree-wrapper a.reference.internal").forEach((anchor) => {
      if (anchor.dataset.pkgMarked) return;
      const modName = modNameFromHref(anchor.getAttribute("href"));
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
    document.querySelectorAll("dl.py").forEach((dl) => {
      const dts = [...dl.querySelectorAll(":scope > dt.sig")];
      const dd = dl.querySelector(":scope > dd");
      if (dts.length === 0 || !dd) return;
      const depBlocks = [...dd.querySelectorAll(".deprecated, .deprecated-removed, .versionmodified.deprecated")]
        .filter((el) => el.closest("dd") === dd);
      const ownText = [...dd.children].filter((el) => el.tagName !== "DL").map((el) => el.textContent).join(" ");

      let status = "active";
      let noteText = "";
      if (depBlocks.length > 0) {
        const txt = depBlocks.map((el) => el.textContent).join(" ");
        status = /soft[\s-]+deprecated/i.test(txt) ? "soft" : "deprecated";
        noteText = txt.replace(/\s+/g, " ").trim().slice(0, 140);
      } else if (/\bsoft[\s-]+deprecated\b/i.test(ownText)) {
        status = "soft"; noteText = ownText.replace(/\s+/g, " ").trim().slice(0, 140);
      } else if (/\bdeprecated\s+since\b/i.test(ownText)) {
        status = "deprecated"; noteText = ownText.replace(/\s+/g, " ").trim().slice(0, 140);
      }

      dts.forEach((dt) => {
        const id = dt.id || dt.textContent.trim().split("(")[0].trim();
        if (!id) return;
        counts[status] += 1;
        items.push({ id, el: dt, status, noteText, outranked: false });
        if (status === "active" || dt.dataset.modernized) return;
        dt.dataset.modernized = "1";
        dl.style.opacity = status === "soft" ? "0.75" : "0.55";
        dd.style.display = "none";

        const badge = h("span", { class: "pdn", style: "margin-left:8px;display:inline-flex;align-items:center;gap:4px;font-size:0.8em;vertical-align:middle;" });
        const tag = h("span", { style: "padding:1px 6px;border-radius:999px;font-weight:600;" });
        const toggle = h("button", { type: "button", text: "▸", style: "padding:1px 5px;border-radius:4px;cursor:pointer;line-height:1.2;" });
        toggle.addEventListener("click", () => {
          const hidden = dd.style.display === "none";
          dd.style.display = hidden ? "" : "none";
          dl.style.opacity = hidden ? "1" : status === "soft" ? "0.75" : "0.55";
          toggle.textContent = hidden ? "▾" : "▸";
        });
        sigBadgeRefs.push({ tag, toggle, status });
        badge.append(tag, toggle);
        dt.appendChild(badge);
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

  const enabled = new Set(isLibraryIndexPage ? ["outranked", "alt", "active"] : ["deprecated", "soft", "active"]);
  const visibleStatuses = [...enabled];

  const panel = h("aside", { id: PANEL_ID, class: "pdn" });
  const header = h("div", { class: "pdn-hdr" });
  const title = h("span", { class: "pdn-title" });
  const langSeg = h("span", { class: "pdn-seg" });
  const langBtns = ["ru", "en"].map((l) => {
    const b = h("button", { type: "button", class: "pdn-btn", text: l.toUpperCase(), onClick: () => setLang(l) });
    langSeg.append(b);
    return { l, b };
  });
  const catBtn = h("button", { type: "button", class: "pdn-btn", text: "☰", onClick: () => toggleCatalog() });
  const themeBtn = h("button", { type: "button", class: "pdn-btn", text: "◐", onClick: () => {
    S.theme = S.theme === "auto" ? "dark" : S.theme === "dark" ? "light" : "auto";
    saveSettings();
    syncDocsTheme(S.theme);
    applyTheme();
  } });

  const collapseBtn = h("button", { type: "button", class: "pdn-btn", text: "–" });
  header.append(title, langSeg, catBtn, themeBtn, collapseBtn);
  panel.appendChild(header);

  const body = h("div", { class: "pdn-body" });
  const legend = h("div", { style: "display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px 4px;font-size:11px;" });
  const search = h("input", { type: "search", class: "pdn-input", style: "margin:6px 8px 2px;font-size:12px" });
  const sortSelect = h("select", { class: "pdn-input", style: "margin:2px 8px 4px;padding:3px 6px;font-size:11.5px" });
  [["topic", "sortTopic"], ["alpha", "sortAlpha"], ["outranked", "sortOut"]].forEach(([val, key]) => {
    sortSelect.append(h("option", { value: val, "data-k": key }));
  });
  sortSelect.value = S.sort;
  if (!isLibraryIndexPage) sortSelect.style.display = "none";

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

  const list = h("div", { style: "overflow-y:auto;padding:6px 8px;display:flex;flex-direction:column;gap:4px;" });
  const footer = h("div", { class: "pdn-muted", style: "padding:6px 10px 8px;border-top:1px solid var(--pdn-bd);font-size:10.5px" });
  const footerText = h("div");
  const keysDet = h("details", { style: "margin-top:3px" });
  const keysSum = h("summary", { style: "cursor:pointer" });
  const keysBox = h("div");
  keysDet.append(keysSum, keysBox);
  footer.append(footerText, keysDet);

  function setPillStyles(pal) {
    pillRefs.forEach(({ el, status }) => {
      const st = pal.statuses[status];
      el.style.background = st.rowBg; el.style.border = `1px solid ${st.border}`; el.style.color = st.dot;
    });
  }

  rows = items.map(({ id, el, status, records, noteText, outranked }) => {
    const row = h("div", { class: "pdn-row-item" });
    const jump = h("a", { href: el.id ? `#${el.id}` : "#", text: id, style: outranked ? "text-decoration:line-through" : "" });
    jump.addEventListener("click", (e) => {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const prev = el.style.backgroundColor;
      el.style.backgroundColor = getPalette(isDarkTheme()).highlight;
      setTimeout(() => { el.style.backgroundColor = prev; }, 1200);
    });
    row.append(jump);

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
      id, searchable: searchableParts.join(" "), status, row, jump, outranked, selfShare,
      topicNum: primary ? primary.num : 9999, topicTitle: primary ? primary.topic : "—",
    };
  });

  function renderList() {
    const q = search.value.trim().toLowerCase();
    const filtered = rows.filter(({ searchable, status }) => enabled.has(status) && (!q || searchable.includes(q)));
    list.textContent = "";
    if (!isLibraryIndexPage) {
      filtered.forEach(({ row }) => list.appendChild(row));
      return;
    }
    const mode = sortSelect.value;
    const groups = new Map();
    for (const it of filtered) {
      if (!groups.has(it.topicNum)) groups.set(it.topicNum, { num: it.topicNum, title: it.topicTitle, entries: [] });
      groups.get(it.topicNum).entries.push(it);
    }
    const sorted = [...groups.values()].sort((a, b) => {
      if (mode === "alpha") return topicName(a.num, a.title).localeCompare(topicName(b.num, b.title), S.lang);
      if (mode === "outranked") {
        const ao = a.entries.some((x) => x.outranked) ? 0 : 1;
        const bo = b.entries.some((x) => x.outranked) ? 0 : 1;
        if (ao !== bo) return ao - bo;
      }
      return a.num - b.num;
    });
    for (const grp of sorted) {
      list.appendChild(h("div", {
        text: `#${grp.num} · ${topicName(grp.num, grp.title)}`,
        style: "margin-top:4px;padding:2px 4px;font-size:10.5px;font-weight:700;color:var(--pdn-mut);border-bottom:1px solid var(--pdn-bd);",
      }));
      grp.entries.sort((a, b) => {
        if (mode === "alpha") return a.id.localeCompare(b.id);
        if (mode === "outranked" && a.outranked !== b.outranked) return a.outranked ? -1 : 1;
        return b.selfShare - a.selfShare || a.id.localeCompare(b.id);
      });
      grp.entries.forEach(({ row }) => list.appendChild(row));
    }
  }

  const chipRefs = visibleStatuses.map((key) => {
    const dot = h("span", { style: "width:7px;height:7px;border-radius:50%;display:inline-block;" });
    const label = document.createTextNode("");
    const chip = h("button", { type: "button", style: "display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:999px;font-size:10.5px;cursor:pointer;" }, dot, label);
    chip.addEventListener("click", () => {
      if (enabled.has(key)) { enabled.delete(key); chip.style.opacity = "0.4"; }
      else { enabled.add(key); chip.style.opacity = "1"; }
      renderList();
    });
    legend.appendChild(chip);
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
    [...sortSelect.options].forEach((o) => { o.textContent = t(o.dataset.k); });
      [...levelSelect.options].forEach((o) => { o.textContent = t(o.dataset.k); });

    shareLabel.textContent = t("share", Number(S.minShare) || 0);
    minShareSlider.title = t("shareTip");
    langSeg.title = t("langTip");
    langBtns.forEach(({ l, b }) => b.setAttribute("aria-pressed", String(S.lang === l)));
    catBtn.title = t("catalogTip");
    themeBtn.title = t(S.theme === "auto" ? "themeAuto" : S.theme === "dark" ? "themeDark" : "themeLight");
    collapseBtn.title = t("collapse");
    footerText.textContent = t("src");
    keysSum.textContent = t("keys");
    keysBox.textContent = "";
    t("keysList").forEach((k) => keysBox.append(h("div", { text: k })));
  }

  function applyTheme() {
    const pal = getPalette(isDarkTheme());
    paintVars(panel, pal);
    paintVars(tooltip, pal);
    chipRefs.forEach(({ key, chip, dot, label }) => {
      const st = pal.statuses[key];
      chip.style.background = st.rowBg; chip.style.border = `1px solid ${st.border}`; chip.style.color = pal.fg;
      dot.style.background = st.dot;
      label.nodeValue = `${t("st_" + key)} (${counts[key] ?? 0})`;
    });
    rows.forEach(({ status, row, jump }) => {
      const st = pal.statuses[status];
      row.style.background = st.rowBg; row.style.border = `1px solid ${st.border}`; row.style.borderLeft = `3px solid ${st.dot}`;
      jump.style.color = pal.fg;
    });
    setPillStyles(pal);
    sigBadgeRefs.forEach(({ tag, toggle, status }) => {
      const st = pal.statuses[status];
      tag.textContent = t("st_" + status);
      tag.style.background = st.rowBg; tag.style.border = `1px solid ${st.border}`; tag.style.color = st.dot;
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

  search.addEventListener("input", renderList);
  sortSelect.addEventListener("change", () => { S.sort = sortSelect.value; saveSettings(); renderList(); });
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
    S.collapsed = c; saveSettings();
    body.style.display = c ? "none" : "flex";
    panel.classList.toggle("pdn-collapsed", !!c);
    collapseBtn.textContent = c ? "+" : "–";
  };

  collapseBtn.addEventListener("click", () => setCollapsed(!S.collapsed));

  body.append(legend, shareBar, levelSelect, search, sortSelect, coverageBanner, list, footer);

  panel.appendChild(body);
  document.body.appendChild(panel);

  // позиция панели и перетаскивание
  const SNAP_PX = 12;

  function placePanel() {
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
  }
  placePanel();

  header.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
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
      S.pos = {
        x: Math.round(rr.left),
        y: Math.round(rr.top),
        snappedBottom,
      };
      saveSettings();
    };

    header.addEventListener("pointermove", move);
    header.addEventListener("pointerup", up);
  });

  header.addEventListener("dblclick", (e) => {
    if (e.target.closest("button")) return;
    S.pos = null;
    placePanel();
    saveSettings();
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
      [name, role, ROLE_I18N[role]?.en, desc, DESC_EN[name] || "", deepTexts(name)].join(" ").toLowerCase();

    function filtered() {
      const tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const out = [];
      for (const [num, topic, entries] of TOPICS) {
        const topicText = `${topic} ${TOPIC_EN[num - 1] || ""} #${num}`.toLowerCase();
        const topicHit = tokens.length > 0 && tokens.every((tk) => topicText.includes(tk));
        const ents = entries.filter(([name, role, , desc]) => {
          if (state.roles.size && !state.roles.has(role)) return false;
          const lvl = COMPLEXITY[name];
          if (lvl !== undefined && lvl > state.maxLevel) return false;
          if (!tokens.length || topicHit) return true;
          const text = entryText(name, role, desc);
          return tokens.every((tk) => text.includes(tk) || topicText.includes(tk));
        });
        if (ents.length) out.push({ num, topic, entries, ents });
      }
      return out;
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
      const input = h("input", { type: "search", class: "pdn-input", style: "flex:1;min-width:220px", value: state.q });
      input.addEventListener("input", () => { state.q = input.value; render(); });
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
      tools.append(input, ...roleBtns.map((x) => x.b), lvl, resultsInfo);

      const main = h("div", { class: "pdn-dlg-main" });
      nav = h("div", { class: "pdn-nav" });
      content = h("div", { class: "pdn-content" });
      main.append(nav, content);
      dlg.append(hdr, tools, main);
      overlay.append(dlg);

      api.refs = { h2, stats, lbs, bJson, bMd, bClose, input, roleBtns, lvl };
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
      r.roleBtns.forEach(({ role, b }) => { b.textContent = roleLabel(role); b.setAttribute("aria-pressed", String(state.roles.has(role))); });
      [...r.lvl.options].forEach((o) => { o.textContent = t(o.dataset.k); });

      const groups = filtered();
      nav.textContent = ""; content.textContent = "";
      let entryCount = 0;
      const sections = new Map();
      for (const grp of groups) {
        const sec = h("section", { id: `pdn-t${grp.num}` });
        sections.set(grp.num, sec);
        sec.append(h("h3", { class: "pdn-topic-h", text: `#${grp.num} · ${topicName(grp.num, grp.topic)}` }));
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
      if (!groups.length) content.append(h("div", { class: "pdn-muted", style: "font-size:14px", text: t("empty") }));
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
    Object.assign(api, { openCatalog: open, closeCatalog: close, render });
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
  document.addEventListener("scroll", clearFamilyArrows, true);

  setCollapsed(!!S.collapsed);
  if (S.theme !== "auto") syncDocsTheme(S.theme);

  applyTheme();

  const themeObserver = new MutationObserver(() => { if (S.theme === "auto") applyTheme(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  window.addEventListener("resize", placePanel);


})();
