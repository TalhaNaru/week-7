import { ILike, In, IsNull, Not } from 'typeorm';
import { AppDataSource } from './data-source';
import { Task, TaskStatus } from './entities/Task';
import { countTasksByStatus } from './queries';

async function main() {
  await AppDataSource.initialize();
  const tasks = AppDataSource.getRepository(Task);

  console.log('\n=== 1. find() ===');
  console.log('tasks:', (await tasks.find()).length);

  console.log('\n=== 2. where ===');
  console.log(
    'todo:',
    (await tasks.find({ where: { status: TaskStatus.TODO } })).length,
  );
  console.log(
    'not done:',
    (await tasks.find({ where: { status: Not(TaskStatus.DONE) } })).length,
  );
  console.log(
    'title has "launch":',
    (await tasks.find({ where: { title: ILike('%launch%') } })).length,
  );

  console.log('\n=== 3. In + order + take ===');
  const top = await tasks.find({
    where: { status: In([TaskStatus.TODO, TaskStatus.IN_PROGRESS]) },
    order: { priority: 'DESC', id: 'ASC' },
    take: 3,
  });
  console.table(
    top.map((t) => ({ id: t.id, title: t.title, priority: t.priority })),
  );

  console.log('\n=== 4. page 2 (take + skip) ===');
  const pageSize = 3;
  const page = 2;
  const second = await tasks.find({
    where: { status: In([TaskStatus.TODO, TaskStatus.IN_PROGRESS]) },
    order: { priority: 'DESC', id: 'ASC' },
    take: pageSize,
    skip: (page - 1) * pageSize,
  });
  console.table(
    second.map((t) => ({ id: t.id, title: t.title, priority: t.priority })),
  );

  console.log('\n=== 5. findOne with relations ===');
  const one = await tasks.findOne({
    where: { id: 8 },
    relations: { project: true, assignee: true, tags: true },
  });
  console.log(
    one?.title,
    '|',
    one?.project.name,
    '|',
    one?.assignee?.name,
    '|',
    one?.tags.length,
    'tags',
  );

  console.log('\n=== 6. null handling (1.x) ===');
  try {
    const rows = await tasks.find({ where: { id: undefined } });
    console.log('undefined in where returned', rows.length, 'rows');
  } catch (error) {
    console.log('undefined in where threw:', (error as Error).message);
  }
  try {
    const rows = await tasks.find({ where: { assignee: IsNull() } });
    console.log('unassigned tasks:', rows.length);
  } catch (error) {
    console.log('IsNull on a relation failed:', (error as Error).message);
  }

  console.log('\n=== 7. BAD: N+1 (count the query lines below) ===');
  const list = await tasks.find();
  for (const task of list) {
    await tasks.findOne({
      where: { id: task.id },
      relations: { assignee: true },
    });
  }

  console.log('\n=== 8. GOOD: one query with relations ===');
  await tasks.find({ relations: { assignee: true } });

  console.log('\n=== 9. BAD: counting in JavaScript ===');
  const everything = await tasks.find();
  const counts: Record<string, number> = {};
  for (const task of everything) {
    counts[task.status] = (counts[task.status] ?? 0) + 1;
  }
  console.log(counts);

  console.log('\n=== 10. GOOD: the database groups them ===');
  console.log(await countTasksByStatus());

  await AppDataSource.destroy();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
