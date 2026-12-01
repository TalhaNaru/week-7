import { Not, Raw } from 'typeorm';
import { AppDataSource } from './data-source';
import { Task, TaskStatus } from './entities/Task';
import { User } from './entities/User';

// Q1: all tasks for a project, ordered by due date ascending, NULLs last.
export async function getTasksByProject(projectId: number): Promise<Task[]> {
  return AppDataSource.getRepository(Task).find({
    where: { project: { id: projectId } },
    order: { dueDate: { direction: 'ASC', nulls: 'LAST' }, id: 'ASC' },
  });
}

// Q2: count of tasks per status (aggregate, so QueryBuilder).
export async function countTasksByStatus(): Promise<
  { status: string; count: number }[]
> {
  const rows = await AppDataSource.getRepository(Task)
    .createQueryBuilder('t')
    .select('t.status', 'status')
    .addSelect('COUNT(*)', 'count')
    .groupBy('t.status')
    .orderBy('t.status', 'ASC')
    .getRawMany<{ status: string; count: string }>();

  return rows.map((row) => ({ status: row.status, count: Number(row.count) }));
}

// Q3: every user with their number of assigned tasks, zero included (QueryBuilder).
export async function getUsersWithTaskCounts(): Promise<
  { userId: number; name: string; taskCount: number }[]
> {
  const rows = await AppDataSource.getRepository(User)
    .createQueryBuilder('u')
    .leftJoin('u.assignedTasks', 't')
    .select('u.id', 'userId')
    .addSelect('u.name', 'name')
    .addSelect('COUNT(t.id)', 'taskCount')
    .groupBy('u.id')
    .addGroupBy('u.name')
    .orderBy('u.id', 'ASC')
    .getRawMany<{ userId: number; name: string | null; taskCount: string }>();

  return rows.map((row) => ({
    userId: row.userId,
    name: row.name ?? '',
    taskCount: Number(row.taskCount),
  }));
}

// Q4: all tasks carrying a given tag name, through the task_tags join table.
export async function getTasksByTag(tagName: string): Promise<Task[]> {
  return AppDataSource.getRepository(Task).find({
    where: { tags: { name: tagName } },
    order: { id: 'ASC' },
  });
}

// Q5: overdue tasks (due before today, not done), assignee loaded in the same query.
export async function getOverdueTasks(): Promise<Task[]> {
  return AppDataSource.getRepository(Task).find({
    where: {
      dueDate: Raw((column) => `${column} < CURRENT_DATE`),
      status: Not(TaskStatus.DONE),
    },
    relations: { assignee: true },
    order: { dueDate: 'ASC', id: 'ASC' },
  });
}

// Q6: the top N users by number of done tasks (QueryBuilder).
export async function getTopUsersByCompleted(
  limit: number,
): Promise<{ userId: number; name: string; done: number }[]> {
  const rows = await AppDataSource.getRepository(User)
    .createQueryBuilder('u')
    .leftJoin('u.assignedTasks', 't', 't.status = :doneStatus', {
      doneStatus: TaskStatus.DONE,
    })
    .select('u.id', 'userId')
    .addSelect('u.name', 'name')
    .addSelect('COUNT(t.id)', 'done')
    .groupBy('u.id')
    .addGroupBy('u.name')
    .orderBy('COUNT(t.id)', 'DESC')
    .addOrderBy('u.name', 'ASC')
    .limit(limit)
    .getRawMany<{ userId: number; name: string | null; done: string }>();

  return rows.map((row) => ({
    userId: row.userId,
    name: row.name ?? '',
    done: Number(row.done),
  }));
}
