import { Task } from '@/types';

export interface DeadlineStyle {
  borderColor: string;
  bgColor: string;
  label: string;
  labelColor: string;
}

export function getDeadlineStyle(task: Task): DeadlineStyle {
  if (task.status === 'done') {
    return {
      borderColor: '#22c55e',
      bgColor: '#f0fdf4',
      label: 'Done',
      labelColor: '#16a34a',
    };
  }

  const now = new Date();
  const deadline = new Date(task.deadline);
  const diffDays = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

  if (diffDays < 0) {
    return { borderColor: '#dc2626', bgColor: '#fef2f2', label: 'Overdue', labelColor: '#dc2626' };
  }
  if (diffDays < 1) {
    return { borderColor: '#ef4444', bgColor: '#fff1f2', label: 'Due today', labelColor: '#ef4444' };
  }
  if (diffDays < 3) {
    return { borderColor: '#f97316', bgColor: '#fff7ed', label: `${Math.ceil(diffDays)}d left`, labelColor: '#ea580c' };
  }
  if (diffDays < 7) {
    return { borderColor: '#eab308', bgColor: '#fefce8', label: `${Math.ceil(diffDays)}d left`, labelColor: '#ca8a04' };
  }
  return { borderColor: '#3b82f6', bgColor: '#eff6ff', label: `${Math.ceil(diffDays)}d left`, labelColor: '#2563eb' };
}

export function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}
