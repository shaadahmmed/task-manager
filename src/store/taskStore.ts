import { create } from 'zustand';
import { Board, Task, TaskStatus } from '@/types';
import { notifyStatusChange } from '@/utils/notifications';

interface TaskStore {
  currentUser: string;
  boards: Board[];
  tasks: Task[];
  activeBoardId: string;

  setCurrentUser: (name: string) => void;
  setActiveBoard: (boardId: string) => void;
  addBoard: (title: string, description?: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'comments'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  addComment: (taskId: string, text: string) => void;
}

const now = Date.now();
const d = (offsetDays: number) => new Date(now + offsetDays * 86_400_000).toISOString();

const INITIAL_BOARDS: Board[] = [
  { id: 'b1', title: 'Project Alpha', description: 'Main development board', color: '#6366f1' },
  { id: 'b2', title: 'Personal', description: 'Personal to-do items', color: '#f59e0b' },
];

const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Design wireframes',
    description: 'Create low-fidelity wireframes for the main screens',
    priority: 'high',
    deadline: d(0.5),
    estimatedHours: 4,
    status: 'todo',
    assignee: 'Alice',
    boardId: 'b1',
    comments: [],
    createdAt: d(-2),
  },
  {
    id: 't2',
    title: 'Set up database schema',
    description: 'Define tables and relationships for the core models',
    priority: 'medium',
    deadline: d(2),
    estimatedHours: 6,
    status: 'in-progress',
    assignee: 'Bob',
    boardId: 'b1',
    comments: [
      {
        id: 'c1',
        text: 'Draft schema is ready for review',
        author: 'Bob',
        createdAt: d(-1),
      },
    ],
    createdAt: d(-3),
  },
  {
    id: 't3',
    title: 'Write unit tests',
    description: 'Coverage for auth and user modules',
    priority: 'low',
    deadline: d(8),
    estimatedHours: 8,
    status: 'todo',
    assignee: 'Alice',
    boardId: 'b1',
    comments: [],
    createdAt: d(-1),
  },
  {
    id: 't4',
    title: 'Deploy to staging',
    description: 'Set up CI/CD pipeline and staging environment',
    priority: 'high',
    deadline: d(-1),
    estimatedHours: 3,
    status: 'done',
    assignee: 'Bob',
    boardId: 'b1',
    comments: [
      {
        id: 'c2',
        text: 'Deployed successfully. All smoke tests passed.',
        author: 'Bob',
        createdAt: d(-1),
      },
    ],
    createdAt: d(-5),
  },
  {
    id: 't5',
    title: 'API integration',
    description: 'Connect frontend with REST API endpoints',
    priority: 'high',
    deadline: d(1),
    estimatedHours: 5,
    status: 'in-progress',
    assignee: 'Alice',
    boardId: 'b1',
    comments: [],
    createdAt: d(-1),
  },
  {
    id: 't6',
    title: 'Buy groceries',
    description: 'Weekly shopping list',
    priority: 'low',
    deadline: d(1),
    estimatedHours: 1,
    status: 'todo',
    assignee: 'Alice',
    boardId: 'b2',
    comments: [],
    createdAt: d(0),
  },
  {
    id: 't7',
    title: 'Book dentist appointment',
    description: '',
    priority: 'medium',
    deadline: d(5),
    estimatedHours: 0.5,
    status: 'todo',
    assignee: 'Alice',
    boardId: 'b2',
    comments: [],
    createdAt: d(0),
  },
];

export const useTaskStore = create<TaskStore>((set, get) => ({
  currentUser: '',
  boards: INITIAL_BOARDS,
  tasks: INITIAL_TASKS,
  activeBoardId: 'b1',

  setCurrentUser: (name) => set({ currentUser: name }),

  setActiveBoard: (boardId) => set({ activeBoardId: boardId }),

  addBoard: (title, description = '') =>
    set((state) => ({
      boards: [
        ...state.boards,
        {
          id: `b${Date.now()}`,
          title,
          description,
          color: ['#6366f1', '#f59e0b', '#22c55e', '#ef4444', '#8b5cf6', '#06b6d4'][
            state.boards.length % 6
          ],
        },
      ],
    })),

  addTask: (task) =>
    set((state) => ({
      tasks: [
        ...state.tasks,
        {
          ...task,
          id: `t${Date.now()}`,
          createdAt: new Date().toISOString(),
          comments: [],
        },
      ],
    })),

  updateTask: (id, updates) => {
    if (updates.status !== undefined) {
      const task = get().tasks.find((t) => t.id === id);
      if (task && task.status !== updates.status) {
        notifyStatusChange(task.title, task.status, updates.status).catch(() => {});
      }
    }
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  },

  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    })),

  moveTask: (id, status) => {
    const task = get().tasks.find((t) => t.id === id);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
    if (task && task.status !== status) {
      notifyStatusChange(task.title, task.status, status).catch(() => {});
    }
  },

  addComment: (taskId, text) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                {
                  id: `c${Date.now()}`,
                  text,
                  author: get().currentUser || 'Anonymous',
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : t
      ),
    })),
}));
