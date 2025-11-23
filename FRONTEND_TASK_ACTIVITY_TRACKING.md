# Frontend Task: Activity Tracking & Reporting Dashboard

## Обзор задачи

Добавить в существующий React/TypeScript dashboard новые функции для отображения детальной активности сотрудников с разбивкой по времени (активность/простой/отсутствие) и удобной группировкой программ по логическим названиям.

## Контекст

В систему добавлена функциональность отслеживания времени активности сотрудников. Агент на рабочих станциях теперь:
- Определяет состояние сотрудника (активен/простой/отсутствует) на основе активности мыши/клавиатуры
- Извлекает URL из заголовков окон браузеров (Chrome, Firefox, Edge)
- Отправляет временные сегменты активности на сервер

Backend предоставляет новые API endpoints для получения агрегированных отчетов.

---

## 1. Новые API Endpoints

### 1.1. Получение дневного отчета активности

**Endpoint:** `GET /api/activity/summary`

**Query параметры:**
- `computer_name` (обязательный) - имя компьютера
- `date` (опциональный) - дата в формате `YYYY-MM-DD`, по умолчанию сегодня

**Пример запроса:**
```http
GET /api/activity/summary?computer_name=PC001&date=2025-11-23
```

**Формат ответа:**
```typescript
interface DailyActivitySummary {
  date: string;                    // "2025-11-23"
  computer_name: string;           // "PC001"
  username: string;                // "ivanov"
  active_seconds: number;          // 16080 (4ч 28мин)
  idle_seconds: number;            // 21840 (6ч 4мин)
  offline_seconds: number;         // 48600 (13ч 30мин)
  top_programs: ProgramUsage[];    // Топ-10 программ
}

interface ProgramUsage {
  process_name: string;            // "chrome.exe"
  friendly_name: string;           // "Google Chrome" (сейчас = process_name)
  duration_sec: number;            // 8100 (2ч 15мин)
  window_titles?: string[];        // ["Почта — mail.yandex.ru", "Документы — docs.google.com"]
}
```

**Примечание:** Поле `friendly_name` пока возвращает то же значение что и `process_name`. В будущем здесь будут удобные названия (например, "Google Chrome" вместо "chrome.exe").

---

### 1.2. Управление справочником программ (Process Catalog)

Администраторы могут настраивать соответствия между именами процессов и удобными названиями.

#### Получить все записи

**Endpoint:** `GET /api/process-catalog`

**Формат ответа:**
```typescript
interface ProcessCatalogEntry {
  id: string;
  friendly_name: string;           // "Google Chrome"
  process_names: string[];         // ["chrome.exe"]
  window_title_patterns: string[]; // ["*mail.yandex.ru*"]
  category: string;                // "browsing" | "work" | "communication" | "development" | "other"
  is_active: boolean;
  created_at: string;              // ISO timestamp
  updated_at: string;              // ISO timestamp
}
```

#### Создать запись

**Endpoint:** `POST /api/process-catalog`

**Request body:**
```json
{
  "friendly_name": "Google Chrome",
  "process_names": ["chrome.exe"],
  "window_title_patterns": [],
  "category": "browsing"
}
```

#### Обновить запись

**Endpoint:** `PUT /api/process-catalog/:id`

**Request body:** (такой же как при создании)

#### Удалить запись

**Endpoint:** `DELETE /api/process-catalog/:id`

---

## 2. UI Components - что нужно создать

### 2.1. Страница "Отчет активности" (Activity Report)

**Расположение:** Новая вкладка в основном меню

**Функционал:**

#### 2.1.1. Фильтры
- **Сотрудник** (выпадающий список с autocomplete)
- **Дата** (date picker, по умолчанию сегодня)
- **Кнопка "Показать отчет"**

#### 2.1.2. Карточки со статистикой (Summary Cards)

Три карточки в ряд с цветовой индикацией:

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ ✅ Активность   │  │ ⏸️  Простой     │  │ ⚫ Отсутствие   │
│                 │  │                 │  │                 │
│   4ч 28мин      │  │   6ч 4мин       │  │   13ч 30мин     │
│   (28.0%)       │  │   (37.5%)       │  │   (84.4%)       │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

**Дизайн:**
- Зеленый цвет для активности
- Желтый/оранжевый для простоя
- Серый для отсутствия
- Проценты рассчитываются от 16 часов рабочего дня (08:00-24:00)

#### 2.1.3. Временная шкала (Timeline Chart)

Визуализация активности в течение дня:

```
08:00 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 24:00
      ████████░░░░░░░░▓▓▓▓▓▓████████░░░░░░░░▓▓▓▓
      
Легенда:
█ Активность  ░ Простой  ▓ Отсутствие
```

**Технология:** Используйте Recharts или Chart.js для timeline visualization

**Детали реализации:**
- Разбить день на 30-минутные интервалы
- Показать состояние для каждого интервала
- При наведении (hover) показать детали:
  - Время: 14:00 - 14:30
  - Состояние: Активность
  - Программа: Google Chrome
  - Детали: mail.yandex.ru

