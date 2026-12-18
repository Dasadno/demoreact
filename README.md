# Taskmanager на React

Фронтенд написан на React и Vite. В папке backend находится исходный FastAPI из [учебного проекта](https://github.com/atamanov-dmitriy/frontend-practice/tree/master/fast-api-react-taskmanager). CSS, изображения и шрифты скопированы из demo-frontend/markup в frontend/public. Анимация ошибки перенесена из стилей демоверсии.

## Запуск с Docker Compose

Из каталога, где находится docker-compose.yml, выполните:

```sh
docker compose up --build
```

Откройте http://127.0.0.1:5173/ после запуска обоих сервисов. Документация API доступна на http://127.0.0.1:8000/docs. Остановка — docker compose down.

## Запуск без Docker на Windows

Нужны Python 3.11–3.13 и Node.js 22.12 или новее. Из корня проекта в первом терминале PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Во втором терминале из корня проекта:

```powershell
cd frontend
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Если бэкенд уже запущен на порту 8000, достаточно второго терминала. Для другого адреса создайте frontend/.env.local с переменной VITE_API_URL, например VITE_API_URL=http://localhost:8000/api/v1. Сборка фронтенда — npm run build из frontend.

## Работа с задачами

- Нажмите ADD NEW TASK, введите текст длиной до 255 символов, выберите цвет и нажмите save.
- Настройки date и repeat взаимно исключают друг друга. Для date выберите дату, для repeat — один или несколько дней.
- Наведите указатель на карточку, чтобы увидеть edit, archive и favorites. Повторный клик по archive в архиве возвращает задачу.
- Escape отменяет редактирование. Кнопка delete удаляет существующую задачу или закрывает форму создания.
- Доступны шесть фильтров со счётчиками и три режима сортировки. Задачи без даты при сортировке по дате остаются в конце. Load more загружает на экран ещё восемь карточек.
- Бэкенд хранит изменения в памяти. После перезапуска API возвращается исходный набор задач.

## Структура frontend/src

- App.jsx — состояние доски, фильтры, сортировка, загрузка, обработка ошибок и сохранение.
- Card.jsx — карточка и действия с ней.
- Editor.jsx — форма создания и редактирования, календарь Flatpickr.
- tasks.js — группировка, даты, порядок и начальные значения.
- api.js — GET, POST, PATCH и DELETE через Fetch API.
