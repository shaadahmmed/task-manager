import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Task, TaskStatus } from '@/types';
import { getDeadlineStyle, formatDate } from '@/utils/deadline';
import { useTaskStore } from '@/store/taskStore';

const STATUS_ORDER: TaskStatus[] = ['todo', 'in-progress', 'done'];

const PRIORITY_CONFIG = {
  low: { label: 'Low', color: '#6b7280', bg: '#f3f4f6' },
  medium: { label: 'Med', color: '#d97706', bg: '#fef3c7' },
  high: { label: 'High', color: '#dc2626', bg: '#fee2e2' },
};

const MOVE_LABEL: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Prog.',
  'done': 'Done',
};

export function TaskCard({ task }: { task: Task }) {
  const moveTask = useTaskStore((s) => s.moveTask);
  const style = getDeadlineStyle(task);
  const priority = PRIORITY_CONFIG[task.priority];
  const idx = STATUS_ORDER.indexOf(task.status);

  return (
    <View
      style={{
        backgroundColor: style.bgColor,
        borderLeftWidth: 4,
        borderLeftColor: style.borderColor,
        borderRadius: 12,
        marginBottom: 10,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      }}
    >
      {/* Tappable area — opens task detail */}
      <Pressable
        onPress={() => router.push(`/task/${task.id}`)}
        android_ripple={{ color: style.borderColor + '18' }}
        style={{ padding: 12 }}
      >
        {/* Title + priority badge */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
          <Text
            style={{ flex: 1, fontWeight: '700', fontSize: 14, color: '#111827', lineHeight: 20 }}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          <View
            style={{
              backgroundColor: priority.bg,
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 6,
              flexShrink: 0,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: '700', color: priority.color }}>
              {priority.label}
            </Text>
          </View>
        </View>

        {/* Description */}
        {task.description ? (
          <Text
            style={{ fontSize: 12, color: '#6b7280', marginBottom: 8, lineHeight: 16 }}
            numberOfLines={2}
          >
            {task.description}
          </Text>
        ) : null}

        {/* Deadline badge + metadata row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <View
            style={{
              backgroundColor: style.borderColor + '22',
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 6,
            }}
          >
            <Text style={{ fontSize: 10, color: style.labelColor, fontWeight: '700' }}>
              {style.label}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Ionicons name="calendar-outline" size={10} color="#9ca3af" />
            <Text style={{ fontSize: 10, color: '#9ca3af' }}>{formatDate(task.deadline)}</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Ionicons name="time-outline" size={10} color="#9ca3af" />
            <Text style={{ fontSize: 10, color: '#9ca3af' }}>{task.estimatedHours}h</Text>
          </View>

          {task.comments.length > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Ionicons name="chatbubble-outline" size={10} color="#9ca3af" />
              <Text style={{ fontSize: 10, color: '#9ca3af' }}>{task.comments.length}</Text>
            </View>
          )}
        </View>

        {/* Assignee */}
        {task.assignee ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 5 }}>
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: '#c7d2fe',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 9, fontWeight: '800', color: '#4338ca' }}>
                {task.assignee.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: '#6b7280' }}>{task.assignee}</Text>
          </View>
        ) : null}
      </Pressable>

      {/* Move buttons — separate from tap area */}
      {task.status !== 'todo' || idx < STATUS_ORDER.length - 1 ? (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingHorizontal: 12,
            paddingBottom: 10,
            gap: 6,
          }}
        >
          {idx > 0 && (
            <Pressable
              onPress={() => moveTask(task.id, STATUS_ORDER[idx - 1])}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 3,
                paddingHorizontal: 10,
                paddingVertical: 4,
                backgroundColor: '#e5e7eb',
                borderRadius: 8,
              }}
            >
              <Ionicons name="chevron-back" size={12} color="#374151" />
              <Text style={{ fontSize: 11, color: '#374151', fontWeight: '600' }}>
                {MOVE_LABEL[STATUS_ORDER[idx - 1]]}
              </Text>
            </Pressable>
          )}
          {idx < STATUS_ORDER.length - 1 && (
            <Pressable
              onPress={() => moveTask(task.id, STATUS_ORDER[idx + 1])}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 3,
                paddingHorizontal: 10,
                paddingVertical: 4,
                backgroundColor: style.borderColor + '22',
                borderRadius: 8,
              }}
            >
              <Text style={{ fontSize: 11, color: style.labelColor, fontWeight: '700' }}>
                {MOVE_LABEL[STATUS_ORDER[idx + 1]]}
              </Text>
              <Ionicons name="chevron-forward" size={12} color={style.labelColor} />
            </Pressable>
          )}
        </View>
      ) : null}
    </View>
  );
}