#### 2.1.4. Таблица "Топ программ" (Top Programs)

Таблица с сортировкой:

| # | Программа | Категория | Время работы | % от активности | Детали |
|---|-----------|-----------|--------------|-----------------|---------|
| 1 | Google Chrome | Браузер | 2ч 15мин | 50.0% | [Показать] |
| 2 | 1С Предприятие | Работа | 1ч 30мин | 33.3% | [Показать] |
| 3 | Microsoft Word | Работа | 45мин | 16.7% | [Показать] |

**Колонки:**
- **#** - порядковый номер
- **Программа** - `friendly_name` (пока будет `process_name`)
- **Категория** - `category` (показывать иконку)
- **Время работы** - `duration_sec` в удобном формате (чч:мин)
- **% от активности** - процент от `active_seconds`
- **Детали** - кнопка для раскрытия window_titles

**При клике на "Показать детали":**
Раскрывающийся блок со списком посещенных сайтов/документов:
```
📄 window_titles:
  • Почта — mail.yandex.ru (45 мин)
  • Документы — docs.google.com (30 мин)
  • GitHub — github.com (1ч 0мин)
```

**Сортировка:** По умолчанию по времени (убывание), возможность сортировки по всем колонкам

---

### 2.2. Админ-панель "Справочник программ" (Process Catalog Admin)

**Расположение:** Настройки → Справочник программ

**Функционал:**

#### 2.2.1. Таблица записей

| Название программы | Процессы | Категория | Обновлено | Действия |
|-------------------|----------|-----------|-----------|----------|
| Google Chrome | chrome.exe | Браузер | 23.11.2025 | ✏️ 🗑️ |
| 1С Предприятие | 1C.exe, 1Cvs.exe | Работа | 22.11.2025 | ✏️ 🗑️ |

#### 2.2.2. Форма создания/редактирования

**Поля:**
- **Название программы** (text input) - обязательное
  - Placeholder: "Google Chrome"
  
- **Процессы** (tags input) - обязательное, можно добавить несколько
  - Placeholder: "chrome.exe"
  - Кнопка "+ Добавить процесс"
  
- **Паттерны заголовков окон** (tags input) - опциональное
  - Placeholder: "*mail.yandex.ru*"
  - Подсказка: "Используйте * для wildcard matching"
  
- **Категория** (select dropdown)
  - Опции: "Работа", "Коммуникация", "Разработка", "Браузер", "Другое"

**Кнопки:**
- "Сохранить"
- "Отмена"

**Валидация:**
- Название не может быть пустым
- Должен быть указан хотя бы один процесс
- Имена процессов должны заканчиваться на .exe (Windows)

---

## 3. Вспомогательные функции

### 3.1. Форматирование времени

```typescript
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}ч ${minutes}мин`;
  }
  return `${minutes}мин`;
}

// Примеры:
formatDuration(16080) // "4ч 28мин"
formatDuration(21840) // "6ч 4мин"
formatDuration(1800)  // "30мин"
```

### 3.2. Расчет процентов

```typescript
function calculatePercentage(seconds: number, totalSeconds: number): string {
  const percent = (seconds / totalSeconds) * 100;
  return `${percent.toFixed(1)}%`;
}

// Пример:
// Рабочий день 16 часов = 57600 секунд
calculatePercentage(16080, 57600) // "27.9%"
```

### 3.3. Группировка window_titles

Если в `window_titles` много записей с одним доменом, группировать их:

```typescript
// Вход:
["Почта — mail.yandex.ru", "Календарь — mail.yandex.ru", "Новости — mail.yandex.ru"]

// Выход:
"mail.yandex.ru (3 страницы)"
```

---

## 4. Дизайн и UX требования

### 4.1. Цветовая схема

- **Активность**: `#10b981` (зеленый) или ваш theme green
- **Простой**: `#f59e0b` (оранжевый/желтый) или ваш theme warning
- **Отсутствие**: `#6b7280` (серый) или ваш theme neutral

### 4.2. Иконки

Используйте существующую иконочную систему (Lucide/Heroicons):
- ✅ Активность: `Activity`, `Zap`, `CheckCircle`
- ⏸️  Простой: `Pause`, `Clock`, `Timer`
- ⚫ Отсутствие: `PowerOff`, `UserX`, `MinusCircle`
- 📊 Отчет: `BarChart3`, `TrendingUp`
- ⚙️ Настройки: `Settings`, `Sliders`

### 4.3. Responsive design

- Desktop (>1024px): Таблица с полными данными
- Tablet (768-1024px): Упрощенная таблица
- Mobile (<768px): Карточки вместо таблицы

### 4.4. Loading states

Показывать skeleton loaders во время загрузки данных:
- Для карточек статистики
- Для timeline chart
- Для таблицы программ

### 4.5. Empty states

