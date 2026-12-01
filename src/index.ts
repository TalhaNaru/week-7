import { AppDataSource } from './data-source';
import {
  countTasksByStatus,
  getOverdueTasks,
  getTasksByProject,
  getTasksByTag,
  getTopUsersByCompleted,
  getUsersWithTaskCounts,
} from './queries';

async function main() {
  await AppDataSource.initialize();

  console.log('\nQ1: tasks for project 2');
  console.table(
    (await getTasksByProject(2)).map((t) => ({
      id: t.id,
      title: t.title,
      due: t.dueDate,
    })),
  );

  console.log('\nQ2: tasks per status');
  console.table(await countTasksByStatus());

  console.log('\nQ3: users with task counts');
  console.table(await getUsersWithTaskCounts());

  console.log('\nQ4: tasks tagged "bug"');
  console.table(
    (await getTasksByTag('bug')).map((t) => ({ id: t.id, title: t.title })),
  );

  console.log('\nQ5: overdue tasks');
  console.table(
    (await getOverdueTasks()).map((t) => ({
      id: t.id,
      title: t.title,
      due: t.dueDate,
      assignee: t.assignee?.name ?? null,
    })),
  );

  console.log('\nQ6: top 3 users by done tasks');
  console.table(await getTopUsersByCompleted(3));

  await AppDataSource.destroy();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
