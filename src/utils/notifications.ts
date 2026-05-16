import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { TaskStatus } from '@/types';

// ── Foreground display config ─────────────────────────────────────────────────
// This tells expo-notifications to show an alert banner even when the app is
// open in the foreground (default behaviour is to suppress it).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ── Human-readable status labels ──────────────────────────────────────────────
const STATUS_LABELS: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Call once on app start.
 * - Creates an Android notification channel with high importance.
 * - Requests notification permissions from the OS.
 */
export async function setupNotifications(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('task-updates', {
      name: 'Task Updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6366f1',
      sound: 'default',
    });
  }

  await Notifications.requestPermissionsAsync();
}

/**
 * Fire an immediate local notification whenever a task's status changes.
 * Silently no-ops if the user hasn't granted notification permission.
 */
export async function notifyStatusChange(
  taskTitle: string,
  oldStatus: TaskStatus,
  newStatus: TaskStatus
): Promise<void> {
  // Skip if permissions haven't been granted
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return;

  const { title, body } = buildContent(taskTitle, oldStatus, newStatus);

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        ...(Platform.OS === 'android' && { channelId: 'task-updates' }),
      },
      trigger: null, // null = present immediately
    });
  } catch {
    // Never let a notification error surface to the user
  }
}

// ── Notification copy ─────────────────────────────────────────────────────────

function buildContent(
  taskTitle: string,
  oldStatus: TaskStatus,
  newStatus: TaskStatus
): { title: string; body: string } {
  const name = `"${taskTitle}"`;

  switch (newStatus) {
    case 'done':
      return {
        title: 'Task Completed ✓',
        body: `${name} is done. Great work!`,
      };

    case 'in-progress':
      return {
        title: 'Task In Progress',
        body: `${name} has been started.`,
      };

    case 'todo':
      return {
        title: 'Task Moved Back',
        body: `${name} was moved from ${STATUS_LABELS[oldStatus]} back to To Do.`,
      };
  }
}
