export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Comment {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  deadline: string;
  estimatedHours: number;
  status: TaskStatus;
  assignee: string;
  boardId: string;
  comments: Comment[];
  createdAt: string;
}

export interface Board {
  id: string;
  title: string;
  description: string;
  color: string;
}
