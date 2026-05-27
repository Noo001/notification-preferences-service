# Notification Preferences Service

Сервис управления предпочтениями уведомлений пользователей.

## Требования

- Node.js 18+
- PostgreSQL 15+
- (опционально) Docker & Docker Compose

## Быстрый старт

### 1. Клонирование и установка

```bash

git clone <repo-url>
cd notification-preferences-service
npm install
```

###  2. Настройка окружения
```bash

cp .env.example .env
# Отредактируйте DATABASE_URL при необходимости
```
###  3. Запуск PostgreSQL через Docker (опционально)
```bash

docker-compose up -d postgres
```
###  4. Миграции базы данных
```bash

npx prisma generate
npx prisma migrate dev --name init
```
###  5. Запуск сервиса
```bash

npm run dev
```
Сервис будет доступен на ```http://localhost:3000```

## API Endpoints
###  GET /users/:id/preferences

Получение всех предпочтений пользователя.
###  POST /users/:id/preferences

Обновление одного предпочтения.

Тело запроса:
```json

{
"notificationType": "marketing_email",
"channel": "email",
"enabled": false,
"quietHours": {
"start": "22:00",
"end": "08:00",
"timezone": "Europe/Moscow"
},
"idempotencyKey": "optional-unique-key"
}
```
###  PATCH /users/:id/preferences/batch

Массовое обновление предпочтений.
###  POST /evaluate

Проверка возможности отправки уведомления.

Тело запроса:
```json

{
"userId": "user-1",
"notificationType": "marketing_email",
"channel": "email",
"region": "EU",
"datetime": "2026-05-21T21:30:00Z"
}
```
Ответ:
```json

{
"decision": "allow",
"reason": "allowed"
}
```
Тесты
```bash

# Все тесты
npm test

# С покрытием
npm run test:coverage
```
# Архитектурные решения

## Приоритет правил (от высшего к низшему)

1. **Глобальные политики** — запрет по региону/типу/каналу
2. **Индивидуальная настройка пользователя** — если есть
3. **Дефолтная настройка** — для новых пользователей
4. **Quiet hours** — только для маркетинговых уведомлений

## Ключевые особенности

- **Type-first дизайн** — все типы уведомлений, каналов и регионов строго типизированы
- **Идемпотентность** — через таблицу в БД или Redis (24 часа TTL)
- **Quiet hours с таймзонами** — использует `luxon` для корректной работы с часовыми поясами
- **Масштабируемость** — репозитории изолированы, легко добавить кэш

## Что добавить в продакшен

- **Кэширование** — Redis для настроек пользователей (TTL 5 мин)
- **Метрики** — Prometheus endpoints для allow/deny счётчиков
- **Аутентификация** — JWT или API keys
- **gRPC** — для высоконагруженного `evaluate` эндпоинта
- **Read replicas** — для GET запросов предпочтений
- **Circuit breakers** — для защиты БД при перегрузке
- **Валидация через Zod** — для входных данных API

# Миграции

Создание новой миграции:
```bash

npx prisma migrate dev --name description
```
Применение миграций в production:
```bash

npx prisma migrate deploy
```
text


---

## Миграция для создания таблиц

Создай файл `prisma/migrations/20260127000000_init/migration.sql`:

```sql
-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "notificationType" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "quietHoursStart" TEXT,
    "quietHoursEnd" TEXT,
    "quietHoursTz" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalPolicy" (
    "id" TEXT NOT NULL,
    "notificationType" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "allowed" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GlobalPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdempotencyRecord" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "response" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IdempotencyRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserPreference_userId_notificationType_channel_key" ON "UserPreference"("userId", "notificationType", "channel");

-- CreateIndex
CREATE INDEX "UserPreference_userId_idx" ON "UserPreference"("userId");

-- CreateIndex
CREATE INDEX "UserPreference_notificationType_channel_idx" ON "UserPreference"("notificationType", "channel");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalPolicy_notificationType_channel_region_key" ON "GlobalPolicy"("notificationType", "channel", "region");

-- CreateIndex
CREATE INDEX "GlobalPolicy_notificationType_channel_region_idx" ON "GlobalPolicy"("notificationType", "channel", "region");

-- CreateIndex
CREATE UNIQUE INDEX "IdempotencyRecord_key_key" ON "IdempotencyRecord"("key");

-- CreateIndex
CREATE INDEX "IdempotencyRecord_expiresAt_idx" ON "IdempotencyRecord"("expiresAt");

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```
