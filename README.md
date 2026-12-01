# Task Manager in TypeORM (Week 7)

The Week 6 Task Manager schema and queries, rebuilt with TypeORM, TypeScript and PostgreSQL.

## What is in here
- src/entities: User, Project, Task and Tag, with every relation
- src/migrations: the generated migration that creates the schema
- src/seed.ts: loads 5 users, 4 projects, 15 tasks, 6 tags and 20 task-tag links through repositories
- src/queries.ts: six typed query functions (Q1 to Q6 from Week 6)
- src/index.ts: runs the six functions and prints the results

synchronize is off. The schema is only created by the migration.

## Setup
1. Install Node 20.19+ (or 22.13+, 24.11+) and PostgreSQL.
2. Create an empty database: psql -U postgres -c "CREATE DATABASE task_manager_orm;"
3. Copy .env.example to .env and fill in your own values. Never commit .env.
4. npm install
5. npm run migration:run
6. npm run seed
7. npm start

## Scripts
- npm run migration:generate -- src/migrations/Name : generate a migration from the entities
- npm run migration:run : apply pending migrations
- npm run migration:revert : undo the last migration
- npm run migration:show : list applied and pending migrations
- npm run lint, npm run format, npm run typecheck

## Query functions
getTasksByProject, countTasksByStatus, getUsersWithTaskCounts, getTasksByTag, getOverdueTasks, getTopUsersByCompleted