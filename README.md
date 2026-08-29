# mini-nest

Власний IoC-контейнер, який демонструє базовий механізм Dependency Injection,
аналогічний до того, який використовується в NestJS.

## Встановлення
```bash
npm install

## Запуск тестів

```bash
npm test

## Перевірка TypeScript

```bash
npm run typecheck

Docker

Збірка:
docker compose build

Запуск тестів у контейнері:
docker compose run --rm api npm test

Як це працює

TypeScript може зберігати інформацію про типи параметрів
конструктора у runtime metadata. Для цього необхідно увімкнути
experimentalDecorators та emitDecoratorMetadata у tsconfig.json.

Коли клас має декоратор, наприклад @Injectable(), TypeScript генерує
metadata design:paramtypes. Вона містить типи параметрів конструктора