Если нет данных за выбранный день:
```
╔════════════════════════════════════╗
║   📊  Нет данных                   ║
║                                    ║
║   За выбранную дату активность     ║
║   не зафиксирована.                ║
║                                    ║
║   [Выбрать другую дату]            ║
╚════════════════════════════════════╝
```

---

## 5. Примеры использования API

### 5.1. Получение отчета

```typescript
import { useQuery } from '@tanstack/react-query';

interface ActivityReportProps {
  computerName: string;
  date: string; // "2025-11-23"
}

function ActivityReport({ computerName, date }: ActivityReportProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['activity-summary', computerName, date],
    queryFn: async () => {
      const response = await fetch(
        `/api/activity/summary?computer_name=${computerName}&date=${date}`
      );
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json() as Promise<DailyActivitySummary>;
    },
  });

  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorMessage error={error} />;
  if (!data) return <EmptyState />;

  return (
    <div className="space-y-6">
      <SummaryCards summary={data} />
      <TimelineChart summary={data} />
      <TopProgramsTable programs={data.top_programs} />
    </div>
  );
}
```

### 5.2. Управление справочником

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

function ProcessCatalogForm() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (entry: Partial<ProcessCatalogEntry>) => {
      const response = await fetch('/api/process-catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      if (!response.ok) throw new Error('Failed to create');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['process-catalog'] });
      toast.success('Программа добавлена в справочник');
    },
  });

  const handleSubmit = (values: FormValues) => {
    createMutation.mutate({
      friendly_name: values.friendlyName,
      process_names: values.processNames,
      window_title_patterns: values.windowTitlePatterns || [],
      category: values.category,
    });
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

---

## 6. Тестовые данные

Для разработки и тестирования можно использовать mock данные:

```typescript
const mockSummary: DailyActivitySummary = {
  date: "2025-11-23",
  computer_name: "PC001",
  username: "ivanov",
  active_seconds: 16080,   // 4ч 28мин
  idle_seconds: 21840,     // 6ч 4мин
  offline_seconds: 48600,  // 13ч 30мин
  top_programs: [
    {
      process_name: "chrome.exe",
      friendly_name: "Google Chrome",
      duration_sec: 8100,  // 2ч 15мин
      window_titles: [
        "Почта — mail.yandex.ru",
        "Документы — docs.google.com",
        "GitHub — github.com"
      ]
    },
    {
      process_name: "1C.exe",
      friendly_name: "1С Предприятие",
      duration_sec: 5400,  // 1ч 30мин
      window_titles: []
    },
    {
      process_name: "WINWORD.EXE",
      friendly_name: "Microsoft Word",
      duration_sec: 2700,  // 45мин
      window_titles: [
        "Договор_2025.docx",
        "Отчет_ноябрь.docx"
      ]
    }
  ]
};
```

---

## 7. Приоритеты реализации

### Фаза 1 (MVP):
1. ✅ Страница "Отчет активности" с фильтрами
2. ✅ Карточки со статистикой (активность/простой/отсутствие)
3. ✅ Таблица "Топ программ" с базовой функциональностью

### Фаза 2:
4. ✅ Timeline chart для визуализации активности по часам
5. ✅ Раскрывающиеся детали window_titles в таблице
6. ✅ Экспорт отчета в PDF/Excel

### Фаза 3:
7. ✅ Админ-панель "Справочник программ"
8. ✅ CRUD операции для process catalog
9. ✅ Автоматическое применение friendly names в отчетах

---

## 8. Известные ограничения

⚠️ **Важно знать:**

1. **Friendly names пока не работают**: Поле `friendly_name` в ответе API сейчас равно `process_name`. Backend еще не реализовал JOIN с `process_catalog`. Подготовьте UI так, чтобы при появлении правильных данных все работало автоматически.

2. **URL извлечение работает частично**: Не все браузеры и локализации корректно парсятся. Некоторые `window_titles` могут приходить без URL.

3. **Materialized views**: Backend может возвращать пустые данные пока ClickHouse views не заполнятся. Предусмотрите empty states.

---

## 9. Чеклист для проверки

Перед отправкой на ревью убедитесь:

- [ ] Страница "Отчет активности" отображает все три метрики
- [ ] Проценты считаются корректно от рабочего дня
- [ ] Форматирование времени работает (4ч 28мин вместо 16080)
- [ ] Таблица сортируется по времени по умолчанию
- [ ] Window titles раскрываются при клике на "Показать"
- [ ] Loading states показываются во время загрузки
- [ ] Empty states показываются когда нет данных
- [ ] Админ-панель позволяет создавать/редактировать/удалять записи
- [ ] Валидация работает (нельзя сохранить без названия)
- [ ] Responsive design работает на всех размерах экранов
- [ ] Есть обработка ошибок API

---

## 10. Вопросы и поддержка

Если что-то неясно или нужны уточнения:
1. Проверьте существующую спецификацию в `FRONTEND_SPECIFICATION.md`
2. Используйте mock данные для разработки
3. Задавайте вопросы в комментариях к задаче

Удачи! 🚀
