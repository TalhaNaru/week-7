import { AppDataSource } from './data-source';
import { Project } from './entities/Project';
import { Tag } from './entities/Tag';
import { Task, TaskStatus } from './entities/Task';
import { User } from './entities/User';

function dayOffset(days: number | null): string | null {
  if (days === null) {
    return null;
  }
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const taskRows = [
  {
    title: 'Design homepage mockup',
    description: 'Wireframes for the new homepage',
    status: TaskStatus.DONE,
    priority: 3,
    project: 0,
    assignee: 0,
    due: -20,
    tags: [1, 3],
  },
  {
    title: 'Implement navigation bar',
    description: 'Responsive top navigation',
    status: TaskStatus.IN_PROGRESS,
    priority: 2,
    project: 0,
    assignee: 1,
    due: -3,
    tags: [1, 3],
  },
  {
    title: 'Fix broken contact form',
    description: 'Form does not send emails',
    status: TaskStatus.TODO,
    priority: 1,
    project: 0,
    assignee: 1,
    due: -7,
    tags: [0, 2],
  },
  {
    title: 'Write homepage copy',
    description: 'Text for the hero section',
    status: TaskStatus.TODO,
    priority: 3,
    project: 0,
    assignee: null,
    due: 5,
    tags: [5],
  },
  {
    title: 'Set up analytics',
    description: 'Add page view tracking',
    status: TaskStatus.DONE,
    priority: 4,
    project: 0,
    assignee: 1,
    due: -12,
    tags: [1],
  },
  {
    title: 'Build login screen',
    description: 'Email and password form',
    status: TaskStatus.IN_PROGRESS,
    priority: 2,
    project: 1,
    assignee: 1,
    due: 2,
    tags: [1, 4],
  },
  {
    title: 'Integrate push notifications',
    description: 'Send alerts to phones',
    status: TaskStatus.TODO,
    priority: 3,
    project: 1,
    assignee: 3,
    due: 14,
    tags: [1, 4],
  },
  {
    title: 'Fix crash on startup',
    description: 'App closes when opened offline',
    status: TaskStatus.IN_PROGRESS,
    priority: 1,
    project: 1,
    assignee: 3,
    due: -1,
    tags: [0, 2, 4],
  },
  {
    title: 'Design app icon',
    description: 'Icon for both app stores',
    status: TaskStatus.DONE,
    priority: 5,
    project: 1,
    assignee: 0,
    due: -30,
    tags: [3],
  },
  {
    title: 'Write API documentation',
    description: 'Describe every endpoint',
    status: TaskStatus.TODO,
    priority: 4,
    project: 1,
    assignee: null,
    due: null,
    tags: [4, 5],
  },
  {
    title: 'Plan launch campaign',
    description: 'Outline channels and dates',
    status: TaskStatus.DONE,
    priority: 2,
    project: 2,
    assignee: 2,
    due: -4,
    tags: [],
  },
  {
    title: 'Prepare press release',
    description: 'Announcement for journalists',
    status: TaskStatus.TODO,
    priority: 3,
    project: 2,
    assignee: 2,
    due: -5,
    tags: [2],
  },
  {
    title: 'Create social media posts',
    description: 'Posts for launch week',
    status: TaskStatus.DONE,
    priority: 4,
    project: 2,
    assignee: 0,
    due: -8,
    tags: [],
  },
  {
    title: 'Book launch event venue',
    description: 'Find a venue for the event',
    status: TaskStatus.TODO,
    priority: 1,
    project: 2,
    assignee: null,
    due: 20,
    tags: [1],
  },
  {
    title: 'Review launch budget',
    description: 'Check spending against plan',
    status: TaskStatus.DONE,
    priority: 2,
    project: 2,
    assignee: 1,
    due: -15,
    tags: [],
  },
];

async function seed() {
  await AppDataSource.initialize();

  // Cleanup only: empty the tables and restart the id counters so the script can be re-run.
  await AppDataSource.query(
    'TRUNCATE "task_tags", "tasks", "tags", "projects", "users" RESTART IDENTITY CASCADE',
  );

  const userRepository = AppDataSource.getRepository(User);
  const users = await userRepository.save(
    userRepository.create([
      { name: 'Ahmed Raza', email: 'ahmed@example.com' },
      { name: 'Bilal Hussain', email: 'bilal@example.com' },
      { name: 'Fatima Zahra', email: 'fatima@example.com' },
      { name: 'Hamza Siddiqui', email: 'hamza@example.com' },
      { name: 'Zainab Malik', email: 'zainab@example.com' },
    ]),
  );

  const projectRepository = AppDataSource.getRepository(Project);
  const projects = await projectRepository.save(
    projectRepository.create([
      { name: 'Website Redesign', owner: users[0] },
      { name: 'Mobile App', owner: users[1] },
      { name: 'Marketing Launch', owner: users[0] },
      { name: 'Internal Wiki', owner: users[2] },
    ]),
  );

  const tagRepository = AppDataSource.getRepository(Tag);
  const tags = await tagRepository.save(
    tagRepository.create(
      ['bug', 'feature', 'urgent', 'design', 'backend', 'docs'].map((name) => ({
        name,
      })),
    ),
  );

  const taskRepository = AppDataSource.getRepository(Task);
  await taskRepository.save(
    taskRows.map((row) =>
      taskRepository.create({
        title: row.title,
        description: row.description,
        status: row.status,
        priority: row.priority,
        project: projects[row.project],
        assignee: row.assignee === null ? null : users[row.assignee],
        dueDate: dayOffset(row.due),
        tags: row.tags.map((index) => tags[index]),
      }),
    ),
  );

  console.log({
    users: await userRepository.count(),
    projects: await projectRepository.count(),
    tasks: await taskRepository.count(),
    tags: await tagRepository.count(),
  });

  await AppDataSource.destroy();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
